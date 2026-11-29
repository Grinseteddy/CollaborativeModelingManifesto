// Security checks from the OWASP review (reviews/manifesto-page-security.md).
// Run with `npm test`. Each check names the finding it guards.
import { execFileSync } from "node:child_process";
import { symlinkSync, cpSync, mkdtempSync, readFileSync, writeFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const failures = [];
const check = (id, ok, msg) => { if (!ok) failures.push(`${id}: ${msg}`); };

// SEC-04: build a copy of the site with hostile data and make sure nothing executable comes out.
const tmp = mkdtempSync(join(tmpdir(), "cmm-sec-"));
try {
  cpSync(join(root, "src"), join(tmp, "src"), { recursive: true });
  cpSync(join(root, "eleventy.config.js"), join(tmp, "eleventy.config.js"));
  writeFileSync(join(tmp, "package.json"), '{"type":"module"}');
  symlinkSync(join(root, "node_modules"), join(tmp, "node_modules"), "dir");
  const dataFile = join(tmp, "src/_data/manifesto.yaml");
  const data = readFileSync(dataFile, "utf8").replace(/^closing:.*(\n[ \t]+.*)*/m,
    'closing: "<img src=x onerror=alert(1)>"');
  writeFileSync(dataFile, data);
  writeFileSync(join(tmp, "src/impressions/2000-01-01-xss.md"), [
    "---",
    'title: "<script>alert(2)</script>"',
    "date: 2000-01-01",
    'conference: "<b onmouseover=alert(3)>Conf</b>"',
    'link: "javascript:alert(4)"',
    "---",
    "",
    "<script>alert(5)</script>",
    "",
  ].join("\n"));
  try {
    execFileSync(join(root, "node_modules/.bin/eleventy"), [], { cwd: tmp, stdio: "pipe" });
  } catch (e) {
    console.error(String(e.stderr || e)); process.exit(2);
  }
  const html = readFileSync(join(tmp, "_site/index.html"), "utf8");
  check("SEC-04", !/<script/i.test(html), "a <script> tag from data reached the page");
  check("SEC-04", !/<[a-z][^>]*\son\w+=/i.test(html), "an inline event handler from data reached the page");
  check("SEC-04", !/href="\s*javascript:/i.test(html), "a javascript: link from data reached the page");
  check("SEC-04", html.includes("&lt;img src=x onerror=alert(1)&gt;"), "manifesto text is not shown encoded");
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

// SEC-01: security headers are deployed with the site.
const headersFile = join(root, "_site/_headers");
check("SEC-01", existsSync(headersFile), "_site/_headers is missing (run npm run build first)");
if (existsSync(headersFile)) {
  const h = readFileSync(headersFile, "utf8");
  for (const name of ["Content-Security-Policy", "X-Content-Type-Options", "Referrer-Policy",
    "Strict-Transport-Security", "Permissions-Policy", "X-Frame-Options"]) {
    check("SEC-01", h.includes(`${name}:`), `header ${name} is missing`);
  }
  check("SEC-01", /frame-ancestors 'none'/.test(h), "CSP does not forbid framing");
}

// SEC-05: repo hygiene.
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const wrangler = pkg.devDependencies?.wrangler;
check("SEC-05", wrangler && /^\d+\.\d+\.\d+$/.test(wrangler), "wrangler is not pinned to an exact version");
check("SEC-05", /^>=\s*22/.test(pkg.engines?.node ?? ""), "engines.node does not require Node 22");
check("SEC-05", /^\.wrangler\/?$/m.test(readFileSync(join(root, ".gitignore"), "utf8")), ".wrangler/ is not ignored");
check("SEC-05", existsSync(join(root, ".github/dependabot.yml")), "Dependabot is not configured");

if (failures.length) {
  console.error(`Security check failed (${failures.length}):\n- ` + failures.join("\n- "));
  process.exit(1);
}
console.log("Security check passed.");
