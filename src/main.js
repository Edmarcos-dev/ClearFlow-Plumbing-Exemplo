import './style.css';
import { leadFieldLimits, submitLead } from './integrations/lead-submission.js';
import { configurePublicLinks } from './integrations/public-links.js';
import { initializeReviewsDialog } from './integrations/reviews.js';

const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#primary-nav');

function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
  menu.setAttribute('aria-label', 'Open navigation menu');
  nav.classList.remove('is-open');
}

menu.addEventListener('click', () => {
  const isOpen = menu.getAttribute('aria-expanded') === 'true';
  menu.setAttribute('aria-expanded', String(!isOpen));
  menu.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');
  nav.classList.toggle('is-open', !isOpen);
});

nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu();
});
document.querySelector('#year').textContent = new Date().getFullYear();
configurePublicLinks();
initializeReviewsDialog();

const legalDialog = document.querySelector('#legal-dialog');
const legalClose = legalDialog?.querySelector('[data-close-legal]');
if (legalDialog && legalClose) {
  document.querySelectorAll('[data-open-legal]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      if (!legalDialog.open) {
        legalDialog.showModal();
        document.body.classList.add('reviews-open');
      }
      const sectionId = trigger.dataset.openLegal === 'terms' ? 'legal-terms' : 'legal-privacy';
      legalDialog.querySelector(`#${sectionId}`)?.scrollIntoView({ block: 'start' });
    });
  });
  legalDialog.addEventListener('close', () => document.body.classList.remove('reviews-open'));
  legalClose.addEventListener('click', () => legalDialog.close());
  legalDialog.addEventListener('click', (event) => {
    if (event.target === legalDialog) legalDialog.close();
  });
}

const revealItems = document.querySelectorAll('.reveal');
// Keep all content visible when motion is reduced or IntersectionObserver is unavailable.
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.1, rootMargin: '0px 0px 40px 0px' },
  );
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

const form = document.querySelector('#estimate-form');
const status = document.querySelector('#form-status');
const submitButton = form.querySelector('[type="submit"]');
const fields = [...form.querySelectorAll('input:not([type="checkbox"]), select, textarea')];
const errorElements = new Map();
const phonePattern = /^[+()0-9.\s-]+$/;
const nonDigitPattern = /\D/g;
const messages = {
  valueMissing: 'Please complete this field.',
  typeMismatch: 'Please enter a valid email address.',
  tooShort: 'Please add a little more detail.',
  tooLong: 'Please shorten this field before continuing.',
  invalidPhone: 'Please use a valid phone number with at least 7 digits.',
};

fields.forEach((field) => {
  if (leadFieldLimits[field.name]) field.maxLength = leadFieldLimits[field.name];
  const error = form.querySelector(`#${field.id}-error`);
  if (error) errorElements.set(field, error);
});

function validate(field) {
  const issue = field.validity.valueMissing
    ? 'valueMissing'
    : field.validity.typeMismatch
      ? 'typeMismatch'
      : field.validity.tooShort
        ? 'tooShort'
        : field.value.length > leadFieldLimits[field.name]
          ? 'tooLong'
          : field.name === 'phone' &&
              (!phonePattern.test(field.value.trim()) ||
                field.value.replace(nonDigitPattern, '').length < 7)
            ? 'invalidPhone'
            : '';
  const error = errorElements.get(field);
  if (error) error.textContent = issue ? messages[issue] : '';
  field.setAttribute('aria-invalid', String(Boolean(issue)));
  return !issue;
}

fields.forEach((field) => field.addEventListener('blur', () => validate(field)));
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const isValid = fields.map(validate).every(Boolean);
  if (!isValid) {
    status.textContent = 'Please review the highlighted fields and try again.';
    form.querySelector('[aria-invalid="true"]')?.focus();
    return;
  }

  const payload = Object.fromEntries(new FormData(form));
  submitButton.disabled = true;
  status.textContent = 'Sending your request…';

  try {
    const result = await submitLead(payload);
    if (result.mode === 'email-draft') {
      status.textContent =
        'Opening a draft in your email app. The example inbox is not connected and cannot receive this message.';
      window.location.href = result.url;
      return;
    }

    status.textContent = 'Your request was sent to the configured service.';
    form.reset();
    fields.forEach((field) => field.setAttribute('aria-invalid', 'false'));
  } catch {
    status.textContent = 'We could not send your request. Please try again or call our team.';
  } finally {
    submitButton.disabled = false;
  }
});
