# Security Policy

## Reporting a Vulnerability

If you discover a security issue in the NITWAAH web platform (such as input validation bypasses, mail header injection, XSS, or exposed secrets), please do **not** open a public GitHub issue with exploit details.

Instead, report it responsibly to the chapter secretariat / maintainers directly via the contact email listed on `www.nitwaah.in` with:

- A clear summary of the vulnerability and affected route or module
- Steps to reproduce or proof-of-concept
- Any suggested remediation if known

## Security Controls Implemented

- Strict server-side request validation, payload size bounds, and single-line header sanitization on `/api/membership`
- `http:` / `https:` protocol enforcement on optional external URLs and HTML entity escaping in transactional email templates
- Security response headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-DNS-Prefetch-Control`) configured in `next.config.ts`
- `Cache-Control: no-store` and `X-Robots-Tag: noindex` enforced on `/api/*` endpoints
