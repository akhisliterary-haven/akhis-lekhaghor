/* আঁখির লেখালয় — বইয়ের শেয়ার ও ডাউনলোড বোতাম
   প্রতিটি বইয়ের পাতায় <script src="assets/book-tools.js" defer></script> দিয়ে যুক্ত।
   ডাউনলোড করা কপিতে এই স্ক্রিপ্ট সরিয়ে ফেলা হয়। */
(function () {
  'use strict';
  if (window.__akhiBookTools) return;
  window.__akhiBookTools = true;

  var SITE = 'https://akhisliterary-haven.github.io/akhis-lekhaghor/';
  var me = document.currentScript || document.querySelector('script[src*="book-tools.js"]');
  var raise = me && me.getAttribute('data-raise');

  function meta(p) {
    var m = document.querySelector('meta[property="' + p + '"]') || document.querySelector('meta[name="' + p + '"]');
    return m ? m.getAttribute('content') : '';
  }
  var fullTitle = meta('og:title') || document.title || 'আঁখির লেখালয়';
  var bookName = fullTitle.split(/\s[|—–-]\s/)[0].trim() || fullTitle;
  var file = (location.pathname.split('/').pop() || 'index.html');
  var url = meta('og:url') || (SITE + file);
  var slug = file.replace(/\.html?$/i, '');
  var shareText = '“' + bookName + '” — নুরজাহান আঁখির লেখা। পড়ুন আঁখির লেখালয়ে:';

  /* ---------- স্টাইল ---------- */
  var css = '' +
    '.akbt-fab{position:fixed;left:16px;bottom:calc(' + (raise || '18px') + ' + env(safe-area-inset-bottom,0px));z-index:9990;display:flex;align-items:center;gap:7px;' +
    'padding:10px 15px 10px 12px;border-radius:999px;border:1.5px solid #c9a45c;background:#2a221d;color:#f6ead2;font-weight:600;font-size:14px;line-height:1;font-family:inherit;' +
    'box-shadow:0 6px 18px rgba(0,0,0,.28);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .2s,opacity .3s}' +
    '.akbt-fab:hover{transform:translateY(-2px)}.akbt-fab:active{transform:scale(.96)}' +
    '.akbt-fab svg{width:18px;height:18px;flex:none}' +
    '.akbt-fab.akbt-hide{opacity:0;pointer-events:none}' +
    '.akbt-veil{position:fixed;inset:0;z-index:9995;background:rgba(20,14,10,.55);opacity:0;transition:opacity .25s;-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px)}' +
    '.akbt-veil.on{opacity:1}' +
    '.akbt-sheet{position:fixed;left:50%;bottom:0;z-index:9996;width:100%;max-width:460px;transform:translate(-50%,105%);transition:transform .3s cubic-bezier(.2,.8,.2,1);' +
    'background:#fbf5ea;color:#2a2118;border-radius:22px 22px 0 0;padding:10px 20px calc(20px + env(safe-area-inset-bottom,0px));font-family:inherit;' +
    'box-shadow:0 -10px 40px rgba(0,0,0,.3);max-height:88vh;overflow:auto;box-sizing:border-box;text-align:left}' +
    '.akbt-sheet.on{transform:translate(-50%,0)}' +
    '.akbt-sheet *{box-sizing:border-box}' +
    '.akbt-grab{width:42px;height:5px;border-radius:9px;background:#d9cbb2;margin:0 auto 14px}' +
    '.akbt-h{font-size:12px;letter-spacing:.06em;color:#8a6a3a;margin:0 0 4px;font-weight:600}' +
    '.akbt-t{font-size:20px;font-weight:700;margin:0 0 16px;line-height:1.35;color:#2a2118}' +
    '.akbt-sec{font-size:14px;font-weight:700;margin:4px 0 10px;color:#5a4228}' +
    '.akbt-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}' +
    '.akbt-it{display:flex;flex-direction:column;align-items:center;gap:6px;padding:0;border:0;background:none;color:#3b2d20;font-weight:500;font-size:12px;line-height:1.2;font-family:inherit;cursor:pointer;text-decoration:none}' +
    '.akbt-ic{width:50px;height:50px;border-radius:50%;display:grid;place-items:center;color:#fff;box-shadow:0 3px 10px rgba(0,0,0,.15)}' +
    '.akbt-ic svg{width:24px;height:24px}' +
    '.akbt-dl{width:100%;display:flex;align-items:center;gap:12px;padding:14px 16px;border-radius:14px;border:1.5px solid #c9a45c;background:#fff8ea;color:#2a2118;' +
    'font-weight:600;font-size:15px;line-height:1.3;font-family:inherit;cursor:pointer;text-align:left}' +
    '.akbt-dl:disabled{opacity:.65;cursor:wait}' +
    '.akbt-dl svg{width:26px;height:26px;flex:none;color:#8a5a1e}' +
    '.akbt-dl small{display:block;font-weight:400;font-size:12.5px;color:#6b5640;margin-top:3px}' +
    '.akbt-note{font-size:12.5px;color:#6b5640;margin:10px 2px 4px;line-height:1.55}' +
    '.akbt-x{position:absolute;right:14px;top:12px;width:34px;height:34px;border-radius:50%;border:0;background:#efe4d0;color:#4a3826;font-size:20px;line-height:1;cursor:pointer}' +
    '.akbt-toast{position:fixed;left:50%;top:22px;transform:translate(-50%,-20px);z-index:9999;background:#2a221d;color:#f6ead2;padding:10px 18px;border-radius:999px;' +
    'font-weight:500;font-size:14px;line-height:1.3;font-family:inherit;opacity:0;transition:all .3s;pointer-events:none;box-shadow:0 6px 18px rgba(0,0,0,.25);max-width:90vw;text-align:center}' +
    '.akbt-toast.on{opacity:1;transform:translate(-50%,0)}' +
    '@media print{.akbt-fab,.akbt-veil,.akbt-sheet,.akbt-toast{display:none!important}}' +
    '.akbt-po{display:none}' +
    '@media print{' +
    '@page{margin:16mm 14mm}' +
    'html.akbt-print,html.akbt-print body{background:#fff!important}' +
    'html.akbt-print *{color:#151515!important;-webkit-text-fill-color:#151515!important;background-color:transparent!important;background-image:none!important;' +
    'box-shadow:none!important;text-shadow:none!important;opacity:1!important;transform:none!important;animation:none!important;transition:none!important;' +
    'filter:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;content-visibility:visible!important;max-height:none!important}' +
    'html.akbt-print .akbt-np,html.akbt-print button,html.akbt-print svg,html.akbt-print canvas,html.akbt-print video,html.akbt-print iframe,html.akbt-print input,html.akbt-print select{display:none!important}' +
    'html.akbt-print img{max-width:100%!important;break-inside:avoid}' +
    'html.akbt-print h1,html.akbt-print h2,html.akbt-print h3,html.akbt-print h4{break-after:avoid;page-break-after:avoid}' +
    'html.akbt-print p{orphans:3;widows:3}' +
    'html.akbt-print a{text-decoration:none!important}' +
    'html.akbt-print .akbt-po{display:block!important;margin-top:28px;padding-top:12px;border-top:1px solid #999;font-size:12px;text-align:center}' +
    '}' +
    '.akbt-dl+.akbt-dl{margin-top:10px}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  /* ---------- আইকন ---------- */
  var I = {
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
    fb: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 8.5V6.8c0-.8.2-1.3 1.4-1.3H17V2.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v1.7H7.5V12h2.8v9.5H14V12h2.8l.4-3.5H14z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.2A9.7 9.7 0 0 0 3.6 16.8L2.3 21.7l5-1.3A9.7 9.7 0 1 0 12 2.2zm0 17.7c-1.5 0-2.9-.4-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.9 2.3 1 2.5c.1.2 1.7 2.6 4.1 3.6 1.5.7 2.1.7 2.9.6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.4-.3z"/></svg>',
    ms: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.3C6.5 2.3 2.3 6.3 2.3 11.6c0 2.8 1.2 5.2 3 6.9v3.2l3-1.7c1.1.3 2.3.5 3.6.5 5.5 0 9.7-4 9.7-9.3S17.5 2.3 12 2.3zm1 12.5l-2.5-2.6-4.8 2.6 5.3-5.6 2.5 2.6 4.8-2.6-5.3 5.6z"/></svg>',
    tg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.4 4.1L2.9 11.2c-1.3.5-1.2 1.2-.2 1.5l4.7 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.4l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.8-1.4-1.5zM9.5 14.4l9-5.7c.4-.3.8-.1.5.2l-7.4 6.7-.3 3.3-1.8-4.5z"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.3L5.3 21H2.2l7.2-8.3L1.8 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.2 4.7H5.4l11.3 14.5z"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M10 13.5a4.5 4.5 0 0 0 6.4.4l2.7-2.7a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2"/><path d="M14 10.5a4.5 4.5 0 0 0-6.4-.4l-2.7 2.7a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/></svg>',
    pdf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M14 3v5h5"/><path d="M8.5 13h7M8.5 16.5h5"/></svg>',
    dl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M7 10.5l5 5 5-5"/><path d="M4 17v2.5A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5V17"/></svg>'
  };

  /* ---------- টোস্ট ---------- */
  var toastEl, toastT;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'akbt-toast'; document.body.appendChild(toastEl); }
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 2600);
  }

  function copy(text) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast('লিংক কপি হয়েছে'); } catch (e) { prompt('লিংকটি কপি করুন:', text); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { toast('লিংক কপি হয়েছে'); }, fallback);
    } else fallback();
  }

  /* ---------- ডাউনলোড ---------- */
  var inApp = /FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\//i.test(navigator.userAgent || '');

  function toDataURL(src) {
    return fetch(src).then(function (r) {
      if (!r.ok) throw 0;
      return r.blob();
    }).then(function (b) {
      return new Promise(function (res, rej) {
        var fr = new FileReader();
        fr.onload = function () { res(fr.result); };
        fr.onerror = rej;
        fr.readAsDataURL(b);
      });
    });
  }

  function isRel(v) {
    return v && !/^(#|data:|blob:|mailto:|tel:|javascript:|[a-z][a-z0-9+.-]*:|\/\/)/i.test(v.trim());
  }

  function buildOffline() {
    var pageUrl = url;
    return fetch(location.href.split('#')[0], { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('fetch');
      return r.text();
    }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      doc.querySelectorAll('script[src*="book-tools.js"]').forEach(function (s) { s.remove(); });

      // আপেক্ষিক লিংক পুরো ঠিকানায় (যাতে অফলাইন কপি থেকেও সাইটে যাওয়া যায়)
      doc.querySelectorAll('[href],[src],[poster]').forEach(function (el) {
        ['href', 'src', 'poster'].forEach(function (a) {
          var v = el.getAttribute(a);
          if (isRel(v)) { try { el.setAttribute(a, new URL(v, pageUrl).href); } catch (e) {} }
        });
      });
      doc.querySelectorAll('style').forEach(function (s) {
        s.textContent = s.textContent.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, function (m, q, u) {
          return isRel(u) ? 'url(' + q + new URL(u, pageUrl).href + q + ')' : m;
        });
      });

      // ছবিগুলো ফাইলের ভেতরেই ঢুকিয়ে দেওয়া — ইন্টারনেট ছাড়াও প্রচ্ছদ দেখা যাবে
      var imgs = Array.prototype.slice.call(doc.querySelectorAll('img[src]')).filter(function (im) {
        return /^https?:/.test(im.getAttribute('src')) && im.getAttribute('src').indexOf(SITE) === 0;
      });
      return Promise.all(imgs.map(function (im) {
        return toDataURL(im.getAttribute('src')).then(function (d) {
          im.setAttribute('src', d); im.removeAttribute('srcset'); im.removeAttribute('loading');
        }, function () {});
      })).then(function () {
        var note = doc.createComment(' ' + bookName + ' — নুরজাহান আঁখি। আঁখির লেখালয় থেকে ডাউনলোড করা কপি: ' + pageUrl + ' ');
        doc.documentElement.insertBefore(note, doc.documentElement.firstChild);
        return '<!DOCTYPE html>\n' + doc.documentElement.outerHTML;
      });
    });
  }

  function saveBlob(text, name) {
    var blob = new Blob([text], { type: 'text/html;charset=utf-8' });
    if (window.navigator.msSaveOrOpenBlob) { window.navigator.msSaveOrOpenBlob(blob, name); return; }
    var a = document.createElement('a');
    var u = URL.createObjectURL(blob);
    a.href = u; a.download = name; a.rel = 'noopener';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 4000);
  }

  var busy = false;
  function doDownload(btn) {
    if (busy) return;
    if (location.protocol === 'file:') { toast('এটি ইতিমধ্যেই ডাউনলোড করা কপি'); return; }
    if (inApp) {
      toast('ডাউনলোড করতে বইটি Chrome বা অন্য ব্রাউজারে খুলুন');
      copy(url);
      return;
    }
    busy = true;
    var label = btn.querySelector('.akbt-dlt');
    var old = label.innerHTML;
    btn.disabled = true;
    label.innerHTML = 'ফাইল তৈরি হচ্ছে…<small>একটু অপেক্ষা করুন</small>';
    buildOffline().then(function (html) {
      saveBlob(html, bookName + ' — নুরজাহান আঁখি.html');
      toast('ডাউনলোড শুরু হয়েছে');
    }).catch(function () {
      toast('ডাউনলোড হয়নি — ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন');
    }).then(function () {
      busy = false; btn.disabled = false; label.innerHTML = old;
    });
  }

  /* ---------- PDF (প্রিন্ট → Save as PDF) ---------- */
  function prepPrint() {
    var root = document.documentElement;
    root.classList.add('akbt-print');
    Array.prototype.forEach.call(document.body.querySelectorAll('*'), function (e) {
      if (e.closest('.akbt-sheet,.akbt-veil,.akbt-fab,.akbt-po')) return;
      var pos = getComputedStyle(e).position;
      if (pos === 'fixed' || pos === 'sticky') e.classList.add('akbt-np');
    });
    document.querySelectorAll('details:not([open])').forEach(function (d) { d.setAttribute('open', ''); });
    document.querySelectorAll('img[loading="lazy"]').forEach(function (im) { im.loading = 'eager'; });
    if (!document.querySelector('.akbt-po')) {
      var po = document.createElement('div');
      po.className = 'akbt-po';
      po.textContent = '“' + bookName + '” — নুরজাহান আঁখি · আঁখির লেখালয় · ' + url;
      document.body.appendChild(po);
    }
  }
  window.addEventListener('beforeprint', prepPrint);

  function doPdf() {
    if (inApp) {
      toast('PDF করতে বইটি Chrome বা অন্য ব্রাউজারে খুলুন');
      copy(url);
      return;
    }
    hide();
    prepPrint();
    setTimeout(function () {
      try { window.print(); } catch (e) { toast('এই ব্রাউজারে PDF হচ্ছে না — Chrome-এ খুলে চেষ্টা করুন'); }
    }, 450);
  }

  /* ---------- UI ---------- */
  var fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'akbt-fab';
  fab.setAttribute('aria-label', 'বইটি শেয়ার বা ডাউনলোড করুন');
  fab.innerHTML = I.share + '<span>শেয়ার · ডাউনলোড</span>';

  var veil = document.createElement('div');
  veil.className = 'akbt-veil';
  veil.hidden = true;

  var sheet = document.createElement('div');
  sheet.className = 'akbt-sheet';
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-label', 'শেয়ার ও ডাউনলোড');
  sheet.hidden = true;

  var eu = encodeURIComponent(url), et = encodeURIComponent(shareText);
  var items = [
    { k: 'fb', n: 'Facebook', c: '#1877f2', h: 'https://www.facebook.com/sharer/sharer.php?u=' + eu },
    { k: 'wa', n: 'WhatsApp', c: '#25d366', h: 'https://wa.me/?text=' + encodeURIComponent(shareText + ' ' + url) },
    { k: 'ms', n: 'Messenger', c: '#a334fa', h: 'fb-messenger://share/?link=' + eu, mobileOnly: true },
    { k: 'tg', n: 'Telegram', c: '#229ed9', h: 'https://t.me/share/url?url=' + eu + '&text=' + et },
    { k: 'x', n: 'X', c: '#111', h: 'https://twitter.com/intent/tweet?url=' + eu + '&text=' + et },
    { k: 'link', n: 'লিংক কপি', c: '#8a5a1e', act: 'copy' }
  ];
  var isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
  if (navigator.share) items.push({ k: 'more', n: 'আরও', c: '#6b5640', act: 'native' });

  var grid = items.filter(function (it) { return !it.mobileOnly || isMobile; }).map(function (it) {
    var inner = '<span class="akbt-ic" style="background:' + it.c + '">' + I[it.k] + '</span>' + it.n;
    return it.h
      ? '<a class="akbt-it" href="' + it.h + '" target="_blank" rel="noopener">' + inner + '</a>'
      : '<button type="button" class="akbt-it" data-act="' + it.act + '">' + inner + '</button>';
  }).join('');

  sheet.innerHTML =
    '<div class="akbt-grab"></div>' +
    '<button type="button" class="akbt-x" aria-label="বন্ধ করুন">×</button>' +
    '<p class="akbt-h">আঁখির লেখালয়</p>' +
    '<p class="akbt-t">' + bookName.replace(/</g, '&lt;') + '</p>' +
    '<p class="akbt-sec">বইটি শেয়ার করুন</p>' +
    '<div class="akbt-grid">' + grid + '</div>' +
    '<p class="akbt-sec">ডাউনলোড</p>' +
    '<button type="button" class="akbt-dl">' + I.dl +
    '<span class="akbt-dlt">পুরো বইটি ডাউনলোড করুন<small>একটি ফাইল — ফোন বা কম্পিউটারের ব্রাউজারে খুলে ইন্টারনেট ছাড়াই পড়া যাবে</small></span></button>' +
    '<button type="button" class="akbt-dl akbt-pdf">' + I.pdf +
    '<span>PDF হিসেবে সেভ করুন<small>প্রিন্টের পাতা খুলবে — সেখানে “Save as PDF” / “PDF হিসেবে সংরক্ষণ” বেছে নিন</small></span></button>' +
    (inApp ? '<p class="akbt-note">Facebook/Messenger-এর ভেতরের ব্রাউজার থেকে ডাউনলোড বা PDF হয় না। ওপরের ⋮ মেনু থেকে “ব্রাউজারে খুলুন” বেছে নিয়ে আবার চেষ্টা করুন।</p>' : '');

  var open = false;
  function show() {
    open = true;
    veil.hidden = false; sheet.hidden = false;
    requestAnimationFrame(function () { veil.classList.add('on'); sheet.classList.add('on'); });
    fab.classList.add('akbt-hide');
  }
  function hide() {
    if (!open) return;
    open = false;
    veil.classList.remove('on'); sheet.classList.remove('on');
    fab.classList.remove('akbt-hide');
    setTimeout(function () { if (!open) { veil.hidden = true; sheet.hidden = true; } }, 320);
  }

  fab.addEventListener('click', show);
  veil.addEventListener('click', hide);
  sheet.querySelector('.akbt-x').addEventListener('click', hide);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
  sheet.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (b) {
      if (b.getAttribute('data-act') === 'copy') copy(url);
      else if (b.getAttribute('data-act') === 'native') {
        navigator.share({ title: bookName, text: shareText, url: url }).catch(function () {});
      }
      return;
    }
    if (e.target.closest('.akbt-pdf')) { doPdf(); return; }
    var d = e.target.closest('.akbt-dl');
    if (d) doDownload(d);
  });

  function mount() {
    document.body.appendChild(fab);
    document.body.appendChild(veil);
    document.body.appendChild(sheet);
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
