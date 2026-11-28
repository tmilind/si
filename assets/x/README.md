# X (x.com) profile kit

Regenerate the images with `node scripts/social-assets.mjs`. The header uses the same dot field, colours and teal accent as the LinkedIn cover. The avatar is the same mark as LinkedIn.

## Images

| File | Use | Notes |
|---|---|---|
| `avatar-400.png` | Profile photo | X crops it to a circle; the mark sits inside it |
| `header-1500x500.png` | Header | Left third is empty because the avatar covers the bottom-left. The teal dot sits at mid-height, inside the mobile crop |

## Profile fields

| Field | Value | Limit |
|---|---|---|
| Name | SourceIntellect | 50 |
| Handle | `@sourceintellect` (exactly 15 characters, the maximum). Fallbacks: `@sourceintel`, `@sourceintel_ai` | 15 |
| Bio | Notes on where AI is going: retrieval, evals, agents and the research behind them. Plain explanations, sources checked. | 160 (this is 119) |
| Website | https://sourceintellect.com | |
| Location | Leave blank | |

## Pinned post

> SourceIntellect writes about where AI is going, for the engineers building with it.
>
> Posts are our own analysis with worked examples. Notes are short takes on what others publish. Every claim links to its source.
>
> Start here: https://sourceintellect.com

## Launch posts (one a day, from existing posts)

1. Chunking
   > Most retrieval problems start before the embedding model. How you split documents decides what retrieval can ever find.
   >
   > Split on structure, carry the heading path into each chunk, and measure retrieval on its own.
   >
   > https://sourceintellect.com/posts/chunking-sets-the-ceiling/

2. Tables
   > In long-document retrieval, answers that live in tables break first, and they break plausibly: ask for the 2024 figure and get 2023's.
   >
   > Why naive chunking does this, how to measure it, and what to change before you touch the embedding model.
   >
   > https://sourceintellect.com/posts/tables-break-first/

3. Weight-space programming
   > A language model reads a network's raw weights and writes new ones, with no gradient step.
   >
   > The early results on small networks are striking and mostly unreplicated. What was shown, and how we would treat it.
   >
   > https://sourceintellect.com/posts/weight-space-programming/

X shortens every link to 23 characters, so each post fits in 280 (longest is about 266).

## Habits

- Every new site post gets one X post: the claim in one or two plain sentences, then the link. Same voice as the site: no hype, no hashtags, no emoji.
- A note from the site can go up as a reply or quote of the source's own post on X, if it has one.
- Each post shows the site's OG image (`public/og.png`) as its link card.

## After the account exists

- Add `<meta name="twitter:site" content="@<handle>">` to `src/layouts/Base.astro`, next to the `twitter:card` tag.
- Add the X link to the site footer and the About page.
