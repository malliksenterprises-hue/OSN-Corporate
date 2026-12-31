# Release checklist

- Verify legacy application, status-check, programme and privacy routes at the edge and their approved origin. Confirm the intentional Urlabari closure and rollback behavior. Exercise application writes and status lookup only using synthetic data in an authorized isolated programme.
- Configure the independent corporate preview and production origins. Use a private persistent database, an approved retention period, and a named primary and backup with authorized intake access.
- For SES notifications, set AWS_REGION, OSN_SES_FROM, OSN_SHARED_INBOX and OSN_SES_CONFIGURATION_SET in the deployment environment. Give the worker a least-privilege send role. Verify a synthetic reference reaches the approved shared inbox and that the delivery run records the provider receipt. The worker can also use an approved HTTPS notifier.
- Approve public content and verify mobile and accessible journeys. Rehearse restore with the securely captured deployed routing baseline. Keep the school platform and mail DNS separate. Preserve the municipality closure and leave lesson AI paused.
