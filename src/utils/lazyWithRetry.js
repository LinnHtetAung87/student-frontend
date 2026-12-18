import { lazy } from 'react';

// After a redeploy, hashed chunk filenames change. A phone that still has
// the old page open (or an old cached index) will try to load chunk files
// that no longer exist and React.lazy rejects -> ErrorBoundary screen.
// Recover automatically: reload once to fetch the fresh index/chunks.
export function isChunkLoadError(error) {
  const msg = String(error?.message || error || '');
  return /dynamically imported module|Loading chunk|Importing a module script failed|Failed to fetch/i.test(msg);
}

export function reloadOnceForFreshChunks() {
  try {
    const key = 'chunk-reload-at';
    const last = Number(sessionStorage.getItem(key) || 0);
    if (Date.now() - last < 60000) return false; // already tried recently
    sessionStorage.setItem(key, String(Date.now()));
  } catch { /* storage unavailable: still reload */ }
  window.location.reload();
  return true;
}

export default function lazyWithRetry(factory) {
  return lazy(async () => {
    try {
      return await factory();
    } catch (error) {
      if (isChunkLoadError(error) && reloadOnceForFreshChunks()) {
        // Keep Suspense pending while the page reloads.
        return new Promise(() => {});
      }
      throw error;
    }
  });
}
