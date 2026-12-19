<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->
- AI Advisor scores are deterministic rules in src/lib/advisor/score.ts; the model only writes wording from supplied real figures — keeps picks reproducible and free of invented data.
- The phone app in expo/ reaches data only through operations declared with apiHandlers under src/routes/api/public/ and its generated client (expo/lib/api.gen.ts), never direct database calls — installed builds depend on those schemas staying stable.
