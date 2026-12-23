(function () {
  'use strict';
  var main = document.getElementById('main'), status = document.getElementById('status'), sealed = document.getElementById('sealed');
  var key = location.hash.slice(1);
  window.addEventListener('hashchange', function () { location.reload(); });
  function bytes(s) { var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  function fail(t) { status.textContent = t; }
  if (!key) return fail('This link is incomplete. Ask the person who shared it to send the whole link, including everything after the # sign.');
  if (!window.crypto || !crypto.subtle) return fail('This browser can’t open the page. Try an up-to-date browser, over https.');
  var data, raw;
  try { data = bytes(sealed.textContent.trim()); raw = bytes(key.replace(/-/g, '+').replace(/_/g, '/')); } catch (e) { return fail('This link isn’t right. Check that all of it was copied.'); }
  crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt'])
    .then(function (k) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.slice(0, 12) }, k, data.slice(12)); })
    .then(function (d) {
      var page = JSON.parse(new TextDecoder().decode(d)), article = document.createElement('article');
      article.className = 'prose';
      article.innerHTML = page.h;
      document.title = page.t;
      article.querySelectorAll('a[data-page]').forEach(function (a) { a.setAttribute('href', a.getAttribute('href') + '#' + key); });
      // The # holds the key, so links within the page scroll instead of changing it.
      article.querySelectorAll('a[href^="#"]').forEach(function (a) {
        a.addEventListener('click', function (e) { e.preventDefault(); var t = document.getElementById(a.getAttribute('href').slice(1)); if (t) { t.scrollIntoView(); t.tabIndex = -1; t.focus({ preventScroll: true }); } });
      });
      main.replaceChildren(article);
    })
    .catch(function () { fail('This link isn’t right, or the page has changed. Check that all of the link was copied.'); });
})();