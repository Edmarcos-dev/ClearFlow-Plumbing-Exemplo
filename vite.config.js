import { defineConfig } from 'vite';

const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "script-src 'self'",
  "style-src 'self' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data:",
  "connect-src 'self'",
  'upgrade-insecure-requests',
].join('; ');

export default defineConfig({
  server: { host: '0.0.0.0' },
  build: { target: 'es2022' },
  plugins: [{
    name: 'static-content-security-policy',
    apply: 'build',
    transformIndexHtml(html) {
      const policyTag = `<meta http-equiv="Content-Security-Policy" content="${contentSecurityPolicy}">`;
      return html.replace('<head>', `<head>${policyTag}`);
    },
  }],
});
