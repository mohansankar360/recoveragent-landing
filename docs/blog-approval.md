# Recover Agent: approve a draft, then publish it

The draft stays in the private review conversation (or in a private local JSON file), never in a public PR or the website repository. This repository's existing Next.js blog turns approved Markdown into an article, listing entry and sitemap entry. No new service, database or public publish endpoint is required.

## Approval in Dot

1. Dot prepares the exact draft as a JSON file outside this Git checkout. It contains five strings: `slug`, `title`, `seoTitle`, `description`, and `body` (Markdown without a repeated H1).
2. Dot runs the review command and shows that revision in private. A clear reply approving that specific revision to publish is the authorization. An ambiguous reply, a request for edits, or a positive comment without clear publish intent is not approval. Any content or metadata edit needs a new review. The fingerprint detects a mismatch; it is not an identity credential. The trusted operator must verify who approved the private draft.
3. With a write-enabled checkout available, Dot runs the publish command on the same file and fingerprint. This leaves unrelated branches and worktrees alone, refuses a dirty or diverged main, adds only the intended Markdown file, builds the site, and pushes a normal fast-forward commit to the Recover Agent landing repo. If direct writes are blocked by branch policy, leave the approved content on a proper review branch instead; do not bypass policy.
4. A pushed commit is not proof of deployment. Once the production integration has deployed it, run verify. Only report it live after the article, listing, and sitemap checks succeed.

```powershell
# In a clean, up-to-date main checkout of recoveragent-landing with Git write access.
npm ci
npm run blog:publish -- review "E:\Private drafts\approved-article.json"

# After the owner has approved the exact reviewed revision:
npm run blog:publish -- publish "E:\Private drafts\approved-article.json" --approved-sha <64-character-fingerprint>

# If production has not finished deploying:
npm run blog:publish -- verify <slug>
```

On Windows PowerShell, replace the angle-bracket placeholders with actual values before running. Use the Git identity permitted by the production deployment project. If a push fails, check `git status`, the staged or created commit, and the branch policy before retrying. Do not force push. If a build fails, nothing is pushed and the generated file remains for inspection. For a dry run without a commit or push, use `stage` in a disposable checkout after explicit approval; never use real test drafts in production.

Existing posts are preserved. A Markdown file with explicit status other than `published` is excluded from the route, blog listing and sitemap, but this does not make the source private on GitHub. Keep all unapproved drafts outside the checkout. The routine drafting job remains review-only. Chat approval can run the publisher only when Dot can reach an authorized writable checkout; this patch alone does not give Dot remote write credentials.
