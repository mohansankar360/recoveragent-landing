import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import matter from "gray-matter";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const officialRepo = /^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)mohansankar360\/recoveragent-landing(?:\.git)?\/?$/i;
const site = "https://www.recoveragent.ai";
const fields = ["slug", "title", "seoTitle", "description", "body"];

export function reviewDraft(source) {
  if (Buffer.byteLength(source) > 128_000) throw new Error("Draft exceeds 128 KB.");
  const draft = JSON.parse(source);
  if (!draft || Array.isArray(draft) || typeof draft !== "object" ||
      Object.keys(draft).length !== fields.length ||
      fields.some(key => typeof draft[key] !== "string" || !draft[key].trim())) {
    throw new Error("Draft must contain exactly slug, title, seoTitle, description and body as non-empty strings.");
  }
  for (const key of fields) draft[key] = draft[key].replace(/\r\n?/g, "\n").trim();
  if (!slugPattern.test(draft.slug) || draft.slug.length > 100) throw new Error("Invalid slug.");
  for (const [key, max] of [["title", 160], ["seoTitle", 100], ["description", 220]]) {
    if (draft[key].length > max || /[\n<>\x00-\x1f]/.test(draft[key])) throw new Error("Invalid " + key + ".");
  }
  if (/^(---\s*$|#\s)/.test(draft.body.split("\n", 1)[0])) {
    throw new Error("Start body with article copy, not frontmatter or a duplicate H1.");
  }
  // Bind the approval to exactly the article and metadata shown at review.
  const canonical = JSON.stringify(Object.fromEntries(fields.map(key => [key, draft[key]])));
  return { draft, digest: createHash("sha256").update(canonical).digest("hex") };
}

export function promote({ draft, digest }, approvedDigest, dir, date = new Date()) {
  if (!/^[0-9a-f]{64}$/.test(approvedDigest ?? "") || digest !== approvedDigest) {
    throw new Error("Approval fingerprint missing or stale. Review the exact revised draft again.");
  }
  mkdirSync(dir, { recursive: true });
  const filename = draft.slug + ".md";
  const target = path.join(dir, filename);
  const existing = readdirSync(dir).filter(name => name.endsWith(".md"));
  for (const name of existing) {
    const { data } = matter(readFileSync(path.join(dir, name), "utf8"));
    if (data.slug !== draft.slug && name !== filename) continue;
    if (name === filename && data.status === "published" && data.approvedDraft === digest) {
      const saved = matter(readFileSync(target, "utf8"));
      if (saved.content.trim() === draft.body &&
          ["slug", "title", "seoTitle", "description"].every(key => saved.data[key] === draft[key])) {
        return { target, alreadyPresent: true };
      }
    }
    throw new Error("Slug already exists; this command will not overwrite a post.");
  }
  const { body, ...meta } = draft;
  const publishedAt = date.toISOString().slice(0, 10);
  writeFileSync(target, matter.stringify("\n" + body + "\n", {
    ...meta, publishedAt, status: "published", approvedDraft: digest,
  }), { encoding: "utf8", flag: "wx" });
  return { target, alreadyPresent: false };
}

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
export async function verifyLive(slug) {
  if (!slugPattern.test(slug)) throw new Error("Invalid slug.");
  const route = "/blog/" + slug;
  for (const page of [route, "/blog", "/sitemap.xml"]) {
    const result = await fetch(site + page, { signal: AbortSignal.timeout(12000) });
    const html = await result.text();
    const expected = page === "/blog" ? 'href="' + route + '"' : site + route;
    if (!result.ok || !html.includes(expected)) throw new Error("Not verified live at " + page + ".");
  }
  console.log("Verified article, blog index and sitemap: " + site + route);
}

async function main() {
  const [action, input, flag, approval, ...extra] = process.argv.slice(2);
  if (action === "verify" && input && !flag) return verifyLive(input);
  if (!input || extra.length || !["review", "stage", "publish"].includes(action) ||
      (action === "review" ? !!flag : flag !== "--approved-sha" || !approval)) {
    throw new Error("Usage: review <draft.json> | stage/publish <draft.json> --approved-sha <fingerprint> | verify <slug>");
  }
  const pkg = reviewDraft(readFileSync(input, "utf8"));
  if (action === "review") {
    console.log(JSON.stringify({ ...pkg.draft, approvalFingerprint: pkg.digest }, null, 2));
    return;
  }
  if (approval !== pkg.digest) throw new Error("Approval fingerprint missing or stale. Review the exact revised draft again.");
  const dir = path.join(process.cwd(), "content", "blog");
  if (action === "publish") {
    if (git("status", "--porcelain") || git("branch", "--show-current") !== "main") {
      throw new Error("Publish requires a clean main checkout. Use a separate checkout; do not stash unrelated work.");
    }
    if (!officialRepo.test(git("remote", "get-url", "--push", "origin")) ||
        !officialRepo.test(git("remote", "get-url", "origin"))) {
      throw new Error("Origin is not the Recover Agent landing repository.");
    }
    git("fetch", "origin", "main");
    if (git("rev-parse", "HEAD") !== git("rev-parse", "FETCH_HEAD")) {
      throw new Error("Local main must match origin/main before publishing. Rejected pushes are never retried automatically.");
    }
    if (!process.env.npm_execpath) throw new Error("Run through npm run blog:publish.");
  }
  const post = promote(pkg, approval, dir);
  console.log(post.alreadyPresent ? "Exact approved article already present." : "Staged " + post.target);
  if (action === "stage") return;
  if (!post.alreadyPresent) {
    const stagedBytes = readFileSync(post.target);
    execFileSync(process.execPath, [process.env.npm_execpath, "run", "build"], { stdio: "inherit" });
    if (!readFileSync(post.target).equals(stagedBytes)) throw new Error("Article changed during build; nothing pushed.");
    const relative = path.relative(process.cwd(), post.target);
    git("add", "--", relative);
    git("commit", "-m", "Publish blog: " + pkg.draft.slug, "--", relative);
    git("push", "origin", "HEAD:refs/heads/main");
    console.log("Pushed " + git("rev-parse", "HEAD") + "; deployment not yet verified.");
  }
  try { await verifyLive(pkg.draft.slug); } catch (error) {
    console.error(error.message + " Verify after deployment; do not create a duplicate commit.");
    process.exitCode = 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
