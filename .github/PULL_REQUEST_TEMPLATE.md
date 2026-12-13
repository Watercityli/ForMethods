## Summary

Describe the changes in this pull request and why they are needed.

## Type of Change

- [ ] Bug fix
- [ ] New feature or curriculum content
- [ ] Security hardening
- [ ] Refactor / performance improvement
- [ ] Documentation / CI / tooling

## Verification

- [ ] `npx tsc --noEmit`
- [ ] `npm run lint -- --no-cache`
- [ ] `npm run test:security`
- [ ] `npm run curriculum:generate` & `npm run test:curriculum`
- [ ] `npm run test:catalog`
- [ ] `npm run test:html-preview` & `npm run test:css-preview`
- [ ] `npm run build`
- [ ] Targeted Playwright E2E tests (if UI, routing, or runtimes changed)

## Checklist

- [ ] Changes respect the `/formethods` base path and browser-local runtime architecture.
- [ ] No secrets, hardcoded local filesystem paths, or generated build/runtime artifacts are included.
- [ ] Security boundaries (Worker CSP, HTML/CSS preview sanitization, asset integrity checks) remain intact.
- [ ] Documentation updated where applicable.
