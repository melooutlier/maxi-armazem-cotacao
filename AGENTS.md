<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture
- Public welcome-page visuals use shared semantic theme tokens and the shared Button component; media imports use asset pointers to keep branding consistent and binaries out of the repository.
- Keep shared inspection state in Lovable Cloud `visits` and `visit_items` tables, visible only to signed-in staff so the team can coordinate without exposing records publicly.
- Use TanStack server functions for username authentication, with server-only privileged lookup and the existing Auth hash verifier; shared schemas reject transformed or overlong credentials before session creation.
- Keep the atomic first-administrator database claim and provider throttling; do not replace either with client checks or in-memory state.
- First-admin setup is off unless server env ALLOW_FIRST_ADMIN_SETUP="true"; login status returns only a boolean. Why: an open bootstrap lets any visitor become admin and counts leak role data.
- has_role/is_staff answer only for auth.uid() (or service_role) and are not executable by anon. Why: prevents probing other accounts' roles.

- Product image optimization uses deterministic Canvas processing in `product-image-optimizer.ts`, never generative APIs; ambiguous borders fail safely to protect packaging details.
- Image jobs and leases persist in Cloud; admin-only RPCs claim small batches, finalize URLs atomically and restore only unchanged references, preserving originals and unrelated product fields.
- `ImageOptimizationPanel` processes only while mounted, resumes saved queues explicitly and uses a private admin broadcast for progress; full runs require an approved successful pilot.
- Keep workspace zone, client-detail, catalogue-price and order-visit fields in Cloud migrations and regenerate types; this keeps existing screens aligned with the live schema.

- Workspace presentation uses the app-* semantic tokens and shared app surface utilities; preserve existing catalogue, route, client and order actions while matching the approved reference. Why: visual changes must not replace operational data or permissions.
- Product administration cards show their existing edit, activation and deletion actions directly; the shared create/edit form labels its price input visibly. Why: essential management controls must not depend on opening an extra settings panel.
