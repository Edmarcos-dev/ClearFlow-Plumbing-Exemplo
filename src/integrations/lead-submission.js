import { integrationConfig } from './config.js';

const allowedServices = new Set([
  'Emergency Plumbing',
  'Leak Repair',
  'Burst Pipes',
  'Other residential plumbing',
]);

export const leadFieldLimits = {
  name: 100,
  email: 254,
  phone: 30,
  service: 50,
  message: 1500,
};

function normalizeLeadPayload(payload) {
  // These browser checks reduce accidental and oversized submissions; the receiving server must repeat them.
  const values = {};
  for (const [field, maxLength] of Object.entries(leadFieldLimits)) {
    const value = payload?.[field];
    if (typeof value !== 'string') throw new Error(`Invalid ${field} field.`);
    values[field] = value.trim();
    if (!values[field] || values[field].length > maxLength) {
      throw new Error(`Invalid ${field} field.`);
    }
  }

  if (values.name.length < 2) throw new Error('Invalid name field.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) throw new Error('Invalid email field.');
  if (!/^[+()0-9.\s-]+$/.test(values.phone) || values.phone.replace(/\D/g, '').length < 7) {
    throw new Error('Invalid phone field.');
  }
  if (!allowedServices.has(values.service)) throw new Error('Invalid service field.');
  if (values.message.length < 10) throw new Error('Invalid message field.');

  return values;
}

export function buildEmailDraftUrl(payload) {
  const safePayload = normalizeLeadPayload(payload);
  const subject = `Plumbing service request — ${safePayload.service}`;
  const body = [
    `Name: ${safePayload.name}`,
    `Email: ${safePayload.email}`,
    `Phone: ${safePayload.phone}`,
    `Service: ${safePayload.service}`,
    '',
    `Problem: ${safePayload.message}`,
  ].join('\n');

  return `mailto:${integrationConfig.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export async function submitLead(payload) {
  const safePayload = normalizeLeadPayload(payload);

  if (!integrationConfig.leadEndpoint) {
    return { mode: 'email-draft', url: buildEmailDraftUrl(safePayload) };
  }

  let endpoint;
  try {
    endpoint = new URL(integrationConfig.leadEndpoint);
  } catch {
    throw new Error('The lead endpoint is not a valid URL.');
  }

  const isLocalDevelopment = endpoint.hostname === 'localhost' || endpoint.hostname === '127.0.0.1';
  if (endpoint.protocol !== 'https:' && !(isLocalDevelopment && endpoint.protocol === 'http:')) {
    throw new Error('The lead endpoint must use HTTPS.');
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);
  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(safePayload),
      credentials: 'omit',
      redirect: 'error',
      referrerPolicy: 'no-referrer',
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    throw new Error(`The lead endpoint returned ${response.status}.`);
  }

  return { mode: 'submitted' };
}
