# Custom domain, DNS and HTTPS (owner steps)

Sparkbench is served by GitHub Pages at `https://sparkbench.adrianeyre.co.uk/` ([ADR-0001](../architectural-decision-record/0001-static-client-only.md)). The code side is in place: `public/CNAME` holds the domain, and `.github/workflows/deploy.yml` deploys `main` after CI passes. Everything below lives outside the code and has to be done by the repository owner (#8).

## 1. DNS (Cloudflare manages `adrianeyre.co.uk`)

Add a record in Cloudflare → `adrianeyre.co.uk` → DNS:

| Type  | Name         | Target                 | Proxy status                 |
| ----- | ------------ | ---------------------- | ---------------------------- |
| CNAME | `sparkbench` | `adrianeyre.github.io` | **DNS only** (grey cloud) ⚠️ |

Use **DNS only**, not Proxied. With the orange cloud, Cloudflare answers with its own addresses: `dig … CNAME` then returns nothing, and GitHub can't issue its HTTPS certificate. If an older proxied record or redirect rule exists for `sparkbench`, remove it.

## 2. GitHub Pages settings

In the repository → Settings → Pages:

1. **Source:** GitHub Actions.
2. **Custom domain:** `sparkbench.adrianeyre.co.uk`, then Save. Wait for the DNS check to go green.
3. **Enforce HTTPS:** tick it once GitHub has issued the certificate. This can take up to an hour after the DNS check passes.
4. Optional, recommended: account Settings → Pages → **Verified domains** → add `adrianeyre.co.uk`, and add the TXT record GitHub shows to Cloudflare. This stops another account from taking the subdomain over.

The same settings with the GitHub CLI:

```sh
gh api -X POST repos/adrianeyre/sparkbench/pages -f build_type=workflow
gh api -X PUT repos/adrianeyre/sparkbench/pages -f cname=sparkbench.adrianeyre.co.uk
# once the certificate exists:
gh api -X PUT repos/adrianeyre/sparkbench/pages -F https_enforced=true
```

The repository is private today. GitHub Pages for a private repository needs a paid plan (Pro, Team or Enterprise); otherwise make the repository public first. The site itself is always public.

After renaming the repository to `github.com/adrianeyre/sparkbench`, open Settings → Pages again and check that the custom domain is still set.

## 3. Check it

```sh
node scripts/check-domain.ts
```

This runs every acceptance check for #8 and prints ✓ or ✗ for each. It checks that:

- `dig +short sparkbench.adrianeyre.co.uk CNAME` returns `adrianeyre.github.io.`;
- `https://sparkbench.adrianeyre.co.uk/` returns 200 with a valid certificate (no `-k`);
- `http://` redirects to `https://`;
- the page's title is `Sparkbench`.

Last, open the site in a browser and check that it loads.
