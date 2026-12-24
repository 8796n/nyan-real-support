// SPDX-License-Identifier: MIT
// Copyright (C) 2026 8796n <info@8796.jp>

// Opening a new QR in the same tab can change only the fragment. Close the
// old session first, then let a fresh document capture the link and set its
// own connect-src policy. Never copy the new link into storage.
export function watchInvitationNavigation(win, closeSession) {
  let stopped = false;
  function stop() {
    stopped = true;
    win.removeEventListener('hashchange', reload);
  }
  function reload() {
    if (stopped) return;
    stop();
    try { closeSession(); }
    finally { win.location.reload(); }
  }
  // The first script has removed the original fragment. A new one can
  // arrive while modules load or just before a tap, ahead of hashchange.
  function changed() {
    if (win.location.hash) reload();
    return stopped;
  }
  win.addEventListener('hashchange', reload);
  return { changed, stop };
}
