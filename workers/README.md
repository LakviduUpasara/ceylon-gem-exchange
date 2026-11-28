# CGX Scheduled Workers (Cloudflare Workers)

Background jobs are isolated from the Next.js request/response path:

- `auction-scheduler/`: Authoritative auction start/close state transitions and recovery.
- `reservation-expiry/`: Releases expired inventory reservations and un-locks carts.
- `notification-worker/`: Asynchronous email (Resend) and in-app notification dispatch.
- `maintenance-worker/`: Periodic cleanup, audit archival, and health checks.
