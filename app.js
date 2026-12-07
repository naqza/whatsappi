
(function () {
  'use strict';
  var CFG = window.WHATSAPPI_CONFIG || {};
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
    if (!t) return 'آخر ظهور مش معروف';
    var d = new Date(t), diff = (Date.now() - d.getTime()) / 1000;
    if (diff < 60) return 'متصل الآن';
    if (diff < 3600) return 'آخر ظهور قبل ' + Math.floor(diff / 60) + ' دقيقة';
    if (diff < 86400) return 'آخر ظهور قبل ' + Math.floor(diff / 3600) + ' ساعة';
    return 'آخر ظهور ' + dayLabel(d) + ' ' + timeShort(d);
  }
  var IC = {
    search: '<path d="M10.5 3a7.5 7.5 0 105.9 12.1l4.3 4.3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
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
  function svg(p, cls) { return '<svg class="' + (cls || 'icon') + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + p + '</svg>'; }
  function av(o, cls) {
    var initial = (o.name || '?').trim().charAt(0);
    var hue = o.hue == null ? 150 : o.hue;
    var style = 'background:linear-gradient(160deg,hsl(' + hue + ',62%,58%),hsl(' + ((hue + 26) % 360) + ',58%,44%))';
    if (o.avatar_path) return '<span class="av ' + (cls || '') + '"><img src="' + esc(o.avatar_path) + '" alt=""></span>';
    return '<span class="av ' + (cls || '') + '" style="' + style + '">' + esc(initial) + '</span>';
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
    var signup = S.authMode === 'signup';
    return '<div class="auth"><div class="auth-card">' +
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
      await boot();
    } catch (e) {
      var c = e && e.code;
      fail(c === 'taken' ? 'الرقم ده مسجل قبل كده، جرب تدخل بيه' : c === 'bad' ? 'الرقم أو كلمة السر غلط' : c === 'phone' ? 'اكتب رقم موبايل مصري صح' : c === 'pass' ? 'كلمة السر لازم 6 حروف أو أرقام' : 'حصلت مشكلة، جرب تاني');
      if (btn) { btn.disabled = false; btn.textContent = S.authMode === 'signup' ? 'اعمل حساب' : 'دخول'; }
    }
  }
  async function boot() {
    if (!S.token) { render(); return; }
    try { var me = await api('me', { p_token: S.token }); if (!me) throw new Error('auth'); S.me = me; }
    catch (e) { S.token = null; localStorage.removeItem('wa_token'); render(); return; }
    render(); loadChats(); loadStories(); startChatsPoll();
  }
  function logout() { S.token = null; S.me = null; localStorage.removeItem('wa_token'); stopPolls(); render(); }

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
    if (!S.me) { root.innerHTML = authScreen(); return; }
    if (S.viewer) { root.innerHTML = shell(); renderViewer(); return; }
    if (S.demo) { root.innerHTML = demoChatScreen(S.demo); return; }
    if (S.chat) { root.innerHTML = chatScreen(); renderMsgs(); wireComposer(); return; }
    root.innerHTML = shell();
  }
  function shell() {
    var title = { chats: 'WhatsAppi', status: 'التحديثات', communities: 'المجتمعات', calls: 'المكالمات', me: 'الإعدادات' }[S.tab] || 'WhatsAppi';
    var right = '';
    if (S.tab === 'chats') right = '<button class="tb-btn" data-act="tab-camera" aria-label="الكاميرا">' + svg(IC.camera, 'icon sm') + '</button>' +
      '<button class="tb-btn" data-act="tab-search" aria-label="بحث">' + svg(IC.search, 'icon sm') + '</button>';
    if (S.tab === 'calls') right = '<button class="tb-btn" data-act="new-chat" aria-label="مكالمة جديدة">' + svg(IC.plus, 'icon sm') + '</button>';
    var head = '<div class="topbar"><div class="wordmark">' + esc(title) + '</div><div class="spacer"></div>' + right +
      '<button class="tb-btn" data-act="main-menu" aria-label="المزيد">' + svg(IC.dots, 'icon sm') + '</button></div>';
    var body = S.tab === 'chats' ? chatsTab() : S.tab === 'status' ? statusTab() :
      S.tab === 'communities' ? soonTab('المجتمعات', 'المجتمعات لسه بتتبني. لحد ساعتها استخدم المحادثات العادية.') :
      S.tab === 'calls' ? soonTab('المكالمات', 'المكالمات الصوتية والفيديو لسه بتتبني. أول ما تشتغل هتلاقي سجل المكالمات هنا.') : settingsTab();
    var fab = S.tab === 'chats' ? '<button class="fab" data-act="new-chat" aria-label="محادثة جديدة">' + svg(IC.plus) + '</button>' : '';
    return '<div class="app">' + head + '<div class="body">' + body + '</div>' + fab + tabbar() + '</div>';
  }
  function tabbar() {
    var unread = (S.chats || []).reduce(function (n, c) { return n + (Number(c.unread) || 0); }, 0);
    function b(id, label, icon) {
      var badge = (id === 'chats' && unread > 0) ? '<i class="tbadge">' + (unread > 99 ? '99+' : unread) + '</i>' : '';
      return '<button data-act="tab" data-v="' + id + '" class="' + (S.tab === id ? 'on' : '') + '"><span class="ticon">' + svg(icon, 'icon lg') + badge + '</span><span class="tlabel">' + label + '</span></button>';
    }
    return '<div class="tabbar">' + b('chats', 'المحادثات', IC.chats) + b('status', 'التحديثات', IC.status) + b('communities', 'المجتمعات', IC.comm) + b('calls', 'المكالمات', IC.calls) + '</div>';
  }
  function chatsTab() {
    if (!S.chats.length) {
      if (CFG.demo === false) return '<div class="empty"><b>مفيش محادثات لسه</b>اضغط الزرار الأخضر وابدأ شات مع أي حد مسجل في WhatsAppi.</div>';
      return '<div class="demo-note">محادثات تجريبية للعرض، مش بيانات حقيقية. ابدأ شات حقيقي من الزرار الأخضر.</div>' +
        DEMO.map(function (d) {
          return '<div class="chat-row" data-act="open-demo" data-v="' + d.id + '">' + av({ name: d.name, hue: d.hue, avatar_path: d.photo }, 'md') +
            '<div class="meta"><div class="l1"><div class="name">' + esc(d.name) + '</div><div class="time">' + esc(d.at) + '</div></div>' +
            '<div class="l2"><div class="last">' + esc(d.last) + '</div>' + (d.unread ? '<i class="unread">' + d.unread + '</i>' : '') + '</div></div>' +
            '<span class="demo-tag">تجريبي</span></div>';
        }).join('');
    }
    return S.chats.map(function (c) {
      var when = c.last_at ? timeShort(new Date(c.last_at)) : '';
      var pre = c.last_sender === S.me ? 'أنت: ' : '';
      var last = c.last_body ? pre + c.last_body : (c.last_kind && c.last_kind !== 'text' ? pre + 'رسالة' : 'ابدأ المحادثة');
      var un = Number(c.unread) || 0;
      return '<div class="chat-row" data-act="open-chat" data-v="' + esc(c.chat_id) + '">' +
        av({ name: c.other_name, hue: c.other_hue, avatar_path: c.other_avatar }, 'md') +
        '<div class="meta"><div class="l1"><div class="name">' + esc(c.other_name) + '</div><div class="time">' + when + '</div></div>' +
        '<div class="l2"><div class="last">' + esc(last) + '</div>' + (un ? '<i class="unread">' + un + '</i>' : '') + '</div></div></div>';
    }).join('');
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
      '<div class="st-meta"><b>حالتي</b><small>' + (mine ? (mine.count + ' تحديث · ' + timeShort(new Date(mine.last_at))) : 'اضغط لإضافة تحديث حالة') + '</small></div></div>';
    var list = others.length ? others.map(function (g) {
      return '<div class="status-row" data-act="open-status" data-v="' + esc(g.account_id) + '">' +
        '<span class="ring ' + (g.unseen ? 'unseen' : 'seen') + '">' + av({ name: g.name, hue: g.hue, avatar_path: g.avatar_path }, 'md') + '</span>' +
        '<div class="st-meta"><b>' + esc(g.name) + '</b><small>' + g.count + ' تحديث · ' + timeShort(new Date(g.last_at)) + '</small></div>' +
        stThumb(g) + '</div>';
    }).join('') : '<div class="empty" style="margin-top:24px"><b>مفيش حالات جديدة</b>حالات أصحابك هتظهر هنا.</div>';
    return '<div class="status-wrap"><div class="st-title">الحالة</div>' + mineRow +
      '<div class="st-title" style="margin-top:18px">التحديثات</div>' + list + '</div>';
  }
  function soonTab(title, msg) {
    return '<div class="empty"><b>' + esc(title) + '</b>' + esc(msg) + '</div>';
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
    return '<div class="chat"><div class="chat-head"><button class="tb-btn" data-act="close-chat" class="tb-btn back-btn" aria-label="رجوع">' + svg(IC.back, 'icon') + '</button>' +
      av({ name: c.other_name, hue: c.other_hue, avatar_path: c.other_avatar }, 'sm') +
      '<div class="who"><div class="n">' + esc(c.other_name) + '</div><div class="st">' + esc(lastSeen(c.other_last_seen)) + '</div></div>' +
      '<button class="tb-btn" data-act="call-soon" aria-label="مكالمة">' + svg(IC.calls, 'icon sm') + '</button>' +
      '<button class="tb-btn" data-act="main-menu" aria-label="المزيد">' + svg(IC.dots, 'icon sm') + '</button></div>' +
      '<div class="msgs" id="msgs"></div>' +
      '<div class="composer"><button class="cb" data-act="attach" aria-label="إرفاق">' + svg(IC.clip) + '</button>' +
      '<div class="box"><input id="m-input" placeholder="رسالة" autocomplete="off"></div>' +
      '<button class="send" data-act="send" id="send-btn" aria-label="إرسال">' + svg(IC.send) + '</button>' +
      '<input type="file" id="media-in" accept="image/*,video/*" hidden></div></div>';
  }
  function demoThread(id) {
    var d = DEMO.filter(function (x) { return x.id === id; })[0]; if (!d) return;
    S.demo = d; render();
  }
  function demoChatScreen(d) {
    var body = d.msgs.map(function (m) {
      return '<div class="bub ' + (m[0] === 'out' ? 'out' : 'in') + '"><div class="txt">' + esc(m[1]) + '</div><div class="foot"><span>' + esc(m[2]) + '</span>' + (m[0] === 'out' ? '<span class="tick">' + svg(IC.tick2, 'tick') + '</span>' : '') + '</div></div>';
    }).join('');
    return '<div class="chat"><div class="chat-head"><button class="tb-btn" data-act="close-demo" class="tb-btn back-btn" aria-label="رجوع">' + svg(IC.back, 'icon') + '</button>' +
      av({ name: d.name, hue: d.hue, avatar_path: d.photo }, 'sm') + '<div class="who"><div class="n">' + esc(d.name) + '</div><div class="st">محادثة تجريبية</div></div>' +
      '<button class="tb-btn" data-act="call-soon" aria-label="مكالمة">' + svg(IC.calls, 'icon sm') + '</button>' +
      '<button class="tb-btn" data-act="main-menu" aria-label="المزيد">' + svg(IC.dots, 'icon sm') + '</button></div>' +
      '<div class="msgs" id="msgs">' + body + '</div>' +
      '<div class="composer demo"><div class="demo-bar">دي محادثة تجريبية. ابدأ شات حقيقي من الزرار الأخضر.</div></div></div>';
  }
  function renderMsgs() {
    var box = $('#msgs'); if (!box) return;
    if (!S.msgs.length) { box.innerHTML = '<div class="empty" style="margin:auto"><b>ابدأ المحادثة</b>ابعت أول رسالة، وهيظهر هنا على طول.</div>'; return; }
    var html = '', lastDay = '';
    S.msgs.forEach(function (m) {
      var d = new Date(m.created_at), dl = d.toDateString();
      if (dl !== lastDay) { html += '<div class="daysep"><span>' + dayLabel(d) + '</span></div>'; lastDay = dl; }
      var mine = m.sender_id === S.me;
      var txt = m.deleted_at ? 'تم حذف هذه الرسالة' : (m.body || '');
      var media = '';
      if (!m.deleted_at && m.media_path) {
        if (m.kind === 'image') media = '<img class="bub-img" src="' + esc(m.media_path) + '" alt="">';
        else if (m.kind === 'video') media = '<video class="bub-vid" src="' + esc(m.media_path) + '" controls playsinline></video>';
        else if (m.kind === 'voice') media = '<audio class="bub-aud" src="' + esc(m.media_path) + '" controls></audio>';
      }
      html += '<div class="bub ' + (mine ? 'out' : 'in') + '">' + media + (txt ? '<div class="txt">' + esc(txt) + '</div>' : '') +
        '<div class="foot">' + (m.edited_at ? '<span>تم التعديل</span>' : '') + '<span>' + timeShort(d) + '</span>' +
        (mine ? '<span class="tick">' + svg(IC.tick2, 'tick') + '</span>' : '') + '</div></div>';
    });
    box.innerHTML = html;
    box.scrollTop = box.scrollHeight;
  }
  function wireComposer() {
    var fi = $('#media-in');
    if (fi) fi.addEventListener('change', function () { if (fi.files && fi.files[0]) sendMedia(fi.files[0]); });
    var inp = $('#m-input'); if (!inp) return;
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); sendMsg(); } });
  }

  /* ---------- sheets ---------- */
  function sheet(html, id) {
    var d = document.createElement('div'); d.className = 'sheet-dim'; d.setAttribute('data-act', 'sheet-close');
    var s = document.createElement('div'); s.className = 'sheet bottom'; s.id = id || 'sheet-x'; s.innerHTML = html;
    document.body.appendChild(d); document.body.appendChild(s);
  }
  function closeSheets() {
    document.querySelectorAll('.sheet.bottom').forEach(function (x) { x.remove(); });
    document.querySelectorAll('.sheet-dim').forEach(function (x) { x.remove(); });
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
      '<button class="set-row" data-act="sheet-close"><span class="tx"><b>إلغاء</b></span></button></div>', 'sheet-menu');
  }

  /* ---------- events ---------- */
  document.addEventListener('click', async function (e) {
    var t = e.target.closest('[data-act]'); if (!t) return;
    var act = t.getAttribute('data-act'), val = t.getAttribute('data-v');
    switch (act) {
      case 'auth-mode': S.authMode = val; render(); break;
      case 'auth-go': doAuth(); break;
      case 'tab': S.tab = val; closeSheets(); render(); if (val === 'status') loadStories(); break;
      case 'tab-search': case 'tab-camera': toast('البحث والكاميرا هيتعملوا في التحديث الجاي'); break;
      case 'main-menu': mainMenu(); break;
      case 'sheet-close': closeSheets(); break;
      case 'new-chat': closeSheets(); newChat(); break;
      case 'go-settings': closeSheets(); S.tab = 'me'; render(); break;
      case 'open-chat': { var row = S.chats.filter(function (c) { return c.chat_id === val; })[0]; if (row) openChat(row); break; }
      case 'start-chat': {
        closeSheets();
        try { var r = await api('chat_with', { p_token: S.token, p_other: val }); await loadChats(); var c2 = S.chats.filter(function (c) { return c.chat_id === r; })[0]; if (c2) openChat(c2); }
        catch (err) { toast('مش قادر أفتح الشات، جرب تاني'); }
        break;
      }
      case 'open-demo': S.demo = DEMO.filter(function (x) { return x.id === val; })[0]; render(); break;
      case 'close-demo': S.demo = null; render(); break;
      case 'close-chat': S.chat = null; stopPolls(); startChatsPoll(); loadChats(); render(); break;
      case 'send': sendMsg(); break;
      case 'attach': { var fi = document.querySelector('#media-in'); if (fi) { fi.value = ''; fi.click(); } break; }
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
      case 'open-status': openStatus(val); break;
      case 'open-status-mine': openMyStatus(); break;
      case 'close-viewer': stopViewerTicker(); S.viewer = null; render(); loadStories(); break;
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
      case 'call-soon': toast('المكالمات هتتبني في التحديث الجاي'); break;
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
  var savedTheme = localStorage.getItem('wa_theme'); if (savedTheme) document.documentElement.dataset.theme = savedTheme;
  boot();
})();
