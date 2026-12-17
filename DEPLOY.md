# Deploying Gaddiverse

**Live now: https://gaddiverse.alrightansh.com**, a subdomain of the portfolio domain.

## How it works

- GitHub Pages serves this repo's root from branch `claude/pensive-euler-v8hgd1`. A push goes live in about a minute.
  There is no build step.
- The `CNAME` file holds `gaddiverse.alrightansh.com`. In Cloudflare DNS (the `alrightansh.com` zone) a CNAME record
  `gaddiverse` → `alrightansh.github.io` points there. It is set to DNS only (grey cloud).
- The portfolio (`alrightansh.com`, a Cloudflare Worker) is separate and is not touched.
- Security: GitHub Pages can't set custom headers, so a strict CSP is a `<meta>` tag in `index.html` and `404.html`
  (`default-src 'none'`, `'self'` for scripts, styles, images and fonts). The site loads nothing from other hosts
  (fonts are in `fonts/`). Only the Record page asks for the microphone, and clips stay on the device until the
  speaker downloads the .zip. GitHub Pages provides HTTPS.
- `.nojekyll` makes Pages serve the files as they are.

## Optional owner steps (ask before doing; can't be done from this repo)

1. **Move production to `main`.** Merge this branch into `main`, then in GitHub → repo Settings → Pages → Source,
   choose `main` / root. The site stays at the same address. No DNS change.
2. **Enforce HTTPS**: GitHub → repo Settings → Pages → tick "Enforce HTTPS". If the box is greyed out, GitHub has
   not issued the certificate for `gaddiverse.alrightansh.com` yet: wait up to an hour; if it still won't tick,
   clear the custom domain box, save, type `gaddiverse.alrightansh.com` again and save, then wait. If the page there
   mentions a CAA error, `alrightansh.com` needs a CAA record allowing `letsencrypt.org` (or no CAA records).
   The site works over plain http meanwhile (Dec 2026: the CSP used to have `upgrade-insecure-requests`, which
   broke every style and script on http while https had no certificate; it was removed).
3. **Link it from the portfolio**: add a link to `https://gaddiverse.alrightansh.com` on `alrightansh.com`.

No DNS change is needed for any of these.

## Publishing Gaddi voice recordings

1. A Gaddi speaker opens https://gaddiverse.alrightansh.com/#/record, records words, taps "Download recordings" and
   sends you `gaddi-recordings.zip`.
2. Unzip it into the repo root (it holds `audio/manifest.json` and `audio/w/*.wav`; let it replace the manifest).
   The manifest in the zip already includes everything published before.
3. Commit and push. Recorded words get a green ring and play the speaker's voice for everyone.

Zips from two speakers at once: copy every `.wav` from both into `audio/w/`, and combine the `"files"` lists of both
`manifest.json` files into one (file names never clash; the same word recorded twice keeps whichever you list last).

## Day to day

- Publish: push to the Pages branch.
- Roll back: `git revert` the bad commit and push.
- Test locally: `python3 -m http.server 8000` in the repo root → http://localhost:8000.

## If you ever want Cloudflare instead of GitHub Pages

A Cloudflare Worker with static assets (like the portfolio) would allow real security headers. It would need a
`wrangler.jsonc` and an `.assetsignore` for the `.md` files, a new Worker in the dashboard, and a DNS change for
`gaddiverse`, which only the owner can make. GitHub Pages works fine for a static site like this, so there's no
need to switch.
