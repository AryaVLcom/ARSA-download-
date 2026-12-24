/**
 * ARYA VAULT Install Notifier — sends a non-blocking beacon to lt.aryavl.com/api/vault/install
 * whenever a visitor clicks any app download / installer link on app.aryavl.com.
 */
(function () {
  var ENDPOINT = 'https://lt.aryavl.com/api/vault/install';
  var DOWNLOAD_RE = /\.(apk|exe|msi|dmg|zip)(\?.*)?$/i;

  function detectInfo(href, text) {
    var lower = (href + ' ' + text).toLowerCase();
    var file = '';
    try {
      var u = new URL(href, location.href);
      file = decodeURIComponent(u.pathname.split('/').pop() || '');
    } catch (e) {
      file = href.split('/').pop() || '';
    }

    var app = 'ARYA VAULT App';
    if (lower.indexOf('vantage') !== -1 || location.pathname.indexOf('vantage') !== -1) {
      app = 'Vantage';
    } else if (
      lower.indexOf('arsa-desktop') !== -1 ||
      lower.indexOf('desktop') !== -1 ||
      /\.(exe|msi|dmg|zip)$/i.test(file)
    ) {
      app = 'ARSA Desktop';
    } else if (lower.indexOf('arsa') !== -1 || /\.apk$/i.test(file)) {
      app = 'A.R.S.A Mobile';
    }

    var platform = 'Unknown';
    if (/\.apk$/i.test(file)) platform = 'Android';
    else if (/\.(exe|msi)$/i.test(file)) platform = 'Windows';
    else if (/\.dmg$/i.test(file)) platform = 'macOS';
    else if (/\.zip$/i.test(file)) platform = 'Windows Portable';

    return {
      app: app,
      asset: file || href,
      platform: platform,
      page: location.pathname || '/',
    };
  }

  function notify(payload) {
    var data = JSON.stringify(payload);
    try {
      if (navigator.sendBeacon) {
        // Use text/plain so browsers send a simple CORS request with zero OPTIONS preflight
        var blob = new Blob([data], { type: 'text/plain;charset=UTF-8' });
        if (navigator.sendBeacon(ENDPOINT, blob)) return;
      }
    } catch (e) {}
    try {
      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'content-type': 'text/plain;charset=UTF-8' },
        body: data,
        keepalive: true,
      }).catch(function () {});
    } catch (e) {}
  }

  document.addEventListener(
    'click',
    function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
      if (!a) return;
      var href = a.getAttribute('href') || '';
      if (!DOWNLOAD_RE.test(href) && href.indexOf('/releases/download/') === -1) return;
      notify(detectInfo(href, (a.textContent || '').trim()));
    },
    true
  );
})();
