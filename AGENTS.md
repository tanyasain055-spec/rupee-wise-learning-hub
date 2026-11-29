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

## Project rules
- Sample content (lessons, scams, quiz) lives in src/data/content.ts; nav items in src/data/nav.ts — extend there, not in pages.
- Money math lives in src/lib/finance.ts with tests in src/test/finance.test.ts; pages only render it.
- Shared UI (Explain with Hinglish toggle, NumberField, Stat, PageHeader) is in src/components/Explain.tsx.
- No payments or sensitive financial data collection; budget data stays in component state only.
- Private expenses are separate from the temporary Budget Planner so the existing planner remains unchanged.
- Personal records use authenticated TanStack server functions and owner-only RLS; derive ownership from middleware, never caller input.
- AccountProvider owns the single root auth listener; attachBearer supplies server-function tokens, and protected pages live under the client-gated _authenticated layout.
- Account identity changes remount page state and sign-out clears query caches so drafts and mutation results never survive into another account.
