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

  document.querySelectorAll('[data-social]').forEach((link) => {
    const network = link.dataset.social;
    const destination = integrationConfig.socialLinks[network];
    const label = link.querySelector('[data-social-label]');

    if (network === 'instagram' && integrationConfig.socialLinks.instagramLabel && label) {
      label.textContent = integrationConfig.socialLinks.instagramLabel;
    }

    if (!destination) {
      link.setAttribute('aria-disabled', 'true');
      return;
    }

    try {
      const socialUrl = new URL(destination);
      if (socialUrl.protocol !== 'https:') throw new Error('Social profile URLs must use HTTPS.');
      link.href = socialUrl.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.removeAttribute('aria-disabled');
      link.setAttribute('aria-label', `${label?.textContent || network} (opens in a new tab)`);
    } catch {
      link.setAttribute('aria-disabled', 'true');
    }
  });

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
