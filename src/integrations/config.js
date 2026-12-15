const env = import.meta.env;
const configuredEmail = env.VITE_CONTACT_EMAIL?.trim() || '';

export const integrationConfig = {
  contactEmail: configuredEmail || 'hello@clearflowplumbing.example',
  isDemoEmail: configuredEmail.length === 0,
  leadEndpoint: env.VITE_LEAD_ENDPOINT?.trim() || '',
  reviewUrl: env.VITE_REVIEW_URL?.trim() || '',
  reviewFeedUrl: env.VITE_REVIEW_FEED_URL?.trim() || '',
  socialLinks: {
    whatsapp: env.VITE_WHATSAPP_URL?.trim() || '',
    instagram: env.VITE_INSTAGRAM_URL?.trim() || '',
    instagramLabel: env.VITE_INSTAGRAM_LABEL?.trim() || '',
    telegram: env.VITE_TELEGRAM_URL?.trim() || '',
  },
};
