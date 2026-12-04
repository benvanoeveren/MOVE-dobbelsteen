/**
 * MOVE-hub Beweegdobbelsteen – applicatielogica
 *
 * Spelregel: tik op de dobbelsteen. De ogen (1–6) bepalen het AANTAL; de OEFENING
 * wordt los daarvan getrokken uit de oefeningen die meedoen in de gekozen modus.
 *   herhalingsoefening: ogen × herhalingen-per-oog (standaard 1)
 *   tijdsoefening:      ogen × seconden-per-oog    (standaard 10)
 * Niet je ding? Nog een keer tikken = opnieuw gooien.
 * Tijdsoefening: na 3-2-1 start de timer (automatisch als de schakelaar aan staat).
 * Elke gegooide oefening komt direct in het trackrecord (we gaan ervan uit dat
 * hij gedaan wordt; verwijderen kan). Binnen 8 seconden opnieuw tikken, zonder dat de
 * timer liep, telt als overslaan: de vorige regel vervalt dan.
 * Bij openen kiest de gebruiker een doel (standaard 3); de teller staat rechtsboven
 * in de speelkaart. Doel gehaald? Dan volgt de vraag of er nog 2 bij kunnen.
 *
 * Indeling: 1 state · 2 hulpfuncties · 3 oefeningenpool · 4 dobbelsteen · 5 gooien
 *           6 resultaat · 7 aftellen & timer · 8 gedaan & trackrecord
 *           9 doel · 10 modus · 11 popups & instellingen · 12 init
 */
(function () {
  'use strict';
  var M = window.MOVEHUB;

  /* ================= 1. State ================= */
  var DEFAULTS = {
    mode: 'kantoor',
    sound: true,
    autoStart: true,
    askGoal: true,                               // doel-popup bij openen
    repsPerPip: 1,
    secsPerPip: 10,
    custom: [],                                  // eigen oefeningen
    excluded: { kantoor: null, thuis: null },    // null = standaardselectie
    history: []                                  // trackrecord
  };
  var state = M.storage.load(DEFAULTS);
  var current = { pips: null, exercise: null, logId: null, loggedAt: 0 };
  var rolling = false;
  var rotation = { x: -20, y: 25 };
  var poolDialogMode = state.mode;
  var poolFilter = 'Alle';
  var goal = { target: null, done: 0, logs: [] }; // per sessie, niet bewaard
  var GOAL_DEFAULT = 3, GOAL_EXTRA = 2, GOAL_MAX = 30;

  function save() { M.storage.save(state); }
  M.audio.setEnabledCheck(function () { return state.sound; });

  /* ================= 2. Hulpfuncties ================= */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function randInt(n) { return Math.floor(Math.random() * n); }
  function mod360(a) { return ((a % 360) + 360) % 360; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function icon(name) { return '<svg class="ic" aria-hidden="true"><use href="#i-' + name + '"/></svg>'; }
  function catMeta(cat) { return M.CATEGORY_META[cat] || { icon: 'dice', tone: 'navy' }; }
  function catIcon(cat) {
    var m = catMeta(cat);
    return '<span class="cat-icon tone-' + m.tone + '">' + icon(m.icon) + '</span>';
  }
  function setDrawIcon(cat) {
    var m = catMeta(cat), el = $('draw-icon');
    el.className = 'cat-icon cat-icon--lg tone-' + m.tone;
    el.innerHTML = icon(m.icon);
  }

  var toastTimer = null;
  function toast(msg) {
    var el = $('toast');
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-visible'); }, 2400);
  }

  /** Knop die pas bij de tweede tik binnen 3 seconden uitvoert. */
  function confirmTap(btn, action) {
    if (!btn.dataset.label) btn.dataset.label = btn.innerHTML;
    if (btn.dataset.armed === '1') {
      btn.dataset.armed = '';
      btn.innerHTML = btn.dataset.label;
      action();
      return;
    }
    btn.dataset.armed = '1';
    btn.textContent = 'Zeker? Tik nogmaals';
    setTimeout(function () { btn.dataset.armed = ''; btn.innerHTML = btn.dataset.label; }, 3000);
  }

  /* ================= 3. Oefeningenpool ================= */
  function allExercises() { return M.EXERCISES.concat(state.custom); }
  function exercisesFor(mode) {
    return allExercises().filter(function (e) { return e.modes.indexOf(mode) > -1; });
  }
  function excludedFor(mode) {
    if (Array.isArray(state.excluded[mode])) return state.excluded[mode];
    return exercisesFor(mode)
      .filter(function (e) { return e.defaultOff && e.defaultOff.indexOf(mode) > -1; })
      .map(function (e) { return e.id; });
  }
  function isIncluded(mode, id) { return excludedFor(mode).indexOf(id) === -1; }
  function pool(mode) {
    var m = mode || state.mode;
    return exercisesFor(m).filter(function (e) { return isIncluded(m, e.id); });
  }
  function setIncluded(mode, id, on) {
    var list = excludedFor(mode).filter(function (x) { return x !== id; });
    if (!on) list.push(id);
    state.excluded[mode] = list;
    save();
  }

  /* ================= 4. Dobbelsteen ================= */
  // Klassieke dobbelsteen: tegenover elkaar liggende zijden tellen op tot 7.
  var FACES = [
    { value: 1, cls: 'front',  rot: { x: 0,   y: 0 } },
    { value: 6, cls: 'back',   rot: { x: 0,   y: 180 } },
    { value: 2, cls: 'right',  rot: { x: 0,   y: -90 } },
    { value: 5, cls: 'left',   rot: { x: 0,   y: 90 } },
    { value: 3, cls: 'top',    rot: { x: -90, y: 0 } },
    { value: 4, cls: 'bottom', rot: { x: 90,  y: 0 } }
  ];
  var PIP_LAYOUT = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };

  function buildDice() {
    $('cube').innerHTML = FACES.map(function (f) {
      var cells = '';
      for (var i = 1; i <= 9; i++) cells += PIP_LAYOUT[f.value].indexOf(i) > -1 ? '<span class="pip"></span>' : '<span></span>';
      return '<span class="face face--' + f.cls + '" data-value="' + f.value + '">' + cells + '</span>';
    }).join('');
  }

  function spinDiceTo(value) {
    var face = FACES.filter(function (f) { return f.value === value; })[0];
    var next = {
      x: rotation.x - mod360(rotation.x) + (2 + randInt(2)) * 360 + face.rot.x,
      y: rotation.y - mod360(rotation.y) + (2 + randInt(2)) * 360 + face.rot.y
    };
    var scene = $('dice-scene');
    scene.classList.remove('is-bouncing');
    void scene.offsetWidth; // herstart animatie
    scene.classList.add('is-bouncing');
    rotation = next;
    $('cube').style.transform = 'rotateX(' + next.x + 'deg) rotateY(' + next.y + 'deg)';
  }

  /* ================= 5. Gooien ================= */
  function pickExercise() {
    var list = pool();
    if (list.length > 1 && current.exercise) {
      list = list.filter(function (e) { return e.id !== current.exercise.id; });
    }
    return list[randInt(list.length)];
  }

  var SKIP_WINDOW_MS = 8000;
  var cheerPending = false;

  function onDiceTap() {
    if (rolling) return;
    skipIfQuick();
    if (cheerPending && goal.target && goal.done >= goal.target) {
      cheerPending = false;
      showCheer();
      return;
    }
    cheerPending = false;
    roll();
  }

  /** Snel opnieuw tikken zonder te beginnen = overslaan, niet loggen. */
  function skipIfQuick() {
    if (!current.logId || !current.loggedAt) return;
    var started = current.exercise && current.exercise.type === 'time' && timer.phase !== 'idle' && timer.phase !== 'countdown';
    if (!started && Date.now() - current.loggedAt < SKIP_WINDOW_MS) removeLog(current.logId);
  }

  function roll() {
    if (rolling) return;
    if (!pool().length) {
      toast('Zet eerst minstens één oefening aan');
      openSettings();
      return;
    }
    M.audio.unlock();
    stopAll();
    rolling = true;
    current.pips = randInt(6) + 1;
    current.exercise = pickExercise();
    current.logId = null;
    $('play').classList.add('is-rolling');

    M.audio.roll();
    spinDiceTo(current.pips);

    // Namen flitsen voorbij terwijl de dobbelsteen rolt.
    var list = pool(), start = Date.now();
    var iv = setInterval(function () {
      var e = list[randInt(list.length)];
      setDrawIcon(e.category);
      $('draw-title').textContent = e.title;
      $('draw-cat').textContent = e.category;
      if (Date.now() - start < 1150) return;
      clearInterval(iv);
      rolling = false;
      $('play').classList.remove('is-rolling');
      M.audio.chime();
      showResult();
      logCurrent();
      if (current.exercise.type === 'time' && state.autoStart) startCountdown();
    }, 90);
  }

  /* ================= 6. Resultaat ================= */
  function amountFor(ex, pips) {
    var ogen = pips + (pips === 1 ? ' oog' : ' ogen');
    if (ex.type === 'time') {
      var sec = pips * state.secsPerPip;
      return { value: sec, unit: 'sec', label: sec + ' sec', explain: ogen + ' × ' + state.secsPerPip + ' seconden' };
    }
    var n = pips * state.repsPerPip;
    return {
      value: n, unit: 'reps',
      label: n + '×' + (ex.perSide ? ' per kant' : ''),
      explain: state.repsPerPip === 1
        ? ogen + ' = ' + n + (n === 1 ? ' herhaling' : ' herhalingen')
        : ogen + ' × ' + state.repsPerPip + ' herhalingen'
    };
  }

  function showResult() {
    var ex = current.exercise;
    if (!ex) return;
    var amt = amountFor(ex, current.pips);
    setDrawIcon(ex.category);
    $('draw-title').textContent = ex.title;
    $('draw-cat').textContent = ex.category;
    $('res-amount').textContent = amt.label;
    $('res-explain').textContent = amt.explain;
    $('res-desc').textContent = ex.desc;
    if (current.logId) { // instelling per oog gewijzigd: logregel bijwerken
      state.history.forEach(function (h) { if (h.id === current.logId) { h.value = amt.value; h.label = amt.label; } });
      save();
      renderTrack();
    }
    $('result').hidden = false;
    $('play').classList.add('has-result');
    if (ex.type === 'time') {
      $('timer').hidden = false;
      setupTimer(amt.value);
    } else {
      $('timer').hidden = true;
    }
  }

  function clearResult() {
    stopAll();
    current.exercise = null;
    current.logId = null;
    $('result').hidden = true;
    $('play').classList.remove('has-result');
    var di = $('draw-icon');
    di.className = 'cat-icon cat-icon--lg tone-navy';
    di.innerHTML = icon('dice');
    $('draw-title').textContent = 'Tik op de dobbelsteen';
    $('draw-cat').textContent = 'en beweeg even';
  }

  /* ================= 7. Aftellen & timer ================= */
  // fase: 'idle' | 'countdown' | 'running' | 'paused' | 'done'
  var timer = { phase: 'idle', total: 0, remainingMs: 0, endAt: 0, iv: null, count: 0 };

  function setupTimer(seconds) {
    stopAll();
    timer.total = seconds;
    timer.remainingMs = seconds * 1000;
    timer.phase = 'idle';
    renderTimer();
  }

  function startCountdown() {
    stopAll();
    timer.phase = 'countdown';
    timer.count = 3;
    M.audio.beep(false);
    renderTimer();
    timer.iv = setInterval(function () {
      timer.count -= 1;
      if (timer.count > 0) { M.audio.beep(false); renderTimer(); return; }
      clearInterval(timer.iv);
      M.audio.beep(true);
      runTimer();
    }, 1000);
  }

  function runTimer() {
    timer.phase = 'running';
    timer.endAt = Date.now() + timer.remainingMs;
    timer.iv = setInterval(tick, 200);
    tick();
  }

  function tick() {
    timer.remainingMs = Math.max(0, timer.endAt - Date.now());
    if (timer.remainingMs <= 0) {
      stopAll();
      timer.phase = 'done';
      M.audio.chime();
      if (cheerPending && goal.done >= goal.target) { cheerPending = false; setTimeout(showCheer, 600); }
    }
    renderTimer();
  }

  function stopAll() {
    if (timer.iv) clearInterval(timer.iv);
    timer.iv = null;
    if (timer.phase === 'countdown' || timer.phase === 'running') timer.phase = timer.phase === 'running' ? 'paused' : 'idle';
  }

  function renderTimer() {
    var display = $('timer-display'), btn = $('btn-timer-main'), status = $('timer-status');
    display.classList.toggle('is-count', timer.phase === 'countdown');
    display.classList.toggle('is-done', timer.phase === 'done');
    if (timer.phase === 'countdown') {
      display.textContent = timer.count;
    } else {
      var s = Math.ceil(timer.remainingMs / 1000);
      display.textContent = pad(Math.floor(s / 60)) + ':' + pad(s % 60);
    }
    var pct = timer.total ? timer.remainingMs / (timer.total * 1000) * 100 : 0;
    $('timer-progress').style.width = Math.max(0, pct) + '%';
    var ui = {
      idle:      [icon('play') + 'Start', 'Klaar? Start met 3-2-1.'],
      countdown: [icon('x') + 'Stop', 'Maak je klaar…'],
      running:   [icon('pause') + 'Pauze', 'Bezig, houd vol!'],
      paused:    [icon('play') + 'Verder', 'Gepauzeerd'],
      done:      [icon('reset') + 'Nog eens', 'Tijd is om. Goed gedaan!']
    }[timer.phase];
    btn.innerHTML = ui[0];
    status.textContent = ui[1];
  }

  function timerMain() {
    M.audio.unlock();
    switch (timer.phase) {
      case 'idle': startCountdown(); break;
      case 'countdown': stopAll(); timer.phase = 'idle'; renderTimer(); break;
      case 'running': stopAll(); renderTimer(); break;
      case 'paused': runTimer(); break;
      case 'done': timer.remainingMs = timer.total * 1000; startCountdown(); break;
    }
  }

  function resetTimer() {
    setupTimer(timer.total);
  }

  /* ================= 8. Trackrecord ================= */
  function logCurrent() {
    var ex = current.exercise;
    if (!ex) return;
    var amt = amountFor(ex, current.pips);
    current.logId = 'l' + Date.now() + randInt(1000);
    current.loggedAt = Date.now();
    state.history.push({
      id: current.logId, t: Date.now(), exId: ex.id, title: ex.title, category: ex.category,
      type: ex.type, value: amt.value, label: amt.label, mode: state.mode
    });
    save();
    renderTrack();
    goalProgress(current.logId, true);
  }

  function removeLog(id) {
    goalProgress(id, false);
    state.history = state.history.filter(function (h) { return h.id !== id; });
    if (current.logId === id) current.logId = null;
    save();
    renderTrack();
  }

  function dayKey(t) { var d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dayLabel(key) {
    var today = dayKey(Date.now()), yesterday = dayKey(Date.now() - 864e5);
    if (key === today) return 'Vandaag';
    if (key === yesterday) return 'Gisteren';
    var p = key.split('-');
    return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' });
  }
  function formatDuration(sec) {
    if (sec < 60) return sec + ' sec';
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ' min' + (s ? ' ' + s + ' sec' : '');
  }

  function renderTrack() {
    var today = dayKey(Date.now());
    var todays = state.history.filter(function (h) { return dayKey(h.t) === today; });
    var reps = 0, secs = 0;
    todays.forEach(function (h) { if (h.type === 'time') secs += h.value; else reps += h.value; });
    var days = {};
    state.history.forEach(function (h) { days[dayKey(h.t)] = true; });

    $('stats').innerHTML =
      stat(todays.length, todays.length === 1 ? 'oefening vandaag' : 'oefeningen vandaag') +
      stat(reps, 'herhalingen vandaag') +
      stat(formatDuration(secs), 'actief vandaag') +
      stat(Object.keys(days).length, Object.keys(days).length === 1 ? 'actieve dag' : 'actieve dagen');

    if (!state.history.length) {
      $('track-list').innerHTML = '<p class="track__empty">Nog niets afgevinkt. Gooi, beweeg en vink af wat je gedaan hebt.</p>';
      $('btn-clear-track').hidden = true;
      return;
    }
    $('btn-clear-track').hidden = false;

    var shown = state.history.slice(-60).reverse(), html = '', lastDay = null;
    shown.forEach(function (h) {
      var key = dayKey(h.t);
      if (key !== lastDay) {
        if (lastDay) html += '</ul>';
        html += '<h3 class="track__day">' + esc(dayLabel(key)) + '</h3><ul class="track__list">';
        lastDay = key;
      }
      var d = new Date(h.t);
      html += '<li class="track__item">' +
        '<span class="track__time">' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + '</span>' +
        (h.category ? catIcon(h.category) : '<span class="cat-icon tone-navy">' + esc(h.icon || '') + '</span>') +
        '<span class="track__title">' + esc(h.title) + '</span>' +
        '<span class="track__amount">' + esc(h.label) + '</span>' +
        '<button type="button" class="track__del" data-del="' + esc(h.id) + '" aria-label="Verwijder ' + esc(h.title) + '">' + icon('x') + '</button>' +
        '</li>';
    });
    html += '</ul>';
    if (state.history.length > 60) html += '<p class="track__more">Laatste 60 van ' + state.history.length + ' oefeningen</p>';
    $('track-list').innerHTML = html;
  }

  /* Delen: deelkaart (afbeelding) + tekst. Deelmenu van de telefoon als dat kan,
     anders afbeelding opslaan en tekst kopiëren. */
  function todayItems() {
    var today = dayKey(Date.now());
    return state.history.filter(function (h) { return dayKey(h.t) === today; });
  }

  function shareText() {
    var today = dayKey(Date.now());
    var items = state.history.filter(function (h) { return dayKey(h.t) === today; });
    var reps = 0, secs = 0;
    items.forEach(function (h) { if (h.type === 'time') secs += h.value; else reps += h.value; });
    var url = M.appUrl();
    var lines = ['Mijn beweegmomenten vandaag met de MOVE-hub Beweegdobbelsteen:',
      items.length + (items.length === 1 ? ' oefening' : ' oefeningen') + ' · ' + reps + ' herhalingen · ' + formatDuration(secs) + ' actief', ''];
    items.forEach(function (h) {
      var d = new Date(h.t);
      lines.push('• ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ' ' + h.title + ' (' + h.label + ')');
    });
    lines.push('', 'Doe je mee? ' + url);
    return { text: lines.join('\n'), count: items.length, reps: reps, secs: secs, items: items, url: url };
  }

  var share = { blob: null, text: '', file: null };

  function shareTrack() {
    var data = shareText();
    if (!data.count) { toast('Vandaag nog niets om te delen. Tik op de dobbelsteen!'); return; }
    share.text = data.text;
    share.blob = share.file = null;
    var img = $('share-preview');
    img.removeAttribute('src');
    $('share-preview-wrap').classList.add('is-loading');
    $('share-native').hidden = true;
    openDialog($('share-dialog'));

    M.shareCard.render({
      dateLabel: new Date().toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
      count: data.count,
      reps: data.reps,
      active: Math.floor(data.secs / 60) + ':' + pad(data.secs % 60),
      items: data.items.map(function (h) { return { title: h.title, label: h.label, tone: catMeta(h.category).tone }; }),
      goal: goal.target ? { done: goal.done, target: goal.target } : null,
      url: data.url,
      logoSrc: document.querySelector('.brand__logo').src
    }).then(function (canvas) {
      img.src = canvas.toDataURL('image/png');
      $('share-preview-wrap').classList.remove('is-loading');
      return M.shareCard.toBlob(canvas);
    }).then(function (blob) {
      share.blob = blob;
      if (blob && typeof File === 'function') {
        share.file = new File([blob], 'beweegmomenten-' + dayKey(Date.now()) + '.png', { type: 'image/png' });
      }
      var canFiles = share.file && navigator.canShare && navigator.canShare({ files: [share.file] });
      share.mode = canFiles ? 'files' : (navigator.share ? 'text' : null);
      $('share-native').hidden = !share.mode;
    }).catch(function () {
      $('share-preview-wrap').classList.remove('is-loading');
      toast('Afbeelding maken lukte niet; je kunt de tekst wel kopiëren');
    });
  }

  function shareNative() {
    var payload = share.mode === 'files'
      ? { files: [share.file], title: 'Mijn beweegmomenten', text: share.text }
      : { title: 'Mijn beweegmomenten', text: share.text };
    navigator.share(payload).catch(function () { /* geannuleerd */ });
  }

  function downloadCard() {
    if (!share.blob) { toast('De afbeelding is nog niet klaar'); return; }
    var a = document.createElement('a');
    a.href = URL.createObjectURL(share.blob);
    a.download = 'beweegmomenten-' + dayKey(Date.now()) + '.png';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    toast('Afbeelding opgeslagen');
  }

  function copyText(text) {
    var done = function () { toast('Gekopieerd. Plak het in Teams, WhatsApp of mail.'); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
    } else {
      fallbackCopy(text, done);
    }
  }
  function fallbackCopy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { toast('Kopiëren lukt niet in deze browser'); }
    document.body.removeChild(ta);
  }

  function stat(value, label) {
    return '<div class="stat"><span class="stat__value">' + esc(value) + '</span><span class="stat__label">' + esc(label) + '</span></div>';
  }

  /* ================= 9. Doel ================= */
  var goalDraft = GOAL_DEFAULT;

  function openGoalDialog() {
    goalDraft = goal.target || GOAL_DEFAULT;
    $('goal-value').textContent = goalDraft;
    openDialog($('goal-dialog'));
  }
  function stepGoal(delta) {
    goalDraft = Math.min(GOAL_MAX, Math.max(1, goalDraft + delta));
    $('goal-value').textContent = goalDraft;
  }
  function confirmGoal() {
    M.audio.unlock();
    goal.target = goalDraft;
    closeDialog($('goal-dialog'));
    renderGoal();
    toast('Afgesproken: ' + goal.target + (goal.target === 1 ? ' oefening' : ' oefeningen') + '. Tik op de dobbelsteen!');
  }

  /** Telt afgevinkte oefeningen in deze sessie; bij het doel volgt een aanmoediging. */
  function goalProgress(logId, added) {
    var i = goal.logs.indexOf(logId);
    if (added && i === -1) goal.logs.push(logId);
    if (!added && i > -1) goal.logs.splice(i, 1);
    goal.done = goal.logs.length;
    renderGoal();
    // Aanmoediging pas na de laatste oefening: als de timer klaar is of bij de volgende tik.
    cheerPending = !!(goal.target && goal.done >= goal.target);
    if (added && goal.target && goal.done === goal.target) toast('Laatste van je doel! Daarna tik je voor je beloning.');
  }

  var CHEERS = [
    'Lekker bezig! Je hebt gedaan wat je jezelf had beloofd.',
    'Afspraak is afspraak, en jij hebt hem waargemaakt.',
    'Mooi! Elke keer bewegen telt.',
    'Sterk gedaan. Zo wordt bewegen vanzelf een gewoonte.'
  ];
  function showCheer() {
    $('cheer-text').textContent = goal.done + ' van ' + goal.target + ' gedaan. ' + CHEERS[randInt(CHEERS.length)];
    $('cheer-ask').textContent = 'Zullen we er nog ' + GOAL_EXTRA + ' doen?';
    $('cheer-more').textContent = 'Ja, nog ' + GOAL_EXTRA + '!';
    openDialog($('cheer-dialog'));
  }

  function renderGoal() {
    var b = $('goal-badge');
    if (!goal.target) {
      b.className = 'goal-badge goal-badge--empty';
      b.innerHTML = icon('flag') + '<span>Doel</span>';
      b.setAttribute('aria-label', 'Doel instellen');
      return;
    }
    var pct = Math.min(1, goal.done / goal.target), r = 15, c = 2 * Math.PI * r;
    var reached = goal.done >= goal.target;
    b.className = 'goal-badge' + (reached ? ' is-reached' : '');
    b.innerHTML =
      '<svg class="goal-ring" viewBox="0 0 36 36" aria-hidden="true">' +
        '<circle cx="18" cy="18" r="' + r + '" class="goal-ring__bg"/>' +
        '<circle cx="18" cy="18" r="' + r + '" class="goal-ring__fg" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - pct)).toFixed(1) + '"/>' +
      '</svg>' +
      '<span class="goal-badge__text">' + goal.done + '/' + goal.target + '</span>';
    b.setAttribute('aria-label', goal.done + ' van ' + goal.target + ' oefeningen gedaan. Doel aanpassen');
  }

  /* ================= 10. Modus ================= */
  function renderMode() {
    document.querySelectorAll('[data-mode]').forEach(function (b) {
      b.setAttribute('aria-checked', String(b.dataset.mode === state.mode));
    });
    $('pool-count').textContent = pool().length;
  }

  function setMode(mode) {
    if (mode === state.mode) return;
    state.mode = mode;
    save();
    renderMode();
    var ex = current.exercise;
    if (ex && (ex.modes.indexOf(mode) === -1 || !isIncluded(mode, ex.id))) clearResult();
    toast(M.MODES[mode].label + ': ' + pool().length + ' oefeningen');
  }

  /* ================= 11. Popups & instellingen ================= */
  function openDialog(d) {
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
  }
  function closeDialog(d) {
    if (typeof d.close === 'function') d.close(); else d.removeAttribute('open');
  }

  function openSettings() {
    poolDialogMode = state.mode;
    poolFilter = 'Alle';
    renderSettings();
    openDialog($('settings-dialog'));
  }

  function renderSettings() {
    $('set-auto').checked = state.autoStart;
    $('set-sound').checked = state.sound;
    $('set-ask-goal').checked = state.askGoal;
    $('set-reps').value = String(state.repsPerPip);
    $('set-secs').value = String(state.secsPerPip);

    document.querySelectorAll('[data-pool-mode]').forEach(function (b) {
      b.setAttribute('aria-checked', String(b.dataset.poolMode === poolDialogMode));
    });
    var all = exercisesFor(poolDialogMode);
    $('pool-summary').textContent = pool(poolDialogMode).length + ' van ' + all.length +
      ' oefeningen doen mee (' + M.MODES[poolDialogMode].label.toLowerCase() + ')';

    var cats = ['Alle'].concat(M.CATEGORIES.filter(function (c) {
      return all.some(function (e) { return e.category === c; });
    }));
    $('cat-filter').innerHTML = cats.map(function (c) {
      return '<button type="button" class="chip" data-cat="' + esc(c) + '" aria-pressed="' + (c === poolFilter) + '">' + esc(c) + '</button>';
    }).join('');

    var shown = all.filter(function (e) { return poolFilter === 'Alle' || e.category === poolFilter; });
    $('ex-list').innerHTML = shown.map(function (e) {
      var on = isIncluded(poolDialogMode, e.id);
      var own = e.id.indexOf('eigen-') === 0;
      return '<li><label class="ex-item' + (on ? '' : ' is-off') + '">' +
        catIcon(e.category) +
        '<span class="ex-item__main">' +
          '<span class="ex-item__top"><span class="ex-item__title">' + esc(e.title) + '</span>' +
          '<span class="tag' + (e.type === 'time' ? ' tag--time' : '') + '">' + (e.type === 'time' ? 'tijd' : 'herhalingen' + (e.perSide ? ' p/kant' : '')) + '</span>' +
          (own ? '<span class="tag tag--own">eigen</span>' : '') + '</span>' +
          '<span class="ex-item__desc">' + esc(e.desc) + '</span>' +
          (own ? '<button type="button" class="ex-item__del" data-delete="' + esc(e.id) + '">Verwijder</button>' : '') +
        '</span>' +
        '<span class="switch"><input type="checkbox" data-toggle="' + esc(e.id) + '"' + (on ? ' checked' : '') +
          ' aria-label="' + esc(e.title) + ' doet mee"><span></span></span>' +
      '</label></li>';
    }).join('');

    $('custom-category').innerHTML = M.CATEGORIES.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('');
  }

  function setAllVisible(on) {
    var ids = exercisesFor(poolDialogMode)
      .filter(function (e) { return poolFilter === 'Alle' || e.category === poolFilter; })
      .map(function (e) { return e.id; });
    var list = excludedFor(poolDialogMode).filter(function (id) { return ids.indexOf(id) === -1; });
    if (!on) list = list.concat(ids);
    state.excluded[poolDialogMode] = list;
    save();
    renderSettings();
  }

  function addCustom(form) {
    var f = form.elements;
    var modes = ['kantoor', 'thuis'].filter(function (m) { return f[m].checked; });
    if (!modes.length) { toast('Kies kantoor, thuis of allebei'); return; }
    var ex = {
      id: 'eigen-' + Date.now(),
      title: f.title.value.trim(),
      category: f.category.value,
      type: f.type.value,
      perSide: f.type.value === 'reps' && f.perSide.checked,
      modes: modes,
      desc: f.desc.value.trim()
    };
    if (!ex.title || !ex.desc) return;
    state.custom.push(ex);
    save();
    form.reset();
    poolFilter = 'Alle';
    renderSettings();
    toast('"' + ex.title + '" toegevoegd');
  }

  function deleteCustom(id) {
    state.custom = state.custom.filter(function (e) { return e.id !== id; });
    ['kantoor', 'thuis'].forEach(function (m) {
      if (Array.isArray(state.excluded[m])) state.excluded[m] = state.excluded[m].filter(function (x) { return x !== id; });
    });
    save();
    renderSettings();
  }

  /** Zet instellingen en selectie terug; het trackrecord blijft staan. */
  function resetSettings() {
    var history = state.history;
    state = JSON.parse(JSON.stringify(DEFAULTS));
    state.history = history;
    save();
    poolDialogMode = state.mode;
    renderSettings();
    renderMode();
    renderSound();
    renderAuto();
    if (current.exercise) showResult();
    toast('Standaardinstellingen hersteld');
  }

  function renderSound() {
    var b = $('btn-sound');
    b.innerHTML = icon(state.sound ? 'volume' : 'volume-off');
    b.setAttribute('aria-pressed', String(state.sound));
  }
  function setSound(on) {
    state.sound = on;
    save();
    renderSound();
    if (on) { M.audio.unlock(); M.audio.beep(false); }
  }
  function renderAuto() { $('tgl-auto').checked = state.autoStart; }
  function setAuto(on) {
    state.autoStart = on;
    save();
    renderAuto();
    toast(on ? 'Timer start automatisch' : 'Timer start met de Start-knop');
  }

  /* ================= 12. Init ================= */
  function bind() {
    $('roll-area').addEventListener('click', onDiceTap);
    $('btn-share').addEventListener('click', shareTrack);
    $('share-native').addEventListener('click', shareNative);
    $('share-download').addEventListener('click', downloadCard);
    $('share-copy').addEventListener('click', function () { copyText(share.text); });

    $('btn-timer-main').addEventListener('click', timerMain);
    $('btn-timer-reset').addEventListener('click', resetTimer);
    $('tgl-auto').addEventListener('change', function (e) { setAuto(e.target.checked); });

    $('track-list').addEventListener('click', function (e) {
      var b = e.target.closest('[data-del]');
      if (b) removeLog(b.dataset.del);
    });
    $('btn-clear-track').addEventListener('click', function (e) {
      confirmTap(e.currentTarget, function () {
        state.history = [];
        current.logId = null;
        goal.logs = []; goal.done = 0; renderGoal();
        save();
        renderTrack();
        toast('Trackrecord gewist');
      });
    });

    document.querySelectorAll('[data-mode]').forEach(function (b) {
      b.addEventListener('click', function () { setMode(b.dataset.mode); });
    });

    $('btn-sound').addEventListener('click', function () {
      setSound(!state.sound);
      toast(state.sound ? 'Geluid aan' : 'Geluid uit');
    });
    $('btn-info').addEventListener('click', function () { openDialog($('info-dialog')); });
    $('btn-settings').addEventListener('click', openSettings);
    $('btn-open-pool').addEventListener('click', openSettings);

    // Popups: sluitknoppen en klikken naast de popup
    document.querySelectorAll('dialog').forEach(function (d) {
      d.addEventListener('click', function (e) {
        if (e.target === d || e.target.closest('[data-close]')) closeDialog(d);
      });
    });
    $('settings-dialog').addEventListener('close', function () {
      renderMode();
      var ex = current.exercise;
      if (ex && !isIncluded(state.mode, ex.id)) clearResult();
    });

    // Instellingen
    $('set-auto').addEventListener('change', function (e) { setAuto(e.target.checked); });
    $('set-sound').addEventListener('change', function (e) { setSound(e.target.checked); });
    $('set-ask-goal').addEventListener('change', function (e) { state.askGoal = e.target.checked; save(); });

    // Doel
    $('goal-badge').addEventListener('click', openGoalDialog);
    $('goal-minus').addEventListener('click', function () { stepGoal(-1); });
    $('goal-plus').addEventListener('click', function () { stepGoal(1); });
    $('goal-start').addEventListener('click', confirmGoal);
    $('goal-skip').addEventListener('click', function () { closeDialog($('goal-dialog')); });
    $('cheer-more').addEventListener('click', function () {
      goal.target += GOAL_EXTRA;
      closeDialog($('cheer-dialog'));
      renderGoal();
      toast('Top! Nog ' + GOAL_EXTRA + ' te gaan.');
    });
    $('cheer-stop').addEventListener('click', function () {
      closeDialog($('cheer-dialog'));
      toast('Goed gedaan. Tot de volgende keer!');
    });
    $('set-reps').addEventListener('change', function (e) { state.repsPerPip = Number(e.target.value); save(); refreshIfIdle(); });
    $('set-secs').addEventListener('change', function (e) { state.secsPerPip = Number(e.target.value); save(); refreshIfIdle(); });
    document.querySelectorAll('[data-pool-mode]').forEach(function (b) {
      b.addEventListener('click', function () { poolDialogMode = b.dataset.poolMode; poolFilter = 'Alle'; renderSettings(); });
    });
    $('cat-filter').addEventListener('click', function (e) {
      var b = e.target.closest('[data-cat]');
      if (b) { poolFilter = b.dataset.cat; renderSettings(); }
    });
    $('ex-list').addEventListener('change', function (e) {
      var id = e.target.dataset && e.target.dataset.toggle;
      if (id) { setIncluded(poolDialogMode, id, e.target.checked); renderSettings(); }
    });
    $('ex-list').addEventListener('click', function (e) {
      var del = e.target.closest('[data-delete]');
      if (del) { e.preventDefault(); deleteCustom(del.dataset.delete); }
    });
    $('btn-all').addEventListener('click', function () { setAllVisible(true); });
    $('btn-none').addEventListener('click', function () { setAllVisible(false); });
    $('custom-form').addEventListener('submit', function (e) { e.preventDefault(); addCustom(e.target); });
    $('btn-reset').addEventListener('click', function (e) {
      confirmTap(e.currentTarget, resetSettings);
    });
  }

  /** Nieuwe instelling per oog direct tonen, maar niet midden in een timer. */
  function refreshIfIdle() {
    if (current.exercise && (timer.phase === 'idle' || current.exercise.type === 'reps')) showResult();
  }

  function init() {
    buildDice();
    bind();
    renderMode();
    renderSound();
    renderAuto();
    renderTrack();
    renderGoal();
    if (state.askGoal) openGoalDialog();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
