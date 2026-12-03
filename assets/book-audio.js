/* আঁখির লেখালয় — বই শোনার সুবিধা (ডিভাইসের নিজস্ব কণ্ঠে পড়ে শোনানো)
   প্রতিটি অধ্যায়ের কপি বোতামের পাশে "শুনুন" বোতাম যোগ করে, আর নিচে একটি ছোট প্লেয়ার দেখায়। */
(function(){
  var synth = window.speechSynthesis;
  if(!synth || !window.SpeechSynthesisUtterance) return;

  var css = ''
  + '.listen-btn{font-family:"Hind Siliguri",sans-serif;font-size:.85rem;background:color-mix(in srgb,var(--sage,#86b9a2) 14%,transparent);color:var(--sage,#86b9a2);'
  + 'border:1px solid color-mix(in srgb,var(--sage,#86b9a2) 45%,transparent);border-radius:999px;padding:.3rem 1rem;cursor:pointer;transition:.25s}'
  + '.listen-btn:hover,.listen-btn.on{background:var(--sage,#86b9a2);color:var(--bg,#111520)}'
  + '.ba-player{position:fixed;left:50%;bottom:1rem;transform:translate(-50%,140%);z-index:60;display:flex;align-items:center;gap:.5rem;'
  + 'max-width:calc(100% - 1.5rem);padding:.5rem .6rem .5rem 1rem;border-radius:999px;background:var(--card,#181d2b);border:1px solid var(--line,rgba(255,255,255,.1));'
  + 'box-shadow:0 10px 30px rgba(0,0,0,.35);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);transition:transform .4s ease;font-family:"Hind Siliguri",sans-serif}'
  + '.ba-player.show{transform:translate(-50%,0)}'
  + '.ba-player .ba-t{font-size:.82rem;color:var(--ink-soft,#9ea3b0);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:42vw}'
  + '.ba-player .ba-t b{color:var(--ink,#ede7dc);font-weight:600}'
  + '.ba-player button{flex-shrink:0;border:1px solid var(--line,rgba(255,255,255,.1));background:transparent;color:var(--gold,#eaa77a);border-radius:999px;'
  + 'min-width:2.3rem;height:2.3rem;padding:0 .6rem;font-size:.9rem;cursor:pointer;font-family:inherit}'
  + '.ba-player button.ba-main{background:var(--gold,#eaa77a);color:var(--bg,#111520);border-color:transparent}'
  + '.ba-reading{background:color-mix(in srgb,var(--sage,#86b9a2) 16%,transparent);border-radius:8px;box-shadow:0 0 0 .3em color-mix(in srgb,var(--sage,#86b9a2) 16%,transparent);transition:background .3s}'
  + 'body.ba-on .to-top{bottom:5rem}'
  + 'body.ba-on .akbt-fab{bottom:calc(5rem + env(safe-area-inset-bottom,0px))!important;transition:bottom .4s}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var bnD = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
  function toBn(s){ return String(s).replace(/\d/g, function(d){ return bnD[d]; }); }
  function toast(t){
    var el = document.getElementById('toast'); if(!el) return;
    el.textContent = t; el.classList.add('show'); setTimeout(function(){ el.classList.remove('show'); }, 2600);
  }

  /* বাংলা কণ্ঠ খোঁজা */
  var voice = null;
  function pickVoice(){
    var vs = synth.getVoices() || [];
    voice = vs.filter(function(v){ return /^bn/i.test(v.lang); })
              .sort(function(a,b){ return (/BD/i.test(b.lang)?1:0) - (/BD/i.test(a.lang)?1:0); })[0] || null;
  }
  pickVoice();
  if(synth.addEventListener) synth.addEventListener('voiceschanged', pickVoice); else synth.onvoiceschanged = pickVoice;

  var chapters = Array.prototype.slice.call(document.querySelectorAll('article.chapter'));
  var rates = [0.8, 1, 1.2, 1.5], rateI = 1;
  try{ var r = parseInt(localStorage.getItem('ba-rate'), 10); if(rates[r]) rateI = r; }catch(e){}

  /* প্লেয়ার */
  var pl = document.createElement('div'); pl.className = 'ba-player'; pl.setAttribute('role','region'); pl.setAttribute('aria-label','অডিও প্লেয়ার');
  pl.innerHTML = '<span class="ba-t"></span>'
    + '<button class="ba-main" aria-label="চালান বা থামান">❚❚</button>'
    + '<button class="ba-rate" aria-label="পড়ার গতি"></button>'
    + '<button class="ba-next" aria-label="পরের অনুচ্ছেদ">⏭</button>'
    + '<button class="ba-stop" aria-label="বন্ধ করুন">✕</button>';
  document.body.appendChild(pl);
  var tEl = pl.querySelector('.ba-t'), mainB = pl.querySelector('.ba-main'), rateB = pl.querySelector('.ba-rate');
  function showRate(){ rateB.textContent = toBn(rates[rateI]) + '×'; }
  showRate();

  var cur = null;   /* {ch, items:[{el,text}], i} */
  var playing = false, token = 0, errs = 0;

  function splitText(t){
    t = t.replace(/\s+/g,' ').trim(); if(!t) return [];
    if(t.length <= 220) return [t];
    var parts = t.match(/[^।?!.]+[।?!.]*["”’]?\s*/g) || [t], out = [], buf = '';
    parts.forEach(function(p){ if((buf + p).length > 220 && buf){ out.push(buf.trim()); buf = p; } else buf += p; });
    if(buf.trim()) out.push(buf.trim());
    return out;
  }
  function collect(ch){
    var body = document.getElementById(ch.id + '-body'), items = [];
    var head = ch.querySelector('.label'), h2 = ch.querySelector('h2');
    if(h2) items.push({el: h2, text: (head ? head.innerText + '। ' : '') + h2.innerText + '।'});
    if(!body) return items;
    body.querySelectorAll('p, h4, li, .ph').forEach(function(el){
      if(el.closest('li') && el.tagName === 'P' && el.closest('li') !== el) return;
      if(el.classList.contains('sep')) return;
      splitText(el.innerText).forEach(function(t){ if(/[ঀ-৿A-Za-z0-9]/.test(t)) items.push({el: el, text: t}); });
    });
    return items;
  }
  function clearMark(){ document.querySelectorAll('.ba-reading').forEach(function(e){ e.classList.remove('ba-reading'); }); }
  function setBtns(){
    document.querySelectorAll('.listen-btn').forEach(function(b){
      var on = cur && b.getAttribute('data-listen') === cur.ch.id;
      b.classList.toggle('on', !!on);
      b.textContent = on && playing ? '❚❚ থামান' : (on ? '▶ চালিয়ে যান' : '🔊 শুনুন');
    });
    mainB.textContent = playing ? '❚❚' : '▶';
  }

  function speakNext(){
    if(!cur || !playing) return;
    if(cur.i >= cur.items.length){
      var idx = chapters.indexOf(cur.ch), nx = chapters[idx + 1];
      if(nx){ start(nx, true); } else { toast('বই শেষ হলো'); stop(); }
      return;
    }
    var it = cur.items[cur.i], my = ++token;
    clearMark(); it.el.classList.add('ba-reading');
    var rect = it.el.getBoundingClientRect();
    if(rect.top < 70 || rect.bottom > innerHeight - 90) it.el.scrollIntoView({behavior:'smooth', block:'center'});
    var u = new SpeechSynthesisUtterance(it.text);
    u.lang = voice ? voice.lang : 'bn-BD'; if(voice) u.voice = voice;
    u.rate = rates[rateI]; u.pitch = 1;
    u.onend = function(){ if(my !== token) return; errs = 0; cur.i++; speakNext(); };
    u.onerror = function(e){
      if(my !== token) return;
      if(e && (e.error === 'interrupted' || e.error === 'canceled')) return;
      if(++errs >= 3 || (e && (e.error === 'language-unavailable' || e.error === 'voice-unavailable'))){ errs = 0; toast('এই ডিভাইসে বাংলা কণ্ঠ পাওয়া যায়নি'); stop(); return; }
      cur.i++; speakNext();
    };
    synth.speak(u);
  }
  function start(ch, fromChain){
    synth.cancel(); token++;
    cur = {ch: ch, items: collect(ch), i: 0};
    tEl.innerHTML = '<b>' + (ch.querySelector('.label') ? ch.querySelector('.label').innerText : '') + '</b> · ' + (ch.querySelector('h2') ? ch.querySelector('h2').innerText : '');
    playing = true; pl.classList.add('show'); document.body.classList.add('ba-on'); setBtns();
    if(!fromChain && !voice && (synth.getVoices() || []).length && !/Android/i.test(navigator.userAgent))
      toast('বাংলা কণ্ঠ না থাকলে শোনা যাবে না — ফোনে চেষ্টা করুন');
    setTimeout(speakNext, 60);
  }
  function pause(){ playing = false; token++; synth.cancel(); setBtns(); }
  function resume(){ if(!cur) return; playing = true; setBtns(); speakNext(); }
  function stop(){ playing = false; token++; synth.cancel(); clearMark(); cur = null; pl.classList.remove('show'); document.body.classList.remove('ba-on'); setBtns(); }

  mainB.onclick = function(){ playing ? pause() : resume(); };
  pl.querySelector('.ba-stop').onclick = stop;
  pl.querySelector('.ba-next').onclick = function(){ if(!cur) return; token++; synth.cancel(); cur.i++; playing = true; setBtns(); speakNext(); };
  rateB.onclick = function(){
    rateI = (rateI + 1) % rates.length; showRate();
    try{ localStorage.setItem('ba-rate', rateI); }catch(e){}
    if(playing){ token++; synth.cancel(); speakNext(); }
  };

  /* প্রতিটি অধ্যায়ে "শুনুন" বোতাম */
  chapters.forEach(function(ch){
    var copy = ch.querySelector('.copy-btn'), meta = ch.querySelector('.ch-meta');
    var b = document.createElement('button'); b.className = 'listen-btn'; b.type = 'button';
    b.setAttribute('data-listen', ch.id); b.textContent = '🔊 শুনুন';
    b.onclick = function(){
      if(cur && cur.ch === ch){ playing ? pause() : resume(); }
      else start(ch, false);
    };
    if(copy) copy.parentNode.insertBefore(b, copy); else if(meta) meta.appendChild(b);
  });

  window.addEventListener('pagehide', function(){ synth.cancel(); });
})();
