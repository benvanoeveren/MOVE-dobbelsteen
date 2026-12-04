/**
 * Geluidseffecten met de Web Audio API (geen geluidsbestanden nodig).
 * Browsers staan geluid pas toe na een klik of tik; daarom start de context lui.
 */
window.MOVEHUB = window.MOVEHUB || {};

(function () {
  'use strict';
  var ctx = null;
  var isEnabled = function () { return true; };

  function getCtx() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, delay, duration, type, volume, endFreq) {
    var c = getCtx();
    if (!c) return;
    var t0 = c.currentTime + delay;
    var osc = c.createOscillator();
    var gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + duration);
    gain.gain.setValueAtTime(volume || 0.15, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  function play(fn) {
    if (!isEnabled()) return;
    try { fn(); } catch (e) { /* audio niet beschikbaar */ }
  }

  MOVEHUB.audio = {
    setEnabledCheck: function (fn) { isEnabled = fn; },
    unlock: function () { try { getCtx(); } catch (e) { /* negeren */ } },
    /** Tikken die vertragen, alsof de dobbelsteen uitrolt. */
    roll: function () {
      play(function () {
        [0, 0.12, 0.26, 0.43, 0.63, 0.86].forEach(function (d, i) {
          tone(340 - i * 25, d, 0.07, 'triangle', 0.16, 110);
        });
      });
    },
    /** Piep tijdens het aftellen; hoog bij 'Start!'. */
    beep: function (high) {
      play(function () { tone(high ? 880 : 520, 0, high ? 0.35 : 0.15, 'sine', 0.18); });
    },
    /** Akkoord bij landen of afronden (C-E-G). */
    chime: function () {
      play(function () {
        [523.25, 659.25, 783.99].forEach(function (f, i) { tone(f, i * 0.08, 0.35, 'sine', 0.13); });
      });
    }
  };
})();
