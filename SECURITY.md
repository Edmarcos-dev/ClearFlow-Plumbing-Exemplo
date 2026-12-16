# Front-end security notes

This repository contains a static landing page. It does not include a server, database, authenticated admin area, or a public review submission endpoint. Browser-side checks improve the form experience and reject malformed requests early; they are not a substitute for server-side validation or abuse controls.

## Controls in this project

- Review names and comments are rendered with `textContent`, never interpreted as HTML. The read-only review feed is limited to 50 entries and each displayed field is length-limited.
- The contact form applies length, email-format, phone-format, and service-option checks before creating an email draft or sending a request. These controls can be bypassed by a direct caller and must be repeated at any future receiving endpoint.
- Configured social links require HTTPS and the expected platform hostname. The Google review link is limited to Google review/map hosts.
- Requests to a configured form or review endpoint omit cookies and referrers, reject redirects, and time out.
- `.env*` files are ignored by Git except `.env.example`. All `VITE_` variables are public in the built site; never put secrets there.
- The production build adds a baseline CSP meta policy. `public/_headers` adds response security headers on static hosts that support the `_headers` convention, such as Cloudflare Pages and Netlify.

## Deployment configuration

The baseline CSP permits network connections only to the same origin. When a real CRM or review-feed endpoint is configured on another domain, add that exact HTTPS origin to `connect-src` in both the policy in `vite.config.js` and the `Content-Security-Policy` value in `public/_headers`. Avoid a blanket `https:` source. The endpoint must independently validate every field, restrict abuse, and keep its CRM or email credentials on the server.

Deploy over HTTPS. The `_headers` file is not interpreted by every static host; verify the deployed response headers with the chosen provider. The CSP meta tag is a fallback for the policies supported in HTML, but it cannot replace header-only controls such as HSTS and `frame-ancestors`.

## Controls that require a receiving service or host

- Server-side validation, rate limits, bot controls, secure storage, and CRM permissions require the endpoint or CRM.
- HSTS, `frame-ancestors`, `X-Content-Type-Options`, and related response headers require hosting support.
- Access control and authentication cannot be enforced by this public front-end. Do not add admin or moderation actions only in browser code.
- Email ownership verification requires sending and checking a one-time link/code through a server-side email provider.
