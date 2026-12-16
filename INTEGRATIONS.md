# Lead and review integrations

The page stays static until a client account is connected. No CRM credentials are stored in this repository.

## Contact form / CRM

The form validates its fields, then follows one of two paths:

- With `VITE_LEAD_ENDPOINT` empty, it opens an email draft using `VITE_CONTACT_EMAIL`. The bundled demo address is reserved and cannot receive messages.
- With `VITE_LEAD_ENDPOINT` set, it POSTs the request as JSON (`name`, `email`, `phone`, `service`, `message`) over HTTPS. A successful 2xx response is required before the UI reports that the request was sent.

For a CRM such as Jobber, use its hosted/embedded request form or a small server-side adapter/webhook that accepts this JSON and creates a request in the CRM. A provider-specific API key must live on that server, never in frontend code or a `VITE_` variable. Configure CORS on the adapter for the deployed site domain. Client setup: copy `.env.example` to `.env.local`, enter the public endpoint and real contact email, then rebuild and deploy.

## Reviews

`VITE_REVIEW_URL` reveals the “Read reviews on Google” link inside the popup when a valid HTTPS profile URL is configured. `VITE_REVIEW_FEED_URL` can point to a HTTPS JSON endpoint returning `{ "reviews": [{ "name": "...", "comment": "...", "rating": 5 }] }`; the popup validates ratings and inserts all text safely. Without a feed, the popup displays clearly labeled fictional examples. The profile link does not create or verify reviews and it does not trigger invitations.

For automatic review requests, connect the client's field-service CRM/reputation service (for example, Jobber + NiceJob or Housecall Pro) and configure invitations to run after a job is completed. The client must connect and authorize their own business accounts. Replace the review placeholder cards only with genuine reviews from that connected source, or add the provider's approved widget.

## Social profiles

The starter configuration opens WhatsApp and Telegram using the example phone number shown on the page (`+1 512 555-0147`) and uses `@clearflowplumbingatx` as the proposed Instagram handle. Replace these links and the handle with the company's verified contact details when its accounts are ready. The Instagram account must be created and the handle claimed on Instagram; setting this URL in the website does not create an account. These values are public links, not secrets.

## Environment notes

Vite embeds `VITE_` settings in the public website bundle. Treat every such setting as visible to visitors. Only public URLs and display contact details belong here; secrets belong in a backend/serverless integration.
