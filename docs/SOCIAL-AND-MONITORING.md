# Social publishing and website monitoring

`/social` and `/monitoring` require a signed-in agency owner or agency admin. Social work is assigned to the tenant's first agency workspace and is labeled with that workspace's name. Integration credentials are encrypted in the existing tenant settings store.

## Social publishing

1. Install the migration `20261210200000_social_operations.sql` in the intended environment.
2. In **Settings → Facebook Pages**, enter the exact Page ID, a supported Graph API version (for example, `v27.0`), and a Page access token for that Page. Analytics requires access to read the Page's published posts and engagement. Facebook publishing requires the app and Page to grant `pages_manage_posts`; refer to Meta's Page permission documentation for the app's authorization model.
3. For an authorized publishing rollout, enable publishing for the Page in Settings, configure `CRON_SECRET` in Vercel, and set `SOCIAL_PUBLISH_ENABLED=true` in the intended environment. The Vercel project must support a five-minute cron interval. Start with a dedicated test Page.
4. Compose a caption with either an optional HTTPS link or a single public HTTPS photo with alternative text. Save the draft, submit it for review, then approve it for the displayed Page. Schedule a local date and time or queue it for the next run. The calendar displays UTC.
5. Check the calendar and post queue for the publishing result. An unreconciled provider response is held out of future worker runs. Search the Facebook Page and enter the verified post ID to reconcile a published result. If the result is still uncertain, leave it for investigation.

Post performance covers the latest 50 posts returned in the selected 7-, 30-, or 90-day window. Reactions, comments, and shares are shown when Facebook reports them. The CSV uses the same scoped data. Media libraries, Reels, Stories, and additional social networks are future channel work.

## Monitoring connections

Add the appropriate target and read credential in **Settings → Platform Config**.

| Provider | Target and credential | Dashboard data |
| --- | --- | --- |
| Vercel | Project ID, team ID if applicable, and a team-scoped API token | Latest ten deployments, environment, build state, and deployment links |
| Supabase health | Project ref and Management API token with project health read access | Database, REST API, Auth, and Storage health |
| GitHub Actions | Repository, optional branch, and token with Actions read access | Latest ten workflow runs and conclusions |
| Sentry | Organization and project slugs with an issue read token | Recent unresolved issue IDs, event counts, and source links |
| UptimeRobot | Comma-separated monitor IDs and a read-only or monitor-specific key | Current monitor status and 30-day uptime when available |

Monitoring refreshes from the configured providers on demand. Provider outages or permission failures appear on the corresponding panel. The first release uses provider history, including UptimeRobot's 30-day ratios. It does not change alerts or write to monitored services.
