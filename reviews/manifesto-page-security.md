# Security report: Collaborative Modeling Manifesto page

Reviewed on 2026-11-29 by an independent reviewer (Claude Sonnet 5.5), against the OWASP API Security Top 10 (2023) and the OWASP Top 10 (2025). The moderator was Claude Opus 5.5. Scope was main at commit 15356d0. Probing was limited to a local `wrangler dev` instance; production was not contacted.

**Result:** 0 critical, 0 high, 0 medium, 5 low. All 20 categories have a verdict; 11 are not applicable because this is a static site without an API, login or backend.

## Category verdicts

| Category | Verdict |
|---|---|
| API1, API2, API3, API5, API6, API7, API10 | not applicable (static site: no objects, auth, writes, flows or outbound calls) |
| API4 Resource consumption | checked, no finding (static GET only; rate limits are Cloudflare's) |
| API8 Security misconfiguration | SEC-01 |
| API9 Inventory | checked, no finding (`_site/` holds only index.html, CSS, 10 JPGs; source, config, .git, .env all 404) |
| A01 Access control | not applicable |
| A02 Misconfiguration | SEC-01, SEC-05 |
| A03 Supply chain | SEC-05 (npm audit: 0 vulnerabilities) |
| A04 Cryptographic failures | checked, no finding (no secrets in tree or history) |
| A05 Injection | SEC-04 |
| A06 Insecure design | SEC-02 |
| A07 Authentication | not applicable |
| A08 Data integrity | SEC-05 |
| A09 Logging | not applicable for the repo; see SEC-03 for personal data in history |
| A10 Exceptional conditions | checked, no finding (404/405 bodies are empty) |

## Findings

### SEC-01 · low · API8/A02 No security headers
The repo has no `_headers` file. Locally, the response carried no Content-Security-Policy, X-Content-Type-Options, frame-ancestors/X-Frame-Options, Referrer-Policy, HSTS or Permissions-Policy. As a result the page can be framed, and nothing backs up SEC-04. Cloudflare production may add some of these; this was not verified.
**Abuse-case test:** `GET /` returns a CSP with `frame-ancestors 'none'`, `nosniff`, a Referrer-Policy and HSTS over HTTPS, and a cross-origin iframe of the page is refused.

### SEC-02 · low · A06 The people-free photo rule is only partly met
The 10 photos show no faces or bodies. However, `wall-01.jpg` shows a partly legible name badge belonging to the site author, and `wall-02.jpg` shows the surroundings of the venue. EXIF data is clean.
**Abuse-case test:** every published image passes a check for faces and badge or name text, or is explicitly marked as approved.

### SEC-03 · low · A04/A09 Personal email addresses in git history
The commit author fields contain a private address and an employer address (redacted here). Because the repo is public, they are exposed permanently.
**Abuse-case test:** `git log --all --format='%ae %ce' | sort -u` shows only `noreply` addresses for new commits.

### SEC-04 · low · A05 Liquid output is not auto-escaped
In `src/index.liquid` and `default.liquid`, data from YAML and Markdown is output raw. The only exceptions are `alt` and URL titles. `href="{{ d.link }}"` would also accept a `javascript:` URL. No payload exists today, so this is exploitable only through a merged malicious PR.
**Abuse-case test:** a PR that puts `<img src=x onerror=alert(1)>` or `javascript:` into the data either fails the build or check, or is rendered encoded.

### SEC-05 · low · A03/A08 Supply chain and repo hygiene
- wrangler is not pinned in `package.json`.
- `.wrangler/` is not listed in `.gitignore`.
- There is no Dependabot or CI audit.
- `engines` is `>=18`, which is end-of-life, while `.nvmrc` says 22.

**Abuse-case test:**
- After `npx wrangler dev`, `git status` is clean.
- The build uses a pinned wrangler.
- A new high-severity `npm audit` finding fails a check.

## Tool triage
- **npm audit:** 0 vulnerabilities.
- **Secret scan** (tree and full history): no credentials. Its only confirmed hits were the 2 author emails, which are SEC-03; the `noreply@anthropic.com` co-author trailer was a false positive.
- **EXIF/GPS/XMP/ICC check** of all 20 JPGs (10 in `src/`, 10 in `_site/`): clean.
- **HTML review:** no scripts, forms, iframes, third-party resources, http links or `target=_blank`.
- **Discussion templates:** match the moderation rules.

## Not tested
- Cloudflare production: headers, TLS/HSTS, WAF/bot rules and the wrangler version used in builds.
- GitHub settings: the ruleset, Discussions moderation, secret scanning, push protection, Dependabot and 2FA.
- DNS: DNSSEC, CAA, SPF, DKIM and DMARC.
- Consent of photo subjects.

## Decisions

| Finding | Decision | Owner | Note |
|---|---|---|---|
| SEC-01 | fix | maintainers | `src/_headers` with CSP, nosniff, X-Frame-Options, Referrer-Policy, HSTS, Permissions-Policy; guarded by `scripts/security-check.mjs` |
| SEC-02 | accept the risk | Annegret | The badge belongs to the site author, who consents. New photos still follow the people-free rule. |
| SEC-03 | fix going forward | Annegret | Turn on GitHub email privacy and push protection for emails; history is not rewritten. |
| SEC-04 | fix | maintainers | Liquid escapes all output by default, Markdown raw HTML is disabled, and `link` only allows `https://`; guarded by `scripts/security-check.mjs` |
| SEC-05 | fix | maintainers | wrangler pinned, Node 22 required, `.wrangler/` ignored, Dependabot weekly; guarded by `scripts/security-check.mjs` |

A re-test by a new reviewer is not required, because no critical or high finding was fixed. The fix PR shows the check failing on the old code and passing on the new code. Cloudflare production headers still need a check after deploy.
