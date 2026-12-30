# CommunityConf 2027

A Next.js App Router application in TypeScript. Public pages use server rendering, locally bundled fonts and custom CSS. The interactive globe uses public-domain Natural Earth 1:110m land outlines converted into dots. PostgreSQL holds the event configuration, submissions, consents and review history.

## Local development

Use Node.js 24 and npm. Run `npm ci` and then `npm run db` as a non-root user on a supported embedded-postgres platform. Leave that process running. It initializes a local PostgreSQL cluster under .local and generates a private .env.local if one does not exist. Use synthetic records only. This mode disables database TLS and secure-only cookies for localhost. No email is sent without provider configuration.

Run `npm run dev` in a second terminal. Open http://localhost:3000. For organizer access use /admin and the locally generated ADMIN_EMAIL and ADMIN_KEY. Do not share or commit .env.local. Stop the database with Ctrl+C.

Run `npm run build` and `npm start` for production-mode checks. With a fresh demo database and the app on localhost, run `npm test`. Set CHROMIUM to the path of a Chromium binary and TEST_PORT if needed. The test uses the original event dates before the event, temporarily opens the CFP, submits sample applications and removes them in cleanup. It leaves rate counters and audit history. Avoid concurrent edits. Wait ten minutes if repeated runs reach the throttle.

## Deployment and organizer access

1. Provision a dedicated PostgreSQL database (a Supabase project works with a trusted database certificate). Run migrations/001.sql as a dedicated non-superuser owner. Use the same role on the server. The conf schema is private. Every table uses RLS with default denial and no public policies. The owner bypasses RLS. Never expose this role or schema to a browser or a public data API. Use a pooler for serverless deployments, enable backups and rehearse restoring to a separate project.
2. Import the repository into Vercel with its Next.js defaults and Node 24. Set the variables in .env.example separately for preview and production. Use a PostgreSQL URL with a trusted TLS chain. SITE_URL must be the public HTTPS origin without trailing slash. Never enable LOCAL_DEMO in hosted environments. Self-hosted deployments must replace incoming X-Real-IP with the actual trusted client address at the proxy. Vercel uses its forwarded IP header. Keep HTTPS and same-origin server actions enabled.
3. Invite one organizer by setting ADMIN_EMAIL and a high-entropy ADMIN_KEY. Generate ADMIN_KEY and SESSION_SECRET independently using `openssl rand -hex 32` twice. Share only the access key through a password manager. There is no public admin signup. Sessions use signed HTTP-only cookies and expire in four hours. Rotate both secrets and redeploy to revoke access. Move to individual accounts with MFA before expanding the review team.
4. Optional transactional mail requires RESEND_API_KEY and MAIL_FROM with a verified sending domain. Configure SPF and DKIM, test delivery to a controlled inbox and check the provider dashboard for bounces. Provider acceptance does not establish delivery. The admin record retains mail status. There is no background retry.
5. Review event settings in /admin. Dates and times use Asia/Kolkata. The proposed CFP closes at midnight at the start of January 16. Manage attendee registration on CMX and partnership intake in the local dashboard. The platform field records the internal choice only. Check the homepage, calendar, mobile navigation, three forms and unauthorized photo access against an isolated preview before promoting production.
6. Have the organizer approve the privacy, terms and conduct drafts, retention period and incident response process. Monitor Contact submissions. For withdrawal or deletion verify the requester independently at the registered address, locate all related entries, then delete each using the reference confirmation. Reconcile any mailing lists and backups. For partial withdrawal, remove the old record and offer re-registration with updated choices.

## Delivery checklist

- [x] Launch homepage, themed navigation, responsive globe, countdown and calendar
- [x] Conference, FAQ, community overview, agenda notice, speaker call and policy pages
- [x] CMX registration links, legacy registration redirect, CFP and partner intake
- [x] Private photo processing, reference numbers, optional confirmations and admin review
- [x] Search, pagination, status changes, audit trail, deletion, event settings and intake controls
- [x] Contact and newsletter intake, canonical metadata, event schema, sitemap, robots and sharing image
- [ ] Hosted configuration, verified mail delivery, legal signoff, manual accessibility audit and load testing
- [ ] Phase 2 attendee authentication, email verification, digital passes, introductions, referrals, questions, polls and aggregate map
- [ ] Phase 3 opt-in networking, confirmed speaker publishing and account-synced bookmarks
- [ ] Phase 4 meeting access, feedback, announcements, rehearsals and recovery tests

Unreleased modules have no public actions. Speaker approvals do not publish profiles. Applicants can request status via Contact. Newsletter delivery, automated reminders, bulk administration, CSV, analytics and lifecycle switching are pending. Conference records use an edition key. Future years also need updates to branding, metadata, default dates and tests.

## Budget

Planning estimate in USD, subject to current provider terms. Allow $0–25/month for a development database and $25–60/month for a backed-up production database, $20–40/month for commercial hosting and $0–25/month for transactional mail. Budget roughly $45–125/month before domain, meeting platform, overages and taxes. Confirm daily email caps, database connection limits, storage, bandwidth, function concurrency and backup retention. At 5,000 uploads even 200 KB per processed photo adds about 1 GB before backups. Monitor database size and move photos to private object storage as volume grows.

Run `node tests/privacy.mjs` against the local cluster to check default-deny access as an unprivileged role. Run `node tests/view.mjs` with the site running to capture three viewport screenshots in /tmp.

## Vercel routing

Import the repository root with the Next.js preset. Keep dashboard build and output overrides disabled. The repository declares the Next.js build in vercel.json. A deployment serving /icon.svg but returning NOT_FOUND on / and /robots.txt may be publishing only public/. Check that Vercel lists a Next.js function for /.

Without DATABASE_URL, the public site displays the announced 2027 dates in read-only mode. Configure the database, apply the migration and set SESSION_SECRET to enable intake. Configure admin credentials separately. Redeploy after changing environment variables.

## Proposed agenda

The 16 proposed slots in lib/agenda.ts run for seven hours from the configured edition start. Keep the event duration aligned with the schedule if editing the times. Browser-local bookmarks use stable slot IDs. Calendar links support individual sessions, saved sessions and the whole conference. Test with `node tests/agenda.mjs http://localhost:3000` while the app is running.

## Sponsorship deck requests

The form at /partners#sponsor sends a plain-text inquiry to joincommunityconf@gmail.com using the existing Resend integration. The sponsor’s verified-format email becomes Reply-To. An organizer replies with the deck. No attendee records or attachments are included. The inquiry is sent directly to the inbox and is not stored in PostgreSQL.

In Vercel project settings, configure RESEND_API_KEY and MAIL_FROM (a sender on a verified Resend domain) for production and redeploy. The form also works without a database. When mail is missing or delivery cannot be confirmed it offers a prefilled draft for the sponsor to send. Provider acceptance is not proof of inbox delivery. For high traffic enable Vercel rate limits in addition to the app’s per-instance limits or configure the shared database throttle.

For a local-only test, build once and run the following in separate terminals with no live email configuration. The mock checks the fixed recipient, reply address and message without sending mail.

```sh
DATABASE_URL='' RESEND_API_KEY='' MAIL_FROM='' npm start -- -p 3600
DATABASE_URL='' RESEND_API_KEY=local-test-only MAIL_FROM=sender@example.test node --import ./tests/mock-resend.mjs node_modules/next/dist/bin/next start -p 3601
node tests/sponsors.mjs
```

## Registration and accessibility

The CMX Mohali event URL in lib/registration.ts powers attendee links and the /register redirect. New registrations are handled by CMX and do not sync to the local dashboard. Before the proposal deadline, /cfp offers a prefilled email when the database form is unavailable.

The accessibility dialog stores display preferences locally. Translation opens Google Translate with the public page path, excluding search parameters and fragments. It is disabled on administrative routes. Run `node tests/accessibility.mjs http://localhost:3000` to check navigation, the registration redirect, keyboard dismissal and preferences.
