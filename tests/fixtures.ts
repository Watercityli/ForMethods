import { test as base, expect } from "@playwright/test";
import { basePath } from "../src/lib/base-path";
export { publicPath } from "../src/lib/base-path";
export { expect };

// Apply to every browser regression, including worker/compiler requests.
export const test = base.extend<{ deploymentRequests: void }>({
  deploymentRequests: [async ({ context, baseURL }, use) => {
    const origin = new URL(baseURL!).origin;
    const escaped: string[] = [];
    context.on("request", (request) => {
      const url = new URL(request.url());
      if (!/^https?:$/.test(url.protocol)) return;
      if (url.origin !== origin || !(url.pathname === basePath || url.pathname.startsWith(`${basePath}/`)))
        escaped.push(request.url());
    });
    await use();
    expect(escaped, "Application requests must stay on the deployment origin/base path").toEqual([]);
  }, { auto: true }],
});
