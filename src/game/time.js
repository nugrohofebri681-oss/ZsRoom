/* In-game clock. 1 real second = 1 game minute at timeScale 1 (a day ≈ 24 real minutes).
   Time is paused while menus/dialogue/minigames are open (ZR.time.paused or ZR.busy). */
(function () {
  'use strict';
  const T = { paused: true, acc: 0 };
  const S = () => ZR.state.data;

  T.hour = () => Math.floor(S().minutes / 60) % 24;
  T.fmt = (m = S().minutes) => { const h = Math.floor(m / 60) % 24, mm = Math.floor(m % 60); return String(h).padStart(2, '0') + ':' + String(mm).padStart(2, '0'); };
  T.weekday = () => ZR.data.WEEKDAYS[(S().day - 1) % 7];
  /* phase used by lighting, NPC routines and contextual dialogue */
  T.phase = (m = S().minutes % 1440) => (m < 300 ? 'night' : m < 450 ? 'dawn' : m < 990 ? 'day' : m < 1110 ? 'golden' : m < 1260 ? 'dusk' : 'night');
  T.phaseIcon = () => ({ night: '☾', dawn: '🌅', day: '☀', golden: '🌇', dusk: '🌆' }[T.phase()]);

  T.tick = function (dt) {
    if (T.paused || ZR.busy) return;
    T.acc += dt * ZR.state.settings.timeScale;
    while (T.acc >= 1) {
      T.acc -= 1;
      const d = S(), before = d.minutes;
      d.minutes += 1;
      // needs: energy drains slowly, mood drifts toward 60
      if (d.minutes % 20 === 0) ZR.state.add('energy', -1);
      if (d.minutes % 30 === 0) ZR.state.add('mood', d.stats.mood > 60 ? -1 : 0.5);
      if (Math.floor(before / 60) !== Math.floor(d.minutes / 60)) ZR.emit('time:hour', T.hour());
      if (d.minutes >= 1440 + 3 * 60) { // 03:00 next day: Zila passes out from exhaustion
        ZR.emit('time:passout');
      }
      ZR.emit('time:minute', d.minutes);
    }
  };
  /* advance to a given clock time (next occurrence) — used by sleeping/napping */
  T.advanceTo = function (hh, mm = 0, nextDay) {
    const d = S();
    if (nextDay) { d.day += 1; d.minutes = hh * 60 + mm; ZR.emit('time:newday', d.day); }
    else d.minutes = Math.max(d.minutes, hh * 60 + mm);
    ZR.emit('time:hour', T.hour()); ZR.emit('time:minute', d.minutes);
  };
  T.advanceBy = function (mins) {
    const d = S(); d.minutes += mins; ZR.emit('time:hour', T.hour()); ZR.emit('time:minute', d.minutes);
  };
  ZR.time = T;
})();
