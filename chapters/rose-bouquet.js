/* =====================================================================
   Chapter three: a rose bouquet in the snow.

   Loaded by index.html the first time the chapter is opened, together with
   assets/rose-bouquet-data.js (the bouquet, one dahlia and the snow crystals).
   It has two halves:

     NIGHT    the landscape of the other screens, redrawn after dark. The
              same drawing is copied and its colours are exchanged: snow on
              the roofs and the slopes, lit windows, a moon and stars.
     SCENE    the bouquet itself in WebGL, with dahlias and snow crystals
              falling round it. Drag to turn it, tap for a burst.

   Uses the THREE global that index.html already carries.
   ===================================================================== */
window.RoseBouquet = (function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, a, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in a) e.setAttribute(k, a[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function seeded(seed) {
    return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  }

  // =================================================================
  // NIGHT
  // =================================================================
  // Day colour -> night colour. Anything not listed goes through dusk().
  var FILL = {
    '#cfc3c2': '#6473a4', '#e4d9cb': '#34406f', '#f8f3ea': '#d6dff4',     // the far mountain, its snow
    '#d6ccba': '#35427a', '#d4c9b6': '#323e73',                           // ranges
    '#c6c3a4': '#28325c', '#c3c1a1': '#273159', '#b5b396': '#4a5988', '#a9ab8e': '#3b497a',   // forest
    '#d3cdcc': '#252e55', '#cfc9cb': '#212a4d', '#d8d1c9': '#29335b',     // far towers
    '#dcd3c4': '#222b4e', '#cfc6b7': '#1e2747', '#c9c0b3': '#263057',     // mid-rise
    '#e1d9ca': '#2b355c', '#e6ddcd': '#2f3961', '#dcd3c3': '#273054',     // shops
    '#ece3d3': '#2c3559', '#e8ddca': '#293254', '#efe6d8': '#323b62',     // house walls
    '#a7a2ab': '#aebcdf', '#ada5a9': '#a2b0d6', '#a39ca6': '#bac6e5',     // tiled roofs, under snow
    '#e6dfdb': '#7786b4', '#b3aaa0': '#8a99c4', '#b9b0a4': '#94a2cb', '#b8afa3': '#7f8dba',   // parapets, tanks
    '#8a8590': '#141a33', '#9a95a0': '#171e3a', '#e9c79a': '#ffd08a',     // doorways; the warm-lit windows
    '#9c8478': '#262a48', '#8f7b6e': '#232743',                           // trunks
    '#a9b38c': '#7f8fba', '#b7bf98': '#a5b3d6', '#9fa983': '#6d7da9',     // street trees, frosted
    '#a9b78a': '#7484b0', '#b7c398': '#98a7ce', '#9fae82': '#6474a1', '#c0c9a0': '#b7c4e2',   // park trees
    '#f3d3da': '#c9abc8', '#ecc3ce': '#ae8fb4', '#e3b1c0': '#9376a3', '#f8e3e7': '#dccade',   // cherries
    '#d5d0b4': '#5a6aa0', '#cdc8aa': '#7f8fbc', '#d9cfbd': '#39436b',     // valley floor, temple mound
    '#cbd3a8': '#8393c2', '#ece3cb': '#a5b3d9', '#e6ecea': '#6f86c2', '#f3f2ec': '#a3b5e2',   // the park, its lake
    '#c9d3d6': '#22305f', '#bfcbcf': '#182450',
    '#b98473': '#a35d4d', '#8f7368': '#b3c0e1',                           // the pagoda: lit walls, snowy roofs
    '#f7efe1': '#5d6da2', '#fbe3c8': '#a386ad',                           // mist, the glow on the horizon
    '#bdb594': '#55648f'
  };
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }); }
  function hex(c) {
    return '#' + c.map(function (v) {
      return ('0' + Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16)).slice(-2);
    }).join('');
  }
  function dusk(h) {
    var c = rgb(h), l = c[0] * .3 + c[1] * .59 + c[2] * .11, t = Math.pow(Math.max(0, (l - .3) / .7), 1.3);
    return hex([.07 + t * .24 + c[0] * .05, .09 + t * .29 + c[1] * .04, .19 + t * .40 + c[2] * .05]);
  }
  // Blossom keeps its pink after dark, only cooler and deeper; the light line
  // along the top of each limb turns into snow lying on it.
  function blossom(h) {
    if (h === '#6b564e') return '#c9d4ec';
    if (h === '#4c3a34' || h === '#382a25') return '#1c1b34';
    var c = rgb(h);
    return hex([c[0] * .60 + .01, c[1] * .55 + .02, c[2] * .74 + .06]);
  }

  function copyDrawing(svg, map) {
    var s = svg.outerHTML
      .replace(/\bid="([^"]+)"/g, 'id="$1-n"')
      .replace(/url\(#([^)]+)\)/g, 'url(#$1-n)')
      .replace(/#[0-9a-f]{6}\b/gi, function (h) { return map(h.toLowerCase()); });
    var holder = document.createElement('div');
    holder.innerHTML = s;
    return holder.firstElementChild;
  }

  var night = null;
  function buildNight() {
    if (night) return night;
    var scenery = document.getElementById('scenery');
    var wrap = document.createElement('div');
    wrap.id = 'nightfall';

    var land = copyDrawing(document.getElementById('land'), function (h) { return FILL[h] || dusk(h); });
    var q = function (id) { return land.querySelector('#' + id + '-n'); };
    var rnd = seeded(20261225);

    // Sky: deep blue overhead, warming to a dusty mauve at the horizon.
    [['0', '#0b1130'], ['.62', '#2a315f'], ['1', '#4a4672']].forEach(function (s, i) {
      var st = q('sc-sky').children[i];
      st.setAttribute('offset', s[0]); st.setAttribute('stop-color', s[1]);
    });
    var glow = land.querySelector('ellipse[fill="url(#sc-sun-n)"]');
    glow.setAttribute('opacity', '.42');

    // Moon and stars, behind the mountains.
    var defs = land.querySelector('defs');
    var halo = el('radialGradient', { id: 'nt-halo', cx: '.5', cy: '.5', r: '.5' }, defs);
    [['0', '.55'], ['.18', '.26'], ['.5', '.08'], ['1', '0']].forEach(function (s) {
      el('stop', { offset: s[0], 'stop-color': '#f2e8d5', 'stop-opacity': s[1] }, halo);
    });
    var sky = el('g', {});
    glow.parentNode.insertBefore(sky, glow.nextSibling);
    for (var i = 0; i < 150; i++) {
      var sy = Math.pow(rnd(), 1.5) * 400, big = rnd() < .12;
      var star = el('circle', { cx: (rnd() * 1600).toFixed(1), cy: sy.toFixed(1), r: (big ? 1.3 + rnd() * .5 : .5 + rnd() * .6).toFixed(2),
                                fill: rnd() < .3 ? '#f6e6d2' : '#dfe7fb', opacity: ((.35 + rnd() * .55) * (1 - sy / 460)).toFixed(2) }, sky);
      if (big) { star.setAttribute('class', 'twinkle'); star.style.animationDelay = (-rnd() * 6).toFixed(1) + 's'; }
    }
    var moon = el('g', { id: 'nt-moon' }, sky);
    el('circle', { r: 210, fill: 'url(#nt-halo)' }, moon);
    el('circle', { r: 33, fill: '#f5ecda' }, moon);
    [[-9, -7, 8], [8, 6, 10], [-6, 13, 5], [13, -11, 4]].forEach(function (c) {
      el('circle', { cx: c[0], cy: c[1], r: c[2], fill: '#e2d5c0', opacity: .5 }, moon);
    });

    // Windows: most dark, some lit, in broken rows.
    var DASH = ['2 6 2 14', '2 2 2 10', '2 18', '2 10 2 4', '2 26'];
    Array.prototype.forEach.call(land.querySelectorAll('path[stroke-dasharray]'), function (p) {
      if (!p.getAttribute('d')) return;
      if (rnd() < .5) {
        p.setAttribute('stroke', rnd() < .75 ? '#ffcf8c' : '#ffe3b6');
        p.setAttribute('stroke-dasharray', DASH[(rnd() * DASH.length) | 0]);
        p.setAttribute('stroke-dashoffset', (rnd() * 20).toFixed(0));
        p.setAttribute('opacity', (.45 + rnd() * .45).toFixed(2));
      } else { p.setAttribute('stroke', '#121833'); p.setAttribute('opacity', '.5'); }
    });

    // The slope in front of us: snow, lit along its crest and falling into
    // shade below.
    var crest = el('linearGradient', { id: 'nt-slope', gradientUnits: 'userSpaceOnUse', x1: 0, y1: 790, x2: 0, y2: 905 }, defs);
    [['0', '#b4c2e4'], ['.35', '#7e8ebf'], ['1', '#42508a']].forEach(function (s) {
      el('stop', { offset: s[0], 'stop-color': s[1] }, crest);
    });
    var grass = q('sc-grass');
    grass.previousElementSibling.setAttribute('fill', 'url(#nt-slope)');
    grass.setAttribute('opacity', '.35');

    // A warm light inside the pagoda.
    var lamp = el('radialGradient', { id: 'nt-lamp', cx: '.5', cy: '.5', r: '.5' }, defs);
    el('stop', { offset: 0, 'stop-color': '#ffb877', 'stop-opacity': '.5' }, lamp);
    el('stop', { offset: 1, 'stop-color': '#ffb877', 'stop-opacity': '0' }, lamp);
    el('ellipse', { cx: 1130, cy: 616, rx: 110, ry: 96, fill: 'url(#nt-lamp)' }, q('sc-pagoda-site'));

    wrap.appendChild(land);
    ['branch', 'branch2'].forEach(function (id) {
      var b = copyDrawing(document.getElementById(id), blossom);
      wrap.appendChild(b);
    });
    scenery.appendChild(wrap);

    // Keep the copies in step with the originals: the same breeze, the same
    // place for the pagoda's hill, whatever the size of the screen.
    ['branch', 'branch2'].forEach(function (id) {
      try {
        document.getElementById(id + '-n').getAnimations()[0].currentTime =
          document.getElementById(id).getAnimations()[0].currentTime;
      } catch (_) { /* a slightly different sway is no harm */ }
    });
    function place() {
      q('sc-pagoda-site').setAttribute('transform', document.getElementById('sc-pagoda-site').getAttribute('transform'));
      var W = window.innerWidth, H = window.innerHeight, sc = Math.max(W / 1600, H / 900), visW = W / sc;
      var narrow = W < 880 || W / Math.max(H, 1) < 1.25;
      // The drawing stands on the bottom edge, so a very wide screen crops its sky.
      var top = 900 - H / sc;
      moon.setAttribute('transform', 'translate(' + (800 + visW * (narrow ? .30 : .335)).toFixed(1) + ' ' + (top + (narrow ? 118 : Math.min(138, H / sc * .16))).toFixed(1) + ')' +
                                     (narrow ? ' scale(.72)' : ''));
    }
    place();
    window.addEventListener('resize', place);
    night = wrap;
    return wrap;
  }

  // =================================================================
  // Data
  // =================================================================
  function bytes(b64) {
    var s = atob(b64), n = s.length, a = new Uint8Array(n);
    for (var i = 0; i < n; i++) a[i] = s.charCodeAt(i);
    return a;
  }
  // Undo the packing: planes of differences for positions and colours,
  // octahedral normals, and zigzag varint differences for the triangles.
  function unpack(m) {
    var nv = m.nv, i, c, v;
    var raw = bytes(m.pos), q = new Uint16Array(raw.buffer, 0, nv * 3), pos = new Float32Array(nv * 3);
    for (c = 0; c < 3; c++) {
      var k = (m.max[c] - m.min[c]) / 65535;
      for (v = 0, i = 0; i < nv; i++) { v = (v + q[c * nv + i]) & 65535; pos[i * 3 + c] = m.min[c] + v * k; }
    }
    var cr = bytes(m.col), col = new Uint8Array(nv * 3);
    for (c = 0; c < 3; c++) for (v = 0, i = 0; i < nv; i++) { v = (v + cr[c * nv + i]) & 255; col[i * 3 + c] = v; }
    var nr = new Int8Array(bytes(m.nrm).buffer), nrm = new Float32Array(nv * 3);
    for (i = 0; i < nv; i++) {
      var x = Math.max(-1, nr[i] / 127), y = Math.max(-1, nr[nv + i] / 127), z = 1 - Math.abs(x) - Math.abs(y);
      if (z < 0) { var ox = x; x = (1 - Math.abs(y)) * (ox < 0 ? -1 : 1); y = (1 - Math.abs(ox)) * (y < 0 ? -1 : 1); }
      var l = Math.hypot(x, y, z) || 1;
      nrm[i * 3] = x / l; nrm[i * 3 + 1] = y / l; nrm[i * 3 + 2] = z / l;
    }
    var ir = bytes(m.idx), idx = new Uint32Array(m.nt * 3), at = 0, prev = 0;
    for (i = 0; i < idx.length; i++) {
      var u = 0, sh = 0, b;
      do { b = ir[at++]; u += (b & 127) * Math.pow(2, sh); sh += 7; } while (b & 128);
      prev += u % 2 ? -(u + 1) / 2 : u / 2;
      idx[i] = prev;
    }
    return { pos: pos, nrm: nrm, col: col, idx: idx, part: m.part ? bytes(m.part) : null };
  }
  // The shadow the rim throws on the paper was baked point by point, and its
  // edge shows it. Spread its brightness over the neighbouring points; the
  // colours themselves, the pink and the gold trim, stay where they are.
  function softenPaper(m) {
    var n = m.part.length, lum = new Float32Array(n), was = new Float32Array(n), sum = new Float32Array(n), num = new Uint16Array(n);
    var tri = [], i, k, a, b;
    for (i = 0; i < m.idx.length; i += 3) if (m.part[m.idx[i]] === 3) tri.push(m.idx[i], m.idx[i + 1], m.idx[i + 2]);
    for (i = 0; i < n; i++) was[i] = lum[i] = Math.max(1, m.col[i * 3] * .3 + m.col[i * 3 + 1] * .59 + m.col[i * 3 + 2] * .11);
    for (var pass = 0; pass < 14; pass++) {
      sum.fill(0); num.fill(0);
      for (i = 0; i < tri.length; i++) {
        a = tri[i]; b = tri[i % 3 === 2 ? i - 2 : i + 1];
        sum[a] += lum[b]; num[a]++; sum[b] += lum[a]; num[b]++;
      }
      for (i = 0; i < n; i++) if (num[i]) lum[i] = lum[i] * .4 + sum[i] / num[i] * .6;
    }
    for (i = 0; i < n; i++) if (m.part[i] === 3) for (k = 0; k < 3; k++)
      m.col[i * 3 + k] = Math.min(255, Math.round(m.col[i * 3 + k] * lum[i] / was[i]));
    return m;
  }
  function geometry(m, base) {
    var g = base || new THREE.BufferGeometry();
    g.setIndex(new THREE.BufferAttribute(m.idx, 1));
    g.setAttribute('position', new THREE.BufferAttribute(m.pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(m.nrm, 3));
    g.setAttribute('tone', new THREE.BufferAttribute(m.col, 3, true));
    if (m.part) g.setAttribute('part', new THREE.BufferAttribute(m.part, 1));
    return g;
  }
  var unpacked = null;

  // =================================================================
  // SCENE.  The model is Z-up, as it was built; so is the camera here.
  // =================================================================
  var LOOP = 34;                 // seconds for the snowfall to repeat, without a seam
  var IDLE = 0.13;               // rad/s: a turn in about 48 seconds
  var DRAG_TURNS = 0.42, DRAG_TILT = 1.9, FLING = 0.14;      // as in chapter one
  var FOV = 32, CLEAR = 3.25;    // nothing falls through the bouquet

  // Moonlight from the upper left, a rose-tinted light from behind, and a soft
  // warm one that rides with the camera so no side of the bouquet goes black.
  var LIGHT = [
    'const vec3 AMB = vec3(.55, .53, .60);',
    'const vec3 KEYC = vec3(.86, .86, .96); const vec3 RIMC = vec3(.30, .20, .34); const vec3 FILC = vec3(.48, .43, .43);',
    'const vec3 KEYD = vec3(.418, .478, .772); const vec3 RIMD = vec3(-.86, -.48, .17);',
    'uniform vec3 uFill;',
    'vec3 lit(vec3 base, vec3 n, vec3 v, float spec, float shin, float back) {',
    '  vec3 c = base * AMB; vec3 d; float k;',
    '  d = KEYD; k = dot(n, d); c += KEYC * (base * (max(k, 0.) + back * max(-k, 0.)) + spec * pow(max(dot(n, normalize(d + v)), 0.), shin));',
    '  d = RIMD; k = dot(n, d); c += RIMC * (base * (max(k, 0.) + back * max(-k, 0.)) + spec * pow(max(dot(n, normalize(d + v)), 0.), shin));',
    '  d = uFill; k = dot(n, d); c += FILC * (base * (max(k, 0.) + back * max(-k, 0.)) + spec * pow(max(dot(n, normalize(d + v)), 0.), shin));',
    '  return c;',
    '}'
  ].join('\n');

  // Falling things are placed entirely on the graphics card. Every motion
  // makes a whole number of turns per loop, so it repeats without a jump.
  var FALL = [
    'attribute vec4 iStart;',      // x, y, height as a fraction, size
    'attribute vec4 iFall;',       // trips down per loop, sway width, sways per loop, phase
    'attribute vec4 iTurn;',       // turns per loop, first angle, yaw, pitch
    'attribute vec4 iKind;',       // kind, flutters per loop, (axis for the dahlias)
    'uniform float uS, uTop, uSpan, uAz, uWide; uniform vec3 uEye;',
    'const float TAU = 6.2831853;',
    'vec4 qa(vec3 a, float t) { return vec4(a * sin(.5 * t), cos(.5 * t)); }',
    'vec4 qm(vec4 a, vec4 b) { return vec4(a.w * b.xyz + b.w * a.xyz + cross(a.xyz, b.xyz), a.w * b.w - dot(a.xyz, b.xyz)); }',
    'vec3 qr(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }',
    'vec3 fallTo(out float fade) {',
    '  float f = fract(iStart.z - iFall.x * uS), w = TAU * iFall.z * uS + iFall.w;',
    '  fade = clamp(min(1. - f, f) * uSpan / 1.1, 0., 1.);',
    '  float r = length(iStart.xy); vec2 p = iStart.xy * (3.25 + (r - 3.25) * uWide) / r;',
    '  vec3 at = vec3(p.x + iFall.y * sin(w), p.y + .7 * iFall.y * cos(w), uTop - uSpan + f * uSpan);',
    '  fade *= smoothstep(2.4, 5.2, distance(uEye, at));',      // nothing swings right up to the eye
    '  return at;',
    '}'
  ].join('\n');

  function open(host, words) {
    var D = window.ROSE_BOUQUET;
    if (!unpacked) unpacked = { bouquet: softenPaper(unpack(D.bouquet)), dahlia: unpack(D.dahlia) };
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setClearColor(0x000000, 0);
    renderer.outputEncoding = THREE.LinearEncoding;          // the shaders write finished colours
    var canvas = renderer.domElement;
    host.appendChild(canvas);
    var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, 1, .5, 120);
    camera.up.set(0, 0, 1);
    var trash = [];
    function keep(x) { trash.push(x); return x; }

    var U = { uFill: { value: new THREE.Vector3() }, uS: { value: 0 }, uTop: { value: 6.2 }, uSpan: { value: 12.6 }, uAz: { value: 0 }, uWide: { value: 1 },
              uEye: { value: new THREE.Vector3() }, uFar: { value: 14 } };

    // ---- the bouquet
    var bouquetMat = keep(new THREE.ShaderMaterial({
      uniforms: U, side: THREE.DoubleSide,
      vertexShader: [
        'attribute vec3 tone; attribute float part; varying vec3 vC, vN, vP; varying vec3 vM;',
        'void main() {',
        '  vC = tone; vN = normal; vP = (modelMatrix * vec4(position, 1.)).xyz;',
        // specular strength, shininess and how much light passes through:
        // rose, leaf, stem, paper, ribbon
        '  vM = part < .5 ? vec3(.17, 24., .40) : part < 1.5 ? vec3(.18, 30., .18) : part < 2.5 ? vec3(.12, 20., .15)',
        '     : part < 3.5 ? vec3(.06, 12., .40) : vec3(.50, 44., .15);',
        '  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.);',
        '}'].join('\n'),
      fragmentShader: [
        'varying vec3 vC, vN, vP, vM; uniform vec3 uEye;', LIGHT,
        'void main() {',
        '  vec3 v = normalize(uEye - vP), n = normalize(vN);',
        '  if (!gl_FrontFacing) n = -n;',
        '  vec3 c = lit(vC, n, v, vM.x, vM.y, vM.z);',
        '  c = mix(c, .72 + .28 * (1. - exp((.72 - c) / .34)), step(.72, c));',      // bright paper keeps its folds
        '  gl_FragColor = vec4(c, 1.);',
        '}'].join('\n')
    }));
    var bouquet = new THREE.Mesh(keep(geometry(unpacked.bouquet)), bouquetMat);
    bouquet.frustumCulled = false;
    scene.add(bouquet);

    // ---- what falls
    var rnd = seeded(42);
    function pick(list) { return list[(rnd() * list.length) | 0]; }
    function fallers(n, make) {
      var a = { iStart: [], iFall: [], iTurn: [], iKind: [] };
      for (var i = 0; i < n; i++) { var p = make(i); for (var k in a) a[k].push.apply(a[k], p[k]); }
      return a;
    }
    function ring(rmin, rmax) {
      var r = Math.sqrt(rmin * rmin + (rmax * rmax - rmin * rmin) * rnd()), t = rnd() * 6.2831853;
      return [r * Math.cos(t), r * Math.sin(t)];
    }
    function instanced(base, a) {
      for (var k in a) base.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(a[k]), 4));
      return base;
    }

    var DAHLIAS = 60, FLAKES = 1100;
    var dahliaGeo = keep(instanced(geometry(unpacked.dahlia, new THREE.InstancedBufferGeometry()), fallers(DAHLIAS, function (i) {
      var p = ring(CLEAR + .45, 6.4), ax = [rnd() - .5, rnd() - .5, rnd() - .5], l = Math.hypot(ax[0], ax[1], ax[2]) || 1;
      return { iStart: [p[0], p[1], (i * .618034 + .15 * rnd()) % 1, .20 + .19 * Math.pow(rnd(), 1.4)],
               iFall: [1, .14 + .26 * rnd(), pick([2, 3, 4]), rnd() * 6.283],
               iTurn: [pick([-2, -1, 1, 2]), rnd() * 6.283, ax[0] / l, ax[1] / l],
               iKind: [i % 4, 0, ax[2] / l, 0] };
    })));
    var dahliaMat = keep(new THREE.ShaderMaterial({
      uniforms: U, side: THREE.DoubleSide,
      vertexShader: [
        'attribute vec3 tone; varying vec3 vC, vN, vP;', FALL,
        // a dark and a light colour for each kind: ice white, pale blue, rose, blush
        'vec3 tint(float k, float t) {',
        '  return k < .5 ? mix(vec3(.28, .33, .54), vec3(.80, .84, .95), t) : k < 1.5 ? mix(vec3(.20, .32, .56), vec3(.62, .77, .95), t)',
        '       : k < 2.5 ? mix(vec3(.48, .10, .28), vec3(.90, .60, .74), t) : mix(vec3(.46, .28, .42), vec3(.92, .80, .86), t);',
        '}',
        'void main() {',
        '  float fade; vec3 at = fallTo(fade);',
        '  vec4 q = qa(vec3(iTurn.zw, iKind.z), iTurn.y + TAU * iTurn.x * uS);',
        '  vC = tint(iKind.x, tone.r); vN = qr(q, normal);',
        '  vP = at + qr(q, position) * iStart.w * fade;',
        '  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.);',
        '}'].join('\n'),
      fragmentShader: [
        'varying vec3 vC, vN, vP; uniform vec3 uEye; uniform float uFar;', LIGHT,
        'void main() {',
        '  vec3 v = normalize(uEye - vP), n = normalize(vN);',
        '  if (!gl_FrontFacing) n = -n;',
        '  vec3 c = lit(vC, n, v, .12, 26., .35);',
        '  float far = clamp((distance(uEye, vP) - uFar) / 12., 0., 1.);',
        '  gl_FragColor = vec4(mix(c, vec3(.20, .23, .42), far * .55), 1.);',
        '}'].join('\n')
    }));
    var dahlias = new THREE.Mesh(dahliaGeo, dahliaMat);
    dahlias.frustumCulled = false;
    scene.add(dahlias);

    // ---- snow: the crystals, each on a small card with its own relief
    var atlas = keep(new THREE.Texture());
    atlas.premultiplyAlpha = false;
    atlas.generateMipmaps = true;
    atlas.minFilter = THREE.LinearMipmapLinearFilter;
    atlas.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    U.uAtlas = { value: atlas };
    var sheet = new Image();
    sheet.onload = function () { atlas.image = sheet; atlas.needsUpdate = true; };
    sheet.src = D.snow.png;

    var CARD = [
      'uniform sampler2D uAtlas;',
      // cell k of the 5 x 2 sheet, first row at the top
      'vec2 cell(vec2 p, float k) { float r = floor(k / 5.); return vec2((mod(k, 5.) + .5 + p.x * .46) / 5., 1. - (r + .5 - p.y * .46) / 2.); }'
    ].join('\n');
    function card(geo) {
      geo.setIndex([0, 1, 2, 0, 2, 3]);
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
      return geo;
    }
    var flakeGeo = keep(instanced(card(new THREE.InstancedBufferGeometry()), fallers(FLAKES, function (i) {
      var near = i % 9 === 0, mid = i % 3 === 1;
      var p = ring(CLEAR + (near ? .1 : 0), near ? 5.8 : mid ? 7.2 : 9.6);
      return { iStart: [p[0], p[1], (i * .618034 + .15 * rnd()) % 1, near ? .18 + .15 * rnd() : mid ? .11 + .08 * rnd() : .065 + .055 * rnd()],
               iFall: [pick(near ? [1, 2] : [1, 2, 2]), .12 + .28 * rnd(), pick([2, 3, 4]), rnd() * 6.283],
               iTurn: [pick([-2, -1, 1, 2]), rnd() * 6.283, .3 + .6 * rnd(), .25 + .55 * rnd()],
               iKind: [i % 10, pick([1, 2, 3]), 0, 0] };
    })));
    var flakeMat = keep(new THREE.ShaderMaterial({
      uniforms: U, side: THREE.DoubleSide, transparent: true, depthWrite: false,
      vertexShader: [
        'varying vec2 vUv; varying vec4 vQ; varying vec3 vP; varying float vA;', CARD, FALL,
        'void main() {',
        '  float fade; vec3 at = fallTo(fade);',
        '  float w = TAU * iKind.y * uS + iFall.w;',
        '  float az = uAz + iTurn.z * sin(w), lean = 1.5707963 - (.35 + iTurn.w * cos(w));',
        '  vQ = qm(qm(qa(vec3(0., 0., 1.), az), qa(vec3(0., 1., 0.), lean)), qa(vec3(0., 0., 1.), iTurn.y + TAU * iTurn.x * uS));',
        '  vUv = cell(position.xy * 1.06, iKind.x); vA = fade;',
        '  vP = at + qr(vQ, position * 1.06) * iStart.w;',
        '  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.);',
        '}'].join('\n'),
      fragmentShader: [
        'varying vec2 vUv; varying vec4 vQ; varying vec3 vP; varying float vA; uniform vec3 uEye; uniform float uFar;', CARD, LIGHT,
        'vec3 qr(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }',
        'void main() {',
        '  vec4 t = texture2D(uAtlas, vUv);',
        '  float a = t.a * vA; if (a < .02) discard;',
        '  vec2 m = t.rg * 2. - 1.; vec3 v = normalize(uEye - vP);',
        '  vec3 n = qr(vQ, vec3(m, sqrt(max(0., 1. - dot(m, m)))));',
        '  if (dot(qr(vQ, vec3(0., 0., 1.)), v) < 0.) n = qr(vQ, vec3(m, -sqrt(max(0., 1. - dot(m, m)))));',
        '  vec3 c = lit(vec3(.58, .67, .82) * (.86 + .28 * t.b), n, v, .5, 14., .4);',
        '  float far = clamp((distance(uEye, vP) - uFar) / 12., 0., 1.);',
        '  gl_FragColor = vec4(mix(c, vec3(.42, .47, .70), far * .7), a * (1. - .35 * far));',
        '}'].join('\n')
    }));
    var flakes = new THREE.Mesh(flakeGeo, flakeMat);
    flakes.frustumCulled = false; flakes.renderOrder = 2;
    scene.add(flakes);

    // ---- a tap: rose petals and crystals, thrown out and left to the wind
    var BURST = 260;
    var bPos = new Float32Array(BURST * 3), bLook = new Float32Array(BURST * 4), bVel = [], bSpin = [], next = 0, alive = false;
    for (var bi = 0; bi < BURST; bi++) { bVel.push([0, 0, 0]); bSpin.push(0); }
    var burstGeo = keep(card(new THREE.InstancedBufferGeometry()));
    burstGeo.setAttribute('bPos', new THREE.InstancedBufferAttribute(bPos, 3).setUsage(THREE.DynamicDrawUsage));
    burstGeo.setAttribute('bLook', new THREE.InstancedBufferAttribute(bLook, 4).setUsage(THREE.DynamicDrawUsage));
    burstGeo.instanceCount = BURST;
    var burstMat = keep(new THREE.ShaderMaterial({
      uniforms: U, transparent: true, depthWrite: false, depthTest: false,
      vertexShader: [
        'attribute vec3 bPos; attribute vec4 bLook; varying vec2 vUv, vP; varying float vA, vK;', CARD,     // size, angle, life, kind
        'void main() {',
        '  float c = cos(bLook.y), s = sin(bLook.y); vK = bLook.w; vP = position.xy;',
        '  vUv = cell(position.xy, min(bLook.w, 9.)); vA = min(1., bLook.z * 2.2);',
        '  vec4 mv = viewMatrix * vec4(bPos, 1.);',
        '  mv.xy += mat2(c, s, -s, c) * position.xy * (bLook.z > 0. ? bLook.x : 0.);',
        '  gl_Position = projectionMatrix * mv;',
        '}'].join('\n'),
      fragmentShader: [
        'varying vec2 vUv, vP; varying float vA, vK;', CARD,
        'void main() {',
        '  if (vK < 9.5) { float a = texture2D(uAtlas, vUv).a * vA; if (a < .02) discard; gl_FragColor = vec4(.84, .90, 1., a); return; }',
        // the notched petal of chapter one, in the colours of these roses
        '  vec2 p = vP; p.x /= .74;',
        '  float a = (1. - smoothstep(-.16, .04, max(length(p) - .92, .40 - length(p - vec2(0., 1.06))))) * vA;',
        '  if (a < .01) discard;',
        '  vec3 c = mix(vec3(.62, .05, .16), vec3(.93, .36, .46), smoothstep(-.8, .9, p.y + (vK - 10.5) * .5));',
        '  gl_FragColor = vec4(c, a);',
        '}'].join('\n')
    }));
    var bursts = new THREE.Mesh(burstGeo, burstMat);
    bursts.frustumCulled = false; bursts.renderOrder = 3;
    scene.add(bursts);

    var ray = new THREE.Raycaster(), plane = new THREE.Plane(), hit = new THREE.Vector3(), dir = new THREE.Vector3();
    function burstAt(px, py) {
      var r = canvas.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2((px - r.left) / r.width * 2 - 1, 1 - (py - r.top) / r.height * 2), camera);
      camera.getWorldDirection(dir);
      plane.setFromNormalAndCoplanarPoint(dir, hit.copy(camera.position).addScaledVector(dir, Math.max(4, look.dist - 3.2)));
      if (!ray.ray.intersectPlane(plane, hit)) return;
      for (var i = 0; i < 26; i++) {
        var k = next; next = (next + 1) % BURST;
        var petal = i % 2 === 0, sp = 1.2 + Math.random() * 2.6;
        bPos[k * 3] = hit.x; bPos[k * 3 + 1] = hit.y; bPos[k * 3 + 2] = hit.z;
        bVel[k] = [(Math.random() - .5) * 2.4 * sp, (Math.random() - .5) * 2.4 * sp, (Math.random() - .5) * 2.4 * sp + .7];
        bSpin[k] = (Math.random() - .5) * 3;
        bLook[k * 4] = petal ? .09 + Math.random() * .08 : .12 + Math.random() * .12;
        bLook[k * 4 + 1] = Math.random() * 6.283;
        bLook[k * 4 + 2] = 1;
        bLook[k * 4 + 3] = petal ? 10 + Math.random() : (Math.random() * 9.99) | 0;
      }
      alive = true;
    }
    function driftBursts(s, t) {
      if (!alive) return;
      alive = false;
      for (var k = 0; k < BURST; k++) {
        if (bLook[k * 4 + 2] <= 0) continue;
        alive = true;
        var v = bVel[k], drag = 1 - Math.exp(-1.5 * s);
        v[0] += (Math.sin(t * .29) * .5 - v[0]) * drag;
        v[1] += (Math.cos(t * .24) * .5 - v[1]) * drag;
        v[2] += (-.45 - v[2]) * drag;
        var fl = t * 2.4 + k;
        bPos[k * 3] += (v[0] + Math.sin(fl) * .2) * s; bPos[k * 3 + 1] += (v[1] + Math.cos(fl) * .2) * s; bPos[k * 3 + 2] += v[2] * s;
        bLook[k * 4 + 1] += bSpin[k] * s;
        bLook[k * 4 + 2] = Math.max(0, bLook[k * 4 + 2] - s / 4.2);
      }
      burstGeo.attributes.bPos.needsUpdate = true; burstGeo.attributes.bLook.needsUpdate = true;
    }

    // ---- camera and layout
    var look = { theta: .35, phi: 1.12, dist: 14, zoom: 1, vt: 0, vp: 0 }, drag = null, shiftX = 0, shiftY = 0;
    var STACKED = window.matchMedia('(max-aspect-ratio: 5/4)');      // in step with #bouquet .words
    var CENTRE = new THREE.Vector3(0, 0, -.62), ratio = Math.min(window.devicePixelRatio || 1, 2);
    function layout() {
      var w = host.clientWidth || 1, h = host.clientHeight || 1, aspect = w / h;
      renderer.setPixelRatio(ratio); renderer.setSize(w, h, false);
      camera.aspect = aspect;
      var tan = Math.tan(FOV * Math.PI / 360), top, bottom, cx, room;
      if (STACKED.matches) {
        // Upright screens: the peak stands clear above the roses, the words below.
        top = h * .335; bottom = Math.max(h * .6, words.offsetTop - h * .012); cx = w / 2; room = .97;
      } else {
        // Wide screens, as in chapter one: the flowers on the left, the words on
        // the right, and the mountain between them.
        top = h * .035; bottom = h * .965; cx = w * .25; room = .5;
      }
      look.dist = Math.max(3.32 / (tan * (bottom - top) / h), 2.95 / (tan * aspect * room)) + 1.1;
      shiftX = w / 2 - cx; shiftY = h / 2 - (top + bottom) / 2;
      // The column of snow reaches past the edges of whatever is in view, and
      // a narrow screen, which sees a thin slice of it, gets more of it.
      var half = ((look.dist + 6) * tan * 1.12 + 1.2) * (1 + Math.abs(shiftY) * 2 / h);
      U.uTop.value = CENTRE.z + Math.max(6.8, half + 1.5); U.uSpan.value = U.uTop.value - CENTRE.z + Math.max(5.8, half + 1.5);
      U.uFar.value = look.dist;
      U.uWide.value = Math.max(1, (Math.max(cx, w - cx) / (h / 2) * tan * look.dist * 1.1 - CLEAR) / (8 - CLEAR));
      var many = Math.max(1, Math.min(2.1, 1.5 / aspect)) * U.uSpan.value / 12.6 * (1 + (U.uWide.value - 1) * 1.2);
      flakeGeo.instanceCount = Math.min(FLAKES, Math.round(380 * many));
      dahliaGeo.instanceCount = Math.min(DAHLIAS, Math.round(34 * Math.min(1.7, many)));
    }
    window.addEventListener('resize', layout);
    layout();

    function aim() {
      var d = look.dist * look.zoom, s = Math.sin(look.phi);
      camera.position.set(d * s * Math.cos(look.theta), d * s * Math.sin(look.theta), CENTRE.z + d * Math.cos(look.phi));
      camera.lookAt(CENTRE);
      camera.setViewOffset(host.clientWidth, host.clientHeight, shiftX, shiftY, host.clientWidth, host.clientHeight);
      camera.updateMatrixWorld();
      U.uEye.value.copy(camera.position); U.uAz.value = look.theta;
      U.uFill.value.set(-.32, .42, 1).normalize().transformDirection(camera.matrixWorld);
    }

    function down(e) {
      drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), moved: 0, id: e.pointerId };
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    }
    function move(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      var gx = DRAG_TURNS * Math.PI * 2 / Math.max(host.clientWidth, 1), gy = DRAG_TILT / Math.max(host.clientHeight, 1);
      drag.moved += Math.abs(dx) + Math.abs(dy);
      look.theta -= dx * gx; look.phi = tilt(look.phi - dy * gy);
      look.vt = look.vt * .7 - dx * gx * FLING; look.vp = look.vp * .7 - dy * gy * FLING;
      drag.x = e.clientX; drag.y = e.clientY;
    }
    function up(e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (e.type === 'pointerup' && performance.now() - drag.t < 420 && drag.moved < 9) burstAt(drag.x0, drag.y0);
      drag = null;
    }
    function tilt(p) { return Math.max(.42, Math.min(1.62, p)); }
    function wheel(e) { e.preventDefault(); look.zoom = Math.max(.5, Math.min(1.7, look.zoom * (1 + Math.sign(e.deltaY) * .08))); }
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', wheel, { passive: false });

    // ---- the loop
    var last = performance.now(), clock = 0, frame = 0, running = true, slow = 0, seen = 0;
    function step(dt) {
      clock += dt;
      if (!drag) {
        var idle = calm ? 0 : IDLE * dt;
        look.vt += (idle - look.vt) * (1 - Math.pow(.5, dt / .9));
        look.vp *= Math.pow(.88, dt * 60);
        look.theta += look.vt; look.phi = tilt(look.phi + look.vp);
      }
      // She arrives turning, and slows to the idle drift.
      var u = Math.min(1, clock / 3.6), e = 1 - Math.pow(1 - u, 3);
      bouquet.rotation.z = (1 - e) * -1.5;
      bouquet.scale.setScalar(.86 + .14 * e);
      U.uS.value = (clock * (calm ? .35 : 1) / LOOP) % 1;
      driftBursts(dt, clock);
      aim();
      renderer.render(scene, camera);
    }
    function tick(now) {
      if (!running) return;
      frame = requestAnimationFrame(tick);
      var ms = now - last; last = now;
      // On a device that cannot keep up, give up some sharpness for smoothness.
      if (ratio > 1 && ms < 200 && ++seen > 20) {
        slow = slow * .95 + ms * .05;
        if (seen > 90 && slow > 27) { ratio = Math.max(1, ratio * .75); seen = 0; slow = 0; layout(); }
      }
      step(Math.min(64, ms) / 1000);
    }
    frame = requestAnimationFrame(tick);

    return {
      step: step, look: look, burstAt: burstAt,
      info: function () { return renderer.info.render; },
      close: function () {
        running = false;
        cancelAnimationFrame(frame);
        window.removeEventListener('resize', layout);
        trash.forEach(function (x) { x.dispose(); });
        renderer.dispose();
        try { renderer.forceContextLoss(); } catch (_) {}
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      }
    };
  }

  return { night: buildNight, open: open };
})();
