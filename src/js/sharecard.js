/**
 * Deelkaart: tekent de beweegmomenten van vandaag als afbeelding (PNG, 1080 × 1350,
 * staand 4:5 – past in WhatsApp, Teams, LinkedIn en Instagram).
 * Gebruikt alleen canvas; er gaan geen gegevens naar een server.
 */
window.MOVEHUB = window.MOVEHUB || {};

(function () {
  'use strict';
  var W = 1080, H = 1350, PAD = 80;
  var C = {
    navy: '#002C5F', blue: '#0077B3', green: '#009C82', forest: '#00675A', aqua: '#52BCCE',
    lime: '#B8D836', coral: '#E2476C', ink: '#1E2328', grey: '#686B6E', bg: '#F7F8F8', bgAlt: '#F0F1F2',
    limeTint: '#F4F9E1', white: '#FFFFFF'
  };
  var TONE = { blue: C.blue, green: C.green, navy: C.navy, coral: C.coral, aqua: C.aqua, lime: C.lime };
  var FONT = "'Plus Jakarta Sans', Arial, Helvetica, sans-serif";

  function font(weight, size) { return weight + ' ' + size + 'px ' + FONT; }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /** Kort tekst in met … tot hij in maxWidth past. */
  function fit(ctx, text, maxWidth) {
    if (ctx.measureText(text).width <= maxWidth) return text;
    while (text.length > 1 && ctx.measureText(text + '…').width > maxWidth) text = text.slice(0, -1);
    return text.trim() + '…';
  }

  function loadImage(src) {
    return new Promise(function (resolve) {
      if (!src) return resolve(null);
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = src;
    });
  }

  /**
   * data: { dateLabel, count, reps, active, items: [{title, label, tone}], goal: {done, target} | null,
   *         url, logoSrc }
   * Geeft een Promise met een canvas.
   */
  function render(data) {
    var ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    return Promise.all([ready, loadImage(data.logoSrc)]).then(function (res) {
      var logo = res[1];
      var canvas = document.createElement('canvas');
      canvas.width = W; canvas.height = H;
      var ctx = canvas.getContext('2d');
      ctx.textBaseline = 'alphabetic';

      // Achtergrond en verloopbalk
      ctx.fillStyle = C.white;
      ctx.fillRect(0, 0, W, H);
      var grad = ctx.createLinearGradient(0, 0, W, 0);
      grad.addColorStop(0, C.blue); grad.addColorStop(1, C.green);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, 18);

      // Logo
      var y = 70;
      if (logo) {
        var lw = 290, lh = lw * 334 / 550;
        try { ctx.drawImage(logo, PAD - 20, y, lw, lh); } catch (e) { /* negeren */ }
      }

      // Titel
      y = 340;
      ctx.fillStyle = C.forest;
      ctx.font = font(700, 30);
      ctx.fillText('MOVE-HUB · BEWEEGDOBBELSTEEN', PAD, y);
      ctx.fillStyle = C.navy;
      ctx.font = font(800, 76);
      ctx.fillText('Mijn beweegmomenten', PAD, y + 88);
      ctx.fillStyle = C.grey;
      ctx.font = font(500, 36);
      ctx.fillText(data.dateLabel, PAD, y + 142);

      // Drie tegels met totalen
      var ty = y + 190, gap = 24, tw = (W - PAD * 2 - gap * 2) / 3, th = 200;
      [[data.count, data.count === 1 ? 'oefening' : 'oefeningen'], [data.reps, 'herhalingen'], [data.active, 'min actief']]
        .forEach(function (t, i) {
          var tx = PAD + i * (tw + gap);
          ctx.fillStyle = C.bgAlt;
          roundRect(ctx, tx, ty, tw, th, 28); ctx.fill();
          ctx.fillStyle = C.navy;
          ctx.font = font(800, String(t[0]).length > 6 ? 54 : 78);
          ctx.fillText(fit(ctx, String(t[0]), tw - 56), tx + 28, ty + 110);
          ctx.fillStyle = C.grey;
          ctx.font = font(500, 30);
          ctx.fillText(t[1], tx + 28, ty + 160);
        });

      // Doel
      y = ty + th + 40;
      if (data.goal && data.goal.target) {
        var reached = data.goal.done >= data.goal.target;
        var gtext = reached
          ? 'Doel gehaald: ' + data.goal.done + ' van ' + data.goal.target + ' ✓'
          : 'Doel: ' + data.goal.done + ' van ' + data.goal.target;
        ctx.font = font(700, 34);
        var gw = ctx.measureText(gtext).width + 56;
        ctx.fillStyle = reached ? C.limeTint : C.bgAlt;
        roundRect(ctx, PAD, y, gw, 72, 36); ctx.fill();
        ctx.fillStyle = reached ? C.forest : C.navy;
        ctx.fillText(gtext, PAD + 28, y + 48);
        y += 112;
      }

      // Lijst
      var footerTop = H - 190;
      var rowH = 70, avail = footerTop - 30 - y;
      var maxRows = data.items.length * rowH <= avail ? data.items.length : Math.max(0, Math.floor((avail - 46) / rowH));
      var items = data.items.slice(0, maxRows);
      var rest = data.items.length - items.length;
      items.forEach(function (it, i) {
        var ry = y + i * rowH;
        ctx.fillStyle = TONE[it.tone] || C.navy;
        ctx.beginPath(); ctx.arc(PAD + 14, ry + 26, 14, 0, Math.PI * 2); ctx.fill();
        ctx.font = font(800, 38);
        var lab = it.label, labW = ctx.measureText(lab).width;
        ctx.fillStyle = C.forest;
        ctx.textAlign = 'right';
        ctx.fillText(lab, W - PAD, ry + 40);
        ctx.textAlign = 'left';
        ctx.fillStyle = C.ink;
        ctx.font = font(600, 38);
        ctx.fillText(fit(ctx, it.title, W - PAD * 2 - 60 - labW - 30), PAD + 50, ry + 40);
        ctx.fillStyle = C.bgAlt;
        ctx.fillRect(PAD, ry + rowH - 12, W - PAD * 2, 2);
      });
      if (rest > 0) {
        ctx.fillStyle = C.grey;
        ctx.font = font(600, 32);
        ctx.fillText('+ nog ' + rest + (rest === 1 ? ' oefening' : ' oefeningen'), PAD + 50, y + items.length * rowH + 36);
      }

      // Voet: oproep en webadres
      ctx.fillStyle = C.navy;
      ctx.fillRect(0, footerTop, W, H - footerTop);
      ctx.fillStyle = C.white;
      ctx.font = font(800, 46);
      ctx.fillText('Doe je mee?', PAD, footerTop + 80);
      ctx.fillStyle = C.aqua;
      ctx.font = font(600, 34);
      ctx.fillText(fit(ctx, data.url.replace(/^https?:\/\//, '').replace(/\/$/, ''), W - PAD * 2), PAD, footerTop + 136);
      return canvas;
    });
  }

  function toBlob(canvas) {
    return new Promise(function (resolve) {
      if (canvas.toBlob) canvas.toBlob(resolve, 'image/png');
      else resolve(null);
    });
  }

  MOVEHUB.shareCard = { render: render, toBlob: toBlob };
})();
