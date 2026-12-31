# Open Skill Nepal corporate website

This app is independent of the school and Future Ready applications. The preview uses Node 24 or later, Next.js and a separate SQLite inbox. It does not require an AWS login, a school account or live credentials.

## Run the isolated preview

- Install dependencies in this directory with `npm ci`.
- Build with `npm run build -- --webpack`. Set `OSN_CORPORATE_FORM_ORIGIN=http://127.0.0.1:3071` and start with `npm run start -- --hostname 127.0.0.1 --port 3071`. Set the environment variable in PowerShell with `$env:OSN_CORPORATE_FORM_ORIGIN="http://127.0.0.1:3071"`. The host and port must match the address opened by the browser.
- Use sample information. The preview is excluded from indexing and stores enquiries under `.private` by default. The app never sends external notifications in preview mode.
- Run `npm test` from this directory. The routing rehearsal reads the previously captured CloudFront files under `operations/routing-baseline` when present, with a sanitized fixture for fresh clones. It makes no production calls.

## Enquiry operations

Use `npm run inbox -- list` for references and notification states. An authorized OSN owner or backup with protected host access can use `npm run inbox -- show <reference>`. This prints contact information and is intended for a private administrator session. `npm run inbox -- metrics` shows anonymous aggregate events. Source labels are limited to known enquiry types. Preview references carry the delivery state `preview` and cannot be sent by the delivery worker.

Public release requires an approved, private persistent database path (`OSN_CORPORATE_DB`), the exact public form origin (`OSN_CORPORATE_FORM_ORIGIN`), and a reviewed notification path. See [notification and release verification](operations/release-checklist.md) for the Sydney SES configuration. A configured HTTPS adapter must use `OSN_NOTIFICATION_URL` and `OSN_NOTIFICATION_TOKEN` and deduplicate the supplied idempotency key. Schedule `npm run inbox -- deliver` on the same private store, monitor retry backlog, and assign the owner and backup. Schedule purge only after setting the approved `OSN_ENQUIRY_RETENTION_DAYS`. The current store is for a single instance with a private persistent disk. Moving to several replicas requires replacing the local disk with a shared transactional store and re-running delivery and failover tests.

Keep `OSN_CORPORATE_PUBLIC` unset for previews. Build public mode only after the launch checks pass. Before publication, approve business contact details, content, legal copy and the lead retention period. Provide PII access through private host access with audited OSN identities. Never copy the preview inbox into production.

## Routing and rollback

Use the [routing and rollback runbook](https://chatgpt.com/space/page_41d2241ea68c81918e30fccd9bf848d8). The Next.js preview keeps the intentionally paused municipality namespace closed, and returns a separate noncacheable hold response for unverified legacy URLs. Do not put the preview in front of the production programme application. Prefer a separate corporate asset origin or namespace so existing Next.js assets remain available to the legacy application. Before cutover, verify each live legacy journey and dependency, rehearse edge rollback with the captured function and distribution, and confirm the school and mail paths against their baselines.

## Corporate enquiries dashboard

The private dashboard is at /enquiries. Configure OSN_ADMIN_ORIGIN, OSN_ADMIN_COGNITO_DOMAIN, OSN_ADMIN_COGNITO_POOL and OSN_ADMIN_COGNITO_CLIENT for a dedicated corporate Cognito authorisation-code client with PKCE and an exact callback at /enquiries/auth/callback. Use verified individual identities and set OSN_ADMIN_MANAGERS and OSN_ADMIN_ASSIGNEES to separate comma-delimited allowlists. School sessions do not grant corporate access. Validate sign-in, denied access, logout, pagination, assignment and audited changes in an isolated preview before enabling production access.
