import { integrationConfig } from './config.js';

export function buildEmailDraftUrl(payload) {
  const subject = `Plumbing service request — ${payload.service}`;
  const body = [
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    `Phone: ${payload.phone}`,
    `Service: ${payload.service}`,
    '',
    `Problem: ${payload.message}`,
  ].join('\n');

  return `mailto:${integrationConfig.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export async function submitLead(payload) {
  if (!integrationConfig.leadEndpoint) {
    return { mode: 'email-draft', url: buildEmailDraftUrl(payload) };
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

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`The lead endpoint returned ${response.status}.`);
  }

  return { mode: 'submitted' };
}
