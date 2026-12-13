"use client";

import { useEffect } from "react";
import { publicPath } from "@/lib/base-path";

export default function GlobalError({
  error,
  retry,
  reset,
}: {
  error: Error & { digest?: string };
  retry?: () => void;
  reset?: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const recover = retry ?? reset ?? (() => window.location.reload());

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <title>Something went wrong — ForMethods</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex, nofollow" />
        <link
          rel="icon"
          href={publicPath("/icon.svg")}
          type="image/svg+xml"
        />
        <style>{`
          :root {
            --bg: #f8f8f4;
            --surface: #ffffff;
            --ink: #202d26;
            --muted: #606e64;
            --line: #dce3d9;
            --accent: #355b42;
          }
          @media (prefers-color-scheme: dark) {
            :root {
              --bg: #0c0f12;
              --surface: #13181d;
              --ink: #e8edf1;
              --muted: #a2aeb9;
              --line: #2a343e;
              --accent: #9ad6b5;
            }
          }
          body {
            margin: 0;
            min-height: 100vh;
            display: grid;
            place-items: center;
            padding: 24px;
            background: var(--bg);
            color: var(--ink);
            font-family: system-ui, -apple-system, sans-serif;
            line-height: 1.6;
          }
          main {
            max-width: 480px;
            width: 100%;
            padding: 32px;
            background: var(--surface);
            border: 1px solid var(--line);
            border-radius: 10px;
            text-align: center;
          }
          .brand {
            font-family: Georgia, serif;
            font-style: italic;
            font-size: 28px;
            font-weight: 700;
            margin: 0 0 12px;
          }
          .brand span { color: var(--accent); }
          h1 { margin: 0 0 10px; font-size: 24px; letter-spacing: -0.02em; }
          p { margin: 0 0 20px; color: var(--muted); font-size: 14px; }
          .actions { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
          button, a {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-height: 42px;
            padding: 10px 18px;
            border-radius: 7px;
            font: 600 13px/1.4 inherit;
            text-decoration: none;
            cursor: pointer;
          }
          button {
            background: var(--accent);
            color: var(--bg);
            border: 1px solid transparent;
          }
          a {
            background: transparent;
            color: var(--ink);
            border: 1px solid var(--line);
          }
          code {
            display: inline-block;
            margin-bottom: 18px;
            font-size: 12px;
            color: var(--muted);
          }
        `}</style>
      </head>
      <body>
        <main role="alert">
          <p className="brand">
            f<span>.</span>
          </p>
          <h1>Something went wrong.</h1>
          <p>
            An unexpected error interrupted ForMethods. Try reloading the view
            or return to the home page.
          </p>
          {error.digest && <code>{error.digest}</code>}
          <div className="actions">
            <button type="button" onClick={() => recover()}>
              Try again
            </button>
            <a href={publicPath("/")}>Back to Home</a>
          </div>
        </main>
      </body>
    </html>
  );
}

