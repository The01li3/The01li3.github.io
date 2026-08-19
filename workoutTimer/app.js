/*
 * Interval Timer — a browser-based workout interval timer.
 *
 * Generated with Claude (Anthropic) in Claude Desktop, at the direction of Oliver Marshall.
 * Copyright (c) 2026 Oliver Marshall. Released under the MIT Licence — see LICENSE.
 *
 * "Claude" and "Anthropic" are trademarks of Anthropic PBC. This project is not
 * affiliated with or endorsed by Anthropic.
 */

(function(){
  'use strict';

  var $ = function(id){ return document.getElementById(id); };

  /* ---------------- model ---------------- */

  var exercises = [
    { name:'Warm up',    work:60, rest:15, reps:1, warm:true },
    { name:'Exercise 1', work:30, rest:15, reps:3, warm:false },
    { name:'Exercise 2', work:30, rest:15, reps:3, warm:false },
    { name:'Exercise 3', work:30, rest:15, reps:3, warm:false }
  ];

  function clampNum(v, min, max, fallback){
    v = Math.round(Number(v));
    if (!isFinite(v)) v = fallback;
    return Math.min(max, Math.max(min, v));
  }

  function readPrep(){
    var v = clampNum($('prep').value, 0, 600, 0);
    $('prep').value = v;
    return v;
  }

  function config(){
    return { prep: readPrep(), exercises: exercises.map(function(e){ return {
      name: e.name, work: e.work, rest: e.rest, reps: e.reps, warm: !!e.warm }; }) };
  }

  function fmt(sec){
    sec = Math.max(0, Math.round(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function fmtLong(sec){
    sec = Math.round(sec);
    var m = Math.floor(sec / 60), s = sec % 60;
    if (m === 0) return s + 's';
    if (s === 0) return m + ' min';
    return m + ' min ' + s + 's';
  }

  /* ---------------- phase plan ---------------- */

  function buildPhases(cfg){
    var list = [];
    if (cfg.prep > 0) list.push({ type:'prep', label:'Get ready', dur:cfg.prep });

    var mainCount = cfg.exercises.filter(function(e){ return !e.warm; }).length;
    var pos = 0;

    cfg.exercises.forEach(function(ex, ei){
      if (!ex.warm) pos++;
      var name = (ex.name || '').trim() || (ex.warm ? 'Warm up' : 'Exercise ' + pos);
      var meta = { exName:name, ei:ei, warm:!!ex.warm, pos:pos, of:mainCount };
      for (var r = 1; r <= ex.reps; r++){
        list.push(Object.assign({ type:'work', label:name, dur:ex.work, rep:r, reps:ex.reps }, meta));
        if (ex.rest > 0) list.push(Object.assign({ type:'rest', label:'Rest', dur:ex.rest, rep:r, reps:ex.reps }, meta));
      }
    });

    // never finish the workout on a rest
    while (list.length && list[list.length - 1].type === 'rest') list.pop();
    return list;
  }

  function totalSeconds(cfg){
    return buildPhases(cfg).reduce(function(t,p){ return t + p.dur; }, 0);
  }

  function exerciseSeconds(ex){
    return ex.reps * ex.work + ex.reps * ex.rest;
  }

  /* ---------------- setup rendering ---------------- */

  function renderExercises(){
    var box = $('exlist');
    box.innerHTML = '';

    var pos = 0;

    exercises.forEach(function(ex, i){
      if (!ex.warm) pos++;

      var row = document.createElement('div');
      row.className = ex.warm ? 'ex warm' : 'ex';

      var head = document.createElement('div');
      head.className = 'ex-head';

      var num = document.createElement('div');
      num.className = 'num';
      num.textContent = ex.warm ? 'W' : pos;

      var name = document.createElement('input');
      name.className = 'name';
      name.type = 'text';
      name.value = ex.name;
      name.placeholder = 'Exercise name';
      name.maxLength = 40;
      name.addEventListener('input', function(){ ex.name = name.value; });

      var tools = document.createElement('div');
      tools.className = 'tools';

      var up = document.createElement('button');
      up.type = 'button'; up.textContent = '↑'; up.title = 'Move up';
      up.disabled = i === 0;
      up.addEventListener('click', function(){ move(i, -1); });

      var down = document.createElement('button');
      down.type = 'button'; down.textContent = '↓'; down.title = 'Move down';
      down.disabled = i === exercises.length - 1;
      down.addEventListener('click', function(){ move(i, 1); });

      var del = document.createElement('button');
      del.type = 'button'; del.className = 'del'; del.textContent = '×'; del.title = 'Remove';
      del.addEventListener('click', function(){
        exercises.splice(i, 1);
        renderExercises();
      });

      tools.appendChild(up); tools.appendChild(down); tools.appendChild(del);
      head.appendChild(num); head.appendChild(name); head.appendChild(tools);

      var grid = document.createElement('div');
      grid.className = 'ex-grid';

      var sumrow = document.createElement('div');
      sumrow.className = 'sumrow';

      var sum = document.createElement('p');
      sum.className = 'exsum';

      var pill = document.createElement('button');
      pill.type = 'button';
      pill.className = ex.warm ? 'pill on' : 'pill';
      pill.textContent = 'Warm-up';
      pill.title = 'Mark this as a warm-up';
      pill.addEventListener('click', function(){
        ex.warm = !ex.warm;
        renderExercises();
      });

      sumrow.appendChild(sum);
      sumrow.appendChild(pill);

      function refreshSum(){
        sum.textContent = ex.reps + ' × ' + ex.work + 's work'
          + (ex.rest > 0 ? ' + ' + ex.rest + 's rest' : ' · no rest')
          + '  ·  ' + fmtLong(exerciseSeconds(ex));
        updateTotal();
      }

      [
        { key:'work', label:'Work (s)', min:1,  max:3600, def:30 },
        { key:'rest', label:'Rest (s)', min:0,  max:3600, def:15 },
        { key:'reps', label:'Repeats',  min:1,  max:99,   def:3  }
      ].forEach(function(f){
        var cell = document.createElement('div');
        cell.className = 'mini';
        var lab = document.createElement('label');
        lab.textContent = f.label;
        var inp = document.createElement('input');
        inp.type = 'number'; inp.min = f.min; inp.max = f.max; inp.step = 1;
        inp.value = ex[f.key];
        inp.addEventListener('input', function(){
          var v = Number(inp.value);
          if (isFinite(v)) { ex[f.key] = clampNum(v, f.min, f.max, f.def); refreshSum(); }
        });
        inp.addEventListener('blur', function(){
          ex[f.key] = clampNum(inp.value, f.min, f.max, f.def);
          inp.value = ex[f.key];
          refreshSum();
        });
        cell.appendChild(lab); cell.appendChild(inp);
        grid.appendChild(cell);
      });

      refreshSum();

      row.appendChild(head);
      row.appendChild(grid);
      row.appendChild(sumrow);
      box.appendChild(row);
    });

    updateTotal();
  }

  function move(i, dir){
    var j = i + dir;
    if (j < 0 || j >= exercises.length) return;
    var tmp = exercises[i];
    exercises[i] = exercises[j];
    exercises[j] = tmp;
    renderExercises();
  }

  function updateTotal(){
    var cfg = config();
    var mains = cfg.exercises.filter(function(e){ return !e.warm; }).length;
    var warms = cfg.exercises.length - mains;
    $('total').textContent = exercises.length
      ? fmtLong(totalSeconds(cfg)) + '  ·  ' + mains + ' exercise' + (mains === 1 ? '' : 's') +
        (warms ? ' + warm-up' : '')
      : '—';
    $('start').disabled = exercises.length === 0;
  }

  /* ---------------- audio ----------------
     Sounds live in sounds/ as .mp3 files and are loaded with relative paths,
     so the whole folder can be dropped onto GitHub Pages (or any static host)
     and served as-is. No build step, no CDN.                                  */

  var SOUND_FILES = {
    tick:   'sounds/tick.mp3',    // final 3 seconds of any phase
    work:   'sounds/work.mp3',    // a work interval starts
    rest:   'sounds/rest.mp3',    // a rest interval starts
    warmup: 'sounds/warmup.mp3',  // a warm-up interval starts
    done:   'sounds/done.mp3'     // workout complete
  };

  var sounds = {};
  var primed = false;

  function initAudio(){
    Object.keys(SOUND_FILES).forEach(function(key){
      if (sounds[key]) return;
      var a = new Audio(SOUND_FILES[key]);
      a.preload = 'auto';
      a.addEventListener('error', function(){ sounds[key] = null; });  // missing file: stay silent
      sounds[key] = a;
    });
  }

  // Browsers (iOS especially) only allow audio that a user gesture started.
  // Playing each clip muted once, on the Start tap, unlocks them for later.
  function primeAudio(){
    if (primed) return;
    primed = true;
    Object.keys(sounds).forEach(function(key){
      var a = sounds[key];
      if (!a) return;
      a.muted = true;
      var p = a.play();
      var reset = function(){ a.pause(); a.currentTime = 0; a.muted = false; };
      if (p && p.then) p.then(reset).catch(function(){ a.muted = false; });
      else reset();
    });
  }

  function play(key){
    var a = sounds[key];
    if (!a) return;
    try {
      a.currentTime = 0;
      var p = a.play();
      if (p && p.catch) p.catch(function(){});   // autoplay blocked: ignore
    } catch(e){}
  }

  function beepTick(){ play('tick'); }
  function beepWork(){ play('work'); }
  function beepWarm(){ play('warmup'); }
  function beepRest(){ play('rest'); }
  function beepDone(){ play('done'); }

  /* ---------------- run state ---------------- */

  var phases = [], idx = 0, cfg = null, grand = 0, doneBefore = 0;
  var endAt = 0, remaining = 0, paused = false, ticker = null, lastWhole = -1;
  var wakeLock = null;

  var RING = 2 * Math.PI * 92;
  $('ring').style.strokeDasharray = RING.toFixed(2);

  function setPhaseTheme(type){
    document.body.className = (paused ? 'paused ' : '') + 'phase-' + type;
    var colour = type === 'work' ? 'var(--work)'
               : type === 'rest' ? 'var(--rest)'
               : type === 'warm' ? 'var(--warm)'
               : type === 'prep' ? 'var(--prep)'
               : 'var(--done)';
    document.documentElement.style.setProperty('--accent', colour);
  }

  function themeFor(p){
    return (p.type === 'work' && p.warm) ? 'warm' : p.type;
  }

  function nextWorkFrom(i){
    for (var k = i; k < phases.length; k++) if (phases[k].type === 'work') return phases[k];
    return null;
  }

  function nextLabel(){
    var n = phases[idx + 1];
    if (!n) return 'Last one — finish strong';
    if (n.type === 'work') return 'Next: ' + n.label + ' · ' + n.rep + ' of ' + n.reps;
    var w = nextWorkFrom(idx + 2);
    return w ? 'Then: ' + w.label + ' · ' + w.rep + ' of ' + w.reps : 'Then: done';
  }

  function paint(){
    var p = phases[idx];
    $('time').textContent = fmt(Math.ceil(remaining / 1000));
    $('ring').style.strokeDashoffset = (RING * (1 - remaining / (p.dur * 1000))).toFixed(2);
    var elapsed = doneBefore + (p.dur * 1000 - remaining) / 1000;
    $('bar').style.width = Math.min(100, (elapsed / grand) * 100).toFixed(1) + '%';
  }

  function enterPhase(){
    var p = phases[idx];
    remaining = p.dur * 1000;
    endAt = Date.now() + remaining;
    lastWhole = -1;
    doneBefore = phases.slice(0, idx).reduce(function(t,x){ return t + x.dur; }, 0);

    setPhaseTheme(themeFor(p));
    $('phase').textContent = p.label;

    if (p.type === 'prep'){
      var first = nextWorkFrom(idx + 1);
      $('setcount').textContent = first ? 'Starting with ' + first.label : '';
    } else if (p.type === 'work'){
      $('setcount').textContent = p.warm
        ? (p.reps > 1 ? 'Warm-up · round ' + p.rep + ' of ' + p.reps : 'Warm-up')
        : 'Round ' + p.rep + ' of ' + p.reps + '  ·  exercise ' + p.pos + ' of ' + p.of;
    } else {
      $('setcount').textContent = 'After ' + p.exName +
        (p.reps > 1 ? ' · round ' + p.rep + ' of ' + p.reps : '');
    }

    $('nextup').textContent = nextLabel();
    if (p.type === 'work') { if (p.warm) beepWarm(); else beepWork(); }
    else if (p.type === 'rest') beepRest();
    paint();
  }

  function tick(){
    if (paused) return;
    remaining = endAt - Date.now();

    var secs = Math.ceil(remaining / 1000);
    if (secs !== lastWhole){
      if (secs > 0 && secs <= 3) beepTick();
      lastWhole = secs;
    }

    if (remaining <= 0){
      if (idx < phases.length - 1){ idx++; enterPhase(); }
      else finish();
      return;
    }
    paint();
  }

  function startRun(){
    if (!exercises.length) return;
    initAudio();
    primeAudio();
    cfg = config();
    phases = buildPhases(cfg);
    if (!phases.length) return;
    grand = totalSeconds(cfg);
    idx = 0;
    paused = false;
    $('pause').textContent = 'Pause';
    $('setup').hidden = true;
    $('run').hidden = false;
    enterPhase();
    clearInterval(ticker);
    ticker = setInterval(tick, 100);
    requestWakeLock();
  }

  function finish(){
    clearInterval(ticker);
    ticker = null;
    paused = false;
    setPhaseTheme('done');
    $('phase').textContent = 'Complete';
    var mains = cfg.exercises.filter(function(e){ return !e.warm; }).length;
    $('setcount').textContent = mains + ' exercise' + (mains === 1 ? '' : 's') + ' · ' + fmtLong(grand);
    $('time').textContent = '✓';
    $('nextup').textContent = 'Nice work.';
    $('ring').style.strokeDashoffset = '0';
    $('bar').style.width = '100%';
    $('pause').textContent = 'Again';
    beepDone();
    releaseWakeLock();
  }

  function exitRun(){
    clearInterval(ticker);
    ticker = null;
    paused = false;
    document.body.className = '';
    document.documentElement.style.setProperty('--accent', 'var(--work)');
    $('run').hidden = true;
    $('setup').hidden = false;
    releaseWakeLock();
  }

  function togglePause(){
    if (!ticker){ startRun(); return; }           // finished → run it again
    if (paused){
      paused = false;
      endAt = Date.now() + remaining;
      $('pause').textContent = 'Pause';
    } else {
      paused = true;
      remaining = endAt - Date.now();
      $('pause').textContent = 'Resume';
    }
    setPhaseTheme(themeFor(phases[idx]));
  }

  function skip(){
    if (!ticker) return;
    var wasPaused = paused;
    if (idx < phases.length - 1){
      idx++;
      enterPhase();
      if (wasPaused){ paused = true; $('pause').textContent = 'Resume'; setPhaseTheme(themeFor(phases[idx])); }
    } else finish();
  }

  /* ---------------- screen wake lock (best effort) ---------------- */

  function requestWakeLock(){
    if (!('wakeLock' in navigator)) return;
    navigator.wakeLock.request('screen').then(function(l){ wakeLock = l; }).catch(function(){});
  }
  function releaseWakeLock(){
    if (wakeLock){ try { wakeLock.release(); } catch(e){} wakeLock = null; }
  }

  /* ---------------- wiring ---------------- */

  $('prepdown').addEventListener('click', function(){ $('prep').value = readPrep() - 5; readPrep(); updateTotal(); });
  $('prepup').addEventListener('click',   function(){ $('prep').value = readPrep() + 5; readPrep(); updateTotal(); });
  $('prep').addEventListener('input', updateTotal);
  $('prep').addEventListener('blur', function(){ readPrep(); updateTotal(); });

  $('add').addEventListener('click', function(){
    var last = exercises[exercises.length - 1];
    var mains = exercises.filter(function(e){ return !e.warm; }).length;
    exercises.push({
      name: 'Exercise ' + (mains + 1),
      work: last && !last.warm ? last.work : 30,
      rest: last && !last.warm ? last.rest : 15,
      reps: last && !last.warm ? last.reps : 3,
      warm: false
    });
    renderExercises();
    var inputs = $('exlist').querySelectorAll('input.name');
    if (inputs.length) inputs[inputs.length - 1].focus();
  });

  $('start').addEventListener('click', startRun);
  $('pause').addEventListener('click', togglePause);
  $('skip').addEventListener('click', skip);
  $('back').addEventListener('click', exitRun);

  renderExercises();
  initAudio();   // start fetching the clips now so the first beep is not late
})();
