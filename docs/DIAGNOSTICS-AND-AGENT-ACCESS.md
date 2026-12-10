# Error reports and agent access

## Error reports

Open **Platform Config → Error reports** to see the latest 100 error groups for an authorized workspace. The application collects unhandled Node.js request errors through Next.js instrumentation, signed-in browser exceptions and rejections, and non-throwing server failures from the instrumented API handlers. Verified external backends can report errors with a workspace key that has only the errors:write permission.

The collector stores structured error codes, route templates, a supported framework code location when available, deployment SHA or report release, a diagnostic reference when available, timestamps, and occurrence counts. Repeated errors with the same fingerprint are grouped by UTC day. Requests, cookies, form contents, and raw error messages or stack traces are excluded. Reported route templates and error codes must be static application identifiers. Never send customer data, secrets, or request identifiers in those fields.

The migration enables server-role-only storage. Set D360_PLATFORM_DIAGNOSTICS_TENANT_ID to the UUID of the Digital360 operator tenant to reveal the unassigned platform feed to that tenant's agency owners. Other admin users can view the error feed of their own workspaces. Signed-in agency admin browser reports use the same first workspace as the existing app session. Other signed-in browser errors use the unassigned platform feed. Anonymous browser exceptions, failures before Next.js begins processing, and errors during a diagnostics database outage are outside the persistent collector. Hosting runtime logs remain available for those cases.

The collector accepts up to 60 occurrences per workspace and source per minute. The same limit applies to unassigned platform reports. Daily housekeeping runs on the next valid agent request or accepted diagnostic and trims error groups and agent-request history to 30 days. Task request IDs are kept for 90 days.

## Agent connection

1. Open **Platform Config → Agent access**, choose the exact workspace, set the minimum permissions, and issue a 7-, 30-, or 90-day key.
2. Copy the key into the agent's secret store. The key is shown once. Digital360 stores its SHA-256 digest and a short display hint.
3. Import /api/agent/openapi.json into an OpenAPI-capable client or use the HTTPS API directly. Resolve the base URL to the environment that issued the key. Send Authorization: Bearer with the key. Keep it out of URLs, model prompts, frontend bundles, and request logs.
4. Call GET /api/agent/v1/capabilities to confirm the workspace and discover the operations granted to that key. Use limit (1–50) and offset to page through list results.
5. For safe task retries, supply a UUID requestId. Retrying identical input with the same key and requestId returns the original task. A changed request returns 409. A contact outside the key's workspace returns 404. The task is visible under **Agent access → Follow-up tasks**.
6. Review recent authorized or denied operations under Agent access. Each key is limited to 120 requests per minute. Revoke keys when a connection ends. Requests already underway may finish.

| Permission | Operations |
| --- | --- |
| crm:read | Contacts, companies, deals, project inquiries, and follow-up tasks |
| operations:read | Calendar and appointment records, campaign and workflow metadata, forms, funnel pages, review ratings, and reports |
| tasks:write | Create an internal task for a contact |
| errors:read | Read the scoped error history |
| errors:write | Submit an error from a trusted backend |

The API works from persisted workspace records. App surfaces using demo data can show different results. Messaging, social publishing, payments, user access, provider credentials, and arbitrary database access are outside the API.

## MCP clients

The stateless Streamable HTTP endpoint is /api/agent/mcp. Use a client that supports bearer token authentication. The server lists only tools permitted by the supplied key and authorizes each tool call again. The following Codex configuration uses an environment variable for the key. Change the URL to the environment that issued it.

    [mcp_servers.digital360]
    url = "https://digital360.brunerdigital.com/api/agent/mcp"
    bearer_token_env_var = "DIGITAL360_AGENT_KEY"

Example JSON for POST /api/agent/v1/report-error. Use the trusted backend to authenticate the request, including when the error originates in that app's browser.

    {"app":"customer-portal","code":"InvoiceLoadFailed","route":"/invoices/[id]","release":"v1.4.0"}
