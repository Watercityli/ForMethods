using System.Diagnostics;
using System.Reflection;
using System.Runtime.InteropServices.JavaScript;
using System.Runtime.Loader;
using System.Text;
using System.Text.Json;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;

public partial class Program
{
    private const int StreamCharacterLimit = 25000;
    private static readonly List<MetadataReference> References = [];
    private static readonly CSharpParseOptions ParseOptions = new(LanguageVersion.CSharp14);
    private static readonly SyntaxTree GlobalImportsTree = CSharpSyntaxTree.ParseText(
        "global using System; global using System.Collections.Generic; global using System.Linq; global using System.Threading.Tasks;",
        ParseOptions,
        "Imports.cs"
    );

    public static void Main() { }

    [JSExport]
    public static void AddReference(string base64Bytes) =>
        References.Add(MetadataReference.CreateFromImage(Convert.FromBase64String(base64Bytes)));

    [JSExport]
    public static void AddReferenceBytes(byte[] bytes) =>
        References.Add(MetadataReference.CreateFromImage(bytes));

    [JSExport]
    public static string Version() =>
        $".NET {Environment.Version}; Roslyn {typeof(CSharpCompilation).Assembly.GetName().Version}";

    [JSImport("phase", "host")]
    internal static partial void Phase(string phase);

    [JSImport("stream", "host")]
    internal static partial void StreamOutput(string stdout, string stderr);

    [JSExport]
    public static async Task<string> Execute(string source, string input)
    {
        StreamingLimitedWriter? stdout = null;
        StreamingLimitedWriter? stderr = null;
        void EmitLive()
        {
            if (stdout is not null && stderr is not null)
            {
                StreamOutput(stdout.ToString(), stderr.ToString());
            }
        }

        stdout = new StreamingLimitedWriter(EmitLive);
        stderr = new StreamingLimitedWriter(EmitLive);
        Console.SetOut(stdout);
        Console.SetError(stderr);
        Console.SetIn(new StringReader(input ?? ""));

        string diagnostics = "";
        string error = "";
        int? errorLine = null;
        double compileMs = 0;
        double runMs = 0;
        bool compiled = false;

        try
        {
            Phase("compiling");
            var compileWatch = Stopwatch.StartNew();
            var syntax = CSharpSyntaxTree.ParseText(source, ParseOptions, "main.cs");
            var compilation = CSharpCompilation.Create(
                "Snippet_" + Guid.NewGuid().ToString("N"),
                [GlobalImportsTree, syntax],
                References,
                new CSharpCompilationOptions(
                    OutputKind.ConsoleApplication,
                    concurrentBuild: false,
                    optimizationLevel: OptimizationLevel.Release,
                    nullableContextOptions: NullableContextOptions.Enable
                )
            );

            using var stream = new MemoryStream();
            var emitResult = compilation.Emit(stream);
            compileWatch.Stop();
            compileMs = Math.Round(compileWatch.Elapsed.TotalMilliseconds, 1);

            var relevantDiagnostics = emitResult.Diagnostics
                .Where(d => d.Severity >= DiagnosticSeverity.Warning)
                .Take(100)
                .ToList();
            diagnostics = string.Join("\n", relevantDiagnostics);

            var firstError = relevantDiagnostics.FirstOrDefault(d => d.Severity == DiagnosticSeverity.Error)
                ?? relevantDiagnostics.FirstOrDefault();
            if (firstError is not null)
            {
                var span = firstError.Location.GetLineSpan();
                if (span.IsValid)
                {
                    errorLine = span.StartLinePosition.Line + 1;
                }
            }

            if (!emitResult.Success)
            {
                return JsonSerializer.Serialize(new
                {
                    stdout = "",
                    stderr = "",
                    diagnostics,
                    error = "",
                    errorLine,
                    compiled = false,
                    truncated = false,
                    compileMs,
                    runMs = 0.0
                });
            }

            compiled = true;
            Phase("running");
            stream.Position = 0;
            AssemblyLoadContext? loadContext = null;
            Assembly assembly;
            try
            {
                loadContext = new AssemblyLoadContext("SnippetAlc_" + Guid.NewGuid().ToString("N"), isCollectible: true);
                assembly = loadContext.LoadFromStream(stream);
            }
            catch (PlatformNotSupportedException)
            {
                loadContext = null;
                assembly = Assembly.Load(stream.ToArray());
            }
            var runWatch = Stopwatch.StartNew();
            try
            {
                var entry = assembly.EntryPoint!;
                var asyncEntry = entry.DeclaringType!
                    .GetMethods(BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic)
                    .FirstOrDefault(m => (m.Name == "<Main>$" || m.Name == "Main") && typeof(Task).IsAssignableFrom(m.ReturnType));
                entry = asyncEntry ?? entry;
                var value = entry.Invoke(null, entry.GetParameters().Length == 0 ? null : [Array.Empty<string>()]);
                if (value is Task task)
                {
                    await task;
                }
            }
            finally
            {
                runWatch.Stop();
                runMs = Math.Round(runWatch.Elapsed.TotalMilliseconds, 1);
                loadContext?.Unload();
            }
        }
        catch (Exception ex)
        {
            var cause = ex is TargetInvocationException { InnerException: not null } invocation
                ? invocation.InnerException
                : ex;
            if (cause is not OutputLimitException)
            {
                error = $"{cause.GetType().Name}: {cause.Message}";
            }
        }
        finally
        {
            Console.SetOut(TextWriter.Null);
            Console.SetError(TextWriter.Null);
            Console.SetIn(TextReader.Null);
        }

        return JsonSerializer.Serialize(new
        {
            stdout = stdout.ToString(),
            stderr = stderr.ToString(),
            diagnostics,
            error,
            errorLine,
            compiled,
            truncated = stdout.Truncated || stderr.Truncated,
            compileMs,
            runMs
        });
    }

    private sealed class OutputLimitException : Exception
    {
        public OutputLimitException() : base("Output limit exceeded.") { }
    }

    private sealed class StreamingLimitedWriter(Action onFlushChunk) : TextWriter
    {
        private readonly StringBuilder buffer = new();
        private long lastEmitTicks = Stopwatch.GetTimestamp();
        private static readonly long EmitIntervalTicks = Stopwatch.Frequency / 16; // ~62 ms
        public bool Truncated { get; private set; }
        public override Encoding Encoding => Encoding.UTF8;

        private void MaybeEmit(bool force = false)
        {
            var now = Stopwatch.GetTimestamp();
            if (force || now - lastEmitTicks >= EmitIntervalTicks)
            {
                lastEmitTicks = now;
                onFlushChunk();
            }
        }

        public override void Write(char value)
        {
            if (buffer.Length < StreamCharacterLimit)
            {
                buffer.Append(value);
                if (value == '\n') MaybeEmit();
            }
            else
            {
                Truncated = true;
                MaybeEmit(force: true);
                throw new OutputLimitException();
            }
        }

        public override void Write(string? value)
        {
            if (string.IsNullOrEmpty(value)) return;
            var remaining = StreamCharacterLimit - buffer.Length;
            if (value.Length <= remaining)
            {
                buffer.Append(value);
                MaybeEmit();
            }
            else
            {
                if (remaining > 0)
                {
                    buffer.Append(value.AsSpan(0, remaining));
                }
                Truncated = true;
                MaybeEmit(force: true);
                throw new OutputLimitException();
            }
        }

        public override string ToString() => buffer.ToString().Replace("\r\n", "\n");
    }
}
