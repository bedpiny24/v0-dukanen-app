# Dukanen Marketplace Upgrade Audit

**Branch:** `feature/dukanen-marketplace-upgrade`  
**Base:** `main`  
**Status:** Discovery and implementation planning; no production code or database changes in this commit.

## Reference inspection status

The requested reference, https://doukan.online, returned an access error during inspection. Its pages, navigation, listing flows, and account features could not be verified. Do not treat features from other marketplaces as evidence of what Doukan provides. Complete the reference comparison when a reachable URL, screenshots, or a screen recording is available.

## Confirmed Dukanen code gaps

These findings are based on the current `main` branch source inspected during this audit.

1. **Conversation inbox is not hydrated.** `lib/store.tsx` initializes `conversations` to an immutable empty array. The chat inbox reads that value, so persisted Supabase conversations are not loaded into the inbox.
2. **Favorites are not restored from Supabase.** The app reads localStorage, and writes favorite changes to Supabase, but the inspected provider does not load the signed-in user's existing favorite IDs through the existing `fetchFavorites` service.
3. **Listing image flow is single-image.** `app/sell/page.tsx` selects and uploads one image. The store's product shape and create flow use one `image` / `image_url`, despite the database schema supporting an `images_json` field.
4. **Trending is recency, not engagement.** The client-side `getTrendingProducts` sorts listings created in the last seven days. It does not rank using views or other engagement signals.
5. **Pagination requires a separate pass.** The current repository documentation indicates pagination integration remains incomplete; verify each listing/search route before implementing.

## Existing foundations to preserve

- Supabase Auth and current session handling.
- Existing profile, product, favorites, conversations, and messages tables and their RLS policies.
- Existing product `image_url` field and the optional `images_json` JSONB field.
- Existing seller, admin, category, search, listing, and messaging routes.
- Current production branch and deployment configuration.

## Implementation plan (after reference verification)

### P0 — reliability and parity foundations
- Hydrate conversations from the existing conversation/message tables and existing RLS; include counterpart and product context, last-message preview/time, and unread state only where the schema supports it.
- Restore favorites from Supabase on authenticated session changes; retain local persistence only as a clearly scoped unauthenticated/cache fallback. Reconcile writes and errors without silently losing state.
- Add backward-compatible multi-image listing support using the existing `images_json` column, retaining `image_url` as the cover/legacy fallback. Do not run schema migrations unless a verified missing capability makes one necessary and the user separately approves it.
- Add server-side pagination to product discovery/search using stable ordering and existing filters.
- Replace the misleading recency-only “trending” label with a verified engagement-based ranking if existing view data is reliable; otherwise label it “Recently added” until event tracking is verified.

### P1 — marketplace experience
- Implement reference-verified homepage sections, category navigation, listing cards/detail gallery, search/filter/sort, location selection, and responsive mobile layouts.
- Seller profile/storefront and listing management improvements.
- Buyer-seller messaging usability, favorites, sharing, and relevant recommendations.
- Preserve English/Arabic and right-to-left layout behavior.

### P2 — trust, moderation, and South Sudan localization
- Verified seller presentation, ratings/reviews, reporting, moderation, and admin workflows only where the existing schema and authorization support them.
- SSP display and any USD conversion only with an explicit, maintained exchange-rate source; never hardcode a live rate.
- South Sudan city/neighborhood coverage and low-bandwidth/mobile performance.

## Non-negotiable safeguards

- No changes to Supabase Auth providers, callbacks, session middleware, user IDs, or credential handling.
- No destructive SQL, table drops/renames, RLS weakening, or production database writes.
- No service-role key in client code or committed files.
- No direct push to `main`, no production deployment, and no automatic merge.
- Keep changes additive and backward-compatible; retain `image_url` for older listings.
- Run lint, type-check/build, and relevant tests before proposing a pull request. Document any checks that cannot be run.

## Next acceptance gate

Before claiming full Doukan parity, obtain a reachable reference or visual evidence for its homepage, category/search results, listing details, create-listing flow, seller profile, favorites, messaging, and account/admin experiences. Map each observed feature to an existing Dukanen route/component and mark it implemented, partial, missing, or not applicable.

## Phase 1 implementation (branch only)

Implemented on `feature/dukanen-marketplace-upgrade`: 
- Hydrate favorites from the authenticated user's Supabase `favorites` rows and persist the refreshed local cache.
- Hydrate the inbox from conversations, related listing data, counterpart profiles, and unread-message counts. The query avoids relying on a non-existent `profiles!user_id` relationship.
- Support up to 10 listing photos in the sell flow, store their URLs in the existing `products.images_json` JSONB column, retain `image_url` as the cover/backward-compatible field, and display a thumbnail gallery on listing details.
- Rank recent trending listings by recorded `views`, using recency as the tie-breaker.
- Add incremental 20-item listing display on the home page and filtered results.

Safety: no SQL migration, database mutation, auth changes, production deployment, or merge was performed. Existing table and RLS definitions were not changed.

Validation status: source files and branch comparison were checked. A full local TypeScript/lint/test/build run has not yet been performed in this environment. Vercel reported a pending check at the time of review; treat the branch as unverified until the preview build completes and is reviewed.
## Preview verification update

- Vercel produced a `READY` preview for commit `b8d21ea` and the `/`, `/sell`, `/chat`, `/favorites`, and `/login` routes returned HTTP 200 when checked. This confirms deployment and route availability, not authenticated Supabase workflows.
- Inspection of `next.config.mjs` showed TypeScript build errors were explicitly ignored. That setting has now been removed in commit `2907e115`, so the next preview build must pass the normal Next.js TypeScript validation rather than silently skipping it.
- The preview for `2907e115` was still `BUILDING` at the last status check. Its result must be reviewed before treating Phase 1 as fully validated.
- The build emitted a pre-existing Next.js warning that the `middleware` convention is deprecated in favor of `proxy`; this was not changed as part of Phase 1.

## Phase 2 functional review

### Code-path checks completed
- **Favorites:** verified that authenticated-user hydration reads favorite product IDs from the existing Supabase table and refreshes the local cache. End-to-end persistence and cross-session behavior still require a test account.
- **Inbox:** verified conversation hydration and product/counterpart context mapping. The unread-count query relies on existing `messages.is_read` and `messages.sender_id` columns; this repository does not include an authoritative schema snapshot, so the exact live schema and RLS behavior remain unverified.
- **Messaging:** verified the chat room loads messages, subscribes to inserts, inserts outgoing messages, and updates the conversation preview fields. The current chat-room code does not mark incoming messages as read; changing that requires confirming the live update policy/RLS first.
- **Multiple photos:** verified the sell form accepts up to 10 validated files and uploads them to the existing `product-images` bucket before saving URLs in `images_json`. A live upload test is still required; no storage policy or bucket setting was changed.
- **Listing views:** found a read-modify-write counter update that could lose concurrent increments. Updated the detail page to call the existing `increment_product_views` RPC helper and guard against duplicate tracking during the same mounted page visit. The RPC's existence and execution permissions still need confirmation against the live database.
- **Sign-out cleanup:** fixed the provider to clear in-memory conversations when signing out, matching the existing profile/favorites cleanup.

### Phase 2 validation boundary
The Vercel preview build validates compilation and route rendering, but cannot prove authenticated Supabase reads/writes, Storage permissions, realtime delivery, or RLS behavior. Those checks must be run with a dedicated test account and controlled test listings/conversations. Do not use real buyer/seller data for destructive tests. No production database schema, RLS policy, Storage policy, authentication configuration, or production deployment was changed.
