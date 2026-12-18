/* No accounts, telemetry or cross-device sync; count unique media time actually played. */
(() => {
  'use strict';
  const key = 'hub-film-watched-v1';
  const allowed = new Set(['findr-community-guide','jobs-community-guide','zone-sketch-community-guide']);
  const state = Object.create(null);
  let persistent = true;
  const tidy = (parts, max = 7200) => {
    const result = [];
    for (const [start, end] of (Array.isArray(parts) ? parts : [])
      .filter(p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite))
      .map(([a,b]) => [Math.max(0,a),Math.min(max,b)]).filter(([a,b]) => b > a)
      .sort((a,b) => a[0]-b[0])) {
      const last = result.at(-1);
      if (last && start <= last[1]) last[1] = Math.max(last[1],end);
      else result.push([start,end]);
    }
    return result;
  };
  const seconds = (parts, lo = 0, hi = 7200) =>
    parts.reduce((sum,[a,b]) => sum + Math.max(0, Math.min(hi,b)-Math.max(lo,a)),0);
  const read = () => {
    try {
      const raw = localStorage.getItem(key);
      try { return JSON.parse(raw || '{}') || {}; } catch { return {}; }
    } catch { persistent = false; return {}; }
  };
  const get = id => allowed.has(id) ? (state[id] ||= tidy(read()[id])) : [];
  const mark = (id, spans, max) => {
    if (!allowed.has(id)) return [];
    return state[id] = tidy([...get(id),...spans],max);
  };
  // A sibling tab can save while this tab has unsaved playback. Merge without writing back.
  const syncOtherTab = event => {
    if (event.key !== key || event.storageArea !== localStorage || event.newValue === null) return false;
    const saved = read();
    for (const id of allowed) state[id] = tidy([...(state[id] || []),...tidy(saved[id])]);
    return true;
  };
  const save = () => {
    if (!persistent) return false;
    const saved = read();
    const merged = Object.fromEntries([...allowed].map(id => [id, tidy([...(state[id] || []),...tidy(saved[id])])]));
    try { localStorage.setItem(key,JSON.stringify(merged)); Object.assign(state,merged); }
    catch { persistent = false; }
    return persistent;
  };
  const stamp = t => {
    const s = Math.max(0,Math.floor(t));
    return Math.floor(s/60) + ':' + String(s%60).padStart(2,'0');
  };
  // Allow a fraction of a second for the native player's frame/timestamp rounding.
  const fraction = (ranges, a, b) => b > a ? Math.min(1,seconds(ranges,a,b)/(b-a)) : 0;
  const complete = (ranges, a, b) => b > a && (b-a)-seconds(ranges,a,b) <= Math.min(.12,(b-a)*.01);
  globalThis.HubFilmProgress = {tidy, seconds, get, mark, save, stamp, fraction, complete, syncOtherTab, persistent: () => persistent};
})();
