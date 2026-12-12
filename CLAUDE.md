@AGENTS.md

# LEAZE web (public repo, GitHub Pages static export)

- This repo and its built site are public. Never commit secrets, .env files, or planning/security docs.
- NEXT_PUBLIC_* values are baked into public JS: only the API address (NEXT_PUBLIC_API_URL) goes there.
- The API lives in the private leaze-api repo (Cloudflare Worker). No server code here: no API routes, no Server Actions.
- Never render user content with dangerouslySetInnerHTML.
- If the API origin changes, the CSP connect-src in app/layout.tsx follows NEXT_PUBLIC_API_URL automatically; rebuild to apply.
