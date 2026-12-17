# Deploying Gaddiverse to gaddi.alrightansh.com

Same setup as the portfolio: Cloudflare Workers static assets, deployed from GitHub. A push to the production branch
goes live in about a minute. There is no build step: Cloudflare uploads the `public/` folder as it is.

## How it works

- `wrangler.jsonc` names the Worker `gaddiverse` and serves `./public`.
- Cloudflare Workers Builds watches `alrightansh/languageLLM_gaddi`. On every push it runs `npx wrangler deploy`.
  Other branches get a preview URL (shown on the commit in GitHub and in the dashboard).
- Headers (strict CSP, HSTS, no camera or microphone) come from `public/_headers`. The site loads nothing from
  other hosts, so the policy is `default-src 'none'` plus `'self'` for scripts, styles and images.
- Unknown paths get `public/404.html` with a 404 status.
- No secrets: Cloudflare's GitHub app reads the repo, and nothing in the repo grants access to anything.

## One-time setup (only the owner can do this: Cloudflare dashboard, works on a phone)

1. **GitHub access for Cloudflare.** If Cloudflare's GitHub app was given access to `portfolio` only, add this repo:
   GitHub → Settings → Applications → Cloudflare Workers and Pages → Configure → Repository access → add
   `languageLLM_gaddi`.
2. **Create the Worker.** Cloudflare → Workers & Pages → Create application → Import a repository →
   `alrightansh/languageLLM_gaddi`.
   - Project name: `gaddiverse` (must match `name` in `wrangler.jsonc`)
   - Production branch: `main`
   - Build command: leave empty
   - Deploy command: `npx wrangler deploy`
   - Builds for non-production branches: on, with `npx wrangler versions upload`
3. **Deploy and check.** When the build finishes, open the `*.workers.dev` link it shows and click through a lesson.
4. **Add the domain (this is the DNS change).** Worker → Settings → Domains & Routes → Add → Custom domain →
   `gaddi.alrightansh.com`. Because `alrightansh.com` is already on Cloudflare, it creates the DNS record and the
   certificate by itself. Nothing on the portfolio Worker changes.
5. Optional: link to `https://gaddi.alrightansh.com` from the portfolio.

Until `main` has the new site, the production build would deploy the old `main` (a README only). Either merge the
branch first, or set the production branch to `claude/pensive-euler-v8hgd1` in step 2 for now.

## Day to day

- Publish: merge or push to `main`.
- Roll back: Worker → Deployments → an earlier version → Deploy, or `git revert` and push.
- Test locally: `python3 -m http.server -d public 8000` (no headers), or `npx wrangler dev` (Cloudflare's runtime
  with `_headers` applied) → http://localhost:8787.

## Alternative: alrightansh.com/gaddi/ instead of a subdomain

Possible, but more moving parts: the files would move to `public/gaddi/`, and a Worker route
`alrightansh.com/gaddi*` on the zone would send that path to this Worker instead of the portfolio. The subdomain
keeps the two sites fully independent, so a mistake in one cannot take down the other.
