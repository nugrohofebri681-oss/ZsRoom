// Review policy for R3.1. Distances run leftward from the input release point.
// Walk frames retain the 5 u cadence. Candidates only advance the root and
// must carry the active foot through a measured contact in the first stop cel.
const STEP = 5;
export const SPEEDS = [110, 165];
const MAX_TRAVEL = 15;
const MAX_POP = 2;
const MAX_TIME = 0.35;

export function planStop(geometry, phase, fraction, speed) {
  const { foot, walk, offsets, transitionMs } = geometry;
  const step = phaseInCycle => walk[phaseInCycle % 12];
  const stance = phaseInCycle => phaseInCycle % 12 < 6 ? 'L' : 'R';
  const names = phaseInCycle => 'walk-left-' + (phaseInCycle % 12);
  const startFrame = { frame: names(phase), root: 0, at: 0 };
  const running = [startFrame];
  const candidates = [];
  const decelSpeed = speed * .725;
  const walkPop = (first, second) => Math.min(...foot[first.frame].flatMap(a =>
    foot[second.frame].map(b => Math.abs((first === startFrame ? -fraction * STEP : first.root) + a - second.root - b))));

  for (let j = 0; j <= 3; j++) {
    const phaseInCycle = phase + j;
    const support = stance(phaseInCycle);
    const supportRoot = (j - fraction) * STEP;
    const displayRoot = Math.max(0, supportRoot);
    const nextRoot = supportRoot + STEP;
    const anchoredFoot = supportRoot + step(phaseInCycle).along;
    if (j) running.push({ frame: names(phaseInCycle), root: displayRoot, at: displayRoot / decelSpeed });
    const paths = [
      { label: 'settle', side: support, useRear: false, advance: 0 },
      { label: 'stop', side: support, useRear: false, advance: offsets[support][1] - offsets[support][0] }
    ];
    // During late stance, recover directly from the trailing toe into the
    // opposite support. Waiting for the incoming contact first costs a stride.
    if (phaseInCycle % 6 >= 4) {
      const opposite = support === 'L' ? 'R' : 'L';
      paths.push({ label: 'stop', side: opposite, useRear: true, advance: offsets[opposite][1] - offsets[opposite][0] });
    }
    for (const path of paths) {
      if (path.label === 'stop' && !path.useRear && phaseInCycle % 6 > 2) continue;
      if (path.label === 'settle' && phaseInCycle % 6 !== 3) continue;
      const firstFrame = `${path.label}-left-${path.side}-0`;
      const lastFrame = `${path.label}-left-${path.side}-1`;
      const points = foot[firstFrame];
      const anchor = path.useRear ? Math.min(...points) : Math.max(...points);
      const delayDist = Math.max(displayRoot, Math.min(nextRoot, anchoredFoot - anchor));
      const pop = Math.abs(delayDist + anchor - anchoredFoot);
      const total = delayDist + path.advance;
      const startTime = delayDist / decelSpeed;
      const idleTime = startTime + 2 * transitionMs / 1000;
      const leading = Math.max(...points);
      const finalAnchor = Math.max(...foot[lastFrame]) + path.advance;
      const transferPop = Math.abs(leading - finalAnchor);
      const runPop = Math.max(0, ...running.slice(1).map((frame, i) => walkPop(running[i], frame)));
      const visiblePop = Math.max(pop, transferPop, runPop);
      if (visiblePop > MAX_POP || total > MAX_TRAVEL || idleTime > MAX_TIME) continue;
      candidates.push({
        ...path, phase, fraction, speed, visiblePop, travel: total, idleSec: idleTime,
        capture: phaseInCycle % 12,
        frames: [...running, { frame: firstFrame, root: delayDist, at: startTime },
          { frame: lastFrame, root: total, at: startTime + transitionMs / 1000 },
          { frame: 'idle-left-0', root: total, at: idleTime }]
      });
    }
  }
  candidates.sort((a, b) => a.idleSec - b.idleSec || a.travel - b.travel || a.visiblePop - b.visiblePop);
  return candidates[0] ?? null;
}

export function validateStops(geometry) {
  const cases = [];
  for (const speed of SPEEDS) {
    for (let phase = 0; phase < 12; phase++) {
      for (const fraction of [0, .25, .5, .75, .999]) {
        const result = planStop(geometry, phase, fraction, speed);
        cases.push(result ?? { phase, fraction, speed, fail: 'No grounded stop within limits' });
      }
    }
  }
  return cases;
}
