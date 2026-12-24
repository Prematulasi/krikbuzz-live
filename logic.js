export function scorecard(balls) {
  return [1, 2].map(n => {
    const list = balls.filter(b => b.innings === n), bat = {}, bowl = {};
    for (const b of list) {
      const p = bat[b.batter] ??= { name: b.batter, runs: 0, balls: 0, fours: 0, sixes: 0, out: false };
      const w = bowl[b.bowler] ??= { name: b.bowler, balls: 0, runs: 0, wickets: 0 };
      if (b.extra !== 'wide') p.balls++;
      if (b.extra !== 'wide') p.runs += b.off;
      if (b.off === 4) p.fours++;
      if (b.off === 6) p.sixes++;
      if (!b.extra) w.balls++;
      w.runs += b.ballRuns;
      if (b.wicket) { p.out = true; w.wickets++; }
    }
    const l = list.at(-1);
    return l && { innings: n, team: l.team, runs: l.runs, wickets: l.wickets, overs: l.overs, batters: Object.values(bat), bowlers: Object.values(bowl) };
  }).filter(Boolean);
}
export function highlights(c) {
  const top = [...c.batters].sort((a, b) => b.runs - a.runs)[0];
  const best = [...c.bowlers].sort((a, b) => b.wickets - a.wickets || a.runs - b.runs)[0];
  return [`${c.team} made ${c.runs}/${c.wickets} in ${c.overs} overs.`,
    `${top.name} top scored with ${top.runs} from ${top.balls} balls.`,
    `${best.name} had the best figures: ${best.wickets} for ${best.runs}.`];
}
export const points = (runs, bucket) => {
  const gap = Math.abs((runs <= 5 ? 0 : runs <= 10 ? 1 : 2) - ['0-5', '6-10', '11+'].indexOf(bucket));
  return gap === 0 ? 10 : gap === 1 ? 3 : 0;
};
