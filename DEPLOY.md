# Deploying Gaddiverse

**Live now: https://gaddiverse.alrightansh.com**, a subdomain of the portfolio domain.

## How it works

- GitHub Pages serves this repo's root from branch `claude/pensive-euler-v8hgd1`. A push goes live in about a minute.
  There is no build step.
- The `CNAME` file holds `gaddiverse.alrightansh.com`. In Cloudflare DNS (the `alrightansh.com` zone) a CNAME record
  `gaddiverse` → `alrightansh.github.io` points there. It is set to DNS only (grey cloud).
- The portfolio (`alrightansh.com`, a Cloudflare Worker) is separate and is not touched.
- Security: GitHub Pages can't set custom headers, so a strict CSP is a `<meta>` tag in `index.html` and `404.html`
  (`default-src 'none'`, `'self'` for scripts, styles and images). The site loads nothing from other hosts and uses
  no camera or microphone. GitHub Pages provides HTTPS.
- `.nojekyll` makes Pages serve the files as they are.

## Optional owner steps (ask before doing; can't be done from this repo)

1. **Move production to `main`.** Merge this branch into `main`, then in GitHub → repo Settings → Pages → Source,
   choose `main` / root. The site stays at the same address. No DNS change.
2. **Enforce HTTPS** (if not already on): GitHub → Settings → Pages → tick "Enforce HTTPS".
3. **Link it from the portfolio**: add a link to `https://gaddiverse.alrightansh.com` on `alrightansh.com`.

No DNS change is needed for any of these.

## Day to day

- Publish: push to the Pages branch.
- Roll back: `git revert` the bad commit and push.
- Test locally: `python3 -m http.server 8000` in the repo root → http://localhost:8000.

## If you ever want Cloudflare instead of GitHub Pages

A Cloudflare Worker with static assets (like the portfolio) would allow real security headers. It would need a
`wrangler.jsonc` and an `.assetsignore` for the `.md` files, a new Worker in the dashboard, and a DNS change for
`gaddiverse`, which only the owner can make. GitHub Pages works fine for a static site like this, so there's no
need to switch.
