# Security deployment checklist

Security controls in the code reduce common risks, but no application can be made "fully secure" by code changes alone. Hosting, secrets, database permissions, backups, and monitoring must also be configured safely.

## Required before production

1. Configure `JWT_SECRET` with at least 64 random characters and `FIELD_ENCRYPTION_KEY` with a separate 32-byte (64 hexadecimal character) random key. Store both in the hosting provider's secret manager; do not commit them or reuse development values. The app refuses to start in production if the required values are missing.
2. Set `NODE_ENV=production`, `MONGO_URI` to an authenticated TLS-enabled MongoDB connection with a least-privilege database user, and `CORS_ORIGIN` to the exact production website origin(s). Set `COOKIE_SAME_SITE=strict` for same-site hosting. Prefer serving the frontend and API from one site/reverse proxy. Cross-site cookie hosting requires HTTPS, `COOKIE_SAME_SITE=none`, exact Origin allowlisting, and a reviewed deployment test.
3. Configure `RESEND_API_KEY` and `EMAIL_FROM` as backend-only secrets in the hosting provider. These settings are required for password-reset OTP emails and application confirmation emails; never expose the API key in frontend code or `VITE_` variables.
4. Terminate HTTPS at the hosting edge and enable HSTS there. If behind a single trusted reverse proxy, set `TRUST_PROXY=1`; do not enable it when clients can connect directly.
5. Reset the administrator password that was previously listed in the frontend README. Removing it from the current README does not erase it from Git history; if the repository was pushed/shared, scrub the history and rotate the credential.
6. Rotate the JWT secret because the existing local key was not provisioned through a production secret manager. This invalidates all existing sessions. If a secret was ever committed, assume it is compromised even after adding `.gitignore` and rotate it.
7. Never publish `backend/.env`, database backups, `backend/uploads`, or unencrypted old resume files. The ignore rules prevent new accidental additions, but do not remove files already tracked or remove sensitive files from repository history.
8. Before serving traffic with the new encryption format, take a protected backup and run `npm run migrate:encrypt-applications` from the backend directory with the correct production database URI, `JWT_SECRET`, and `FIELD_ENCRYPTION_KEY` configured. Verify the migration and a protected restore before deleting old backups.

## Data handling

New Aadhaar values and resume files are encrypted with AES-256-GCM before they are persisted. In production, the encryption key must be backed up securely and access restricted; losing it makes those values/files unrecoverable. Existing application records and old resumes are not automatically migrated—identify and securely migrate or delete them before production. Define a retention/deletion policy and consider whether Aadhaar collection is necessary at all.

## Browser authentication protections

Student and admin sessions use separate `HttpOnly` access-token cookies. Unsafe browser requests must include an `Origin` matching `CORS_ORIGIN`; `SameSite` cookies and exact CORS allowlisting provide additional cross-site request protection. The app does not expose a CSRF secret to JavaScript. This does not make an XSS-compromised page safe: prevent unsafe HTML injection, keep the production Content Security Policy enabled, patch dependencies, and serve over HTTPS. An attacker controlling the browser/device can still act as that user.

## Operational controls

The in-memory rate limiter is suitable for a single server process only. For multiple instances, use a shared store (for example Redis), and configure request/body/upload limits and monitoring at the proxy/WAF as well. Restrict server filesystem and MongoDB access, encrypt backups, patch dependencies regularly, monitor authentication and upload failures, and test backup restoration and account/session revocation.
