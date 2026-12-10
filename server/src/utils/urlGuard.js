// Blocks obvious SSRF targets: non-http(s) schemes, localhost, private and link-local IPs
const PRIVATE_V4 = [
    /^127\./, /^10\./, /^192\.168\./, /^169\.254\./, /^0\./,
    /^172\.(1[6-9]|2\d|3[01])\./,
  ];
  
  function isSafeUrl(value) {
    let u;
    try {
      u = new URL(value);
    } catch {
      return false;
    }
    if (!['http:', 'https:'].includes(u.protocol)) return false;
  
    const host = u.hostname.toLowerCase();
    if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) return false;
    if (host === '[::1]' || host === '::1' || host.startsWith('[fc') || host.startsWith('[fd') || host.startsWith('[fe80')) return false;
    if (PRIVATE_V4.some((re) => re.test(host))) return false;
    return true;
  }
  
  module.exports = { isSafeUrl };