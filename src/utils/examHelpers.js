export const STORAGE_KEY = 'examguard_react_session_v1';
export const PROCTOR_AUTH_KEY = 'examguard_proctor_authenticated_v1';

// Bisa diatur lewat Environment Variable VITE_PROCTOR_PASSWORD di Vercel
export const PROCTOR_ACCESS_PASSWORD =
  import.meta.env.VITE_PROCTOR_PASSWORD || 'GURU2026';

export function normalizeGoogleFormUrl(rawUrl) {
  let cleanUrl = (rawUrl || '').trim();
  if (!cleanUrl) return null;

  if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
    cleanUrl = 'https://' + cleanUrl;
  }

  try {
    const urlObj = new URL(cleanUrl);
    if (urlObj.pathname.endsWith('/edit')) {
      urlObj.pathname = urlObj.pathname.replace(/\/edit$/, '/viewform');
    }
    if (
      urlObj.hostname.includes('docs.google.com') &&
      urlObj.pathname.includes('/forms/')
    ) {
      urlObj.searchParams.set('embedded', 'true');
    }
    return urlObj.toString();
  } catch {
    return null;
  }
}

export function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text);
  }
  return new Promise((resolve) => {
    const tempInput = document.createElement('input');
    tempInput.value = text;
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand('copy');
    document.body.removeChild(tempInput);
    resolve();
  });
}