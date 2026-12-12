# Production Deployment Guide (GitHub + Vercel)

This checklist prepares **NITWAAH** for production deployment on **Vercel** connected to **GitHub**.

---

## 1. Push Repository to GitHub

1. Create an empty repository on GitHub (without README/gitignore, since they are already configured).
2. Confirm you are on the `main` branch and push:

```bash
git remote add origin https://github.com/<your-org-or-user>/nitwaah.git
git push -u origin main
```

3. Verify GitHub Actions (`CI`) completes all steps (`typecheck`, `lint`, `test`, `build`) cleanly under the **Actions** tab.

---

## 2. Import Project into Vercel

1. Go to **Vercel Dashboard → Add New → Project** and import your GitHub repository.
2. Confirm framework settings (auto-detected via `vercel.json`):
   - **Framework Preset:** `Next.js`
   - **Node.js Version:** `24.x` (matches `.nvmrc` and `package.json` engines)
   - **Install Command:** `npm ci` (or default `npm install`)
   - **Build Command:** `npm run build`
   - **Output Directory:** `.next` (default)
3. Recommended Region: Set **Serverless Function Region** to **Mumbai (`bom1`)** in **Project Settings → Functions** for lowest latency to Hyderabad and Telangana users.

---

## 3. Configure Environment Variables on Vercel

In **Vercel Project Settings → Environment Variables**, add the variables for **Production** (and optionally **Preview**):

| Variable | Required | Scope | Description |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Production | `https://www.nitwaah.in` (Preview deployments automatically use `VERCEL_URL` if unset in Preview) |
| `NITWAAH_RECIPIENT_EMAIL` | Yes | Production / Preview | Destination chapter secretariat email inbox |
| `SMTP_HOST` | Option A | Production | e.g. `smtp.gmail.com` |
| `SMTP_PORT` | Option A | Production | `465` (SSL) or `587` (STARTTLS) |
| `SMTP_USER` | Option A | Production | SMTP login address |
| `SMTP_PASS` | Option A | Production | App Password / SMTP credential (mark sensitive) |
| `SMTP_FROM_EMAIL` | Optional | Production | Custom From address if different from `SMTP_USER` |
| `RESEND_API_KEY` | Option B | Production | Resend API key (alternative to SMTP; mark sensitive) |
| `RESEND_FROM_EMAIL` | Option B | Production | Verified sender string for Resend |

> Never commit `.env.local` or secrets to Git. Only `.env.example` is tracked.

---

## 4. Custom Domain (`www.nitwaah.in`)

1. In **Vercel Project Settings → Domains**, add `www.nitwaah.in` and apex `nitwaah.in` (set apex to redirect `308` to `www.nitwaah.in`).
2. Configure the DNS records shown by Vercel at your domain registrar (`A` record for apex `@`, `CNAME` record for `www` → `cname.vercel-dns.com`).
3. Wait for automatic TLS certificate issuance.

---

## 5. Post-Deployment Smoke Verification

After production deploy finishes:

1. Check `https://www.nitwaah.in/api/health`:
   - Expect `200 OK` with `{"ok":true,"status":"healthy","service":"nitwaah-web","mailTransport":"smtp"|"resend"}`.
2. Check SEO endpoints:
   - `https://www.nitwaah.in/robots.txt`
   - `https://www.nitwaah.in/sitemap.xml`
   - `https://www.nitwaah.in/manifest.webmanifest`
3. Test `https://www.nitwaah.in/membership` end-to-end and verify email delivery to `NITWAAH_RECIPIENT_EMAIL`.
