/* P84.6 — Hide help controls belonging to the page underneath the More overlay. */
(function () {
  'use strict';

  function isMoreOpen() {
    var menu = document.getElementById('moreMenu');
    if (!menu) return false;
    return !menu.classList.contains('hidden') &&
      menu.getAttribute('aria-hidden') !== 'true' &&
      getComputedStyle(menu).display !== 'none';
  }

  function syncMoreHelpVisibility() {
    if (!document.body) return;
    document.body.classList.toggle('dbpro-more-panel-open', isMoreOpen());
  }

  function start() {
    var menu = document.getElementById('moreMenu');
    syncMoreHelpVisibility();

    if (menu && window.MutationObserver) {
      new MutationObserver(syncMoreHelpVisibility).observe(menu, {
        attributes: true,
        attributeFilter: ['class', 'style', 'hidden', 'aria-hidden']
      });
    }

    // Navigation functions change the menu synchronously; update just after them.
    document.addEventListener('click', function () {
      requestAnimationFrame(syncMoreHelpVisibility);
    }, true);
    document.addEventListener('touchend', function () {
      requestAnimationFrame(syncMoreHelpVisibility);
    }, { capture: true, passive: true });
    window.addEventListener('pageshow', syncMoreHelpVisibility);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
