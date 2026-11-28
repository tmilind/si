# SourceIntellect

Astro static site for sourceintellect.com.

- `npm run dev` - local dev server
- `npm run build` - build to `dist/`
- `npm test` - unit tests
- `npm run test:dist` - build, then test the built output
- `npm run deploy` - build and deploy to Firebase Hosting

## Contact form

The contact form posts to Web3Forms and needs `PUBLIC_WEB3FORMS_KEY`. Get a key at web3forms.com (created with the hello@sourceintellect.com mailbox), then put it in `.env` locally (see `.env.example`) and set it in the deploy environment. Without it the build warns and the form will not deliver.

## Publishing

Add `YYYY-MM-DD-slug.md` to `src/content/notes/` or `src/content/posts/` with this frontmatter:

```yaml
# note (source is optional)
date: 2026-11-07
source: { title: Thing you're reacting to, url: https://example.com/article }
draft: false

# post
title: Post title
date: 2026-11-07
summary: One-sentence summary.
draft: false
```

- Each post gets a share image for LinkedIn and X (`public/og/posts/<slug>.png`: logo, title, dot field). `npm run og` makes them; `deploy` and `verify` run it, so commit the new image with the post. Notes use the site card `public/og.png`.
- Note images must live in `public/` and be referenced with absolute paths (`/images/…`).
- Slugs (the filename minus the date prefix) must be unique across all notes and across all posts.

Drafts (`draft: true`) are excluded from the deploy build by default. `SI_INCLUDE_DRAFTS=1 npm run dev` is the only way to preview them. To publish, set `draft: false` (or remove the field).

### Publishing a post from `~/git/blogs`

Posts are written and reviewed in `~/git/blogs` (`posts/<slug>/post.md`). That review does not replace this repo's lint, so run both. To bring a finished post here:

1. Copy `~/git/blogs/posts/<slug>/post.md` to `src/content/posts/YYYY-MM-DD-<slug>.md`.
2. Replace the frontmatter with this site's fields: `title`, `date` (publish date), `summary` (1–2 sentences; the blogs `subtitle` is a good start) and `draft: true`. Drop the blogs-only fields (`status`, `subtitle`, `tags`, `research`, …).
3. Copy images from `posts/<slug>/assets/` to `public/images/<slug>/` and rewrite their paths to `/images/<slug>/<file>.png`.
4. Run `npm run lint:content` and fix any failures. It requires 600+ words and a `summary`.
5. Preview with `SI_INCLUDE_DRAFTS=1 npm run dev`, then run `npm run verify`.
6. Set `draft: false`, run `npm run deploy`, and commit and push.
7. In `~/git/blogs`, record the live URL: `python3 scripts/set_meta.py <slug> published_url=<url> status=published && python3 scripts/board.py`.
8. Announce it on X and on the SourceIntellect LinkedIn page, with the post URL in each:
   - **X** (280 characters; links count as 23): one or two plain sentences with the claim, then the link. See [assets/x/README.md](assets/x/README.md).
   - **LinkedIn**: a short paragraph, 3–5 sentences, saying the problem, what the post found and who it is for, then the link. Same voice as the site: no hype, hashtags or emoji.

   Claude drafts both and can post through Claude in Chrome from the logged-in accounts, but only after the author approves the exact text of each.

### Content standard

The full standard and human checklist are in [docs/content-standard.md](docs/content-standard.md); `npm run lint:content` enforces the checkable parts and runs inside `npm run verify` and `npm run deploy`.

The stream shows a note in full, so a click must never show "the same thing again". Depth lives in posts.

- A **note** reacts to something external: 2–5 sentences, and it must carry a `source` link. It says what we think about the thing linked.
- A **post** is our own analysis: a title, a 1–2 sentence `summary` (what the stream shows), and 600+ words that go materially beyond the summary — the problem, why it matters, what we found or recommend, at least one concrete example (code, a table, a worked case). Anything that is our own thinking becomes a post, never a note.

## Deploy

See [docs/deploy.md](docs/deploy.md).
