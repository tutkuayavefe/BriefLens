# BriefLens

[Open BriefLens](https://tutkuayavefe.github.io/BriefLens/) and enter a LinkedIn member URL. No installation or LinkedIn session needed. The legacy ZIP is obsolete.

The browser sends the normalized URL to Microlink for public metadata and the slug to Wikidata for exact P6634 matches. No cookies are included. Results depend on public coverage and provider limits. This is not a full LinkedIn history or activity export. Short excerpts from profiles and pasted text are sent to Google Translate for automatic language detection and Turkish translation. The unauthenticated translation endpoint may rate-limit or change.

Run node test.cjs and serve this directory as a static site.


## Tech Stack

- **Frontend:** HTML5, CSS3 (responsive layout and print styles), and vanilla JavaScript (ES6+). No frontend framework or build step.
- **Browser APIs:** DOM, Fetch API, URL/URLSearchParams, Clipboard API, and browser printing/PDF export.
- **Summary logic:** Client-side JavaScript for profile URL validation, text parsing, and rule-based summaries.
- **External services:** Microlink API for public page metadata, Wikidata API for structured public profile information, and Google Translate's unauthenticated endpoint for language detection and Turkish translation.
- **Testing:** Node.js with built-in `node:assert/strict` and `node:fs` (`test.cjs`).
- **Deployment:** GitHub Pages (static hosting; no custom backend or database).
