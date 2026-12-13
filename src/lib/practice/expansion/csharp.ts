import type { PracticeContract } from "../types";
import {behavior,output} from "./helpers";
export const expansion:Record<string,PracticeContract>={
 "csharp:programming:first-output":output("I can code!"),
 "csharp:programming:csharp-and-dotnet":output("11"),
 "csharp:io:console-input":{version:1,kind:"stdin",cases:[{input:"Lin\n",output:{expected:"Hello Lin"}},{input:"Ada Lovelace\n",output:{expected:"Hello Ada Lovelace"}},{input:"\n",output:{expected:"Hello "}}]},
 "csharp:async:async-design":behavior("Total: 8",["await Label(() => Task.FromResult(0)) == \"Total: 0\" && await Label(() => Task.FromResult(-7)) == \"Total: -7\"", "Format the injected result, including zero and negatives.", "Sıfır ve negatifler dahil enjekte edilen sonucu biçimlendirin."],["await Label(async () => { await Task.Yield(); return 13; }) == \"Total: 13\"", "Handle an asynchronously completing injected source.", "Asenkron tamamlanan enjekte edilmiş kaynağı ele alın."]),
};
