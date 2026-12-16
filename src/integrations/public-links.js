import { integrationConfig } from './config.js';

// HTTPS alone is not enough: each social icon should only lead to its own platform.
const allowedHosts = {
  whatsapp: new Set(['wa.me', 'api.whatsapp.com']),
  instagram: new Set(['instagram.com', 'www.instagram.com']),
  telegram: new Set(['t.me', 'telegram.me']),
};

function getSafeHttpsUrl(value, hosts) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    if (hosts && !hosts.has(url.hostname.toLowerCase())) return null;
    return url;
  } catch {
    return null;
  }
}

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

    const socialUrl = getSafeHttpsUrl(destination, allowedHosts[network]);
    if (socialUrl) {
      link.href = socialUrl.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.removeAttribute('aria-disabled');
      link.setAttribute('aria-label', `${label?.textContent || network} (opens in a new tab)`);
    } else {
      link.setAttribute('aria-disabled', 'true');
    }
  });

  const reviewLink = document.querySelector('[data-review-link]');
  if (!reviewLink || !integrationConfig.reviewUrl) return;

  const reviewUrl = getSafeHttpsUrl(integrationConfig.reviewUrl);
  if (
    reviewUrl &&
    (reviewUrl.hostname === 'g.page' ||
      reviewUrl.hostname === 'maps.app.goo.gl' ||
      reviewUrl.hostname === 'google.com' ||
      reviewUrl.hostname.endsWith('.google.com'))
  ) {
    reviewLink.href = reviewUrl.href;
    reviewLink.hidden = false;
  }
}
