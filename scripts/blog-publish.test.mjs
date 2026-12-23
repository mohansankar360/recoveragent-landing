import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import matter from "gray-matter";
import { promote, reviewDraft } from "./blog-publish.mjs";

const fixture = {
  slug: "approval-smoke-test", title: "Synthetic article", seoTitle: "Synthetic SEO title",
  description: "Non-public approval fixture.", body: "Example intro.\n\n## Example section\n\nA test body.",
};
const pack = (overrides = {}) => reviewDraft(JSON.stringify({ ...fixture, ...overrides }));
const date = new Date("2026-12-23T05:30:00Z");
function fixtureDir(t) {
  const dir = mkdtempSync(path.join(os.tmpdir(), "recover-blog-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}
test("review binds title, slug, description, SEO title and body", () => {
  for (const key of Object.keys(fixture)) {
    const value = key === "slug" ? "another-slug" : fixture[key] + " revised";
    assert.notEqual(pack({ [key]: value }).digest, pack().digest);
  }
  assert.equal(pack({ body: fixture.body.replaceAll("\n", "\r\n") }).digest, pack().digest);
});
test("missing or stale approval writes nothing", t => {
  const dir = fixtureDir(t);
  assert.throws(() => promote(pack(), undefined, dir), /missing or stale/);
  assert.throws(() => promote(pack({ body: "Changed article." }), pack().digest, dir), /missing or stale/);
  assert.deepEqual(readdirSync(dir), []);
});
test("valid approval writes one compatible article and resubmission is harmless", t => {
  const dir = fixtureDir(t);
  const draft = pack();
  const write = promote(draft, draft.digest, dir, date);
  assert.equal(write.alreadyPresent, false);
  const article = matter(readFileSync(write.target, "utf8"));
  assert.equal(article.data.status, "published");
  assert.equal(article.data.publishedAt, "2026-12-23");
  assert.equal(article.data.seoTitle, fixture.seoTitle);
  assert.equal(article.content.trim(), fixture.body);
  assert.equal(promote(draft, draft.digest, dir).alreadyPresent, true);
  assert.deepEqual(readdirSync(dir), ["approval-smoke-test.md"]);
});
test("duplicate slug under a different filename is not overwritten", t => {
  const dir = fixtureDir(t);
  const existing = path.join(dir, "existing-legacy.md");
  const old = matter.stringify("Old article", { slug: fixture.slug });
  writeFileSync(existing, old);
  assert.throws(() => promote(pack(), pack().digest, dir, date), /Slug already exists/);
  assert.equal(readFileSync(existing, "utf8"), old);
});
test("refuses invalid slugs, extra fields, and metadata markup", () => {
  assert.throws(() => pack({ slug: "../other-path" }), /Invalid slug/);
  assert.throws(() => pack({ title: "<b>Not a plain title</b>" }), /Invalid title/);
  assert.throws(() => pack({ status: "published" }), /exactly/);
});
