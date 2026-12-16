# BAKEWIRE Publishing Engine v1.0

New editions use `content/published-issues.json`. This public repository is **not** a private drafting environment: only publish editor-approved material here. Keep drafts and media-rights review in the private editorial workspace. Do not store credentials, access tokens or LinkedIn account data here.

1. Prepare and independently review one edition in the existing BAKEWIRE editorial process.
2. Confirm number/date/version, facts, media licenses and exact final content with the editor.
3. Append one object to `content/published-issues.json`. Keep previously published objects unchanged. Use an atomic reviewed GitHub commit/PR; do not merge until approval. Note that public branches are public.
4. Run `node --test scripts/publishing-engine.test.mjs`, then `npm run build` with the established environment configuration. Verify Cloudflare deployment and real issue/story URLs. Homepage, archive, category pages, RSS and sitemap (if indexing enabled) include new editions automatically.
5. Official LinkedIn teaser publication requires separate approval and a working authorized Posts API integration. Native newsletter remains manual; publish the separately prepared article and insert official images/videos using LinkedIn's editor.

Schema: array of objects. Issue: number (>=10), date (YYYY-MM-DD), title, intro, description, status (approved), approvedBy, approvedOn (YYYY-MM-DD), cover object (url, source, alt, credit, rights: cleared), stories array (>=3). Story: unique slug (ASCII lowercase hyphen-separated), title, summary, category (Marketingas, Technologijos, AI, Verslas), bonus (boolean), paragraphs (plain-text array; no raw HTML), take, sources array of {url,label}, factCheck (verified), image object matching cover structure and/or video {platform: youtube or vimeo, id, url, title, rights: official-embed}. If no image or video, explicitly document visualException. URLs must be HTTPS. Image rights and factual labels are human attestations, not automatic verification; inspect external links and assets independently. The code rejects invalid or duplicate IDs/dates and unresolved statuses, but cannot prove truth, copyright clearance or semantic novelty.

The initial file is empty. Existing issues 1–9 remain published using their original URLs. No content is published merely by installing the engine.
