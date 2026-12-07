
(function () {
  'use strict';
  var CFG = window.WHATSAPPI_CONFIG || window.CHATNA_CONFIG || window.APP_CONFIG || {};
  var APP_VER = '1.9 (build 33)';
  var API = CFG.url, ANON = CFG.anon;
  var S = { stories: [], viewer: null, vIdx: 0, vTimer: null, token: localStorage.getItem('wa_token') || null, me: null, chats: [], chat: null, msgs: [], tab: 'chats', people: [], poll: null, chatsPoll: null, authMode: 'login', lastAt: null };


  var DEMO = [
    { id: 'd1', name: 'نور عبد الرحمن', hue: 330, photo: 'img/demo/nour.svg', last: 'هتيجي بكرة ولا لأ؟', at: '09:42', unread: 2, msgs: [
      ['in', 'صباح الخير يا نور', '09:20'], ['out', 'صباح النور، إيه الأخبار؟', '09:24'],
      ['in', 'هتيجي بكرة ولا لأ؟', '09:42']] },
    { id: 'd2', name: 'عمر الشاذلي', hue: 205, photo: 'img/demo/omar.svg', last: 'أنت: تمام، نتقابل الساعة ٧', at: '08:15', unread: 0, msgs: [
      ['in', 'نتقابل فين بكرة؟', '08:02'], ['out', 'قدام المحطة الساعة ٧', '08:10'],
      ['out', 'تمام، نتقابل الساعة ٧', '08:15']] },
    { id: 'd3', name: 'مطعم النخيل', hue: 28, photo: 'img/demo/nakheel.svg', last: 'أوردرك وصل، بالهنا والشفا', at: 'أمس', unread: 0, msgs: [
      ['in', 'أوردرك وصل، بالهنا والشفا', '21:10']] },
    { id: 'd4', name: 'ياسمين فؤاد', hue: 268, photo: 'img/demo/yasmin.svg', last: 'الفيديو اللي بعتّه عجبني جداً', at: 'أمس', unread: 0, msgs: [
      ['out', 'بعتلك الفيديو اللي قلتلك عليه', '18:40'], ['in', 'الفيديو اللي بعتّه عجبني جداً', '19:05']] },
    { id: 'd5', name: 'أحمد سمير', hue: 160, photo: 'img/demo/ahmed.svg', last: 'أنت: أبعتلي العنوان تاني', at: 'السبت', unread: 0, msgs: [
      ['in', 'العنوان اتغير', '14:20'], ['out', 'أبعتلي العنوان تاني', '14:26']] }
  ];
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function timeShort(d) { if (!(d instanceof Date) || isNaN(d)) return ''; return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function dayLabel(d) {
    var t = new Date(), y = new Date(Date.now() - 864e5);
    if (d.toDateString() === t.toDateString()) return 'اليوم';
    if (d.toDateString() === y.toDateString()) return 'أمس';
    return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear();
  }
  function lastSeen(t) {
    var en = currentLang() === 'en';
    if (!t) return en ? 'last seen unknown' : 'آخر ظهور مش معروف';
    var d = new Date(t), diff = (Date.now() - d.getTime()) / 1000;
    if (diff < 60) return en ? 'online' : 'متصل الآن';
    if (diff < 3600) return en ? 'last seen ' + Math.floor(diff / 60) + ' min ago' : 'آخر ظهور قبل ' + Math.floor(diff / 60) + ' دقيقة';
    if (diff < 86400) return en ? 'last seen ' + Math.floor(diff / 3600) + ' h ago' : 'آخر ظهور قبل ' + Math.floor(diff / 3600) + ' ساعة';
    return (en ? 'last seen ' : 'آخر ظهور ') + dayLabel(d) + ' ' + timeShort(d);
  }
  var IC = {
    search: '<circle cx="10.8" cy="10.8" r="6.6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.8 15.8l4.4 4.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    plus: '<path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    back: '<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    close: '<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    send: '<path d="M3.4 20.4l17.4-8.4L3.4 3.6 3 10l12 2-12 2z"/>',
    chats: '<path d="M4.2 4.2h15.6a1.9 1.9 0 011.9 1.9v9.2a1.9 1.9 0 01-1.9 1.9H9.4l-5 4V6.1a1.9 1.9 0 011.8-1.9z" fill="currentColor"/><path d="M7.6 9.4h8.8M7.6 12.4h5.8" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>',
    status: '<circle cx="12" cy="12" r="8.3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-dasharray="3.6 3.2" stroke-linecap="round"/><circle cx="12" cy="12" r="3.5" fill="currentColor"/>',
    me: '<circle cx="12" cy="8" r="4.1" fill="currentColor"/><path d="M4.2 20.2c.9-4 4-6 7.8-6s6.9 2 7.8 6z" fill="currentColor"/>',
    calls: '<path d="M6.6 3.8h2.6l1.6 4-2 1.4a12 12 0 006 6l1.4-2 4 1.6v2.6a2 2 0 01-2.2 2A17.4 17.4 0 013.6 6a2 2 0 012.2-2.2z" fill="currentColor"/>',
    comm: '<circle cx="9" cy="9" r="3.2" fill="currentColor"/><circle cx="17" cy="10" r="2.4" fill="currentColor"/><path d="M3 19.4c.6-3 2.9-4.6 6-4.6s5.4 1.6 6 4.6z" fill="currentColor"/><path d="M15.6 19.4c.4-2.2 1.9-3.4 4-3.4 1.9 0 3.3 1 3.6 3.4z" fill="currentColor"/>',
    dots: '<circle cx="12" cy="5" r="1.9" fill="currentColor"/><circle cx="12" cy="12" r="1.9" fill="currentColor"/><circle cx="12" cy="19" r="1.9" fill="currentColor"/>',
    camera: '<path d="M4 8.2h3l1.4-2h7.2l1.4 2h3a1.6 1.6 0 011.6 1.6v8a1.6 1.6 0 01-1.6 1.6H4A1.6 1.6 0 012.4 19.8v-8A1.6 1.6 0 014 8.2z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="14" r="3.3" fill="none" stroke="currentColor" stroke-width="1.8"/>',
    image: '<rect x="3" y="4.6" width="18" height="14.8" rx="2.4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="8.4" cy="9.6" r="1.7" fill="currentColor"/><path d="M4 17.4l4.6-4.4 3.4 3.2 3-2.8 4.4 4z" fill="currentColor"/>',
    tick1: '<path d="M4 12.5l4 4 8-8.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    tick2: '<path d="M2 12.5l4 4 8-8.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 16.5l1.5 1.5 8-9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    clip: '<path d="M16.5 7.5l-6.8 6.8a3 3 0 104.2 4.2l7-7a4.6 4.6 0 10-6.5-6.5l-7 7a6.2 6.2 0 108.8 8.8l5.6-5.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11a6 6 0 0012 0M12 17v4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    lock: '<rect x="4.5" y="10" width="15" height="10" rx="2.4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 10V7.6a4 4 0 018 0V10" fill="none" stroke="currentColor" stroke-width="1.8"/>'
  };
  Object.assign(IC, {
    dev: '<rect x="3" y="4" width="12" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="17" y="9" width="4.5" height="11" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.7"/>',
    key: '<circle cx="8" cy="12" r="3.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M11.6 12H21M18 12v3.2M15 12v2.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    lock: '<rect x="4.5" y="10" width="15" height="10" rx="2.4" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M8 10V7.6a4 4 0 018 0V10" fill="none" stroke="currentColor" stroke-width="1.7"/>',
    lists: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.4" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="8.6" cy="10" r="1.7" fill="currentColor"/><path d="M12.4 9.6h5M12.4 13.4h5M6.4 15.6h9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    chatline: '<path d="M4 6.4h16v9.2H9.6L5.4 19v-3.4H4z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M8 10.4h8M8 12.8h5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
    palette: '<path d="M12 3.4a8.6 8.6 0 100 17.2c1.4 0 1.9-1 1.5-2-.5-1.3.4-2.2 1.8-2.2h1.6a3.1 3.1 0 003.1-3.1C20.9 7.4 17 3.4 12 3.4z" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="8.6" cy="10" r="1.2" fill="currentColor"/><circle cx="12" cy="7.8" r="1.2" fill="currentColor"/><circle cx="15.4" cy="10" r="1.2" fill="currentColor"/>',
    cast: '<path d="M3.6 8.4a13 13 0 0113 13M3.6 13.6a7.8 7.8 0 017.8 7.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><rect x="3.6" y="17.4" width="3.4" height="3.4" rx="1" fill="currentColor"/><path d="M14 4.4h6.4v12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    cal: '<rect x="3.6" y="5.4" width="16.8" height="15" rx="2.4" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M3.6 9.8h16.8M8 3.6v3.4M16 3.6v3.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    bell: '<path d="M12 3.6a5.6 5.6 0 015.6 5.6v4l1.8 3H4.6l1.8-3v-4A5.6 5.6 0 0112 3.6z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M10 19.2a2.2 2.2 0 004 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    db: '<path d="M20 7.4c0 1.9-3.6 3.4-8 3.4S4 9.3 4 7.4 7.6 4 12 4s8 1.5 8 3.4z" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M4 7.4v9.2c0 1.9 3.6 3.4 8 3.4s8-1.5 8-3.4V7.4" fill="none" stroke="currentColor" stroke-width="1.7"/>',
    access: '<circle cx="12" cy="4.6" r="2" fill="currentColor"/><path d="M12 7.6v7M6.4 10.4h11.2M8.6 20l3.4-5.4 3.4 5.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    globe: '<circle cx="12" cy="12" r="8.4" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M3.6 12h16.8M12 3.6c2.4 2.4 3.6 5.3 3.6 8.4s-1.2 6-3.6 8.4c-2.4-2.4-3.6-5.3-3.6-8.4S9.6 6 12 3.6z" fill="none" stroke="currentColor" stroke-width="1.6"/>',
    help: '<circle cx="12" cy="12" r="8.4" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M9.6 9.6a2.5 2.5 0 114.3 2.2c-.9.7-1.9 1.3-1.9 2.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="12" cy="17" r="1" fill="currentColor"/>',
    invite: '<circle cx="9" cy="9" r="3.4" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M2.8 19.4c.7-3.2 3.2-5 6.2-5s5.5 1.8 6.2 5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M17.4 8.6h4M19.4 6.6v4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    update: '<rect x="6" y="2.6" width="12" height="18.8" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M9.4 15.6l2 2 3.4-3.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    qr: '<rect x="3.6" y="3.6" width="6.4" height="6.4" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="14" y="3.6" width="6.4" height="6.4" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="3.6" y="14" width="6.4" height="6.4" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M14 14h2.6v2.6H14zM17.8 17.8h2.6v2.6h-2.6z" fill="currentColor"/>',
    edit: '<path d="M4 20l.9-4 11-11a2 2 0 012.8 0l.3.3a2 2 0 010 2.8l-11 11z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
    chev: '<path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>'
  });
  function svg(p, cls) { return '<svg class="' + (cls || 'icon') + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + p + '</svg>'; }
  IC.smile = '<circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="9" cy="10" r="1.15" fill="currentColor"/><circle cx="15" cy="10" r="1.15" fill="currentColor"/><path d="M8.2 14.2c1 1.6 2.3 2.4 3.8 2.4s2.8-.8 3.8-2.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>';
  IC.play = '<path d="M8 5.2l11 6.8-11 6.8z" fill="currentColor"/>';
  IC.pause = '<rect x="7" y="5.4" width="3.6" height="13.2" rx="1.2" fill="currentColor"/><rect x="13.4" y="5.4" width="3.6" height="13.2" rx="1.2" fill="currentColor"/>';
  IC.down = '<path d="M6 10l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
  IC.trash = '<path d="M4.6 7.4h14.8M9.4 7.4V5.2h5.2v2.2M6.6 7.4l.9 12.2h9l.9-12.2M10.2 11v5.4M13.8 11v5.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>';
  function av(o, cls) {
    var initial = (o.name || '?').trim().charAt(0);
    var hue = o.hue == null ? 150 : o.hue;
    var style = 'background:linear-gradient(160deg,hsl(' + hue + ',62%,58%),hsl(' + ((hue + 26) % 360) + ',58%,44%))';
    if (o.avatar_path) return '<span class="av ' + (cls || '') + '"><img src="' + esc(o.avatar_path) + '" alt=""></span>';
    return '<span class="av ' + (cls || '') + '" style="' + style + '">' + esc(initial) + '</span>';
  }
  function fatal(msg) {
    try {
      var r = document.getElementById('root');
      if (!r) return;
      r.innerHTML = '<div style="min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:28px;text-align:center;background:#F2F6F3;font-family:inherit">' +
        '<div style="width:64px;height:64px;border-radius:20px;background:#E4F3E9;display:grid;place-items:center;margin-bottom:16px;font-size:26px">!</div>' +
        '<b style="font-size:18px;color:#0B1F1A;margin-bottom:8px">حصلت مشكلة في التحميل</b>' +
        '<div style="font-size:13px;color:#5C7268;line-height:1.6;margin-bottom:18px;max-width:320px;word-break:break-word">' + esc(String(msg || 'خطأ غير معروف')).slice(0, 300) + '</div>' +
        '<button onclick="location.reload()" style="background:#128C7E;color:#fff;border:0;border-radius:16px;padding:14px 28px;font:inherit;font-weight:700">جرب تاني</button></div>';
    } catch (e) { }
  }
  function toast(m) {
    var t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = m; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('on'); }, 2600);
  }

  function api(fn, args) {
    return fetch(API + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { apikey: ANON, Authorization: 'Bearer ' + ANON, 'Content-Type': 'application/json', 'Content-Profile': 'wa', 'Accept-Profile': 'wa' },
      body: JSON.stringify(args || {})
    }).then(function (r) {
      return r.text().then(function (txt) {
        var data = null; try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = null; }
        if (!r.ok) { var err = new Error((data && data.message) || 'net'); err.code = (data && data.message) || 'net'; throw err; }
        return data;
      });
    });
  }

  /* ---------- auth ---------- */
  function authScreen() {
    try { window.__waAuthRenders = (window.__waAuthRenders || 0) + 1; } catch (e) { }
    var signup = S.authMode === 'signup';
    return '<div class="auth" data-mode="' + (signup ? 'signup' : 'login') + '"><div class="auth-card">' +
      '<div class="brand">WhatsAppi</div>' +
      '<div class="sub">شات بسيط وسريع، برقم موبايلك</div>' +
      '<div class="seg"><button data-act="auth-mode" data-v="login" class="' + (!signup ? 'on' : '') + '">دخول</button>' +
      '<button data-act="auth-mode" data-v="signup" class="' + (signup ? 'on' : '') + '">حساب جديد</button></div>' +
      (signup ? '<label class="lbl">الاسم</label><div class="input"><input id="f-name" placeholder="اسمك" autocomplete="name"></div>' : '') +
      '<label class="lbl">رقم الموبايل</label><div class="input"><span class="cc">EG +20</span><input id="f-phone" inputmode="numeric" placeholder="01012345678" autocomplete="tel"></div>' +
      '<label class="lbl">كلمة السر</label><div class="input"><input id="f-pass" type="password" placeholder="6 حروف أو أرقام على الأقل" autocomplete="' + (signup ? 'new-password' : 'current-password') + '"></div>' +
      '<div class="err" id="auth-err"></div>' +
      '<button class="btn" id="auth-btn" data-act="auth-go">' + (signup ? 'اعمل حساب' : 'دخول') + '</button>' +
      '<div class="fine">' + (signup ? 'بتسجل برقم موبايلك وكلمة سر، وكل حد مسجل في WhatsAppi تقدر تعمل معاه شات.' : 'لو معندكش حساب، اضغط حساب جديد فوق.') + '</div>' +
      '<div class="build-tag">build ' + esc(String(BUILD_ID || '').replace('whatsappi-', '')) + '</div>' +
      '<div class="diag" id="wa-diag">لمس: 0 · —</div>' +
      '</div></div>';
  }
  function normPhone(v) {
    var d = String(v || '').replace(/\D/g, '');
    if (d.indexOf('0020') === 0) d = d.slice(2);
    if (d.charAt(0) === '0') d = '20' + d.slice(1);
    if (d.indexOf('20') !== 0) d = '20' + d;
    return d;
  }
  async function doAuth() {
    var phoneEl = $('#f-phone'), passEl = $('#f-pass'), nameEl = $('#f-name'), errEl = $('#auth-err');
    var phone = normPhone(phoneEl && phoneEl.value), pass = passEl ? passEl.value : '', name = nameEl ? nameEl.value.trim() : '';
    function fail(m) { if (errEl) errEl.textContent = m; }
    if (!/^20\d{9,10}$/.test(phone)) return fail('اكتب رقم موبايل مصري صح، مثال 01012345678');
    if (pass.length < 6) return fail('كلمة السر لازم 6 حروف أو أرقام على الأقل');
    if (S.authMode === 'signup' && name.length < 2) return fail('اكتب اسمك');
    var btn = $('#auth-btn'); if (btn) { btn.disabled = true; btn.textContent = 'لحظة…'; }
    try {
      var r = S.authMode === 'signup' ? await api('signup', { p_phone: phone, p_pass: pass, p_name: name })
        : await api('login', { p_phone: phone, p_pass: pass });
      S.token = r.token; localStorage.setItem('wa_token', r.token); S.me = r.account;
      await boot().catch(function (e) { fatal((e && e.message) || 'boot error'); });
    } catch (e) {
      var c = e && e.code;
      fail(c === 'taken' ? 'الرقم ده مسجل قبل كده، جرب تدخل بيه' : c === 'bad' ? 'الرقم أو كلمة السر غلط' : c === 'phone' ? 'اكتب رقم موبايل مصري صح' : c === 'pass' ? 'كلمة السر لازم 6 حروف أو أرقام' : 'حصلت مشكلة، جرب تاني');
      if (btn) { btn.disabled = false; btn.textContent = S.authMode === 'signup' ? 'اعمل حساب' : 'دخول'; }
    }
  }
  async function boot() {
    if (!S.token) { render(); return; }
    var me = null, lastErr = null, i;
    for (i = 0; i < 3; i++) {
      try { me = await api('me', { p_token: S.token }); lastErr = null; break; }
      catch (e) {
        lastErr = e;
        var code = String((e && (e.code || e.message)) || '');
        if (code === 'auth' || /token|jwt|session/i.test(code)) break;
        await new Promise(function (r) { setTimeout(r, 600 * (i + 1)); });
      }
    }
    if (me) { S.me = me; render(); loadChats(); loadStories(); startChatsPoll(); return; }
    var c2 = String((lastErr && (lastErr.code || lastErr.message)) || '');
    if (c2 === 'auth' || /token|jwt|session/i.test(c2)) {
      /* the server really rejected this token: sign out */
      S.token = null; localStorage.removeItem('wa_token'); render(); return;
    }
    /* network trouble only: keep the session, never sign the user out */
    elog('boot network: ' + c2);
    fatal('مش قادر أوصل للسيرفر. اتأكد من النت وجرب تاني. حسابك زي ما هو.');
  }
  function logout() { S.token = null; S.me = null; S.screen = null; S.screenVal = null; localStorage.removeItem('wa_token'); stopPolls(); render(); }

  /* ---------- data ---------- */
  async function loadChats() {
    if (!S.token) return;
    try { S.chats = (await api('my_chats', { p_token: S.token })) || []; } catch (e) { S.chats = []; }
    if (!S.chat) render();
  }
  function startChatsPoll() { stopChatsPoll(); S.chatsPoll = setInterval(function () { if (!S.chat) loadChats(); }, 8000); }
  function stopChatsPoll() { if (S.chatsPoll) { clearInterval(S.chatsPoll); S.chatsPoll = null; } }
  function stopPolls() { stopChatsPoll(); if (S.poll) { clearInterval(S.poll); S.poll = null; } }

  async function loadStories() {
    if (!S.token) return;
    try { S.stories = (await api('story_feed', { p_token: S.token })) || []; } catch (e) { S.stories = []; }
    if (!S.chat && !S.demo) render();
  }
  async function openChat(row) {
    S.chat = row; S.msgs = []; S.lastAt = null; render();
    await loadMsgs();
    if (S.chat) api('mark_read', { p_token: S.token, p_chat: row.chat_id }).catch(function () { });
    if (S.poll) clearInterval(S.poll);
    S.poll = setInterval(async function () {
      if (!S.chat) return;
      try {
        var more = await api('messages', { p_token: S.token, p_chat: S.chat.chat_id, p_after: S.lastAt });
        if (more && more.length) { S.msgs = S.msgs.concat(more); S.lastAt = more[more.length - 1].created_at; renderMsgs(); }
      } catch (e) { }
    }, 3000);
  }
  async function loadMsgs() {
    if (!S.chat) return;
    try {
      var list = await api('messages', { p_token: S.token, p_chat: S.chat.chat_id }) || [];
      S.msgs = list; S.lastAt = list.length ? list[list.length - 1].created_at : null;
    } catch (e) { S.msgs = []; }
    renderMsgs();
  }
  function uploadMedia(file) {
    var ext = (file.name && file.name.split('.').pop()) || (file.type.indexOf('video') === 0 ? 'mp4' : file.type.indexOf('audio') === 0 ? 'webm' : 'jpg');
    var path = 'wa/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
    return fetch(API + '/storage/v1/object/wamedia/' + path, {
      method: 'POST',
      headers: { apikey: ANON, Authorization: 'Bearer ' + ANON, 'Content-Type': file.type || 'application/octet-stream', 'x-upsert': 'true' },
      body: file
    }).then(function (r) {
      if (!r.ok) throw new Error('upload');
      return API + '/storage/v1/object/public/wamedia/' + path;
    });
  }
  async function sendMedia(file) {
    if (!S.chat) return;
    var kind = file.type.indexOf('video') === 0 ? 'video' : file.type.indexOf('audio') === 0 ? 'voice' : 'image';
    toast('جاري الرفع…');
    try {
      var url = await uploadMedia(file);
      var m = await api('send', { p_token: S.token, p_chat: S.chat.chat_id, p_kind: kind, p_body: null, p_media: url });
      S.msgs.push(m); S.lastAt = m.created_at; renderMsgs(); loadChats(); toast('اتبعتت');
    } catch (e) { toast('الملف ماراحش، جرب تاني'); }
  }
  async function sendMsg() {
    var inp = $('#m-input'); if (!inp || !S.chat) return;
    var body = inp.value.trim(); if (!body) return;
    inp.value = ''; inp.style.height = '';
    try {
      var m = await api('send', { p_token: S.token, p_chat: S.chat.chat_id, p_kind: 'text', p_body: body });
      S.msgs.push(m); S.lastAt = m.created_at; renderMsgs(); loadChats();
    } catch (e) { toast('الرسالة مابعتتش، جرب تاني'); inp.value = body; }
  }

  /* ---------- render ---------- */
  function render() {
    var root = $('#root');
    try { if (window.WaNative && WaNative.signedOut) WaNative.signedOut(!S.me); } catch (e) { }
    var keep = null;
    try {
      var ae = document.activeElement;
      if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA') && ae.id) {
        keep = { id: ae.id, val: ae.value, s: ae.selectionStart, e: ae.selectionEnd };
      }
    } catch (e) { }
    if ((S.tab === 'communities' && !FEATURES.communities) || (S.tab === 'calls' && !FEATURES.calls)) S.tab = 'chats';
    setTimeout(syncBack, 0);
    if (!S.me) {
      var painted = root.querySelector('.auth');
      if (painted && painted.getAttribute('data-mode') === (S.authMode || 'login')) { localize(root); return; }
      root.innerHTML = authScreen(); localize(root); return;
    }
    if (S.viewer) { root.innerHTML = shell(); renderViewer(); localize(root); return; }
    if (S.screen) { root.innerHTML = screenHtml(); localize(root); return; }
    if (S.demo) { root.innerHTML = demoChatScreen(S.demo); localize(root); return; }
    if (S.chat) { root.innerHTML = chatScreen(); renderMsgs(); wireComposer(); localize(root); return; }
    root.innerHTML = shell();
    if (S.tab === 'chats' && !S.screen) wireHome();
    localize(root);
    restoreFocus(keep);
    syncBack();
  }
  function restoreFocus(keep) {
    if (!keep) return;
    try {
      var el = document.getElementById(keep.id);
      if (!el) return;
      if (el.type !== 'password' && el.value !== keep.val) el.value = keep.val;
      el.focus();
      if (keep.s != null && el.setSelectionRange) el.setSelectionRange(keep.s, keep.e);
    } catch (e) { }
  }
  function shell() {
    var title = { chats: 'WhatsAppi', status: 'التحديثات', communities: 'المجتمعات', calls: 'المكالمات', me: 'الإعدادات' }[S.tab] || 'WhatsAppi';
    var right = '';
    if (S.tab === 'chats') right = '<button class="tb-btn" data-act="tab-camera" aria-label="الكاميرا">' + svg(IC.camera, 'icon sm') + '</button>';
    if (S.tab === 'calls') right = '<button class="tb-btn" data-act="new-chat" aria-label="مكالمة جديدة">' + svg(IC.plus, 'icon sm') + '</button>';
    var head = '<div class="topbar' + (S.tab === 'chats' ? ' home-top' : '') + '"><div class="wordmark">' + esc(title) + '</div><div class="spacer"></div>' + right +
      '<button class="tb-btn" data-act="main-menu" aria-label="المزيد">' + svg(IC.dots, 'icon sm') + '</button></div>';
    var body = S.tab === 'chats' ? chatsTab() : S.tab === 'status' ? statusTab() :
      S.tab === 'communities' ? soonTab('communities') :
      S.tab === 'calls' ? soonTab('calls') : settingsTab();
    var fab = S.tab === 'chats' ? '<button class="fab" data-act="new-chat" aria-label="محادثة جديدة">' + svg(IC.plus) + '</button>' :
      S.tab === 'status' ? '<button class="fab cam" data-act="post-status" aria-label="حالة جديدة">' + svg(IC.camera) + '<i class="fab-plus">+</i></button>' : '';
    return '<div class="app">' + head + '<div class="body">' + body + '</div>' + fab + tabbar() + '</div>';
  }
  function tabbar() {
    var unread = (S.chats || []).reduce(function (n, c) { return n + (Number(c.unread) || 0); }, 0);
    function b(id, label, icon) {
      var badge = (id === 'chats' && unread > 0) ? '<i class="tbadge">' + (unread > 99 ? '99+' : unread) + '</i>' : '';
      return '<button data-act="tab" data-v="' + id + '" class="' + (S.tab === id ? 'on' : '') + '"><span class="ticon">' + svg(icon, 'icon lg') + badge + '</span><span class="tlabel">' + label + '</span></button>';
    }
    return '<div class="tabbar">' + b('chats', 'المحادثات', IC.chats) + b('status', 'التحديثات', IC.status) +
      (FEATURES.communities ? b('communities', 'المجتمعات', IC.comm) : '') +
      (FEATURES.calls ? b('calls', 'المكالمات', IC.calls) : '') + '</div>';
  }
  function chatsTab() {
    var q = (S.q || '').trim().toLowerCase();
    var filter = S.filter || 'all';
    var realUnread = (S.chats || []).reduce(function (n, c) { return n + (Number(c.unread) || 0); }, 0);
    var demo = !S.chats.length && CFG.demo !== false;
    var rows = '';
    if (demo) {
      rows = '<div class="demo-note">محادثات تجريبية للعرض، مش بيانات حقيقية. ابدأ شات حقيقي من الزرار الأخضر.</div>' +
        DEMO.map(function (d) {
          return '<div class="chat-row" data-act="open-demo" data-v="' + d.id + '" data-s="' + esc((d.name + ' ' + d.last).toLowerCase()) + '">' +
            av({ name: d.name, hue: d.hue, avatar_path: d.photo }, 'md') +
            '<div class="meta"><div class="l1"><div class="name">' + esc(d.name) + '</div>' +
            '<div class="time' + (d.unread ? ' un' : '') + '">' + esc(d.at) + '</div></div>' +
            '<div class="l2"><div class="last">' + esc(d.last) + '</div>' + (d.unread ? '<i class="unread">' + d.unread + '</i>' : '') + '</div></div>' +
            '<span class="demo-tag">تجريبي</span></div>';
        }).join('');
    } else if (!S.chats.length) {
      rows = '<div class="empty"><b>مفيش محادثات لسه</b>اضغط الزرار الأخضر وابدأ شات مع أي حد مسجل في WhatsAppi.</div>';
    } else {
      rows = S.chats.map(function (c) {
        var when = c.last_at ? timeShort(new Date(c.last_at)) : '';
        var un = Number(c.unread) || 0;
        var mine = c.last_sender && c.last_sender === (S.me && S.me.id);
        var pre = mine ? 'أنت: ' : '';
        var last = c.last_body ? pre + c.last_body : (c.last_kind && c.last_kind !== 'text' ? pre + 'رسالة' : 'ابدأ المحادثة');
        var ticks = mine ? '<span class="tk' + (c.other_read ? ' read' : '') + '">' + svg(IC.tick2, 'icon xs') + '</span>' : '';
        return '<div class="chat-row" data-act="open-chat" data-v="' + esc(c.chat_id) + '" data-unread="' + (un ? 1 : 0) + '" data-s="' + esc((c.other_name + ' ' + last).toLowerCase()) + '">' +
          av({ name: c.other_name, hue: c.other_hue, avatar_path: c.other_avatar }, 'md') +
          '<div class="meta"><div class="l1"><div class="name">' + esc(c.other_name) + '</div>' +
          '<div class="time' + (un ? ' un' : '') + '">' + when + '</div></div>' +
          '<div class="l2"><div class="last">' + ticks + esc(last) + '</div>' + (un ? '<i class="unread">' + un + '</i>' : '') + '</div></div></div>';
      }).join('');
    }
    var chips = '<div class="chips">' +
      '<button class="chip' + (filter === 'all' ? ' on' : '') + '" data-act="home-filter" data-v="all">الكل</button>' +
      '<button class="chip' + (filter === 'unread' ? ' on' : '') + '" data-act="home-filter" data-v="unread">غير مقروء' + (realUnread ? ' <b>' + realUnread + '</b>' : '') + '</button>' +
      '<button class="chip plus" data-act="new-chat" aria-label="محادثة جديدة">' + svg(IC.plus, 'icon xs') + '</button></div>';
    return '<div class="home"><div class="home-search">' + svg(IC.search, 'icon sm') +
      '<input id="home-q" placeholder="ابحث" value="' + esc(S.q || '') + '" autocomplete="off"></div>' + chips +
      '<div class="chat-list" id="chat-list">' + rows + '</div></div>';
  }
  function wireLongPress() {
    document.querySelectorAll('.wordmark').forEach(function (el) {
      if (el._lp) return; el._lp = true;
      var t = null;
      function start() { t = setTimeout(function () { elog('log opened'); showLog(); }, 700); }
      function stop() { if (t) { clearTimeout(t); t = null; } }
      el.addEventListener('touchstart', start); el.addEventListener('touchend', stop);
      el.addEventListener('touchmove', stop); el.addEventListener('mousedown', start);
      el.addEventListener('mouseup', stop); el.addEventListener('mouseleave', stop);
    });
  }
  function wireHome() {
    var inp = document.getElementById('home-q');
    if (!inp) return;
    inp.addEventListener('input', function () {
      S.q = inp.value;
      var q = inp.value.trim().toLowerCase();
      document.querySelectorAll('#chat-list .chat-row').forEach(function (r) {
        var hay = r.getAttribute('data-s') || '';
        var unread = r.getAttribute('data-unread') === '1';
        var okQ = !q || hay.indexOf(q) !== -1;
        var okF = (S.filter || 'all') === 'all' || unread;
        r.style.display = (okQ && okF) ? '' : 'none';
      });
    });
  }
  function stThumb(g) {
    var list = (g && g.stories) || [];
    var m = list.filter(function (x) { return x.media_path; }).slice(-1)[0];
    if (!m) return '';
    if (m.kind === 'video') return '<span class="st-thumb"><video src="' + esc(m.media_path) + '" muted playsinline preload="metadata"></video><i class="st-play">▶</i></span>';
    return '<span class="st-thumb"><img src="' + esc(m.media_path) + '" alt=""></span>';
  }
  function statusTab() {
    var mine = S.stories.filter(function (g) { return g.mine; })[0];
    var others = S.stories.filter(function (g) { return !g.mine; });
    var mineRow = '<div class="status-row" data-act="' + (mine ? 'open-status-mine' : 'post-status') + '">' +
      '<span class="ring ' + (mine ? 'has' : 'add') + '">' + av(S.me || {}, 'md') + (mine ? '' : '<i class="plus-badge">+</i>') + '</span>' +
      '<div class="st-meta"><b>' + (mine ? 'حالتي' : 'أضف حالة') + '</b><small>' + (mine ? (mine.count + ' تحديث · ' + timeShort(new Date(mine.last_at))) : 'شارك فكرة') + '</small></div></div>';
    var list = others.length ? others.map(function (g) {
      return '<div class="status-row" data-act="open-status" data-v="' + esc(g.account_id) + '">' +
        '<span class="ring ' + (g.unseen ? 'unseen' : 'seen') + '">' + av({ name: g.name, hue: g.hue, avatar_path: g.avatar_path }, 'md') + '</span>' +
        '<div class="st-meta"><b>' + esc(g.name) + '</b><small>' + g.count + ' تحديث · ' + timeShort(new Date(g.last_at)) + '</small></div>' +
        stThumb(g) + '</div>';
    }).join('') : '<div class="empty" style="margin-top:24px"><b>مفيش حالات جديدة</b>حالات أصحابك هتظهر هنا.</div>';
    return '<div class="status-wrap">' +
      '<div class="st-title">الحالة<span class="spacer"></span><span class="st-lock">' + svg(IC.lock, 'icon xs') + '</span></div>' + mineRow +
      '<div class="st-label">آخر التحديثات</div>' + list + '</div>';
  }

  /* ---------- settings screens ---------- */
  var PRIV_LABEL = { everyone: 'الكل', contacts: 'جهات الاتصال', nobody: 'لا أحد' };
  function setRow(icon, title, sub, act, val) {
    return '<button class="set-item" data-act="' + act + '"' + (val ? ' data-v="' + esc(val) + '"' : '') + '>' +
      svg(IC[icon] || IC.dots, 'icon ln') +
      '<span class="si-tx"><b>' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span></button>';
  }
  function subScreen(title, body) {
    return '<div class="sub-screen"><div class="sub-head">' +
      '<button class="tb-btn back-btn" data-act="set-back" aria-label="رجوع">' + svg(IC.back, 'icon sm') + '</button>' +
      '<h1>' + esc(title) + '</h1></div><div class="sub-body">' + body + '</div></div>';
  }
  async function loadSettings() {
    try { S.settings = await api('my_settings', { p_token: S.token }); } catch (e) { S.settings = S.settings || null; }
    if (S.settings && S.settings.lang && S.settings.lang !== S.langPref) {
      S.langPref = S.settings.lang;
      try { localStorage.setItem('wa_lang', S.settings.lang); } catch (e) { }
      applyLang();
    }
  }
  /* A row or tab only ships when it does something real. Flip to true as each one is built. */
  var FEATURES = {
    lists: true, devices: true, backup: true, broadcasts: true, events: true,
    notifications: true, storage: true, accessibility: true, help: true, qr: true,
    communities: true, calls: true
  };
  /* status copy for screens that are not built yet: says what it will do, in one line */
  function t2(ar, en) { return currentLang() === 'en' ? en : ar; }
  var SOON = {
    communities: [['المجتمعات', 'هنا هتلاقي المجتمعات اللي بتشارك فيها، ومين معاك في كل واحد. بنجهزها وهتوصلك في تحديث.'], ['Communities', 'This is where the communities you are part of will live. It is being built and arrives in an update.']],
    calls: [['المكالمات', 'هنا هتلاقي سجل المكالمات الصوتية والفيديو، ومكالمات فايتة ومستلمة. بنجهزها وهتوصلك في تحديث.'], ['Calls', 'This is where voice and video call history will live. It is being built and arrives in an update.']],
    devices: [['الأجهزة المرتبطة', 'هنا تربط جهاز تاني بحسابك. الحساب بيفتح على جهاز واحد دلوقتي، والربط جاي في تحديث.'], ['Linked devices', 'This is where you will link another device. The account opens on one device for now; linking arrives in an update.']],
    lists: [['القوائم', 'هنا تنظّم الناس في قوائم وتبعتلهم مرة واحدة. محتاجة المجموعات الأول، وجاية في تحديث.'], ['Lists', 'This is where you will group people into lists and message them at once. It needs groups first and arrives in an update.']],
    backup: [['المحادثات', 'هنا نسخة احتياطية للمحادثات. محادثاتك محفوظة على السيرفر وبتظهر لما تسجل دخول، والنسخة الاحتياطية جاية في تحديث.'], ['Chats', 'This is where chat backup will live. Your chats are stored on the server and appear when you sign in; backup arrives in an update.']],
    broadcasts: [['البث', 'هنا تبعت رسالة واحدة لقائمة كاملة. محتاج القوائم الأول، وجاي في تحديث.'], ['Broadcasts', 'This is where one message goes to a whole list. It needs lists first and arrives in an update.']],
    events: [['الأحداث', 'هنا تعمل حدث وتشوف مين جاي. جاي في تحديث.'], ['Events', 'This is where you will create an event and see who is coming. It arrives in an update.']],
    notifications: [['الإشعارات', 'هنا تتحكم في إشعارات الرسائل والمكالمات. جاية في تحديث.'], ['Notifications', 'This is where message and call notifications will be controlled. It arrives in an update.']],
    storage: [['الحفظ والبيانات', 'هنا تشوف استهلاك الشبكة وتظبط التحميل التلقائي. جاي في تحديث.'], ['Storage and data', 'This is where network use and auto-download will be controlled. It arrives in an update.']],
    accessibility: [['إمكانية الوصول', 'هنا تكبّر الخط وتزوّد التباين. جاي في تحديث. لحد ساعتها تقدر تكبّر الخط من إعدادات الموبايل.'], ['Accessibility', 'This is where text size and contrast will be set. It arrives in an update; for now you can enlarge text from the phone settings.']],
    help: [['المساعدة والدعم', 'هنا توصل للدعم. ابعتلنا وصف المشكلة من نفس الرقم المسجل وهنرد عليك.'], ['Help and feedback', 'This is where you reach support. Send us the problem from the number you signed up with and we will reply.']],
    qr: [['كود QR', 'هنا كود QR لربط جهاز تاني بحسابك. جاي في تحديث.'], ['QR code', 'This is where a QR code links another device to your account. It arrives in an update.']]
  };
  function soonCard(key) {
    var row = SOON[key] || [['قريب', 'الشاشة دي جاية في تحديث.'], ['Soon', 'This screen arrives in an update.']];
    var ar = currentLang() === 'en' ? row[1] : row[0];
    return '<div class="soon-card">' + svg(IC.palette, 'icon ln') + '<b>' + esc(ar[0]) + '</b><p>' + esc(ar[1]) + '</p></div>';
  }
  function settingsScreen() {
    var me = S.me || {};
    var rows = '';
    if (FEATURES.devices) rows += setRow('dev', 'الأجهزة المرتبطة', 'استخدم WhatsAppi على أجهزة تانية', 'set-soon', 'devices');
    rows += setRow('key', 'الحساب', 'رقمك، تسجيل الخروج', 'set-account');
    rows += setRow('lock', 'الخصوصية', 'آخر ظهور، صورة البروفايل، النبذة، الحالة', 'set-privacy');
    if (FEATURES.lists) rows += setRow('lists', 'القوائم', 'نظّم الناس والمجموعات', 'set-soon', 'lists');
    if (FEATURES.backup) rows += setRow('chatline', 'المحادثات', 'سجل المحادثات والنسخ الاحتياطي', 'set-soon', 'backup');
    rows += setRow('palette', 'المظهر', 'ثيم التطبيق', 'set-appearance');
    if (FEATURES.broadcasts) rows += setRow('cast', 'البث', 'إدارة القوائم وإرسال بث', 'set-soon', 'broadcasts');
    if (FEATURES.events) rows += setRow('cal', 'الأحداث', 'شوف الأحداث واعملها', 'set-soon', 'events');
    if (FEATURES.notifications) rows += setRow('bell', 'الإشعارات', 'إشعارات الرسائل والمكالمات', 'set-soon', 'notifications');
    if (FEATURES.storage) rows += setRow('db', 'الحفظ والبيانات', 'استهلاك الشبكة والتحميل التلقائي', 'set-soon', 'storage');
    if (FEATURES.accessibility) rows += setRow('access', 'إمكانية الوصول', 'تباين أعلى وحجم خط', 'set-soon', 'accessibility');
    rows += setRow('globe', 'لغة التطبيق', langLabel(), 'set-lang-open');
    if (FEATURES.help) rows += setRow('help', 'المساعدة والدعم', 'تواصل معانا', 'set-help');
    rows += setRow('invite', 'ادعُ صديقًا', 'ابعتلهم لينك WhatsAppi', 'set-invite');
    rows += setRow('update', 'تحديثات التطبيق', 'النسخة الحالية', 'set-updates');
    return '<div class="set-screen">' +
      '<div class="set-band"><div class="set-topbar">' +
        '<button class="tb-btn back-btn" data-act="set-close" aria-label="رجوع">' + svg(IC.back, 'icon sm') + '</button>' +
        '<div class="spacer"></div>' +
        '<button class="tb-btn" data-act="new-chat" aria-label="بحث">' + svg(IC.search, 'icon sm') + '</button>' +
        (FEATURES.qr ? '<button class="tb-btn" data-act="set-qr" aria-label="كود QR">' + svg(IC.qr, 'icon sm') + '</button>' : '') +
        '<button class="tb-btn" data-act="set-profile" aria-label="تعديل">' + svg(IC.edit, 'icon sm') + '</button>' +
      '</div><button class="set-avatar" data-act="av-pick" aria-label="صورة البروفايل">' + av(me, 'xl') +
        '<span class="set-av-cam">' + svg(IC.camera, 'icon xs') + '</span></button></div>' +
      '<div class="set-card2"><button class="set-name" data-act="set-profile">' + esc(me.name || '') + svg(IC.chev, 'icon xs') + '</button>' +
      '<div class="set-list">' + rows + '</div>' +
      '<div class="set-fine">WhatsAppi · نسخة ' + esc(APP_VER) + '</div></div></div>';
  }
  function profileScreen() {
    var me = S.me || {};
    return subScreen('البروفايل',
      '<div class="prof-wrap"><button class="prof-av" data-act="av-pick">' + av(me, 'xl') +
      '<span class="prof-cam">' + svg(IC.camera, 'icon sm') + '</span></button>' +
      '<label class="lbl">الاسم</label><div class="input"><input id="pf-name" value="' + esc(me.name || '') + '"></div>' +
      '<label class="lbl">النبذة</label><div class="input"><input id="pf-bio" value="' + esc(me.bio || '') + '" placeholder="اكتب حاجة عنك"></div>' +
      '<button class="btn" data-act="set-save-profile">حفظ</button>' +
      '<div class="fine">الصورة والاسم والنبذة بيظهروا في المحادثات والتحديثات على طول.</div></div>');
  }
  function privacyScreen() {
    var st = S.settings || {};
    function row(key, title, sub, field) {
      return '<button class="set-item" data-act="set-priv-sheet" data-v="' + key + '">' + svg(IC[key === 'last_seen' ? 'access' : key === 'photo' ? 'invite' : key === 'about' ? 'help' : 'status'], 'icon ln') +
        '<span class="si-tx"><b>' + title + '</b><small>' + sub + '</small></span>' +
        '<span class="set-val">' + PRIV_LABEL[st[field] || 'everyone'] + '</span></button>';
    }
    return subScreen('الخصوصية',
      '<div class="set-list card">' +
      row('last_seen', 'آخر ظهور', 'مين يشوف آخر مرة كنت متصل', 'last_seen_privacy') +
      row('photo', 'صورة البروفايل', 'مين يشوف صورتك', 'photo_privacy') +
      row('about', 'النبذة', 'مين يشوف النبذة بتاعتك', 'about_privacy') +
      row('status', 'الحالة', 'مين يشوف تحديثات الحالة', 'status_privacy') +
      '</div><div class="fine">الاختيار بيتطبق فعلاً: اللي مش مسموح له مش هيشوف الحاجة في التطبيق بتاعه.</div>');
  }
  function accountScreen() {
    var st = S.settings || {}, me = S.me || {};
    return subScreen('الحساب',
      '<div class="set-list card">' +
      '<div class="set-item static"><span class="si-tx"><b>رقم الموبايل</b><small>+' + esc((st.phone || me.phone || '')) + '</small></span></div>' +
      '<div class="set-item static"><span class="si-tx"><b>كلمة السر</b><small>متخزنة مشفرة على السيرفر. تغييرها من هنا لسه مش متاح.</small></span></div>' +
      '</div>' +
      '<button class="btn danger" data-act="set-logout">تسجيل الخروج</button>' +
      '<div class="fine">تسجيل الخروج بيمسح الجلسة من الجهاز ويرجعك لشاشة الدخول.</div>');
  }
  function appearanceScreen() {
    var dark = document.documentElement.dataset.theme === 'dark';
    return subScreen('المظهر',
      '<div class="set-list card">' +
      '<button class="set-item" data-act="set-theme"><span class="si-tx"><b>الوضع الغامق</b><small>' + (dark ? 'مشغل' : 'مقفول') + '</small></span>' +
      '<span class="set-sw' + (dark ? ' on' : '') + '"><i></i></span></button>' +
      '</div><div class="fine">الوضع الغامق بيتحفظ على الجهاز.</div>');
  }
  function langScreen() {
    var cur = S.langPref || localStorage.getItem('wa_lang') || 'ar';
    function row(v, label, sub) {
      return '<button class="set-item" data-act="set-lang" data-v="' + v + '"><span class="si-tx"><b>' + label + '</b>' +
        (sub ? '<small>' + sub + '</small>' : '') + '</span>' + (cur === v ? '<span class="set-val">✓</span>' : '') + '</button>';
    }
    return subScreen('لغة التطبيق',
      '<div class="set-list card">' +
      row('ar', 'العربية', 'من اليمين للشمال') +
      row('en', 'English', 'Left to right') +
      row('device', 'حسب الجهاز', 'بيتبع لغة الموبايل') +
      '</div><div class="fine">الاختيار بيتطبق على طول وبيتحفظ على الجهاز وعلى حسابك.</div>');
  }
  function helpScreen() {
    return subScreen('المساعدة والدعم', soonCard('help'));
  }
  function inviteScreen() {
    return subScreen('ادعُ صديقًا',
      '<div class="set-list card"><div class="set-item static"><span class="si-tx"><b>لينك WhatsAppi</b><small>https://naqza.github.io/whatsappi/</small></span></div></div>' +
      '<button class="btn" data-act="set-invite-copy">انسخ اللينك</button>' +
      '<button class="btn ghost" data-act="set-invite-share">شارك اللينك</button>');
  }
  function updatesScreen() {
    return subScreen('تحديثات التطبيق',
      '<div class="set-list card"><div class="set-item static"><span class="si-tx"><b>النسخة الحالية</b><small>' + esc(APP_VER) + '</small></span></div>' +
      '<div class="set-item static"><span class="si-tx"><b>التحديث</b><small>التطبيق بيحدّث نفسه لما تفتحه وهو متصل.</small></span></div></div>' +
      '<button class="btn" data-act="set-check-update">تحقق من التحديث دلوقتي</button>');
  }
  function soonScreen(val) {
    var key = String(val || '').split('|')[0];
    var title = (SOON[key] ? (currentLang() === 'en' ? SOON[key][1][0] : SOON[key][0][0]) : key);
    return subScreen(title, soonCard(key));
  }
  function screenHtml() {
    switch (S.screen) {
      case 'settings': return settingsScreen();
      case 'profile': return profileScreen();
      case 'privacy': return privacyScreen();
      case 'account': return accountScreen();
      case 'appearance': return appearanceScreen();
      case 'lang': return langScreen();
      case 'help': return helpScreen();
      case 'invite': return inviteScreen();
      case 'updates': return updatesScreen();
      case 'qr': return soonScreen('qr');
      case 'soon': return soonScreen(S.screenVal);
      default: return settingsScreen();
    }
  }
  function openScreen(name, val) {
    S.screen = name; S.screenVal = val || null; render(); navPush('screen');
    if (name === 'profile' || name === 'settings' || name === 'privacy' || name === 'account') {
      loadSettings().then(function () { if (S.screen) render(); });
    }
  }
  function squareJpeg(file) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        try {
          var s = Math.min(img.naturalWidth, img.naturalHeight) || 1;
          var sx = (img.naturalWidth - s) / 2, sy = (img.naturalHeight - s) / 2;
          var cv = document.createElement('canvas'); cv.width = cv.height = 512;
          var ctx = cv.getContext('2d');
          ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 512, 512);
          ctx.drawImage(img, sx, sy, s, s, 0, 0, 512, 512);
          cv.toBlob(function (bl) {
            URL.revokeObjectURL(url);
            if (!bl) return rej(new Error('blob'));
            res(new File([bl], 'avatar.jpg', { type: 'image/jpeg' }));
          }, 'image/jpeg', 0.86);
        } catch (e) { URL.revokeObjectURL(url); rej(e); }
      };
      img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('image')); };
      img.src = url;
    });
  }
  async function setAvatar(file) {
    if (!file) return;
    if (file.size > 12 * 1024 * 1024) { toast('الصورة كبيرة، أقصى حجم ١٢ ميجا'); return; }
    toast('جاري رفع الصورة…');
    try {
      var small = await squareJpeg(file);
      var url = await uploadMedia(small);
      S.me = await api('update_me', { p_token: S.token, p_avatar: url });
      closeSheets();
      toast('اتحفظت صورة البروفايل');
      render();
      loadChats();
    } catch (e) { toast('الصورة ماراحتش، جرب تاني'); }
  }
  async function clearAvatar() {
    try {
      S.me = await api('update_me', { p_token: S.token, p_avatar: '' });
      closeSheets(); toast('اتشالت الصورة'); render(); loadChats();
    } catch (e) { toast('مش قادر أشيل الصورة، جرب تاني'); }
  }
  function avatarSheet() {
    var me = S.me || {};
    var has = !!(me.avatar_path || '');
    sheet('<div class="sheet-head"><button class="tb-btn back-btn" data-act="sheet-close" aria-label="رجوع">' + svg(IC.back, 'icon sm') + '</button>' +
      '<h2>صورة البروفايل</h2><div class="spacer"></div></div>' +
      '<div class="sheet-body" style="padding:0">' +
      '<button class="set-item" data-act="av-camera">' + svg(IC.camera, 'icon ln') + '<span class="si-tx"><b>الكاميرا</b><small>صوّر صورة جديدة</small></span></button>' +
      '<button class="set-item" data-act="av-gallery">' + svg(IC.image, 'icon ln') + '<span class="si-tx"><b>المعرض</b><small>اختار صورة من جهازك</small></span></button>' +
      (has ? '<button class="set-item" data-act="av-remove">' + svg(IC.trash, 'icon ln') + '<span class="si-tx"><b>إزالة الصورة</b><small>هترجع الحرف الأول من اسمك</small></span></button>' : '') +
      '</div><input type="file" id="av-cam" accept="image/*" capture="environment" hidden>' +
      '<input type="file" id="av-gal" accept="image/*" hidden>', 'sheet-avatar');
    setTimeout(function () {
      [['av-cam', 1], ['av-gal', 0]].forEach(function (pair) {
        var f = document.getElementById(pair[0]);
        if (f) f.addEventListener('change', function () { if (f.files && f.files[0]) setAvatar(f.files[0]); f.value = ''; });
      });
    }, 40);
  }
  function privSheet(key) {
    var st = S.settings || {};
    var cur = st[{ last_seen: 'last_seen_privacy', photo: 'photo_privacy', about: 'about_privacy', status: 'status_privacy' }[key]] || 'everyone';
    var titles = { last_seen: 'آخر ظهور', photo: 'صورة البروفايل', about: 'النبذة', status: 'الحالة' };
    var body = ['everyone', 'contacts', 'nobody'].map(function (v) {
      return '<button class="set-item" data-act="set-priv" data-v="' + key + '|' + v + '"><span class="si-tx"><b>' + PRIV_LABEL[v] + '</b></span>' +
        (cur === v ? '<span class="set-val">✓</span>' : '') + '</button>';
    }).join('');
    sheet('<div class="sheet-head"><button class="tb-btn back-btn" data-act="sheet-close" aria-label="رجوع">' + svg(IC.back, 'icon sm') + '</button><h2>' + (titles[key] || '') + '</h2><div class="spacer"></div></div>' +
      '<div class="sheet-body" style="padding:0">' + body + '</div>', 'sheet-priv');
  }

  function soonTab(key) {
    return '<div class="soon-wrap">' + soonCard(key) + '</div>';
  }
  function settingsTab() {
    var me = S.me || {};
    return '<div class="set-wrap">' +
      '<div class="set-me">' + av(me, 'xl') + '<div><b>' + esc(me.name || '') + '</b><small>+' + esc(me.phone || '') + '</small></div></div>' +
      '<div class="set-card"><label class="lbl">الاسم</label><div class="input"><input id="set-name" value="' + esc(me.name || '') + '"></div>' +
      '<label class="lbl">نبذة</label><div class="input"><input id="set-bio" value="' + esc(me.bio || '') + '" placeholder="اكتب حاجة عنك"></div>' +
      '<button class="btn" data-act="save-me">حفظ</button></div>' +
      '<div class="set-card"><button class="set-row" data-act="toggle-theme"><span class="tx"><b>الوضع الغامق</b><small>' + (document.documentElement.dataset.theme === 'dark' ? 'مشغل' : 'مقفول') + '</small></span></button>' +
      '<button class="set-row" data-act="logout"><span class="tx"><b>تسجيل خروج</b></span></button></div>' +
      '<div class="fine" style="text-align:center;margin-top:14px">WhatsAppi · نسخة تجريبية</div></div>';
  }
  function storyGroup(id) {
    return S.stories.filter(function (g) { return String(g.account_id) === String(id); })[0];
  }
  function openStatus(id) {
    var g = storyGroup(id); if (!g || !g.stories || !g.stories.length) return;
    S.viewer = { group: g, idx: 0, mine: false }; S.demo = null; S.chat = null; render();
    markViewed();
  }
  function openMyStatus() {
    var g = S.stories.filter(function (x) { return x.mine; })[0]; if (!g || !g.stories.length) return;
    S.viewer = { group: g, idx: 0, mine: true }; S.demo = null; S.chat = null; render();
  }
  function markViewed() {
    var v = S.viewer; if (!v || v.mine) return;
    var st = v.group.stories[v.idx]; if (!st) return;
    api('story_view', { p_token: S.token, p_story: st.id }).catch(function () { });
  }
  function storyViewScreen() {
    var v = S.viewer, g = v.group, st = g.stories[v.idx];
    if (!st) { S.viewer = null; render(); return ''; }
    var bars = g.stories.map(function (_, i) {
      return '<i class="' + (i === v.idx ? 'cur' : '') + '"><b style="width:' + (i < v.idx ? '100%' : '0') + '"></b></i>';
    }).join('');
    var bg = ['#128C7E', '#1F6FB2', '#8E44AD', '#E67E22', '#2C3E50', '#C0392B'][st.bg % 6];
    var content = st.kind === 'text' || !st.media_path
      ? '<div class="story-card" style="background:' + bg + '">' + esc(st.body || '') + '</div>' +
        (st.caption ? '<div class="st-cap-line">' + esc(st.caption) + '</div>' : '')
      : (st.kind === 'video'
        ? '<video class="story-media" src="' + esc(st.media_path) + '" autoplay playsinline loop></video>' +
          (st.body ? '<div class="st-cap-line">' + esc(st.body) + '</div>' : '')
        : '<img class="story-media" src="' + esc(st.media_path) + '" alt="">' +
          (st.body ? '<div class="st-cap-line">' + esc(st.body) + '</div>' : ''));
    var footer = v.mine
      ? '<div class="vfoot docked"><div class="dock-head"><b>شوهدت بواسطة ' + (st.views || 0) + '</b><div class="spacer"></div>' +
        '<button class="dock-ic" data-act="story-del" data-v="' + esc(st.id) + '" aria-label="حذف">✕</button></div><div class="dock-list" id="dock-list"></div></div>'
      : '<div class="vfoot docked"><div class="srep-row" style="display:flex">' +
        ['❤️', '😂', '😮', '😢', '🔥', '👍'].map(function (e) { return '<button data-act="story-react" data-v="' + e + '" style="font-size:22px;background:none;border:0;padding:6px 8px">' + e + '</button>'; }).join('') + '</div></div>';
    return '<div class="viewer">' +
      '<div class="bars">' + bars + '</div>' +
      '<div class="vhead">' + av({ name: g.name, hue: g.hue, avatar_path: g.avatar_path }, 'sm') +
      '<div><div class="nm">' + esc(v.mine ? 'حالتي' : g.name) + '</div><div class="tm">' + timeShort(new Date(st.created_at)) + '</div></div>' +
      '<div class="spacer"></div><button class="tb-btn" data-act="close-viewer" style="background:rgba(255,255,255,.12);color:#fff" aria-label="قفل">✕</button></div>' +
      '<div class="stage">' + content + '<div class="tap l" data-act="story-prev"></div><div class="tap r" data-act="story-next"></div></div>' +
      footer + '</div>';
  }
  function stopViewerTicker() { if (S.vTimer) { clearInterval(S.vTimer); S.vTimer = null; } }
  function startViewerTicker() {
    stopViewerTicker();
    var v = S.viewer; if (!v) return;
    var st = v.group.stories[v.idx]; if (!st) return;
    var bar = document.querySelector('.viewer .bars i.cur b'); if (!bar) return;
    var dur = st.kind === 'video' ? 15000 : 5000;
    var t0 = Date.now();
    S.vTimer = setInterval(function () {
      var p = Math.min(1, (Date.now() - t0) / dur);
      if (bar) bar.style.width = (p * 100) + '%';
      if (p >= 1) {
        stopViewerTicker();
        if (!S.viewer) return;
        if (S.viewer.idx < S.viewer.group.stories.length - 1) { S.viewer.idx++; renderViewer(); }
        else { S.viewer = null; render(); loadStories(); }
      }
    }, 60);
  }
  function renderViewer() {
    var old = document.querySelector('.viewer'); if (old) old.remove();
    if (!S.viewer) { stopViewerTicker(); return; }
    var html = storyViewScreen(); if (!html) return;
    var d = document.createElement('div'); d.innerHTML = html; document.body.appendChild(d.firstChild);
    localize(document.body);
    markViewed();
    startViewerTicker();
    if (S.viewer && S.viewer.mine) loadViewers();
  }
  async function loadViewers() {
    var v = S.viewer; if (!v || !v.mine) return;
    var st = v.group.stories[v.idx]; if (!st) return;
    var rows = [];
    try { rows = (await api('story_viewers', { p_token: S.token, p_story: st.id })) || []; } catch (e) { rows = []; }
    var box = document.querySelector('#dock-list'); if (!box) return;
    box.innerHTML = rows.length ? rows.map(function (r) {
      return '<div class="dock-row"><span class="dr-av">' + av({ name: r.name, hue: r.hue, avatar_path: r.avatar_path }, 'sm') +
        (r.react ? '<i class="dr-badge">' + esc(r.react) + '</i>' : '') + '</span>' +
        '<span class="dr-m"><b>' + esc(r.name) + '</b><small>' + timeShort(new Date(r.viewed_at)) + '</small></span></div>';
    }).join('') : '<div class="dock-empty">لسه محدش شاف الحالة</div>';
  }
  function postStatusSheet() {
    var bgs = ['#128C7E', '#1F6FB2', '#8E44AD', '#E67E22', '#2C3E50', '#C0392B'];
    sheet('<div class="sheet-head"><button class="tb-btn back-btn" data-act="sheet-close" aria-label="رجوع">' + svg(IC.back, 'icon sm') + '</button><h2>حالة جديدة</h2><div class="spacer"></div></div>' +
      '<div class="sheet-body">' +
      '<div class="st-pick-row">' +
        '<button class="st-pick" data-act="st-cam">' + svg(IC.camera, 'icon') + '<span>الكاميرا</span></button>' +
        '<button class="st-pick" data-act="st-gal">' + svg(IC.image, 'icon') + '<span>المعرض</span></button>' +
      '</div>' +
      '<div id="st-prev" class="story-card" style="background:' + bgs[0] + ';min-height:120px;margin-bottom:12px">اكتب حالتك…</div>' +
      '<textarea id="st-body" rows="3" style="width:100%;border:1.5px solid var(--line);border-radius:14px;padding:10px 12px;font:inherit" placeholder="اكتب حاجة…"></textarea>' +
      '<div class="story-bgs" id="st-bgs">' + bgs.map(function (c, i) { return '<button data-act="st-bg" data-v="' + i + '" style="background:' + c + '" class="' + (i === 0 ? 'on' : '') + '"></button>'; }).join('') + '</div>' +
      '<button class="btn" data-act="st-post" style="margin-top:14px">نشر الحالة</button>' +
      '<div class="fine" style="text-align:center;margin-top:10px;color:var(--muted);font-size:12px">صورة لحد ٥ ميجا · فيديو لحد ٣٠ ثانية و١٦ ميجا</div>' +
      '</div>' +
      '<input type="file" id="st-cam-in" accept="image/*,video/*" capture="environment" hidden>' +
      '<input type="file" id="st-gal-in" accept="image/*,video/*" hidden>', 'sheet-status');
    var ta = document.querySelector('#st-body');
    if (ta) ta.addEventListener('input', function () { var pv = document.querySelector('#st-prev'); if (pv) pv.textContent = ta.value.trim() || 'اكتب حالتك…'; });
    ['st-cam-in', 'st-gal-in'].forEach(function (id) {
      var f = document.getElementById(id);
      if (f) f.addEventListener('change', function () { if (f.files && f.files[0]) { stPreview(f.files[0]); f.value = ''; } });
    });
  }

  function stCheck(file) {
    return new Promise(function (res) {
      if (!file) { res({ ok: false, msg: 'مفيش ملف' }); return; }
      var isVid = file.type.indexOf('video') === 0;
      if (!isVid && file.type.indexOf('image') !== 0) { res({ ok: false, msg: 'الملف ده مش صورة ولا فيديو' }); return; }
      if (!isVid && file.size > 5 * 1024 * 1024) { res({ ok: false, msg: 'الصورة كبيرة، أقصى حجم ٥ ميجا' }); return; }
      if (isVid && file.size > 16 * 1024 * 1024) { res({ ok: false, msg: 'الفيديو كبير، أقصى حجم ١٦ ميجا' }); return; }
      if (!isVid) { res({ ok: true }); return; }
      var v = document.createElement('video'); v.preload = 'metadata';
      var done = false;
      v.onloadedmetadata = function () {
        if (done) return; done = true;
        var d = v.duration || 0;
        if (d > 30.5) res({ ok: false, msg: 'الفيديو أطول من ٣٠ ثانية' });
        else res({ ok: true, dur: d });
      };
      v.onerror = function () { if (done) return; done = true; res({ ok: false, msg: 'الفيديو مش مقروء، جرب ملف تاني' }); };
      setTimeout(function () { if (!done) { done = true; res({ ok: false, msg: 'الفيديو مش مقروء، جرب ملف تاني' }); } }, 8000);
      v.src = URL.createObjectURL(file);
    });
  }

  function closePreview() {
    var d = document.getElementById('st-prev-screen'); if (d) d.remove();
    S._stFile = null;
  }

  function stPreview(file) {
    stCheck(file).then(function (r) {
      if (!r.ok) { toast(r.msg); return; }
      S._stFile = file;
      var isVid = file.type.indexOf('video') === 0;
      var url = URL.createObjectURL(file);
      var media = isVid
        ? '<video id="st-prev-vid" src="' + url + '" autoplay playsinline loop controls></video>'
        : '<img src="' + url + '" alt="">';
      var d = document.createElement('div');
      d.className = 'st-prev-screen'; d.id = 'st-prev-screen';
      d.innerHTML = '<div class="stp-top">' +
        '<button class="tb-btn" data-act="st-prev-again" style="background:rgba(255,255,255,.16);color:#fff" aria-label="اختيار تاني">' + svg(IC.back, 'icon sm') + '</button>' +
        '<div class="spacer"></div>' +
        '<button class="tb-btn" data-act="st-prev-close" style="background:rgba(255,255,255,.16);color:#fff" aria-label="إلغاء">✕</button></div>' +
        '<div class="stp-stage">' + media + '</div>' +
        '<div class="stp-foot"><div class="stp-cap"><input id="st-cap" placeholder="أضف تعليق…" autocomplete="off"></div>' +
        '<button class="stp-send" data-act="st-prev-send" aria-label="إرسال">' + svg(IC.send, 'icon') + '</button></div>';
      document.body.appendChild(d);
    });
  }
  function chatScreen() {
    var c = S.chat;
    return '<div class="chat"><div class="chat-head">' +
      '<button class="tb-btn back-btn" data-act="close-chat" aria-label="رجوع">' + svg(IC.back, 'icon') + '</button>' +
      av({ name: c.other_name, hue: c.other_hue, avatar_path: c.other_avatar }, 'sm') +
      '<div class="who"><div class="n">' + esc(c.other_name) + '</div><div class="st">' + esc(lastSeen(c.other_last_seen)) + '</div></div>' +
      (FEATURES.calls ? '<button class="tb-btn" data-act="call-voice" aria-label="مكالمة صوتية">' + svg(IC.calls, 'icon sm') + '</button>' : '') +
      '</div>' +
      '<div class="msgs wall" id="msgs"></div>' +
      '<button class="to-bottom" data-act="to-bottom" aria-label="آخر الرسائل" hidden>' + svg(IC.down, 'icon sm') + '</button>' +
      '<div class="composer" id="composer">' +
      '<div class="pill"><button class="cb" data-act="emoji" aria-label="إيموجي">' + svg(IC.smile) + '</button>' +
      '<input id="m-input" placeholder="رسالة" autocomplete="off"></div>' +
      '<button class="cb out" data-act="attach" aria-label="إرفاق">' + svg(IC.clip) + '</button>' +
      '<button class="cb out" data-act="cam" aria-label="كاميرا">' + svg(IC.camera) + '</button>' +
      '<button class="send mic" data-act="mic" id="send-btn" aria-label="تسجيل صوتي">' + svg(IC.mic) + '</button>' +
      '<div class="rec-bar" id="rec-bar" hidden><button class="rec-x" data-act="rec-cancel" aria-label="إلغاء">' + svg(IC.close, 'icon sm') + '</button>' +
      '<span class="rec-dot"></span><span id="rec-t">0:00</span></div>' +
      '<input type="file" id="media-in" accept="image/*,video/*" hidden>' +
      '<input type="file" id="cam-in" accept="image/*" capture="environment" hidden>' +
      '</div></div>';
  }
  function barHeights(id) {
    var h = 0, i;
    for (i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) & 0xffff;
    var out = [];
    for (i = 0; i < 30; i++) { h = (h * 1103515245 + 12345) & 0x7fffffff; out.push(5 + (h >> 8) % 16); }
    return out;
  }
  function durText(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    return Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2);
  }
  function voiceHtml(m) {
    var bars = barHeights(String(m.id)).map(function (h) { return '<b style="height:' + h + 'px"></b>'; }).join('');
    var dur = (m.meta && m.meta.dur) ? durText(m.meta.dur) : '0:00';
    return '<div class="voice" data-voice="' + esc(String(m.id)) + '" data-src="' + esc(m.media_path) + '">' +
      '<button class="pl" data-act="voice-play" data-v="' + esc(String(m.id)) + '" aria-label="تشغيل">' + svg(IC.play) + '</button>' +
      '<span class="wf">' + bars + '</span>' +
      '<span class="dur">' + dur + '</span>' +
      '<button class="spd" data-act="voice-speed" data-v="' + esc(String(m.id)) + '">1×</button></div>';
  }
  function renderMsgs() {
    var box = $('#msgs'); if (!box) return;
    if (!S.msgs.length) { box.innerHTML = '<div class="empty" style="margin:auto"><b>ابدأ المحادثة</b>ابعت أول رسالة، وهيظهر هنا على طول.</div>'; return; }
    var html = '', lastDay = '', prevMine = null;
    S.msgs.forEach(function (m, idx) {
      var d = new Date(m.created_at), dl = d.toDateString();
      if (dl !== lastDay) { html += '<div class="daysep"><span>' + dayLabel(d) + '</span></div>'; lastDay = dl; prevMine = null; }
      var mine = m.sender_id === S.me;
      var next = S.msgs[idx + 1];
      var nextMine = next ? (next.sender_id === S.me) : null;
      var nextDay = next ? (new Date(next.created_at).toDateString() !== dl) : true;
      var tail = !(next && nextMine === mine && !nextDay);
      var txt = m.deleted_at ? 'تم حذف هذه الرسالة' : (m.body || '');
      var media = '', hasMedia = false;
      if (!m.deleted_at && m.media_path) {
        hasMedia = true;
        if (m.kind === 'image') media = '<div class="mimg"><img src="' + esc(m.media_path) + '" alt="" data-act="open-img" data-v="' + esc(m.media_path) + '"></div>';
        else if (m.kind === 'video') media = '<div class="mvid"><video src="' + esc(m.media_path) + '" controls playsinline preload="metadata"></video></div>';
        else if (m.kind === 'voice') media = voiceHtml(m);
      }
      var cls = 'bub ' + (mine ? 'out' : 'in') + (tail ? ' tail' : '') + (hasMedia ? ' media' : '');
      var foot = '<div class="foot">' + (m.edited_at ? '<span class="ed">تم التعديل</span>' : '') +
        '<span class="tm">' + timeShort(d) + '</span>' +
        (mine ? '<span class="tick' + (m.other_read ? ' read' : '') + '">' + svg(IC.tick2, 'tick') + '</span>' : '') + '</div>';
      html += '<div class="' + cls + '" data-mid="' + esc(String(m.id)) + '">' + media +
        (txt ? '<div class="txt">' + esc(txt) + '</div>' : '') + foot + '</div>';
      prevMine = mine;
    });
    box.innerHTML = html;
    box.scrollTop = box.scrollHeight;
    wireMsgs();
  }
  function wireComposer() {
    var fi = $('#media-in');
    if (fi) fi.addEventListener('change', function () { if (fi.files && fi.files[0]) sendMedia(fi.files[0]); fi.value = ''; });
    var ci = $('#cam-in');
    if (ci) ci.addEventListener('change', function () { if (ci.files && ci.files[0]) sendMedia(ci.files[0]); ci.value = ''; });
    var inp = $('#m-input'); if (!inp) return;
    var sb = $('#send-btn');
    function syncSend() {
      if (!sb) return;
      var has = inp.value.trim().length > 0;
      sb.setAttribute('data-act', has ? 'send' : 'mic');
      sb.setAttribute('aria-label', has ? 'إرسال' : 'تسجيل صوتي');
      sb.classList.toggle('mic', !has);
      sb.innerHTML = has ? svg(IC.send) : svg(IC.mic);
    }
    inp.addEventListener('input', syncSend);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); sendMsg(); } });
    syncSend();
    if (sb) {
      sb.addEventListener('pointerdown', function (e) {
        if (sb.getAttribute('data-act') !== 'mic') return;
        e.preventDefault(); startRec();
      });
      ['pointerup', 'pointercancel'].forEach(function (ev) {
        sb.addEventListener(ev, function (e) {
          if (!REC.mr) return;
          e.preventDefault();
          stopRec(ev === 'pointercancel');
        });
      });
    }
  }

  /* ---------- voice notes ---------- */
  var REC = { mr: null, chunks: [], started: 0, stream: null, timer: null };
  async function startRec() {
    if (REC.mr) return;
    if (!navigator.mediaDevices || !window.MediaRecorder) { toast('تسجيل الصوت مش متاح على الجهاز ده'); return; }
    try {
      REC.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) { toast('المايك مش متاح، اسمح بالمايك من إعدادات الموبايل'); return; }
    try {
      var mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : '';
      REC.mr = mime ? new MediaRecorder(REC.stream, { mimeType: mime }) : new MediaRecorder(REC.stream);
    } catch (e) { REC.stream.getTracks().forEach(function (t) { t.stop(); }); REC.stream = null; toast('مش قادر أبدأ التسجيل'); return; }
    REC.chunks = []; REC.started = Date.now();
    REC.mr.ondataavailable = function (e) { if (e.data && e.data.size) REC.chunks.push(e.data); };
    REC.mr.onstop = function () { finishRec(); };
    REC.mr.start();
    var bar = document.getElementById('rec-bar');
    if (bar) bar.hidden = false;
    var t = document.getElementById('rec-t');
    REC.timer = setInterval(function () {
      var sec = Math.floor((Date.now() - REC.started) / 1000);
      if (t) t.textContent = durText(sec);
      if (sec >= 120) stopRec(false);
    }, 250);
  }
  function stopRec(cancel) {
    if (!REC.mr) return;
    REC.cancel = !!cancel;
    try { REC.mr.stop(); } catch (e) { }
  }
  async function finishRec() {
    clearInterval(REC.timer); REC.timer = null;
    var bar = document.getElementById('rec-bar'); if (bar) bar.hidden = true;
    var dur = (Date.now() - REC.started) / 1000;
    if (REC.stream) { REC.stream.getTracks().forEach(function (t) { t.stop(); }); REC.stream = null; }
    var mr = REC.mr; REC.mr = null;
    var chunks = REC.chunks; REC.chunks = [];
    if (REC.cancel || !chunks.length) { if (REC.cancel) toast('اتلغى التسجيل'); return; }
    if (dur < 0.7) { toast('التسجيل قصير جدًا'); return; }
    var blob = new Blob(chunks, { type: 'audio/webm' });
    var file = new File([blob], 'voice.webm', { type: 'audio/webm' });
    if (!S.chat) return;
    toast('جاري إرسال التسجيل…');
    try {
      var url = await uploadMedia(file);
      var m = await api('send', { p_token: S.token, p_chat: S.chat.chat_id, p_kind: 'voice', p_body: null, p_media: url });
      S.msgs.push(m); S.lastAt = m.created_at; renderMsgs(); loadChats(); toast('اتبعت');
    } catch (e) { toast('التسجيل ماراحش، جرب تاني'); }
  }

  /* ---------- voice playback ---------- */
  var VOICE = { audio: null, id: null, speed: 1 };
  function voiceToggle(id) {
    var el = document.querySelector('[data-voice="' + id + '"]'); if (!el) return;
    var src = el.getAttribute('data-src');
    if (VOICE.id === id && VOICE.audio) {
      if (VOICE.audio.paused) { VOICE.audio.play().catch(function () { }); } else { VOICE.audio.pause(); }
      return;
    }
    if (VOICE.audio) { VOICE.audio.pause(); VOICE.audio = null; }
    var a = new Audio(src);
    VOICE.audio = a; VOICE.id = id; VOICE.speed = 1;
    a.playbackRate = 1;
    a.addEventListener('timeupdate', function () { paintVoice(id, a); });
    a.addEventListener('ended', function () {
      var row = document.querySelector('[data-voice="' + id + '"]');
      if (row) { row.classList.remove('playing'); row.querySelector('.pl').innerHTML = svg(IC.play); }
      paintVoice(id, a, true);
    });
    a.addEventListener('loadedmetadata', function () { paintVoice(id, a); });
    a.play().catch(function () { toast('مش قادر أشغل التسجيل'); });
    el.classList.add('playing');
    el.querySelector('.pl').innerHTML = svg(IC.pause);
  }
  function paintVoice(id, a, done) {
    var el = document.querySelector('[data-voice="' + id + '"]'); if (!el) return;
    var total = isFinite(a.duration) && a.duration > 0 ? a.duration : 0;
    var p = done ? 1 : (total ? a.currentTime / total : 0);
    var bars = el.querySelectorAll('.wf b');
    var upto = Math.round(bars.length * p);
    bars.forEach(function (b, i) { b.classList.toggle('on', i < upto); });
    var d = el.querySelector('.dur');
    if (d) d.textContent = durText(done ? total : (total ? total - a.currentTime : a.currentTime));
    if (a.paused) { el.classList.remove('playing'); var pl = el.querySelector('.pl'); if (pl) pl.innerHTML = svg(IC.play); }
    else { el.classList.add('playing'); var pl2 = el.querySelector('.pl'); if (pl2) pl2.innerHTML = svg(IC.pause); }
  }
  function voiceSpeed(id) {
    var el = document.querySelector('[data-voice="' + id + '"]'); if (!el) return;
    var next = VOICE.speed === 1 ? 1.5 : VOICE.speed === 1.5 ? 2 : 1;
    VOICE.speed = next;
    if (VOICE.audio) VOICE.audio.playbackRate = next;
    var b = el.querySelector('.spd'); if (b) b.textContent = (next === 1 ? '1' : next === 1.5 ? '1.5' : '2') + '×';
  }

  /* ---------- emoji panel ---------- */
  var EMOJI = ['😀','😄','😁','😆','😅','😂','🙂','😉','😊','😍','🥰','😘','😜','🤪','🤨','🧐','🤓','😎','🥳','😏','😒','😞','😔','😟','😕','🙁','😣','😖','😫','😩','🥺','😢','😭','😤','😠','😡','🤯','😳','😱','😨','😰','😥','😓','🤗','🤔','🤭','🤫','🤥','😶','😐','😑','😬','🙄','😯','😦','😧','😮','😲','🥱','😴','🤤','😪','😵','🤐','🥴','🤢','🤮','🤧','😷','🤒','🤕','🤑','🤠','😈','👿','👹','👺','🤡','💩','👻','💀','☠️','👽','🤖','🎃','😺','😸','😹','😻','😼','😽','🙀','😿','😾','🙈','🙉','🙊','💋','💌','💘','💝','💖','💗','💓','💞','💕','💟','❣️','💔','❤️','🧡','💛','💚','💙','💜','🤎','🖤','🤍','👍','👎','👌','🤌','✌️','🤞','🤟','🤘','🤙','👈','👉','👆','👇','☝️','✋','🤚','🖐️','🖖','👋','🤝','🙏','✍️','💅','🤳','💪','🦾','🦵','🦶','👂','🦻','👃','🧠','🦷','👀','👁️','👅','👄','💐','🌹','🥀','🌺','🌸','🌼','🌻','🌞','🌝','🌚','🌙','⭐','🌟','✨','⚡','🔥','💥','💫','💦','💨','🎉','🎊','🎈','🎁','🏆','🥇','⚽','🏀','🎮','🎧','🎵','🎶','📷','📱','💻','⌚','💰','💳','✈️','🚗','🍕','🍔','🍟','🌮','🍣','🍎','🍉','🍓','🍫','🍩','☕','🍺','🥤','🧊','🌍','🌴','🌈','☀️','🌧️','❄️','⛄','🎓','📚','✏️','📌','✅','❌','❓','❗','💯','🔴','🟢','🔵','⚪','⚫'];
  function emojiPanel() {
    var old = document.querySelector('.emoji-panel');
    if (old) { old.remove(); return; }
    var d = document.createElement('div'); d.className = 'emoji-panel';
    d.innerHTML = EMOJI.map(function (e) { return '<button data-act="emoji-ins" data-v="' + e + '">' + e + '</button>'; }).join('');
    var comp = document.getElementById('composer');
    if (comp) comp.parentNode.insertBefore(d, comp);
  }

  /* ---------- lightbox + scroll ---------- */
  function openLightbox(url) {
    var d = document.createElement('div'); d.className = 'lightbox';
    d.innerHTML = '<button class="lb-close" data-act="lb-close" aria-label="قفل">' + svg(IC.close, 'icon') + '</button><img src="' + esc(url) + '" alt="">';
    d.setAttribute('data-act', 'lb-close');
    document.body.appendChild(d);
  }
  function scrollBottom() { var b = $('#msgs'); if (b) b.scrollTop = b.scrollHeight; }
  function wireMsgs() {
    var box = $('#msgs'); if (!box) return;
    box.onscroll = function () {
      var far = box.scrollHeight - box.scrollTop - box.clientHeight > 140;
      var btn = document.querySelector('.to-bottom'); if (btn) btn.hidden = !far;
    };
    box.onscroll();
  }

  /* ---------- sheets ---------- */
  function sheet(html, id) {
    var d = document.createElement('div'); d.className = 'sheet-dim'; d.setAttribute('data-act', 'sheet-close');
    var s = document.createElement('div'); s.className = 'sheet bottom'; s.id = id || 'sheet-x'; s.innerHTML = html;
    document.body.appendChild(d); document.body.appendChild(s);
    localize(s);
    navPush('sheet');
  }
  function closeSheets() {
    document.querySelectorAll('.sheet.bottom').forEach(function (x) { x.remove(); });
    document.querySelectorAll('.sheet-dim').forEach(function (x) { x.remove(); });
    setTimeout(syncBack, 0);
  }
  async function newChat() {
    var list = [];
    try { list = (await api('people', { p_token: S.token })) || []; } catch (e) { list = []; }
    var body = list.length ? list.map(function (p) {
      return '<button class="chat-row" data-act="start-chat" data-v="' + esc(p.id) + '">' + av({ name: p.name, hue: p.hue, avatar_path: p.avatar_path }, 'md') +
        '<div class="meta"><div class="l1"><div class="name">' + esc(p.name) + '</div></div><div class="l2"><div class="last">+' + esc(p.phone) + '</div></div></div></button>';
    }).join('') : '<div class="empty"><b>مفيش حد مسجل غيرك</b>لما حد يعمل حساب في WhatsAppi هيظهر هنا.</div>';
    sheet('<div class="sheet-head"><button class="tb-btn back-btn" data-act="sheet-close" aria-label="رجوع">' + svg(IC.back, 'icon sm') + '</button><h2>محادثة جديدة</h2><div class="spacer"></div></div><div class="sheet-body" style="padding:0">' + body + '</div>', 'sheet-new');
  }
  function mainMenu() {
    sheet('<div class="sheet-body" style="padding-top:8px">' +
      '<button class="set-row" data-act="new-chat"><span class="tx"><b>محادثة جديدة</b></span></button>' +
      '<button class="set-row" data-act="go-settings"><span class="tx"><b>الإعدادات</b></span></button>' +
      '<button class="set-row" data-act="show-log"><span class="tx"><b>سجل الأخطاء</b><small style="display:block;color:#6C8279;font-size:12px">لو حصلت مشكلة ابعتلنا ده</small></span></button>' +
      '<button class="set-row" data-act="sheet-close"><span class="tx"><b>إلغاء</b></span></button></div>', 'sheet-menu');
  }

  /* ---------- events ---------- */
  document.addEventListener('click', async function (e) {
    var t = e.target.closest('[data-act]'); if (!t) return;
    var act = t.getAttribute('data-act'), val = t.getAttribute('data-v');
    switch (act) {
      case 'auth-mode': S.authMode = val; render(); break;
      case 'auth-go': doAuth(); break;
      case 'tab': {
        var wasChats = S.tab === 'chats';
        S.tab = val; closeSheets(); render();
        if (val === 'status') loadStories();
        if (wasChats && val !== 'chats') navPush('tab');
        break;
      }
      case 'tab-search': newChat(); break;
      case 'tab-camera': postStatusSheet(); setTimeout(function () { var c2 = document.getElementById('st-cam-in'); if (c2) { c2.value = ''; c2.click(); } }, 250); break;
      case 'home-filter': S.filter = val; render(); break;
      case 'main-menu': mainMenu(); break;
      case 'show-log': closeSheets(); setTimeout(showLog, 120); break;
      case 'sheet-close': uiBack(); break;
      case 'new-chat': closeSheets(); newChat(); break;
      case 'go-settings': S.screen = 'settings'; closeSheets(); openScreen('settings'); break;
      case 'set-close': uiBack(); break;
      case 'set-back': uiBack(); break;
      case 'set-profile': openScreen('profile'); break;
      case 'set-privacy': openScreen('privacy'); break;
      case 'set-account': openScreen('account'); break;
      case 'set-appearance': openScreen('appearance'); break;
      case 'set-lang-open': openScreen('lang'); break;
      case 'set-help': openScreen('help'); break;
      case 'set-invite': openScreen('invite'); break;
      case 'set-updates': openScreen('updates'); break;
      case 'set-qr': openScreen('qr'); break;
      case 'set-soon': openScreen('soon', val); break;
      case 'soon-open': break;
      case 'set-lang': {
        S.langPref = val;
        try { localStorage.setItem('wa_lang', val); } catch (e) { }
        applyLang();
        try { S.settings = await api('set_lang', { p_token: S.token, p_lang: val }); } catch (e) { }
        render(); toast('اتحفظ');
        break;
      }
      case 'set-priv-sheet': privSheet(val); break;
      case 'set-priv': {
        var pv = String(val).split('|');
        try { S.settings = await api('set_privacy', { p_token: S.token, p_key: pv[0], p_value: pv[1] }); closeSheets(); toast('اتحفظ'); render(); }
        catch (e) { toast('مش قادر أحفظ، جرب تاني'); }
        break;
      }
      case 'set-save-profile': {
        var pn = (document.getElementById('pf-name') || {}).value || '', pb = (document.getElementById('pf-bio') || {}).value || '';
        try { S.me = await api('update_me', { p_token: S.token, p_name: pn, p_bio: pb }); toast('اتحفظ'); S.screen = 'settings'; render(); }
        catch (e) { toast('مش قادر أحفظ، جرب تاني'); }
        break;
      }
      case 'av-pick': avatarSheet(); break;
      case 'av-camera': { var ac = document.getElementById('av-cam'); if (ac) { ac.value = ''; ac.click(); } break; }
      case 'av-gallery': { var ag = document.getElementById('av-gal'); if (ag) { ag.value = ''; ag.click(); } break; }
      case 'av-remove': clearAvatar(); break;
      case 'set-theme': {
        var dk = document.documentElement.dataset.theme === 'dark';
        document.documentElement.dataset.theme = dk ? 'light' : 'dark';
        localStorage.setItem('wa_theme', dk ? 'light' : 'dark'); render(); break;
      }
      case 'set-logout': logout(); break;
      case 'set-invite-copy': {
        try { await navigator.clipboard.writeText('https://naqza.github.io/whatsappi/'); toast('اتنسخ'); } catch (e) { toast('مش قادر أنسخ، اختار اللينك بصباعك'); }
        break;
      }
      case 'set-invite-share': {
        if (navigator.share) { try { await navigator.share({ title: 'WhatsAppi', text: 'جرّب WhatsAppi', url: 'https://naqza.github.io/whatsappi/' }); } catch (e) { } }
        else toast('المشاركة مش متاحة هنا، انسخ اللينك');
        break;
      }
      case 'set-check-update': {
        try { if (navigator.serviceWorker) { var rg = await navigator.serviceWorker.getRegistration(); if (rg) await rg.update(); } toast('بنحّث التطبيق…'); setTimeout(function () { location.reload(); }, 900); }
        catch (e) { toast('مش قادر أتحقق دلوقتي'); }
        break;
      }
      case 'go-settings-old': closeSheets(); S.tab = 'me'; render(); break;
      case 'open-chat': { var row = S.chats.filter(function (c) { return c.chat_id === val; })[0]; if (row) openChat(row); break; }
      case 'start-chat': {
        closeSheets();
        try { var r = await api('chat_with', { p_token: S.token, p_other: val }); await loadChats(); var c2 = S.chats.filter(function (c) { return c.chat_id === r; })[0]; if (c2) openChat(c2); }
        catch (err) { toast('مش قادر أفتح الشات، جرب تاني'); }
        break;
      }
      case 'open-demo': S.demo = DEMO.filter(function (x) { return x.id === val; })[0]; render(); navPush('chat'); break;
      case 'close-demo': uiBack(); break;
      case 'close-chat': uiBack(); break;
      case 'send': sendMsg(); break;
      case 'attach': { var fi = document.querySelector('#media-in'); if (fi) { fi.value = ''; fi.click(); } break; }
      case 'cam': { var ci2 = document.querySelector('#cam-in'); if (ci2) { ci2.value = ''; ci2.click(); } break; }
      case 'emoji': emojiPanel(); break;
      case 'emoji-ins': { var inp2 = document.querySelector('#m-input'); if (inp2) { inp2.value += val; inp2.dispatchEvent(new Event('input')); inp2.focus(); } break; }
      case 'mic': startRec(); break;
      case 'voice-play': voiceToggle(val); break;
      case 'voice-speed': voiceSpeed(val); break;
      case 'to-bottom': scrollBottom(); break;
      case 'open-img': openLightbox(val); break;
      case 'lb-close': { document.querySelectorAll('.lightbox').forEach(function (x) { x.remove(); }); break; }
      case 'rec-cancel': stopRec(true); break;
      case 'post-status': postStatusSheet(); break;
      case 'st-cam': { var ci = document.getElementById('st-cam-in'); if (ci) { ci.value = ''; ci.click(); } break; }
      case 'st-gal': { var gi = document.getElementById('st-gal-in'); if (gi) { gi.value = ''; gi.click(); } break; }
      case 'st-prev-close': closePreview(); break;
      case 'st-prev-again': closePreview(); setTimeout(function () { var g2 = document.getElementById('st-gal-in'); if (g2) { g2.value = ''; g2.click(); } }, 120); break;
      case 'st-prev-send': {
        var pf = S._stFile; if (!pf) { toast('اختار صورة أو فيديو الأول'); break; }
        var cap = (document.getElementById('st-cap') || {}).value || '';
        var pkind = pf.type.indexOf('video') === 0 ? 'video' : 'image';
        toast('جاري الرفع…');
        try {
          var purl = await uploadMedia(pf);
          await api('story_post', { p_token: S.token, p_kind: pkind, p_body: (cap.trim() || null), p_bg: 0, p_media: purl });
          closePreview(); closeSheets(); toast('اتنشرت'); loadStories();
        } catch (e) { toast('الحالة منتشرتش، جرب تاني'); }
        break;
      }
      case 'st-bg': {
        S._stBg = Number(val);
        document.querySelectorAll('#st-bgs button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === String(val)); });
        var pv = document.querySelector('#st-prev'); if (pv) { var ta2 = document.querySelector('#st-body'); pv.style.background = ['#128C7E','#1F6FB2','#8E44AD','#E67E22','#2C3E50','#C0392B'][Number(val)]; pv.textContent = (ta2 && ta2.value.trim()) || 'اكتب حالتك…'; }
        break;
      }
      case 'st-post': {
        var body = (document.querySelector('#st-body') || {}).value || '';
        if (!body.trim()) { toast('اكتب حاجة الأول'); break; }
        try { await api('story_post', { p_token: S.token, p_kind: 'text', p_body: body.trim(), p_bg: S._stBg || 0 }); closeSheets(); toast('اتنشرت'); loadStories(); }
        catch (e) { toast('الحالة منتشرتش، جرب تاني'); }
        break;
      }
      case 'open-status': openStatus(val); navPush('viewer'); break;
      case 'open-status-mine': openMyStatus(); navPush('viewer'); break;
      case 'close-viewer': uiBack(); break;
      case 'story-next': {
        if (!S.viewer) break;
        if (S.viewer.idx < S.viewer.group.stories.length - 1) { S.viewer.idx++; renderViewer(); }
        else { var wasMine = S.viewer.mine; S.viewer = null; render(); loadStories(); }
        break;
      }
      case 'story-prev': if (S.viewer && S.viewer.idx > 0) { S.viewer.idx--; renderViewer(); } break;
      case 'story-react': {
        var stv = S.viewer && S.viewer.group.stories[S.viewer.idx]; if (!stv) break;
        try { await api('story_react', { p_token: S.token, p_story: stv.id, p_emoji: val }); toast('تم التفاعل ' + val); } catch (e) { toast('مش قادر أتفاعل'); }
        break;
      }
      case 'story-del': {
        try { await api('story_delete', { p_token: S.token, p_story: val }); S.viewer = null; render(); toast('اتمسحت'); loadStories(); } catch (e) { toast('مش قادر أمسح'); }
        break;
      }
      case 'save-me': {
        var n = ($('#set-name') || {}).value || '', b = ($('#set-bio') || {}).value || '';
        try { S.me = await api('update_me', { p_token: S.token, p_name: n, p_bio: b }); toast('اتحفظ'); render(); } catch (err) { toast('مش قادر أحفظ، جرب تاني'); }
        break;
      }
      case 'toggle-theme': {
        var dark = document.documentElement.dataset.theme === 'dark';
        document.documentElement.dataset.theme = dark ? 'light' : 'dark';
        localStorage.setItem('wa_theme', dark ? 'light' : 'dark'); render(); break;
      }
      case 'logout': logout(); break;
    }
  });

  if (/WhatsAppiApp/.test(navigator.userAgent)) {
    document.documentElement.style.setProperty('--sat', '26px');
    document.documentElement.style.setProperty('--sab', '12px');
  }

  /* ---------- diagnostics + native back ---------- */
  var ELOG = [];
  function elog(msg) {
    try {
      ELOG.push(new Date().toISOString().slice(11, 19) + '  ' + String(msg).slice(0, 300));
      if (ELOG.length > 40) ELOG.shift();
    } catch (e) { }
  }
  window.addEventListener('error', function (e) { elog((e && e.message) || 'error'); });
  window.addEventListener('unhandledrejection', function (e) { elog('promise: ' + ((e && e.reason && (e.reason.message || e.reason)) || '?')); });
  function backTarget() {
    if (S.viewer) return 'viewer';
    if (document.querySelector('.sheet.bottom')) return 'sheet';
    if (S.screen) return 'screen';
    if (S.demo) return 'demo';
    if (S.chat) return 'chat';
    if (S.tab && S.tab !== 'chats') return 'tab';
    return null;
  }
  function closeViewer() { stopViewerTicker(); S.viewer = null; render(); loadStories(); }
  function unwind() {
    var t = backTarget();
    elog('back press -> ' + (t ? 'closing ' + t : 'nothing to close (root)'));
    if (t === 'viewer') { closeViewer(); return true; }
    if (t === 'sheet') { closeSheets(); return true; }
    if (t === 'screen') { S.screen = (S.screen === 'settings') ? null : 'settings'; S.screenVal = null; render(); return true; }
    if (t === 'demo') { S.demo = null; render(); return true; }
    if (t === 'chat') { S.chat = null; stopPolls(); startChatsPoll(); loadChats(); render(); return true; }
    if (t === 'tab') { S.tab = 'chats'; render(); return true; }
    return false;
  }
  window.__waBack = function () { return unwind(); };
  function navPush(kind) {
    try { history.pushState({ wa: kind || 1 }, ''); } catch (e) { }
    syncBack();
  }
  function uiBack() {
    try {
      if (history.state && history.state.wa) { history.back(); return; }
    } catch (e) { }
    unwind();
  }
  window.addEventListener('popstate', function () { unwind(); });
  function syncBack() {
    var t = backTarget();
    var hist = false;
    try { hist = !!(history.state && history.state.wa); } catch (e) { }
    try {
      if (window.WaNative && WaNative.setBackAvailable) WaNative.setBackAvailable(!!t);
      if (window.WaNative && WaNative.setCanGoBack) WaNative.setCanGoBack(hist);
      if (window.WaNative && WaNative.setCanExit) WaNative.setCanExit(!t && !hist);
    } catch (e) { }
  }
  function showLog() {
    var txt = ELOG.length ? ELOG.join('\n') : 'مفيش أخطاء مسجلة.';
    sheet('<div class="sheet-head"><button class="tb-btn back-btn" data-act="sheet-close" aria-label="رجوع">' + svg(IC.back, 'icon sm') + '</button><h2>سجل الأخطاء</h2><div class="spacer"></div></div>' +
      '<div class="sheet-body"><pre style="white-space:pre-wrap;font-size:12px;line-height:1.6;direction:ltr;text-align:left">' + esc(txt) + '</pre></div>', 'sheet-log');
  }

  setTimeout(function () {
    if (typeof window.__waBack !== 'function') {
      elog('bridge missing -> hard reload');
      try { localStorage.setItem('wa_hard', '1'); } catch (e) { }
      location.replace(location.pathname + '?hard=' + Date.now());
    }
  }, 1200);

  /* ---------- language ---------- */
  var EN = {
    'المحادثات':'Chats','التحديثات':'Updates','المجتمعات':'Communities','المكالمات':'Calls',
    'الحالة':'Status','حالتي':'My status','أضف حالة':'Add status','شارك فكرة':'Share a thought',
    'آخر التحديثات':'Recent updates','مفيش حالات جديدة':'No new statuses','حالات أصحابك هتظهر هنا.':'Your contacts’ statuses show up here.',
    'الكل':'All','غير مقروء':'Unread','ابحث':'Search','محادثة جديدة':'New chat','المزيد':'More',
    'الإعدادات':'Settings','سجل الأخطاء':'Error log','لو حصلت مشكلة ابعتلنا ده':'If something breaks, send us this',
    'إلغاء':'Cancel','رجوع':'Back','حذف':'Delete','قفل':'Close','إرسال':'Send','إرفاق':'Attach',
    'حالة جديدة':'New status','اكتب حالتك…':'Type your status…','اكتب حاجة…':'Type something…','نشر الحالة':'Post status',
    'الكاميرا':'Camera','المعرض':'Gallery','أضف تعليق…':'Add a caption…','اختيار تاني':'Choose another',
    'صورة لحد ٥ ميجا · فيديو لحد ٣٠ ثانية و١٦ ميجا':'Image up to 5 MB · video up to 30s and 16 MB',
    'شوهدت بواسطة ':'Seen by ','لسه محدش شاف الحالة':'No views yet','محادثة تجريبية':'Demo chat',
    'البروفايل':'Profile','الاسم':'Name','النبذة':'About','حفظ':'Save',
    'الصورة والاسم والنبذة بيظهروا في المحادثات والتحديثات على طول.':'Your photo, name and about show in chats and updates right away.',
    'الخصوصية':'Privacy','آخر ظهور':'Last seen','صورة البروفايل':'Profile photo',
    'مين يشوف آخر مرة كنت متصل':'Who can see when you were last online','مين يشوف صورتك':'Who can see your photo',
    'مين يشوف النبذة بتاعتك':'Who can see your about','مين يشوف تحديثات الحالة':'Who can see your status updates',
    'الاختيار بيتطبق فعلاً: اللي مش مسموح له مش هيشوف الحاجة في التطبيق بتاعه.':'This is enforced: people who are not allowed will not see it in their app.',
    'الكل':'All','جهات الاتصال':'My contacts','لا أحد':'Nobody',
    'الحساب':'Account','رقم الموبايل':'Phone number','كلمة السر':'Password',
    'متخزنة مشفرة على السيرفر. تغييرها من هنا لسه مش متاح.':'Stored hashed on the server. Changing it from here is not available yet.',
    'تسجيل الخروج':'Log out','تسجيل الخروج بيمسح الجلسة من الجهاز ويرجعك لشاشة الدخول.':'Logging out clears the session on this device and returns you to the sign-in screen.',
    'المظهر':'Appearance','الوضع الغامق':'Dark mode','مشغل':'On','مقفول':'Off','الوضع الغامق بيتحفظ على الجهاز.':'Dark mode is saved on this device.',
    'لغة التطبيق':'App language','العربية':'العربية','English':'English','حسب الجهاز':'Follow device','مختارة':'Selected',
    'لغة التطبيق دلوقتي':'App language now',
    'المساعدة والدعم':'Help and feedback','عندك مشكلة؟':'Something wrong?',
    'ابعتلنا وصف المشكلة من نفس الرقم اللي مسجل بيه، وهنرد عليك.':'Send us the problem from the number you signed up with and we will reply.',
    'مفيش مركز مساعدة أونلاين لسه.':'There is no online help centre yet.',
    'ادعُ صديقًا':'Invite a friend','لينك WhatsAppi':'WhatsAppi link','انسخ اللينك':'Copy link','شارك اللينك':'Share link',
    'تحديثات التطبيق':'App updates','النسخة الحالية':'Current version','التحديث':'Updates',
    'التطبيق بيحدّث نفسه لما تفتحه وهو متصل.':'The app updates itself when you open it online.',
    'تحقق من التحديث دلوقتي':'Check for updates now',
    'الأجهزة المرتبطة':'Linked devices','استخدم WhatsAppi على أجهزة تانية':'Use WhatsAppi on other devices',
    'الربط بين الأجهزة مش متاح في النسخة الحالية. الحساب بيفتح على جهاز واحد في المرة.':'Linking devices is not available in this version. The account opens on one device at a time.',
    'رقمك، تسجيل الخروج':'Your number, log out','آخر ظهور، صورة البروفايل، النبذة، الحالة':'Last seen, profile photo, about, status',
    'القوائم':'Lists','نظّم الناس والمجموعات':'Organise people and groups','القوائم محتاجة المجموعات، ولسه بتتبني.':'Lists need groups, which are still being built.',
    'سجل المحادثات والنسخ الاحتياطي':'Chat history and backup','النسخ الاحتياطي مش متاح. المحادثات محفوظة على السيرفر وبتظهر لما تسجل دخول.':'Backup is not available. Chats are stored on the server and appear when you sign in.',
    'البث':'Broadcasts','إدارة القوائم وإرسال بث':'Manage lists and send broadcasts','البث محتاج القوائم، ولسه بيتبني.':'Broadcasts need lists, which are still being built.',
    'الأحداث':'Events','شوف الأحداث واعملها':'View and manage events','الأحداث مش موجودة في النسخة الحالية.':'Events are not in this version.',
    'الإشعارات':'Notifications','إشعارات الرسائل والمكالمات':'Message and call notifications',
    'الإشعارات مش شغالة جوه التطبيق دلوقتي. لو فتحت WhatsAppi من كروم كتطبيق ويب، الإشعارات بتشتغل من إعدادات الموقع.':'Notifications do not work inside the app yet. If you open WhatsAppi in Chrome as a web app, they work from the site settings.',
    'الحفظ والبيانات':'Storage and data','استهلاك الشبكة والتحميل التلقائي':'Network usage and auto-download',
    'التحميل التلقائي مش متاح للتحكم فيه دلوقتي. الصور والفيديوهات بتتحمل لما تفتحها.':'Auto-download cannot be controlled yet. Photos and videos load when you open them.',
    'إمكانية الوصول':'Accessibility','تباين أعلى وحجم خط':'Higher contrast and text size',
    'التحكم في حجم الخط مش متاح. تقدر تكبّر الخط من إعدادات الموبايل نفسه.':'Text size cannot be changed here. You can enlarge it from the phone settings.',
    'لسه بتتبني':'Still being built','الحاجة دي مش متاحة في النسخة الحالية.':'This is not available in the current version.',
    'كود QR لربط الأجهزة لسه مش متاح.':'QR linking for devices is not available yet.',
    'مفيش محادثات لسه':'No chats yet','اضغط الزرار الأخضر وابدأ شات مع أي حد مسجل في WhatsAppi.':'Tap the green button and start a chat with anyone on WhatsAppi.',
    'محادثات تجريبية للعرض، مش بيانات حقيقية. ابدأ شات حقيقي من الزرار الأخضر.':'Demo chats for display, not real data. Start a real chat from the green button.',
    'تجريبي':'Demo','دي محادثة تجريبية. ابدأ شات حقيقي من الزرار الأخضر.':'This is a demo chat. Start a real chat from the green button.',
    'ابدأ المحادثة':'Start the conversation','ابعت أول رسالة، وهيظهر هنا على طول.':'Send the first message and it shows up here.',
    'مفيش حد مسجل غيرك':'Nobody else is registered','لما حد يعمل حساب في WhatsAppi هيظهر هنا.':'When someone signs up for WhatsAppi they show up here.',
    'رسالة':'Message','متصل الآن':'online','آخر ظهور مش معروف':'last seen unknown',
    'المجتمعات لسه بتتبني. لحد ساعتها استخدم المحادثات العادية.':'Communities are still being built. Use normal chats until then.',
    'المكالمات الصوتية والفيديو لسه بتتبني. أول ما تشتغل هتلاقي سجل المكالمات هنا.':'Voice and video calls are still being built. The call log will appear here once they work.',
    'المكالمات هتتبني في التحديث الجاي':'Calls are coming in the next update',
    'دخول':'Sign in','اعمل حساب':'Create account','اسمك':'Your name','رقم الموبايل':'Phone number',
    'اكتب رقم موبايل مصري صح، مثال 01012345678':'Enter a valid Egyptian mobile number, e.g. 01012345678',
    'كلمة السر لازم 6 حروف أو أرقام على الأقل':'Password must be at least 6 characters',
    'اكتب اسمك':'Enter your name',
    'شات بسيط وسريع، برقم موبايلك':'A simple fast chat, with your phone number',
    'بتسجل برقم موبايلك وكلمة سر، وكل حد مسجل في WhatsAppi تقدر تعمل معاه شات.':'Sign up with your phone number and a password; you can chat with anyone registered on WhatsAppi.',
    'لو معندكش حساب، اضغط حساب جديد فوق.':'If you have no account, tap Create account above.',
    'مفيش نت':'No connection','اتأكد من الاتصال وجرب تاني':'Check your connection and try again','جرب تاني':'Try again','اتحفظ':'Saved','مكالمة جديدة':'New call',
    'ثيم التطبيق':'Theme','من اليمين للشمال':'Right to left','بيتبع لغة الموبايل':'Follows the phone language',
    'الاختيار بيتطبق على طول وبيتحفظ على الجهاز وعلى حسابك.':'The choice applies straight away and is saved on this device and on your account.',
    'اليوم':'Today','أمس':'Yesterday','السبت':'Saturday','الأحد':'Sunday','الاثنين':'Monday','الثلاثاء':'Tuesday','الأربعاء':'Wednesday','الخميس':'Thursday','الجمعة':'Friday',
    'اتمسحت':'Deleted','مش قادر أمسح':'Could not delete'
  };
  var DEVICE_EN = function () {
    try { return (navigator.language || 'ar').toLowerCase().indexOf('ar') !== 0; } catch (e) { return false; }
  };
  function currentLang() {
    var l = S.langPref || localStorage.getItem('wa_lang') || 'ar';
    if (l === 'device') return DEVICE_EN() ? 'en' : 'ar';
    return l === 'en' ? 'en' : 'ar';
  }
  function langLabel() {
    var l = S.langPref || localStorage.getItem('wa_lang') || 'ar';
    return l === 'en' ? 'English' : l === 'device' ? 'حسب الجهاز' : 'العربية';
  }
  function applyLang() {
    var l = currentLang();
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'en' ? 'ltr' : 'rtl';
  }
  function translateNode(n) {
    var raw = n.nodeValue; if (!raw) return;
    var key = raw.trim(); if (!key) return;
    var hit = EN[key];
    if (hit && hit !== key) {
      var lead = raw.slice(0, raw.indexOf(key[0]));
      var trail = raw.slice(raw.indexOf(key[0]) + key.length);
      n.nodeValue = lead + hit + trail;
    }
  }
  function localize(root) {
    if (currentLang() !== 'en') return;
    var base = root || document.body; if (!base) return;
    try {
      var w = document.createTreeWalker(base, NodeFilter.SHOW_TEXT, null);
      var nodes = []; while (w.nextNode()) {
        var par = w.currentNode.parentNode;
        if (par && /^(SCRIPT|STYLE)$/.test(par.nodeName)) continue;
        nodes.push(w.currentNode);
      }
      nodes.forEach(translateNode);
      base.querySelectorAll('[placeholder],[aria-label],[title]').forEach(function (el) {
        ['placeholder', 'aria-label', 'title'].forEach(function (a) {
          var v = el.getAttribute(a); if (!v) return;
          var k = v.trim(); if (EN[k]) el.setAttribute(a, EN[k]);
        });
      });
    } catch (e) { }
  }


  /* hard reset once per build: drop old service workers and caches */
  (function hardReset() {
    try {
      var KEY = 'wa_reset_v', CUR = '33';
      if (localStorage.getItem(KEY) === CUR) return;
      localStorage.setItem(KEY, CUR);
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
        navigator.serviceWorker.getRegistrations().then(function (rs) { rs.forEach(function (r) { r.unregister(); }); }).catch(function () { });
      }
      if (window.caches && caches.keys) {
        caches.keys().then(function (ks) { ks.forEach(function (k) { caches.delete(k); }); }).catch(function () { });
      }
    } catch (e) { }
  })();

  /* watchdog: never sit on a blank screen */
  setTimeout(function () {
    var r = document.getElementById('root');
    var painted = r && r.innerHTML && r.innerHTML.replace(/\s/g, '').length > 150;
    if (painted) return;
    elog('watchdog: nothing painted');
    var tried = false;
    try { tried = sessionStorage.getItem('wa_wd') === '1'; sessionStorage.setItem('wa_wd', '1'); } catch (e) { }
    if (!tried) {
      try { if (window.caches && caches.keys) caches.keys().then(function (ks) { ks.forEach(function (k) { caches.delete(k); }); }); } catch (e) { }
      location.replace(location.pathname + '?wd=' + Date.now());
    } else {
      fatal('التطبيق مش قادر يفتح. اقفل التطبيق وافتحه تاني، ولو المشكلة كملت ابعتلنا سجل الأخطاء من القائمة.');
    }
  }, 6000);

  /* ---------- build freshness: never boot a stale bundle ---------- */
  var BUILD_ID = (typeof CFG !== 'undefined' && CFG && CFG.version) ? CFG.version : 'unknown';
  function updatingCard() {
    var d = document.createElement('div');
    d.id = 'wa-updating';
    d.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#F2F6F3;font-family:inherit;color:#0B3A2E';
    d.innerHTML = '<div style="width:44px;height:44px;border-radius:50%;border:4px solid #CFE9DA;border-top-color:#0FA958;animation:waspin .9s linear infinite"></div>' +
      '<div style="font-size:15px;font-weight:600">جارٍ التحديث…</div>' +
      '<style>@keyframes waspin{to{transform:rotate(360deg)}}</style>';
    document.body.appendChild(d);
  }
  var updatingNow = false;
  function hardRefresh(served) {
    updatingNow = true;
    try { sessionStorage.setItem('wa_upd', '1'); } catch (e) { }
    try { localStorage.setItem('wa_build', served); } catch (e) { }
    updatingCard();
    var done = false;
    function go() {
      if (done) return; done = true;
      location.replace(location.pathname + '?u=' + Date.now());
    }
    var jobs = [];
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
        jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) {
          return Promise.all(rs.map(function (r) { return r.unregister(); }));
        }).catch(function () { }));
      }
      if (window.caches && caches.keys) {
        jobs.push(caches.keys().then(function (ks) {
          return Promise.all(ks.map(function (k) { return caches.delete(k); }));
        }).catch(function () { }));
      }
    } catch (e) { }
    Promise.all(jobs).then(go, go);
    setTimeout(go, 1800);
  }
  var updChecked = false;
  function checkBuild() {
    var ctrl = null, timer = null;
    try { ctrl = new AbortController(); timer = setTimeout(function () { ctrl.abort(); }, 5000); } catch (e) { }
    fetch('build.json?t=' + Date.now(), { cache: 'no-store', signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (timer) clearTimeout(timer);
        updChecked = true;
        var served = j && j.build;
        if (!served) return;
        var local = null;
        try { local = localStorage.getItem('wa_build'); } catch (e) { }
        if (!local) { try { localStorage.setItem('wa_build', served); } catch (e) { } return; }
        if (local === served) { try { sessionStorage.removeItem('wa_upd'); } catch (e) { } return; }
        var already = false;
        try { already = sessionStorage.getItem('wa_upd') === '1'; } catch (e) { }
        if (already) { try { localStorage.setItem('wa_build', served); } catch (e) { } return; }
        elog('build changed: ' + local + ' -> ' + served);
        hardRefresh(served);
      })
      .catch(function () { if (timer) clearTimeout(timer); updChecked = true; });
  }
  function startApp() {
    var savedTheme = localStorage.getItem('wa_theme'); if (savedTheme) document.documentElement.dataset.theme = savedTheme;
    try { applyLang(); } catch (e) { }
    if (!CFG || !CFG.url || !CFG.anon) {
      elog('config missing');
      fatal('إعدادات التطبيق مش موجودة. اقفل التطبيق وافتحه تاني.');
    } else {
      boot().catch(function (e) { elog('boot: ' + (e && e.message)); fatal((e && e.message) || 'boot error'); });
    }
  }
  /* check the served build id first, then boot; never wait longer than 2.5s for it */
  var started = false;
  function startOnce() { if (started || updatingNow) return; started = true; startApp(); }
  checkBuild();
  setTimeout(startOnce, 2500);
  var bootWatch = setInterval(function () { if (updChecked) { clearInterval(bootWatch); startOnce(); } }, 120);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && started) {
      try { sessionStorage.removeItem('wa_upd'); } catch (e) { }
      checkBuild();
    }
  });
})();
