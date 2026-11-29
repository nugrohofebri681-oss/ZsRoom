/* Quest & daily-task framework. Data-driven (ZR.data.QUESTS / DAILY_POOL), advanced purely by
   game events emitted anywhere in the code (e.g. ZR.emit('act:makeup')). */
(function () {
  'use strict';
  const Q = {};
  const S = () => ZR.state.data;

  function qs(id) { return (S().quests[id] = S().quests[id] || { status: 'locked', step: 0, count: 0, seen: [] }); }
  Q.refresh = function () {
    ZR.data.QUESTS.forEach((q) => {
      const st = qs(q.id);
      if (st.status === 'locked' && (!q.requires || qs(q.requires).status === 'done')) { st.status = 'active'; ZR.emit('quest:start', q); }
    });
  };
  Q.active = () => ZR.data.QUESTS.filter((q) => qs(q.id).status === 'active');
  Q.state = qs;
  Q.current = function () {
    const a = Q.active();
    const pinned = a.find((q) => q.id === S().flags.pinnedQuest);
    const q = pinned || a[0];
    if (!q) return null;
    const st = qs(q.id), step = q.steps[st.step];
    return { q, st, step, text: step ? step.text + (step.count ? ` (${st.count}/${step.count})` : '') : '' };
  };

  /* ---------- daily tasks */
  Q.ensureDaily = function () {
    const d = S();
    if (d.daily && d.daily.day === d.day) return;
    const rnd = ZR.seeded(d.day * 7919 + 13);
    const pool = ZR.data.DAILY_POOL.slice();
    const tasks = [];
    while (tasks.length < 4 && pool.length) tasks.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0].id);
    d.daily = { day: d.day, tasks, done: [], bonus: false };
    ZR.emit('daily:new', d.daily);
  };
  Q.dailyList = () => (S().daily ? S().daily.tasks.map((id) => ({ ...ZR.data.DAILY_POOL.find((t) => t.id === id), done: S().daily.done.includes(id) })) : []);

  function onEvent(name, data) {
    if (!/^(act|oyen|mixue|dimsum|scene):/.test(name)) return;
    let changed = false;
    // story quests
    for (const q of Q.active()) {
      const st = qs(q.id), step = q.steps[st.step];
      if (!step || step.on !== name) continue;
      if (step.count) {
        if (step.unique) { const key = data && data.id; if (!key || st.seen.includes(key)) continue; st.seen.push(key); }
        st.count++;
        if (st.count < step.count) { changed = true; continue; }
      }
      st.step++; st.count = 0; st.seen = []; changed = true;
      if (st.step >= q.steps.length) {
        st.status = 'done';
        ZR.state.reward(q.reward);
        ZR.emit('quest:done', q);
      } else ZR.emit('quest:step', { q, step: q.steps[st.step] });
    }
    // daily tasks
    const d = S().daily;
    if (d) for (const id of d.tasks) {
      const t = ZR.data.DAILY_POOL.find((x) => x.id === id);
      if (t.on === name && !d.done.includes(id)) {
        d.done.push(id); changed = true;
        ZR.state.reward({ xp: 10, mood: 3 });
        ZR.emit('daily:done', t);
        if (d.done.length === d.tasks.length && !d.bonus) { d.bonus = true; ZR.state.reward({ xp: 25, money: 5000 }); ZR.emit('daily:all'); }
      }
    }
    if (changed) { Q.refresh(); ZR.emit('quests:change'); }
  }
  ZR.on('*', onEvent);
  ZR.quests = Q;
})();
