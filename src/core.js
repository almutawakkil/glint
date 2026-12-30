/* Glint: pure rules. The v1 puzzle algorithm remains frozen in legacy-v1.js. */
(function (root, factory) {
  const api = factory(typeof module === 'object' ? require('./legacy-v1.js') : root.GlintV1);
  if (typeof module === 'object') module.exports = api;
  else root.Glint = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (V1) {
  'use strict';
  const VERSION = 4;
  const {dayKey, dateIndex, rng, puzzle, candidates, solutions, validComplete, elapsed} = V1;
  const clamp01 = n => Math.max(0, Math.min(1, n));
  const RESET = Object.freeze({zone: 'America/Chicago', hour: 3, minute: 30, policy: 'chicago-0330-v1'});
  const chicago = new Intl.DateTimeFormat('en-US', {
    timeZone: RESET.zone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });
  function puzzleKey(date = new Date()) {
    const parts = Object.fromEntries(chicago.formatToParts(date).filter(p => p.type !== 'literal').map(p => [p.type, p.value]));
    const key = parts.year + '-' + parts.month + '-' + parts.day;
    if (Number(parts.hour) * 60 + Number(parts.minute) >= 210) return key;
    return new Date(Date.parse(key + 'T00:00:00Z') - 86400000).toISOString().slice(0, 10);
  }
  const DIRECTIONS = Object.freeze([
    ['', 'An open day'], ['fresh', 'A fresh start'], ['ambitious', 'Ambitious'], ['curious', 'Curious']
  ]);
  const RHYTHMS = Object.freeze([
    ['', 'Nothing in particular'], ['focused', 'Focused'], ['slow', 'Taking things slowly'],
    ['moment', 'Taking a moment'], ['recovering', 'Recovering'], ['resting', 'Resting'],
    ['winding', 'Winding down'], ['busy', 'Busy'], ['settled', 'Settled']
  ]);
  const MOODS = Object.freeze([
    ['content', 'Content'], ['hopeful', 'Hopeful'], ['excited', 'Excited'], ['calm', 'Calm'], ['quiet', 'Quiet'], ['sad', 'Sad'], ['unsure', 'Unsure'], ['heavy', 'Heavy']
  ]);
  function blankDay() {
    return {intentions: [], metrics: {}, state: '', direction: '', manualHue: '', note: '', sessions: [], hour: null};
  }
  function empty() {
    return {
      version: VERSION, contentPolicy: RESET.policy, days: {}, puzzles: {}, legacyPuzzles: {}, sourceArchives: [], gameResults: {},
      active: null,
      settings: {theme: 'auto', retention: 0, trackers: ['energy', 'mood', 'sleep', 'water', 'caffeine'], checkInOpen: false, games: [], titleName: true}
    };
  }
  function atmosphere(day) {
    const metrics = day.metrics || {};
    const direction = day.direction || '';
    const state = day.state || '';
    const primary = day.manualHue || ({fresh: 'peach', ambitious: 'amber', curious: 'lavender'})[direction] ||
      ({focused: 'blue', slow: 'sage', moment: 'neutral', recovering: 'blue', resting: 'blue',
        winding: 'lavender', busy: 'amber', settled: 'sage'})[state] || 'neutral';
    const secondary = ({content: 'sage', hopeful: 'peach', excited: 'amber', calm: 'blue', quiet: 'blue', sad: 'lavender', unsure: 'neutral', heavy: 'lavender'})[metrics.mood] || 'neutral';
    const energy = ({low: 0.5, steady: 0.85, bright: 1.22})[metrics.energy] ?? 0.78;
    const brightness = ({low: 0.92, steady: 1, bright: 1.1})[metrics.energy] ?? 1;
    const completed = (day.intentions || []).filter(i => i.done).length;
    // Absolute completions, never a ratio: adding unfinished work cannot dim this light.
    const progress = completed ? Math.min(0.7, 0.56 + 0.14 * (1 - Math.exp(-(completed - 1) / 2))) : 0;
    const descriptions = [];
    if (day.manualHue) descriptions.push('Color: '+day.manualHue+', chosen by you');
    if (direction) descriptions.push(DIRECTIONS.find(d => d[0] === direction)?.[1] || '');
    if (state) descriptions.push(RHYTHMS.find(d => d[0] === state)?.[1] || '');
    if (metrics.mood) descriptions.push('Mood: ' + MOODS.find(m => m[0] === metrics.mood)?.[1].toLowerCase());
    if (metrics.energy) descriptions.push('Energy: ' + metrics.energy);
    if (completed) descriptions.push(completed + (completed === 1 ? ' intention completed' : ' intentions completed'));
    return {
      primary, secondary, energy, brightness, completed, progress,
      moving: ['focused', 'busy'].includes(state),
      words: descriptions.length ? descriptions.join(' · ') : 'Nothing to enter. An open day.',
      explanation: 'Direction colors the light; mood adds a second shade. Energy softens or brightens it. Completed intentions leave their own glimmer. Local time adds warmth and depth. Visible water and caffeine entries add fixed artistic textures, not health judgments; more does not mean better. A finished Glint puzzle adds a separate small sparkle.'
    };
  }
  const VOICE = Object.freeze({
    open: ['Hello, today.', 'What catches your interest today?', 'A little possibility in today.', 'Good to see you here.', 'A puzzle, a thought, a little Glint.', 'Something interesting might fit here.'],
    progress: ['One intention, complete.', 'Nice—one thing finished.', 'One less thing on your mind.', 'You did the thing.', 'Something you meant to do, done.'],
    ambitious: ['What shall we make happen?', 'Let’s make a start.', 'An idea with a little momentum.', 'Something worth getting into.'],
    curious: ['What shall we find out?', 'Something worth looking at twice.', 'Follow a small question.', 'A good question is a fine beginning.'],
    fresh: ['Hello, fresh page.', 'Begin wherever you like.', 'Ready for something new?'],
    quiet: ['A moment for whatever you choose.', 'You’re welcome here.', 'No plans required.'],
    winding: ['An evening moment.', 'A little Glint before you go.', 'Something small for the evening.']
  });
  function message(day, key) {
    const a = atmosphere(day);
    const context = a.completed ? 'progress' : day.state === 'winding' ? 'winding' :
      (['heavy', 'quiet', 'sad'].includes(day.metrics?.mood) || ['resting', 'recovering', 'slow', 'moment'].includes(day.state)) ? 'quiet' :
      ['fresh', 'ambitious', 'curious'].includes(day.direction) ? day.direction : 'open';
    const options = VOICE[context];
    return options[((dateIndex(key) % options.length) + options.length) % options.length];
  }
  function assert(ok, message) { if (!ok) throw Error(message); }
  const validDate = k => /^\d{4}-\d{2}-\d{2}$/.test(k) && Number.isFinite(dateIndex(k)) &&
    new Date(k + 'T00:00:00Z').toISOString().slice(0, 10) === k;
  const shortText = (value, max) => typeof value === 'string' && value.length <= max;
  // Local-clock art, independent of the shared Chicago content window.
  function daylightHour(hour) {
    const anchors = [
      [0,.66,.06,.66],[5,.70,.10,.60],[8,1.02,.40,.16],
      [12,1.26,.10,.02],[16,1.12,.74,.12],[19,.90,.92,.36],
      [22,.68,.16,.70],[24,.66,.06,.66]
    ];
    let i=0; while(i<anchors.length-2 && hour>=anchors[i+1][0])i++;
    const a=anchors[i],b=anchors[i+1],t=(hour-a[0])/(b[0]-a[0]),blend=t*t*(3-2*t);
    const mix=n=>a[n]+(b[n]-a[n])*blend;
    return {light:mix(1),warmth:mix(2),depth:mix(3)};
  }
  function daylight(date = new Date()) {
    return daylightHour(date.getHours() + date.getMinutes()/60 + date.getSeconds()/3600);
  }
  function lighting(day, date = new Date(), trackers = [], complete = false) {
    const time=typeof date==='number'?daylightHour(date):daylight(date),m=day.metrics||{},level=m.energy;
    return {...time,
      luminosity:({low:.55,steady:1,bright:1.55})[level]||1,
      saturation:({low:.5,steady:.95,bright:1.5})[level]||.9,
      softness:({low:5,steady:1.8,bright:.5})[level]||1.8,
      drift:({low:60,steady:36,bright:18})[level]||40,
      water:trackers.includes('water') && m.water>0 ? .26 : 0,
      caffeine:trackers.includes('caffeine') && m.caffeine>0 ? .18 : 0,
      puzzle:complete ? .7 : 0
    };
  }
  // The day as an evolving generative composition: a deterministic set of
  // soft overlapping forms (seeded by the calendar date, so it reconstructs
  // identically from stored data, never from an invented history) plus a
  // bounded set of persistent "ribbons" for completed intentions. Energy,
  // mood/direction hue and local time of day (an explicit hour, so a
  // revisited History day keeps its own light rather than today's) all read
  // the same independent inputs as atmosphere()/lighting(); nothing here is a
  // score. A day with few or no intentions is just as valid a composition as
  // a busy one — only the ribbon count differs, never the base beauty.
  function composition(day, key, hour, trackers = [], complete = false) {
    const a = atmosphere(day), light = lighting(day, typeof hour === 'number' ? hour : 13, trackers, complete);
    const seed = (key ? dateIndex(key) : 0) >>> 0 || 1;
    const r = rng(seed);
    const blobs = Array.from({length: 5}, (_, i) => ({
      x: +((r()*84+8).toFixed(1)), y: +((r()*84+8).toFixed(1)),
      size: +((44+r()*46).toFixed(1)), rot: Math.round(r()*360),
      hue: i % 2 ? 'secondary' : 'primary'
    }));
    const ribbonCount = Math.min(5, a.completed);
    const ribbons = Array.from({length: ribbonCount}, (_, i) => {
      const rr = rng(((seed + (i+1)*7919) >>> 0) || 1);
      return {
        x: +((rr()*62+19).toFixed(1)), y: +((rr()*62+19).toFixed(1)),
        rot: Math.round(rr()*150-75), length: +((56+rr()*38).toFixed(1)),
        hue: i % 2 ? 'primary' : 'secondary'
      };
    });
    return {blobs, ribbons, light, primary: a.primary, secondary: a.secondary,
      energy: a.energy, brightness: a.brightness, progress: a.progress,
      completed: a.completed, moving: a.moving, words: a.words, explanation: a.explanation};
  }
  // Same complete/value/elapsedMs vocabulary as the recreational social mock.
  function gameResult(game, raw) {
    assert(['wordle','krillion'].includes(game),'Unknown game.');
    assert(raw && raw.policy==='local-date-v1' && typeof raw.complete==='boolean','Invalid game record.');
    const elapsedMs=raw.elapsedMs ?? null;
    assert(elapsedMs===null || Number.isFinite(elapsedMs)&&elapsedMs>=0&&elapsedMs<=604800000,'Invalid completion time.');
    let value=raw.value ?? null, text=raw.text || '';
    if(game==='wordle'){
      assert(raw.complete ? Number.isInteger(value)&&value>=1&&value<=6 : value===null,'Wordle attempts must be 1–6, or unsuccessful.');
      assert(text==='','Unexpected Wordle text.');
    }else{
      assert(value===null,'Use the manual Krillion result field.');
      assert(shortText(text,160)&&text.trim().length>0,'Enter a result (up to 160 characters).');
    }
    return {policy:'local-date-v1',complete:raw.complete,value,elapsedMs,text};
  }
  function validatedPuzzles(records) {
    return V1.validate({...V1.empty(), puzzles: records || {}}).puzzles;
  }
  function validate(raw) {
    assert(raw && typeof raw === 'object' && !Array.isArray(raw), 'Expected a Glint backup object.');
    assert(raw.version === VERSION, 'Unsupported backup version. Your existing data has not changed.');
    assert(raw.contentPolicy === RESET.policy, 'Unknown shared-content policy. Nothing was overwritten.');
    const out = empty();
    assert(raw.days && typeof raw.days === 'object' && !Array.isArray(raw.days), 'Missing days.');
    assert(Object.keys(raw.days).length <= 20000, 'Too many days.');
    for (const [key, day] of Object.entries(raw.days)) {
      assert(validDate(key), 'Invalid personal date.');
      assert(day && Array.isArray(day.intentions) && day.intentions.length <= 100, 'Invalid intentions.');
      const clean = blankDay(), ids = new Set();
      for (const i of day.intentions) {
        assert(i && shortText(i.id, 100) && !ids.has(i.id) && shortText(i.text, 240) && typeof i.done === 'boolean', 'Invalid intention.');
        ids.add(i.id);
        clean.intentions.push({id: i.id, text: i.text, done: i.done});
      }
      assert(RHYTHMS.some(s => s[0] === (day.state || '')), 'Invalid rhythm.');
      assert(DIRECTIONS.some(s => s[0] === (day.direction || '')), 'Invalid direction.');
      assert(['','neutral','sage','amber','blue','lavender','peach','emerald'].includes(day.manualHue || ''),'Invalid chosen color.');
      clean.manualHue = day.manualHue || '';
      clean.state = day.state || '';
      clean.direction = day.direction || '';
      assert(shortText(day.note || '', 4000), 'Note is too long.');
      clean.note = day.note || '';
      assert(day.hour === null || day.hour === undefined || (Number.isInteger(day.hour) && day.hour >= 0 && day.hour <= 23), 'Invalid stored hour.');
      clean.hour = (day.hour === undefined ? null : day.hour);
      const metrics = day.metrics || {};
      assert(metrics && typeof metrics === 'object' && !Array.isArray(metrics), 'Invalid metrics.');
      for (const [name, value] of Object.entries(metrics)) {
        if (name === 'energy') assert(['low', 'steady', 'bright'].includes(value), 'Invalid energy.');
        else if (name === 'mood') assert(MOODS.some(m => m[0] === value), 'Invalid mood.');
        else {
          const bounds = {sleep: 24, water: 20000, caffeine: 3000};
          assert(name in bounds && Number.isFinite(value) && value >= 0 && value <= bounds[name], 'Invalid tracker value.');
        }
        clean.metrics[name] = value;
      }
      assert(Array.isArray(day.sessions || []) && (day.sessions || []).length <= 1000, 'Invalid sessions.');
      for (const s of day.sessions || []) {
        assert(s && shortText(s.label, 80) && Number.isFinite(s.ms) && s.ms >= 0 && s.ms <= 604800000, 'Invalid focus session.');
        assert(s.intentionId === undefined || s.intentionId === null || shortText(s.intentionId, 100), 'Invalid session subject.');
        clean.sessions.push({label: s.label, ms: s.ms, intentionId: s.intentionId ?? null});
      }
      out.days[key] = clean;
    }
    assert(Array.isArray(raw.sourceArchives || []) && (raw.sourceArchives || []).length <= 10,'Invalid original imports.');
    let archiveBytes = 0;
    for(const archive of raw.sourceArchives || []){
      assert(archive && shortText(archive.id,100) && shortText(archive.label,100) &&
        ['claude-v1','claude-v2'].includes(archive.format) && shortText(archive.raw,5*1024*1024),'Invalid import archive.');
      archiveBytes += archive.raw.length;
      assert(archiveBytes <= 5*1024*1024,'Original imports exceed the storage limit.');
      out.sourceArchives.push({id:archive.id,label:archive.label,format:archive.format,raw:archive.raw});
    }
    const games=raw.gameResults || {};
    assert(games && typeof games==='object' && !Array.isArray(games) && Object.keys(games).length<=20000,'Invalid game dates.');
    for(const [key,records] of Object.entries(games)){
      assert(validDate(key) && records && typeof records==='object'&&!Array.isArray(records),'Invalid game date.');
      out.gameResults[key]={};
      for(const [game,result] of Object.entries(records))out.gameResults[key][game]=gameResult(game,result);
    }
    out.puzzles = validatedPuzzles(raw.puzzles);
    out.legacyPuzzles = validatedPuzzles(raw.legacyPuzzles);
    const s = raw.settings || {};
    assert(['auto', 'light', 'dark'].includes(s.theme || 'auto'), 'Invalid theme.');
    assert([0, 7, 30].includes(s.retention || 0), 'Invalid retention.');
    assert(Array.isArray(s.trackers) && s.trackers.every(t => ['energy', 'mood', 'sleep', 'water', 'caffeine'].includes(t)), 'Invalid visible trackers.');
    assert(typeof s.checkInOpen === 'boolean', 'Invalid check-in preference.');
    assert(Array.isArray(s.games || []) && (s.games || []).every(g=>['wordle','krillion'].includes(g)),'Invalid games.');
    assert(s.titleName === undefined || typeof s.titleName === 'boolean', 'Invalid title preference.');
    out.settings = {games:[...new Set(s.games || [])],theme: s.theme || 'auto', retention: s.retention || 0, trackers: [...new Set(s.trackers)], checkInOpen: s.checkInOpen, titleName: s.titleName === undefined ? true : s.titleName};
    if (raw.active) {
      const a = raw.active;
      assert(shortText(a.label, 80) && validDate(a.day) && Number.isFinite(a.accumulated) && a.accumulated >= 0 &&
        a.accumulated <= 604800000 && (a.started === null || Number.isFinite(a.started) && a.started > 0), 'Invalid active session.');
      assert(a.intentionId === undefined || a.intentionId === null || shortText(a.intentionId, 100), 'Invalid session subject.');
      out.active = {label: a.label, day: a.day, accumulated: a.accumulated, started: a.started, intentionId: a.intentionId ?? null};
    }
    return out;
  }
  function migrate(raw) {
    assert(raw && typeof raw === 'object', 'Unreadable backup. Nothing was overwritten.');
    if (raw.version === VERSION) return validate(raw);
    if (raw.version === 3) return validate({...raw,version:VERSION});
    if (raw.version === 2) {
      if(raw.settings?.hiddenTrackers || Object.values(raw.days || {}).some(d=>d?.trackers || d?.focus))
        throw Error('This is a Claude export. Use the reviewed import path.');
      return validate({...raw,version:VERSION,sourceArchives:[]});
    }
    if (raw.version === 1) {
      if(raw.settings?.hiddenTrackers || Object.values(raw.days || {}).some(d=>d?.trackers || d?.focus))
        throw Error('This is a Claude export. Use the reviewed import path.');
      const legacy = V1.validate(raw), next = empty();
      for (const [key, value] of Object.entries(legacy.days)) next.days[key] = {...value, direction: '', manualHue: ''};
      next.legacyPuzzles = legacy.puzzles;
      next.active = legacy.active;
      next.settings = {...legacy.settings, checkInOpen: false, games: []};
      return validate(next);
    }
    throw Error('This data version needs a compatible Glint. Nothing was overwritten.');
  }
  function expired(db, today) {
    if (!db.settings.retention) return [];
    const cutoff = dateIndex(today) - db.settings.retention + 1;
    return [...new Set([...Object.keys(db.days), ...Object.keys(db.puzzles), ...Object.keys(db.legacyPuzzles || {}), ...Object.keys(db.gameResults || {})])]
      .filter(key => dateIndex(key) < cutoff && db.active?.day !== key).sort();
  }
  function discovery(key, entries) {
    // Freeze the old slot schedule; extend only at an explicit future shared date.
    if(key<'2027-01-01')return V1.discovery(key,entries.slice(0,68));
    const index=dateIndex(key)-dateIndex('2027-01-01');
    return entries[((index%entries.length)+entries.length)%entries.length];
  }
  return {
    VERSION, RESET, DIRECTIONS, RHYTHMS, MOODS, VOICE, dayKey, puzzleKey, dateIndex, rng, puzzle, candidates,
    solutions, validComplete, blankDay, empty, elapsed, atmosphere, daylight, daylightHour, lighting, composition,
    gameResult, message, validate, migrate, expired, discovery
  };
});
