# BriefLens

[Open BriefLens](https://tutkuayavefe.github.io/BriefLens/) · Turkish interface, Turkish / English / German section detection.

Paste profile text or load the extension folder unpacked in Chrome developer mode, refresh the site and submit a LinkedIn member URL. The extension opens a background tab for the profile and recent activity. Visits may be visible. Use only with permission and in accordance with LinkedIn terms. This is an independent project.

Local extractive summaries select short excerpts from visible sections. No external model, database or API key. The extension passes the result to the hosted page in memory. Private, collapsed and unloaded data are excluded. Site markup changes, login requirements and lazy loading can affect results. Check the expandable sources before relying on excerpts.

Run `node test.cjs` from the repository root. Serve the root as static files for manual mode. The extension bridge is scoped to the production Pages path.
