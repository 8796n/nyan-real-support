// SPDX-License-Identifier: MIT
// Capture before loading the UI. Do not put an invitation in storage or errors.
(() => {
  let fragment = location.hash;
  if (fragment) {
    try { history.replaceState(null, '', location.pathname + location.search); }
    catch { return; }
  }
  if (top !== window || location.href !== 'https://support.nyanreal.jp/spatial-wall/register/') return;
  window.takeLicenseLink = () => {
    const link = fragment;
    fragment = '';
    delete window.takeLicenseLink;
    return link;
  };
})();
