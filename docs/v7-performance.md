# V7 curriculum performance foundation

V7 removes the full multi-technology catalog graph from initial discovery clients. Home, Learn and Explore receive the selected technology's generated summary index; detailed reference content and executable examples resolve when their route or example is requested. Search prepares normalized searchable/localized fields once per index, and learning completion uses stable topic identity with Map/Set lookups. Next Link prefetch remains enabled, so prefetched detail chunks are reported separately from initial scripts.

These changes reduce JavaScript, but do not make every payload or memory measurement smaller. Passing a complete selected index through React Server Components increases HTML/Flight bytes. Python and C++ discovery heap observations also increase because the timelines now cover every published topic and the canonical summaries carry more context. Python's overall resource transfer can increase even when JavaScript decreases. The tables retain those increases rather than treating smaller JavaScript as a claim of universally lower network cost, memory or faster rendering.

## Reproduce

Use an isolated production build/server with the existing `/formethods` base path. The tools never build, start, stop or deploy a server. The default measurement target is port 3008; explicitly set a different URL only for an intentional read-only baseline.

```powershell
$env:V7_BASE_URL = 'http://127.0.0.1:3008/formethods'
$env:V7_BUILD_DIR = (Join-Path (Get-Location) 'test-results\v7\stage')
$env:V7_PERF_OUTPUT = 'test-results/v7/performance-after.json'
$env:V7_PERF_ENFORCE_BUDGETS = '1'
node scripts/measure-curriculum-browser.cjs
npm run test:curriculum-performance
node scripts/capture-curriculum-visuals.cjs
```

The browser tool uses a fresh Chrome context for each technology's Home, Learn, Explore and reference detail page: 24 routes, English/dark, 1440 × 1000, empty topic state and no Run. JavaScript bytes are decoded HTTP response bodies, not compressed transfer bytes. Initial scripts are matched against the same response's HTML `script[src]` paths; requested chunks outside that list are automatic prefetch. The browser tool reports HTML bytes, DOM size, transfer/decoded resource bytes, single-observation Chrome heap, network errors and runtime requests. No compiler, interpreter or Worker should start before Run.

Explore interaction observations cover five input fills followed by two animation frames. This includes Playwright input overhead and a frame floor; it is not a pure search CPU benchmark or a guaranteed paint measurement. Single heap observations are not retained memory after forced garbage collection. Navigation/heap timings vary with hardware, Chrome, resource scheduling and concurrent work. Run without competing builds/tests for repeatable timing comparisons.

The CPU validator measures legacy and cached canonical search in one Node process using the same English query path, then renders the actual `CurriculumLearning` React component with in-memory 1,000/5,000-topic summary fixtures. It never publishes those fixtures. This proves CPU/SSR scaling; it does not claim a 5,000-topic browser timeline will be comfortable without pagination or windowing.

## Browser delivery comparison

Baseline: protected existing production build `57okwzZaPdMqzWQIJ7gKW`, read-only localhost 3005. Final V7: isolated localhost 3008, actual build `o0rhG-mWUD_D7dkpezMZv`, measured 2026-10-12T08:20:58.313Z without competing build/test processes. Evidence is `test-results/v7/performance-before.json` and `performance-after.json`; byte comparisons below are before → after, decimal kB/MB. The permanent tool reads the explicit measured build directory, rather than assuming root `.next` belongs to the selected server. Browser budgets: **PASSED**.

| Technology | Route | Initial JS kB | Prefetched JS kB | All JS kB | HTML/Flight kB | Observed heap MB |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| python | home | 1039.0 → 591.2 | 63.9 → 221.2 | 1102.9 → 812.4 | 32.7 → 239.0 | 7.63 → 10.49 |
| python | learn | 772.0 → 574.9 | 330.8 → 237.5 | 1102.9 → 812.4 | 58.2 → 292.4 | 7.31 → 10.12 |
| python | explore | 771.5 → 644.5 | 331.4 → 237.4 | 1102.9 → 881.9 | 25.5 → 231.8 | 8.19 → 12.23 |
| python | detail | 793.4 → 749.5 | 316.4 → 139.3 | 1109.8 → 888.8 | 48.6 → 56.7 | 6.99 → 8.95 |
| cpp | home | 1039.0 → 591.2 | 34.8 → 74.6 | 1073.8 → 665.8 | 36.2 → 211.9 | 8.12 → 9.76 |
| cpp | learn | 799.1 → 574.9 | 274.7 → 90.9 | 1073.8 → 665.8 | 56.9 → 286.2 | 7.23 → 9.68 |
| cpp | explore | 799.1 → 580.8 | 274.7 → 96.8 | 1073.8 → 677.6 | 177.7 → 350.2 | 9.24 → 11.25 |
| cpp | detail | 799.1 → 637.8 | 286.8 → 40.1 | 1085.9 → 677.9 | 47.1 → 53.5 | 7.09 → 7.63 |
| javascript | home | 1039.0 → 591.2 | 70.3 → 85.7 | 1109.3 → 676.9 | 34.7 → 102.9 | 7.91 → 8.42 |
| javascript | learn | 834.6 → 574.9 | 274.7 → 102.0 | 1109.3 → 676.9 | 51.8 → 127.4 | 7.49 → 7.57 |
| javascript | explore | 834.6 → 580.8 | 274.7 → 107.9 | 1109.3 → 688.7 | 76.9 → 147.9 | 7.77 → 7.88 |
| javascript | detail | 834.6 → 634.0 | 283.3 → 36.7 | 1117.9 → 670.6 | 40.5 → 44.9 | 7.01 → 6.35 |
| csharp | home | 1039.0 → 591.2 | 39.0 → 115.9 | 1078.0 → 707.1 | 35.8 → 128.9 | 8.01 → 8.19 |
| csharp | learn | 879.4 → 574.9 | 198.6 → 132.2 | 1078.0 → 707.1 | 59.8 → 159.4 | 7.71 → 7.72 |
| csharp | explore | 879.4 → 580.8 | 198.6 → 138.0 | 1078.0 → 718.9 | 93.0 → 185.1 | 8.25 → 8.67 |
| csharp | detail | 879.4 → 679.1 | 208.9 → 38.4 | 1088.3 → 717.4 | 40.7 → 45.1 | 7.18 → 6.62 |
| html | home | 1039.0 → 591.2 | 141.8 → 143.6 | 1180.7 → 734.7 | 34.8 → 107.7 | 7.94 → 7.57 |
| html | learn | 906.1 → 574.9 | 274.7 → 159.8 | 1180.7 → 734.7 | 89.1 → 139.3 | 8.47 → 7.73 |
| html | explore | 906.1 → 580.8 | 274.7 → 165.7 | 1180.7 → 746.5 | 92.6 → 165.8 | 8.29 → 8.35 |
| html | detail | 906.1 → 706.7 | 274.7 → 28.0 | 1180.7 → 734.7 | 40.9 → 44.9 | 7.42 → 6.93 |
| css | home | 1039.0 → 591.2 | 141.8 → 143.6 | 1180.7 → 734.7 | 36.1 → 121.1 | 8.13 → 7.81 |
| css | learn | 906.1 → 574.9 | 274.7 → 159.8 | 1180.7 → 734.7 | 97.1 → 154.1 | 8.07 → 7.58 |
| css | explore | 906.1 → 580.8 | 274.7 → 165.7 | 1180.7 → 746.5 | 96.4 → 181.7 | 8.40 → 8.76 |
| css | detail | 906.1 → 706.7 | 274.7 → 28.0 | 1180.7 → 734.7 | 42.1 → 47.8 | 7.48 → 7.17 |

Every measured route returned 200 with zero page errors, failed asset responses or runtime-start requests. Initial Home JavaScript is shared at about 591 kB across all six technologies, down from about 1,039 kB. Explore input observations remain around one/two frames and do not establish a consistent browser latency improvement; pure CPU search is the meaningful improvement measured separately below.

| Explore | Input/two-frame median ms |
| --- | ---: |
| python | 20.91 → 20.03 |
| cpp | 17.07 → 17.59 |
| javascript | 14.14 → 13.99 |
| csharp | 17.67 → 16.23 |
| html | 17.61 → 16.22 |
| css | 14.48 → 12.57 |

Resource Timing totals below include styles, scripts, images and prefetched resources; they exclude the main navigation response, which is reported as HTML above. Transfer sums include HTTP overhead and may contain zero entries for cached/cross-origin resources. They are local Chrome observations, not a production CDN bandwidth measurement. Python Home's resource transfer is 494.4 → 533.5 kB, so a blanket claim that every route transfers fewer bytes would be incorrect.

| Route | All-resource transfer kB | All-resource decoded kB |
| --- | ---: | ---: |
| python/home | 494.4 → 533.5 | 1355.0 → 1899.8 |
| python/learn | 519.7 → 509.7 | 1434.2 → 1706.8 |
| python/explore | 523.1 → 568.9 | 1448.2 → 1903.2 |
| python/detail | 485.0 → 517.8 | 1331.5 → 1727.1 |
| cpp/home | 482.7 → 436.0 | 1318.0 → 1519.2 |
| cpp/learn | 492.0 → 413.6 | 1355.3 → 1337.9 |
| cpp/explore | 503.4 → 434.0 | 1387.5 → 1398.4 |
| cpp/detail | 476.0 → 390.1 | 1306.9 → 1260.9 |
| javascript/home | 492.4 → 439.6 | 1351.2 → 1447.8 |
| javascript/learn | 486.9 → 393.7 | 1344.1 → 1128.9 |
| javascript/explore | 524.2 → 433.2 | 1447.5 → 1245.7 |
| javascript/detail | 486.6 → 376.2 | 1339.1 → 1068.1 |
| csharp/home | 483.3 → 444.9 | 1321.8 → 1422.9 |
| csharp/learn | 496.5 → 423.4 | 1367.0 → 1249.2 |
| csharp/explore | 519.4 → 458.3 | 1429.7 → 1352.1 |
| csharp/detail | 476.7 → 395.3 | 1309.8 → 1159.9 |
| html/home | 515.6 → 433.9 | 1418.5 → 1297.3 |
| html/learn | 515.6 → 411.9 | 1426.5 → 1176.2 |
| html/explore | 546.3 → 458.2 | 1512.0 → 1308.1 |
| html/detail | 507.8 → 400.5 | 1399.9 → 1138.2 |
| css/home | 516.6 → 437.5 | 1419.2 → 1312.8 |
| css/learn | 527.5 → 433.5 | 1459.2 → 1256.3 |
| css/explore | 538.5 → 453.5 | 1490.6 → 1313.4 |
| css/detail | 507.8 → 405.6 | 1399.9 → 1166.4 |

Reference-detail loading observations are reported separately from payload sizes. Local timings vary; these samples are not a production latency guarantee or evidence of consistent startup improvement.

| Reference detail | Navigation duration ms | DOMContentLoaded ms |
| --- | ---: | ---: |
| Python | 129.9 → 118.9 | 33.0 → 34.7 |
| C++ | 222.2 → 123.9 | 30.2 → 31.4 |
| JavaScript | 158.3 → 108.9 | 28.8 → 26.9 |
| C# | 171.6 → 107.4 | 23.3 → 26.5 |
| HTML | 111.5 → 103.0 | 38.3 → 29.2 |
| CSS | 167.5 → 103.9 | 25.5 → 28.7 |

## Selected index and CPU measurements

Index gzip sizes are informational Node gzip results, not claims about the reverse proxy's wire encoding.

| Technology | Published topics | Raw index bytes | Gzip bytes | Legacy search median ms | Cached search median ms | Cached search p95 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Python | 91 | 187690 | 31317 | 1.3677 | 0.0603 | 0.0698 |
| C++ | 121 | 154532 | 17235 | 0.2626 | 0.0492 | 0.0815 |
| JavaScript | 43 | 61721 | 10569 | 0.0666 | 0.0167 | 0.0298 |
| C# | 52 | 84257 | 13673 | 0.1086 | 0.0269 | 0.0321 |
| HTML | 54 | 63674 | 11494 | 0.0817 | 0.0122 | 0.0218 |
| CSS | 57 | 77781 | 14053 | 0.0990 | 0.0180 | 0.0206 |

| Stress fixture | Chapters | Actual timeline SSR median ms | Search median ms | Search p95 ms |
| --- | ---: | ---: | ---: | ---: |
| 1,000 topics | 10 | 46.15 | 0.4149 | 1.0260 |
| 5,000 topics | 50 | 197.74 | 1.8681 | 2.3567 |

The frozen final idle CPU evidence is `test-results/v7/performance-final-cpu.json` (2026-10-12T08:21:21.399Z). `test:curriculum-performance` and the Playwright suite also write their latest run to `curriculum-cpu-performance.json`; concurrent suite timings can differ. The validator reruns these measurements and fails on regression; fixture sizes are deliberately larger than the current 418 published topics. No virtualized rendering is claimed, and no published fixtures or artificial topics are added to the curriculum.

## Metric assessment

| Metric | Assessment | Evidence/limit |
| --- | --- | --- |
| Initial and total decoded JavaScript | Improved on all 24 measured routes | Initial/prefetched response-byte table above |
| Home/Learn/Explore HTML and initial summary data | Larger | Selected canonical summaries and complete timeline placement are serialized into HTML/Flight; constrained by the payload budget |
| Reference detail HTML | Slightly larger | Canonical learning context/navigation are added while full educational content remains unchanged |
| Search index delivery | New selected-technology boundary | Raw/gzip sizes are recorded; no fabricated standalone legacy index baseline |
| Pure search CPU | Improved in all six technologies | Same-process legacy/canonical queries; prepared text is cached |
| Browser Explore fill/frame time | Broadly stable/no consistent improvement established | Five trials include automation and two animation frames |
| Runtime lazy loading | Preserved | Zero runtime requests before Run, before and after |
| Large timeline | New measured capacity check | Actual 1,000/5,000-topic SSR/search pass budgets; no comparable legacy stress-render or browser paint baseline is claimed |
| Memory | Mixed | Single Chrome observations; Python/C++ discovery grows, several other routes shrink; no retained-heap/leak conclusion |
| Overall resource transfer | Mixed | Most routes decrease; Python can increase despite smaller JavaScript |

## Budgets

`scripts/measure-curriculum-browser.cjs` enforces these only when `V7_PERF_ENFORCE_BUDGETS=1`; historical before measurements must remain measurable without applying new budgets. It also requires every route to return 200 without page errors, failed asset responses or premature runtime requests.

| Budget | Limit |
| --- | ---: |
| Initial Home / Learn decoded JavaScript | 650,000 bytes |
| Initial Explore decoded JavaScript | 700,000 bytes |
| Initial reference detail decoded JavaScript | 850,000 bytes |
| All decoded JavaScript including automatic prefetch | 1,000,000 bytes per route |
| HTML/Flight response | 600,000 bytes per route |
| Observed Chrome heap | 25,000,000 bytes per route |
| Explore five-trial fill/frame median | 100 ms |
| Current six-index cached CPU search p95 | 5 ms |
| 1,000/5,000-topic cached CPU search p95 | 20 ms |
| Actual 1,000/5,000-topic timeline SSR median | 1,000 ms |

The browser budgets leave headroom for small content additions while protecting the delivery changes; the CPU budgets are enforced by `npm run test:curriculum-performance` and the focused Playwright curriculum suite. Large future courses should revise delivery intentionally before crossing HTML/heap limits, rather than raising limits to conceal growth.

## Visual evidence

The focused curriculum browser test covers all six technologies at 390/768/1024/1440 in EN/TR and dark/light: 96 settings, each checking Learn, Explore and detail geometry/interaction. Its 72 full-page Turkish 390/1440 screenshots are extracted into `test-results/v7/visual-evidence/`, with an absolute-path manifest. Shared Home evidence remains in `test-results/v7/home-visual/`.

`scripts/capture-curriculum-visuals.cjs` additionally captures 36 English Learn/Explore/detail samples across all six technologies at 768 light and 1024 dark, plus four Python/JavaScript foundation detail samples at 390 light and 1440 dark. Explore uses viewport screenshots so controls/card text remain readable; Learn/detail use full-page screenshots. The tool asserts HTTP 200 and no horizontal overflow, disables capture-time animations and writes its manifest under `test-results/v7/visual-middle-widths/`. Browser evidence is kept as ordinary ignored test results, not temporary application tooling or editorial content.
