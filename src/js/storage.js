/**
 * Opslag van voorkeuren in de browser (localStorage).
 * Alles wat de gebruiker kiest blijft op het eigen apparaat; er wordt niets verstuurd.
 * Verhoog STORAGE_VERSION alleen als de opslagstructuur niet-compatibel verandert.
 */
window.MOVEHUB = window.MOVEHUB || {};

(function () {
  'use strict';
  var STORAGE_VERSION = 1;
  var KEY = 'movehub_beweegdobbelsteen_v' + STORAGE_VERSION;
  var MAX_HISTORY = 1000; // oudste regels vallen eraf

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  MOVEHUB.storage = {
    load: function (defaults) {
      var state = clone(defaults);
      try {
        var raw = window.localStorage.getItem(KEY);
        if (!raw) return state;
        var saved = JSON.parse(raw);
        if (saved.mode === 'kantoor' || saved.mode === 'thuis') state.mode = saved.mode;
        if (typeof saved.sound === 'boolean') state.sound = saved.sound;
        if (typeof saved.autoStart === 'boolean') state.autoStart = saved.autoStart;
        if (typeof saved.askGoal === 'boolean') state.askGoal = saved.askGoal;
        if (Array.isArray(saved.history)) state.history = saved.history.filter(function (h) {
          return h && typeof h.t === 'number' && h.title;
        }).slice(-MAX_HISTORY);
        if ([1, 2, 3, 5].indexOf(saved.repsPerPip) > -1) state.repsPerPip = saved.repsPerPip;
        if ([5, 10, 15, 20].indexOf(saved.secsPerPip) > -1) state.secsPerPip = saved.secsPerPip;
        if (Array.isArray(saved.custom)) state.custom = saved.custom.filter(function (e) {
          return e && e.id && e.title && (e.type === 'reps' || e.type === 'time') && Array.isArray(e.modes);
        });
        if (saved.excluded && typeof saved.excluded === 'object') {
          ['kantoor', 'thuis'].forEach(function (m) {
            if (Array.isArray(saved.excluded[m])) state.excluded[m] = saved.excluded[m];
          });
        }
      } catch (e) {
        /* Opslag niet beschikbaar (privévenster, beleid): app werkt gewoon zonder. */
      }
      return state;
    },
    save: function (state) {
      try {
        window.localStorage.setItem(KEY, JSON.stringify({
          mode: state.mode, sound: state.sound, autoStart: state.autoStart, askGoal: state.askGoal, repsPerPip: state.repsPerPip,
          history: state.history.slice(-MAX_HISTORY),
          secsPerPip: state.secsPerPip, custom: state.custom, excluded: state.excluded
        }));
      } catch (e) { /* negeren */ }
    },
    clear: function () {
      try { window.localStorage.removeItem(KEY); } catch (e) { /* negeren */ }
    }
  };
})();
