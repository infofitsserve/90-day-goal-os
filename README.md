# 90-Day Goal OS

Offline-first 90-day goal planner (KRA/KPI, milestones, actions, habits, reviews, journal, local AI coach) with **optional** Supabase cloud sync and GitHub Pages hosting.

## Files
| Path | Purpose |
|---|---|
| `index.html` | The app (works standalone, offline) |
| `sync.js` | Optional Supabase sync (email magic-link sign-in) |
| `config.js` | Supabase URL + publishable key (blank = offline only) |
| `supabase/migrations/` | Database schema, RLS policies, admin summary function |
| `.github/workflows/pages.yml` | Deploys to GitHub Pages on push to `main` |
| `90-day-goal-os.xlsx` | Excel companion tracker |

## Connect Supabase
1. Run `supabase/migrations/20261128000000_init_goal_os.sql` on your project (SQL editor, or `supabase db push`).
2. Auth → URL Configuration: set Site URL to your GitHub Pages URL (`https://<user>.github.io/<repo>/`) and add it to Redirect URLs.
3. Put the project URL and **publishable/anon** key in `config.js`. Never commit a service_role key.
4. Optional admin dashboard: after signing in once, run in SQL editor  
   `insert into public.app_admins (user_id) select id from auth.users where email = 'you@example.com';`

## Publish on GitHub
```bash
git init -b main && git add . && git commit -m "Initial commit"
gh repo create 90-day-goal-os --public --source=. --push
```
Then Settings → Pages → Source: **GitHub Actions**.

## Data model
- `planner_state` – one JSON document per user, owner-only via RLS
- `planner_events` – session/usage events, owner insert/read only
- `app_admins` + `admin_usage_summary()` – aggregate-only counts, admins only
