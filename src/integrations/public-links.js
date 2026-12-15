import { integrationConfig } from './config.js';

export function configurePublicLinks() {
  document.querySelectorAll('[data-contact-email-link]').forEach((link) => {
    link.href = `mailto:${integrationConfig.contactEmail}`;
  });

  document.querySelectorAll('[data-contact-email-text]').forEach((label) => {
    label.textContent = integrationConfig.contactEmail;
  });

  const demoEmailNote = document.querySelector('[data-email-demo-note]');
  if (demoEmailNote) {
    demoEmailNote.hidden = !integrationConfig.isDemoEmail;
  }

  const reviewLink = document.querySelector('[data-review-link]');
  if (!reviewLink || !integrationConfig.reviewUrl) return;

  try {
    const reviewUrl = new URL(integrationConfig.reviewUrl);
    if (reviewUrl.protocol !== 'https:') return;
    reviewLink.href = reviewUrl.href;
    reviewLink.hidden = false;
  } catch {
    // Keep the review link hidden until a valid HTTPS URL is configured.
  }
}
