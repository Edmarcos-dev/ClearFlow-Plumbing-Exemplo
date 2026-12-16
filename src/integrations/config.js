const env = import.meta.env;
const configuredEmail = env.VITE_CONTACT_EMAIL?.trim() || '';

// VITE_ variables are embedded in the public bundle; keep private credentials on a server.
export const integrationConfig = {
  contactEmail: configuredEmail || 'hello@clearflowplumbing.example',
  isDemoEmail: configuredEmail.length === 0,
  leadEndpoint: env.VITE_LEAD_ENDPOINT?.trim() || '',
  reviewUrl: env.VITE_REVIEW_URL?.trim() || '',
  reviewFeedUrl: env.VITE_REVIEW_FEED_URL?.trim() || '',
  socialLinks: {
    whatsapp: env.VITE_WHATSAPP_URL?.trim() || 'https://wa.me/15125550147',
    instagram: env.VITE_INSTAGRAM_URL?.trim() || 'https://www.instagram.com/clearflowplumbingatx/',
    instagramLabel: env.VITE_INSTAGRAM_LABEL?.trim() || '@clearflowplumbingatx',
    telegram: env.VITE_TELEGRAM_URL?.trim() || 'https://t.me/+15125550147',
  },
};
