# Project memory

## Product intent & audience

- "Yến Minh Nhiên" storefront (Vietnamese-language e-commerce/content site) built with Vite + React.
- Features: product catalog, promotions, blog posts, admin panel, chat assistant — all backed by a Supabase database.
- Audience: Vietnamese-speaking shoppers; site copy is in Vietnamese.

## Brand personality & voice

- Storefront brand voice is Vietnamese and customer-facing; assistant should keep UI text consistent with existing Vietnamese copy.

## Visual design & UX direction

- No explicit design system captured yet; derive future styling from existing components when editing.
- Expect responsive storefront layout with an embedded chat assistant.

## Decisions, constraints & rationale

- App requires Supabase URL + anon key from env (`VITE_SUPABASE_URL` / anon key); missing env at dev-server startup caused an uncaught crash and blank preview.
- Fix applied: client now has a built-in fallback for the Supabase URL/anon key so startup never crashes if `.env` is loaded late or missing. Fallback uses only the public anon key (already exposed in every visitor's browser); no service-role key or secret is embedded.
- Auth/RLS: admin features and data writes are protected by the database's own rules (RLS), not by client-side secrecy of the anon key.
- Env vars are read once at dev-server start; after adding/changing `.env`, the dev server must restart to pick them up.
- Crash-at-startup pattern to avoid: any module-level code that throws on missing config will blank the entire app since it runs before render. Prefer resilient defaults or lazy config resolution.

## Open questions & assumptions

- Assumption: the built-in fallback is temporary hardening; long-term plan for env/config management is undecided.
- Not yet known: deployment target, whether the fallback should be stripped for production builds, or if there are other environment-dependent services beyond Supabase.