/* ==========================================================================
   One Line Draw — Drop-in Module for Brain Amaze
   Vanilla JS + Single <canvas> + Web Audio API + Offline localStorage
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'brainAmaze';
  const MAX_HINTS = 3;
  const INACTIVITY_MS = 8000;

  /* ========================================================================
     1. LEVEL DATA (30 Hand-Authored Levels: Easy 10, Medium 10, Hard 10)
     ======================================================================== */
  const RAW_LEVELS = [
    // --- EASY (1-10, 5-8 edges) ---
    {
      id: 1, tier: 'Easy', name: 'House', par: 12,
      nodes: [{ x: 50, y: 15 }, { x: 22, y: 44 }, { x: 78, y: 44 }, { x: 22, y: 84 }, { x: 78, y: 84 }],
      edges: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4]],
    },
    {
      id: 2, tier: 'Easy', name: 'Kite', par: 12,
      nodes: [{ x: 50, y: 12 }, { x: 20, y: 45 }, { x: 80, y: 45 }, { x: 50, y: 88 }],
      edges: [[0, 1], [0, 2], [1, 3], [2, 3], [1, 2]],
    },
    {
      id: 3, tier: 'Easy', name: 'Hourglass', par: 14,
      nodes: [{ x: 22, y: 18 }, { x: 78, y: 18 }, { x: 50, y: 50 }, { x: 22, y: 82 }, { x: 78, y: 82 }],
      edges: [[0, 1], [0, 2], [1, 2], [2, 3], [2, 4], [3, 4]],
    },
    {
      id: 4, tier: 'Easy', name: 'Envelope', par: 15,
      nodes: [{ x: 18, y: 34 }, { x: 82, y: 34 }, { x: 18, y: 82 }, { x: 82, y: 82 }, { x: 50, y: 14 }],
      edges: [[0, 1], [1, 3], [3, 2], [2, 0], [0, 4], [1, 4], [0, 3]],
    },
    {
      id: 5, tier: 'Easy', name: 'Sailboat', par: 15,
      nodes: [{ x: 50, y: 14 }, { x: 50, y: 62 }, { x: 82, y: 58 }, { x: 18, y: 62 }, { x: 68, y: 84 }],
      edges: [[0, 1], [0, 2], [1, 2], [1, 3], [3, 4], [4, 1]],
    },
    {
      id: 6, tier: 'Easy', name: 'Twin Peaks', par: 16,
      nodes: [{ x: 18, y: 32 }, { x: 50, y: 18 }, { x: 82, y: 32 }, { x: 34, y: 80 }, { x: 66, y: 80 }],
      edges: [[0, 1], [1, 2], [0, 3], [1, 3], [1, 4], [2, 4], [3, 4]],
    },
    {
      id: 7, tier: 'Easy', name: 'Rocket', par: 16,
      nodes: [{ x: 50, y: 12 }, { x: 32, y: 38 }, { x: 68, y: 38 }, { x: 32, y: 74 }, { x: 68, y: 74 }, { x: 50, y: 88 }],
      edges: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 5], [4, 5]],
    },
    {
      id: 8, tier: 'Easy', name: 'Prism', par: 18,
      nodes: [{ x: 50, y: 14 }, { x: 20, y: 48 }, { x: 80, y: 48 }, { x: 28, y: 84 }, { x: 72, y: 84 }],
      edges: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4], [1, 4], [2, 3]],
    },
    {
      id: 9, tier: 'Easy', name: 'Arrow', par: 16,
      nodes: [{ x: 50, y: 12 }, { x: 18, y: 45 }, { x: 38, y: 45 }, { x: 62, y: 45 }, { x: 82, y: 45 }, { x: 50, y: 88 }],
      edges: [[0, 1], [0, 4], [1, 2], [3, 4], [2, 5], [3, 5], [2, 3]],
    },
    {
      id: 10, tier: 'Easy', name: 'Crown', par: 18,
      nodes: [{ x: 16, y: 76 }, { x: 16, y: 30 }, { x: 36, y: 52 }, { x: 50, y: 20 }, { x: 64, y: 52 }, { x: 84, y: 30 }, { x: 84, y: 76 }],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0], [2, 4]],
    },

    // --- MEDIUM (11-20, 9-14 edges) ---
    {
      id: 11, tier: 'Medium', name: 'Pentagram', par: 22,
      nodes: [
        { x: 50, y: 12 }, { x: 86, y: 38 }, { x: 72, y: 82 }, { x: 28, y: 82 }, { x: 14, y: 38 },
      ],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 2], [2, 4], [4, 1], [1, 3], [3, 0]],
    },
    {
      id: 12, tier: 'Medium', name: 'Double Diamond', par: 20,
      nodes: [{ x: 50, y: 12 }, { x: 22, y: 38 }, { x: 78, y: 38 }, { x: 22, y: 64 }, { x: 78, y: 64 }, { x: 50, y: 88 }],
      edges: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4], [3, 5], [4, 5], [1, 4]],
    },
    {
      id: 13, tier: 'Medium', name: 'Suspension Bridge', par: 22,
      nodes: [{ x: 12, y: 72 }, { x: 32, y: 26 }, { x: 50, y: 50 }, { x: 68, y: 26 }, { x: 88, y: 72 }, { x: 32, y: 72 }, { x: 68, y: 72 }],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 4], [1, 5], [3, 6], [1, 3]],
    },
    {
      id: 14, tier: 'Medium', name: 'Triforce', par: 20,
      nodes: [{ x: 50, y: 14 }, { x: 32, y: 48 }, { x: 68, y: 48 }, { x: 14, y: 82 }, { x: 50, y: 82 }, { x: 86, y: 82 }],
      edges: [[0, 1], [0, 2], [1, 2], [1, 3], [1, 4], [3, 4], [2, 4], [2, 5], [4, 5]],
    },
    {
      id: 15, tier: 'Medium', name: 'Tower', par: 20,
      nodes: [{ x: 24, y: 22 }, { x: 76, y: 22 }, { x: 24, y: 54 }, { x: 76, y: 54 }, { x: 24, y: 84 }, { x: 76, y: 84 }],
      edges: [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [3, 5], [4, 5], [0, 3], [2, 5]],
    },
    {
      id: 16, tier: 'Medium', name: 'Octahedron', par: 25,
      nodes: [{ x: 50, y: 12 }, { x: 18, y: 38 }, { x: 82, y: 38 }, { x: 34, y: 64 }, { x: 66, y: 64 }, { x: 50, y: 88 }],
      edges: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 5], [2, 4], [2, 5], [3, 4], [3, 5], [4, 5]],
    },
    {
      id: 17, tier: 'Medium', name: 'Lantern', par: 25,
      nodes: [{ x: 50, y: 12 }, { x: 22, y: 35 }, { x: 78, y: 35 }, { x: 22, y: 66 }, { x: 78, y: 66 }, { x: 50, y: 88 }, { x: 50, y: 50 }],
      edges: [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 5], [1, 6], [2, 6], [3, 6], [4, 6], [1, 2], [3, 4]],
    },
    {
      id: 18, tier: 'Medium', name: 'Compass Rose', par: 25,
      nodes: [
        { x: 50, y: 10 }, { x: 65, y: 35 }, { x: 90, y: 50 }, { x: 65, y: 65 },
        { x: 50, y: 90 }, { x: 35, y: 65 }, { x: 10, y: 50 }, { x: 35, y: 35 },
      ],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0], [1, 3], [3, 5], [5, 7], [7, 1]],
    },
    {
      id: 19, tier: 'Medium', name: 'Twin Shields', par: 26,
      nodes: [{ x: 14, y: 50 }, { x: 30, y: 22 }, { x: 30, y: 78 }, { x: 48, y: 50 }, { x: 70, y: 22 }, { x: 70, y: 78 }, { x: 86, y: 50 }],
      edges: [[0, 1], [1, 3], [3, 2], [2, 0], [1, 2], [3, 4], [4, 6], [6, 5], [5, 3], [4, 5], [1, 4], [2, 5]],
    },
    {
      id: 20, tier: 'Medium', name: 'Octagram', par: 28,
      nodes: [
        { x: 50, y: 12 }, { x: 77, y: 23 }, { x: 88, y: 50 }, { x: 77, y: 77 },
        { x: 50, y: 88 }, { x: 23, y: 77 }, { x: 12, y: 50 }, { x: 23, y: 23 },
      ],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0], [0, 2], [2, 4], [4, 6], [6, 0], [1, 3], [3, 5]],
    },

    // --- HARD (21-30, 15-24 edges) ---
    {
      id: 21, tier: 'Hard', name: 'Double House', par: 32,
      nodes: [{ x: 30, y: 14 }, { x: 70, y: 14 }, { x: 14, y: 46 }, { x: 50, y: 46 }, { x: 86, y: 46 }, { x: 24, y: 86 }, { x: 76, y: 86 }],
      edges: [[0, 2], [0, 3], [1, 3], [1, 4], [2, 3], [3, 4], [2, 5], [3, 5], [3, 6], [4, 6], [5, 6], [0, 1], [2, 6], [4, 5], [0, 5]],
    },
    {
      id: 22, tier: 'Hard', name: '3x3 Grid + Diag', par: 34,
      nodes: [
        { x: 20, y: 20 }, { x: 50, y: 20 }, { x: 80, y: 20 },
        { x: 20, y: 50 }, { x: 50, y: 50 }, { x: 80, y: 50 },
        { x: 20, y: 80 }, { x: 50, y: 80 }, { x: 80, y: 80 },
      ],
      edges: [
        [0, 1], [1, 2], [3, 4], [4, 5], [6, 7], [7, 8],
        [0, 3], [3, 6], [1, 4], [4, 7], [2, 5], [5, 8],
        [1, 3], [5, 7], [0, 4], [4, 8],
      ],
    },
    {
      id: 23, tier: 'Hard', name: 'Pyramid Lattice', par: 35,
      nodes: [
        { x: 50, y: 12 }, { x: 20, y: 38 }, { x: 50, y: 38 }, { x: 80, y: 38 },
        { x: 20, y: 70 }, { x: 50, y: 70 }, { x: 80, y: 70 }, { x: 50, y: 88 },
      ],
      edges: [
        [0, 1], [0, 3], [1, 2], [2, 3], [1, 4], [2, 5], [3, 6],
        [4, 5], [5, 6], [4, 7], [5, 7], [6, 7], [1, 5], [3, 5], [2, 4], [2, 6],
      ],
    },
    {
      id: 24, tier: 'Hard', name: 'Star Fortress', par: 36,
      nodes: [
        { x: 50, y: 12 }, { x: 77, y: 23 }, { x: 88, y: 50 }, { x: 77, y: 77 },
        { x: 50, y: 88 }, { x: 23, y: 77 }, { x: 12, y: 50 }, { x: 23, y: 23 },
      ],
      edges: [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0],
        [0, 2], [2, 4], [4, 6], [6, 0], [1, 3], [3, 5], [5, 7], [7, 1], [0, 4],
      ],
    },
    {
      id: 25, tier: 'Hard', name: 'Heptagram Rift', par: 38,
      nodes: [
        { x: 50, y: 12 }, { x: 80, y: 26 }, { x: 87, y: 58 }, { x: 66, y: 84 },
        { x: 34, y: 84 }, { x: 13, y: 58 }, { x: 20, y: 26 },
      ],
      edges: [
        [0, 3], [0, 4], [0, 5], [0, 6], [1, 3], [1, 4], [1, 5], [1, 6],
        [2, 3], [2, 4], [2, 5], [2, 6], [3, 4], [3, 5], [3, 6], [4, 5], [4, 6], [5, 6],
      ],
    },
    {
      id: 26, tier: 'Hard', name: 'Heptagram Web', par: 40,
      nodes: [
        { x: 50, y: 12 }, { x: 80, y: 26 }, { x: 87, y: 58 }, { x: 66, y: 84 },
        { x: 34, y: 84 }, { x: 13, y: 58 }, { x: 20, y: 26 },
      ],
      edges: [
        [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 3], [1, 4], [1, 5], [1, 6],
        [2, 3], [2, 4], [2, 5], [2, 6], [3, 4], [3, 5], [3, 6], [4, 5], [4, 6], [5, 6],
      ],
    },
    {
      id: 27, tier: 'Hard', name: 'Wheel with Chords', par: 42,
      nodes: [
        { x: 50, y: 50 },
        { x: 50, y: 12 }, { x: 77, y: 23 }, { x: 88, y: 50 }, { x: 77, y: 77 },
        { x: 50, y: 88 }, { x: 23, y: 77 }, { x: 12, y: 50 }, { x: 23, y: 23 },
      ],
      edges: [
        [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 1],
        [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [0, 8],
        [1, 3], [2, 4], [5, 7], [6, 8],
      ],
    },
    {
      id: 28, tier: 'Hard', name: 'Complete Heptagon', par: 44,
      nodes: [
        { x: 50, y: 12 }, { x: 80, y: 26 }, { x: 87, y: 58 }, { x: 66, y: 84 },
        { x: 34, y: 84 }, { x: 13, y: 58 }, { x: 20, y: 26 },
      ],
      edges: [
        [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6],
        [1, 2], [1, 3], [1, 4], [1, 5], [1, 6],
        [2, 3], [2, 4], [2, 5], [2, 6],
        [3, 4], [3, 5], [3, 6],
        [4, 5], [4, 6], [5, 6],
      ],
    },
    {
      id: 29, tier: 'Hard', name: 'Nonagon Vortex', par: 46,
      nodes: [
        { x: 50, y: 11 }, { x: 75, y: 20 }, { x: 88, y: 43 }, { x: 84, y: 70 }, { x: 63, y: 87 },
        { x: 37, y: 87 }, { x: 16, y: 70 }, { x: 12, y: 43 }, { x: 25, y: 20 },
      ],
      edges: [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 0],
        [0, 2], [2, 4], [4, 6], [6, 8], [8, 1], [1, 3], [3, 5], [5, 7], [7, 0],
        [0, 3], [3, 6], [6, 0], [1, 4],
      ],
    },
    {
      id: 30, tier: 'Hard', name: 'Grand Mandala', par: 50,
      nodes: [
        { x: 50, y: 11 }, { x: 75, y: 20 }, { x: 88, y: 43 }, { x: 84, y: 70 }, { x: 63, y: 87 },
        { x: 37, y: 87 }, { x: 16, y: 70 }, { x: 12, y: 43 }, { x: 25, y: 20 },
      ],
      edges: [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 0],
        [0, 2], [2, 4], [4, 6], [6, 8], [8, 1], [1, 3], [3, 5], [5, 7], [7, 0],
        [0, 3], [3, 6], [6, 0], [1, 4], [4, 7], [7, 1],
      ],
    },
  ];

  /* ========================================================================
     2. GRAPH VALIDATION
     ======================================================================== */
  function validateGraph(nodes, edges) {
    if (!Array.isArray(nodes) || !Array.isArray(edges) || nodes.length < 2 || edges.length < 1) {
      return { valid: false, oddNodes: [] };
    }
    const n = nodes.length;
    const deg = new Array(n).fill(0);
    const adj = Array.from({ length: n }, () => []);
    const seen = new Set();

    for (let i = 0; i < edges.length; i++) {
      const e = edges[i];
      if (!Array.isArray(e) || e.length !== 2) return { valid: false, oddNodes: [] };
      const a = e[0];
      const b = e[1];
      if (a < 0 || a >= n || b < 0 || b >= n || a === b) return { valid: false, oddNodes: [] };
      const key = a < b ? a + ':' + b : b + ':' + a;
      if (seen.has(key)) return { valid: false, oddNodes: [] };
      seen.add(key);
      deg[a]++;
      deg[b]++;
      adj[a].push(b);
      adj[b].push(a);
    }

    // Check connectivity across all nodes with degree > 0
    const start = deg.findIndex((d) => d > 0);
    if (start === -1) return { valid: false, oddNodes: [] };
    const visited = new Set([start]);
    const queue = [start];
    while (queue.length) {
      const u = queue.shift();
      for (let i = 0; i < adj[u].length; i++) {
        const v = adj[u][i];
        if (!visited.has(v)) {
          visited.add(v);
          queue.push(v);
        }
      }
    }
    for (let i = 0; i < n; i++) {
      if (deg[i] > 0 && !visited.has(i)) return { valid: false, oddNodes: [] };
    }

    const oddNodes = [];
    for (let i = 0; i < n; i++) {
      if (deg[i] % 2 === 1) oddNodes.push(i);
    }
    return { valid: oddNodes.length === 0 || oddNodes.length === 2, oddNodes };
  }

  const LEVELS = RAW_LEVELS.map((lvl) => {
    const check = validateGraph(lvl.nodes, lvl.edges);
    return check.valid ? { ...lvl, oddNodes: check.oddNodes } : null;
  }).filter(Boolean);

  /* ========================================================================
     3. ENDLESS RANDOM EULER-PATH GENERATOR
     ======================================================================== */
  function generateRandomLevel(targetEdges) {
    const edgeGoal = targetEdges || (8 + Math.floor(Math.random() * 9));
    for (let attempt = 0; attempt < 40; attempt++) {
      const nodeCount = Math.min(9, Math.max(5, Math.round(edgeGoal * 0.55)));
      const nodes = [];
      for (let i = 0; i < nodeCount; i++) {
        const angle = (i / nodeCount) * Math.PI * 2 - Math.PI / 2 + (Math.random() - 0.5) * 0.35;
        const radius = 26 + Math.random() * 14;
        nodes.push({
          x: Math.round(50 + Math.cos(angle) * radius),
          y: Math.round(50 + Math.sin(angle) * radius),
        });
      }

      // Build a single Eulerian walk visiting all nodes at least once
      const edges = [];
      const edgeSet = new Set();
      const order = Array.from({ length: nodeCount }, (_, i) => i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = order[i];
        order[i] = order[j];
        order[j] = tmp;
      }

      let cur = order[0];
      for (let i = 1; i < order.length; i++) {
        const nxt = order[i];
        const key = cur < nxt ? cur + ':' + nxt : nxt + ':' + cur;
        edgeSet.add(key);
        edges.push([cur, nxt]);
        cur = nxt;
      }

      let guard = 0;
      while (edges.length < edgeGoal && guard < 120) {
        guard++;
        const cand = Math.floor(Math.random() * nodeCount);
        if (cand === cur) continue;
        const key = cur < cand ? cur + ':' + cand : cand + ':' + cur;
        if (!edgeSet.has(key)) {
          edgeSet.add(key);
          edges.push([cur, cand]);
          cur = cand;
        }
      }

      const check = validateGraph(nodes, edges);
      if (check.valid && edges.length >= 5) {
        return {
          id: 'random',
          tier: 'Random',
          name: 'Endless #' + Math.floor(100 + Math.random() * 900),
          par: Math.max(12, edges.length * 2),
          nodes,
          edges,
          oddNodes: check.oddNodes,
        };
      }
    }
    return LEVELS[Math.floor(Math.random() * LEVELS.length)];
  }

  /* ========================================================================
     4. WEB AUDIO API SOUND EFFECTS
     ======================================================================== */
  let audioCtx = null;
  function playSfx(enabled, type) {
    if (!enabled) return;
    try {
      const Ctx = global.AudioContext || global.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === 'claim') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(760, now + 0.07);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.085);
      } else if (type === 'undo') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(280, now + 0.07);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.085);
      } else if (type === 'invalid') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(170, now);
        osc.frequency.linearRampToValueAtTime(125, now + 0.12);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
        osc.start(now);
        osc.stop(now + 0.135);
      } else if (type === 'win') {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          const o = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          o.type = 'sine';
          o.connect(g);
          g.connect(audioCtx.destination);
          const t = now + idx * 0.075;
          o.frequency.setValueAtTime(freq, t);
          g.gain.setValueAtTime(0.09, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
          o.start(t);
          o.stop(t + 0.25);
        });
      }
    } catch (_) {
      // Ignore audio errors on restricted environments
    }
  }

  /* ========================================================================
     5. STORAGE HELPERS (Safe read/merge/write under "brainAmaze")
     ======================================================================== */
  function readStorage() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function loadProgress() {
    const data = readStorage();
    const old = data.oneLineDraw && typeof data.oneLineDraw === 'object' ? data.oneLineDraw : {};
    return {
      unlockedLevel: Math.max(1, Math.min(LEVELS.length, Number(old.unlockedLevel) || 1)),
      starsByLevel: old.starsByLevel && typeof old.starsByLevel === 'object' ? { ...old.starsByLevel } : {},
      bestByLevel: old.bestByLevel && typeof old.bestByLevel === 'object' ? { ...old.bestByLevel } : {},
    };
  }

  function saveProgress(progress, sessionBest) {
    try {
      const data = readStorage();
      const prevHigh = (data.highScores && Number(data.highScores['one-line-draw'])) || 0;
      const merged = {
        ...data,
        highScores: {
          ...(data.highScores || {}),
          'one-line-draw': Math.max(prevHigh, sessionBest || 0),
        },
        oneLineDraw: {
          unlockedLevel: progress.unlockedLevel,
          starsByLevel: progress.starsByLevel,
          bestByLevel: progress.bestByLevel,
        },
      };
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    } catch (_) {
      // Storage blocked or quota exceeded — continue gracefully in memory
    }
  }

  /* ========================================================================
     6. HINT SOLVER (Finds next valid Euler step from current state)
     ======================================================================== */
  function findNextHintEdge(level, claimedSet, path) {
    if (!path.length) {
      const startNode = level.oddNodes.length === 2 ? level.oddNodes[0] : 0;
      for (let i = 0; i < level.edges.length; i++) {
        const [a, b] = level.edges[i];
        if (a === startNode || b === startNode) return i;
      }
      return 0;
    }

    const cur = path[path.length - 1];
    const remaining = [];
    for (let i = 0; i < level.edges.length; i++) {
      if (!claimedSet.has(i)) remaining.push(i);
    }
    if (!remaining.length) return -1;

    // Check if an Eulerian completion exists from `cur` using remaining edges
    function canFinish(node, usedMask) {
      if (usedMask.size === level.edges.length) return true;
      for (let i = 0; i < level.edges.length; i++) {
        if (usedMask.has(i)) continue;
        const [a, b] = level.edges[i];
        if (a !== node && b !== node) continue;
        const nextNode = a === node ? b : a;
        usedMask.add(i);
        if (canFinish(nextNode, usedMask)) return true;
        usedMask.delete(i);
      }
      return false;
    }

    for (let i = 0; i < level.edges.length; i++) {
      if (claimedSet.has(i)) continue;
      const [a, b] = level.edges[i];
      if (a !== cur && b !== cur) continue;
      const nextNode = a === cur ? b : a;
      const trial = new Set(claimedSet);
      trial.add(i);
      if (canFinish(nextNode, trial)) return i;
    }

    // Player is in a dead end — suggest backtracking along the last claimed edge
    if (path.length >= 2) {
      const prev = path[path.length - 2];
      for (let i = 0; i < level.edges.length; i++) {
        if (!claimedSet.has(i)) continue;
        const [a, b] = level.edges[i];
        if ((a === cur && b === prev) || (b === cur && a === prev)) return i;
      }
    }
    return -1;
  }

  /* ========================================================================
     7. MODULE INSTANCE STATE, INPUT, RENDERING & UI
     ======================================================================== */
  let instance = null;

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = String(Math.floor(s / 60)).padStart(2, '0');
    const r = String(s % 60).padStart(2, '0');
    return m + ':' + r;
  }

  function prefersReducedMotion() {
    return Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  const OneLineDrawGame = {
    id: 'one-line-draw',
    title: 'One Line Draw',
    category: 'Logic Games',
    difficulty: 'Easy',
    duration: '3 min',
    description: 'Trace the whole shape in a single unbroken stroke without retracing a line.',
    howToPlay: 'Drag from a dot along every line once. Don\'t lift your finger or reuse a line.',
    cardIllustration:
      '<svg viewBox="0 0 220 140" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><linearGradient id="old-bg" x1="0" y1="0" x2="220" y2="140" gradientUnits="userSpaceOnUse">' +
      '<stop stop-color="#0f766e" stop-opacity="0.35"/><stop offset="1" stop-color="#8a1cff" stop-opacity="0.35"/>' +
      '</linearGradient><linearGradient id="old-line" x1="65" y1="30" x2="155" y2="112" gradientUnits="userSpaceOnUse">' +
      '<stop stop-color="#8a1cff"/><stop offset="1" stop-color="#22d3ee"/></linearGradient></defs>' +
      '<rect width="220" height="140" rx="14" fill="url(#old-bg)"/>' +
      '<g stroke="#64748b" stroke-opacity="0.55" stroke-width="3" stroke-linecap="round">' +
      '<line x1="110" y1="24" x2="154" y2="58"/><line x1="154" y1="58" x2="154" y2="112"/>' +
      '<line x1="66" y1="58" x2="154" y2="58"/></g>' +
      '<g stroke="url(#old-line)" stroke-width="5" stroke-linecap="round">' +
      '<line x1="66" y1="112" x2="66" y2="58"/><line x1="66" y1="58" x2="110" y2="24"/>' +
      '<line x1="66" y1="112" x2="154" y2="112"/><line x1="154" y1="112" x2="116" y2="82"/></g>' +
      '<circle cx="66" cy="112" r="7" fill="#12d6a0" stroke="#f4f6ff" stroke-width="2"/>' +
      '<circle cx="66" cy="58" r="6" fill="#22d3ee"/><circle cx="110" cy="24" r="6" fill="#22d3ee"/>' +
      '<circle cx="154" cy="58" r="6" fill="#0b1128" stroke="#8a1cff" stroke-width="2.5"/>' +
      '<circle cx="154" cy="112" r="6" fill="#22d3ee"/>' +
      '<circle cx="116" cy="82" r="8" fill="#ff2d95" fill-opacity="0.35"/>' +
      '<circle cx="116" cy="82" r="4.5" fill="#ff2d95" stroke="#ffffff" stroke-width="1.5"/>' +
      '</svg>',

    mount(container, api) {
      this.destroy();

      const safeApi = api || {};
      const soundEnabled = typeof safeApi.soundEnabled === 'boolean' ? safeApi.soundEnabled : true;
      const progress = loadProgress();
      let initialTier = safeApi.difficulty || 'Easy';
      let startIdx = 0;
      if (initialTier === 'Medium') startIdx = 10;
      if (initialTier === 'Hard') startIdx = 20;

      const state = {
        mode: 'campaign', // 'campaign' | 'random'
        levelIndex: Math.min(startIdx, progress.unlockedLevel - 1),
        level: null,
        path: [], // array of node indices
        claimedEdges: [], // ordered array of edge indices matching path transitions
        claimedSet: new Set(),
        dragging: false,
        pointerPos: null,
        kbdNode: 0,
        attempts: 0,
        hintsUsed: 0,
        hintEdge: -1,
        elapsed: 0,
        sessionScore: 0,
        won: false,
        winAnimStart: 0,
        resetAnimStart: 0,
        resetEdges: [],
        lastActivity: performance.now(),
        particles: [],
        rafId: 0,
        timerId: 0,
        destroyed: false,
        layout: { width: 400, height: 300, scale: 3, offsetX: 0, offsetY: 0, dpr: 1 },
      };

      // Build DOM
      container.innerHTML = '';
      const root = document.createElement('div');
      root.className = 'old-root';
      root.innerHTML =
        '<div class="old-hud">' +
        '  <div class="old-stat"><span class="old-stat-label">Level</span><span class="old-stat-val" id="old-lvl-val">1 / 30</span></div>' +
        '  <div class="old-stat"><span class="old-stat-label">Edges</span><span class="old-stat-val" id="old-edge-val">0 / 0</span></div>' +
        '  <div class="old-stat"><span class="old-stat-label">Attempts</span><span class="old-stat-val" id="old-att-val">0</span></div>' +
        '  <div class="old-stat"><span class="old-stat-label">Time</span><span class="old-stat-val" id="old-time-val">00:00</span></div>' +
        '</div>' +
        '<div class="old-toolbar">' +
        '  <div class="old-tiers" role="group" aria-label="Difficulty tier">' +
        '    <button type="button" class="old-btn is-active" data-tier="Easy">Easy</button>' +
        '    <button type="button" class="old-btn" data-tier="Medium">Medium</button>' +
        '    <button type="button" class="old-btn" data-tier="Hard">Hard</button>' +
        '    <button type="button" class="old-btn" data-tier="Random">Random</button>' +
        '  </div>' +
        '  <div class="old-actions">' +
        '    <button type="button" class="old-btn" id="old-undo-btn" aria-label="Undo last move">Undo</button>' +
        '    <button type="button" class="old-btn" id="old-restart-btn" aria-label="Restart level">Restart</button>' +
        '    <button type="button" class="old-btn old-btn-hint" id="old-hint-btn" aria-label="Show hint">Hint (3)</button>' +
        '    <button type="button" class="old-btn" id="old-levels-btn" aria-label="Open level select">Levels</button>' +
        '  </div>' +
        '</div>' +
        '<div class="old-stage-wrap" id="old-stage-wrap">' +
        '  <canvas class="old-canvas" id="old-canvas" tabindex="0" aria-label="One Line Draw puzzle board. Use arrow keys to choose a dot, Enter or Space to trace, Backspace to undo."></canvas>' +
        '  <div class="old-stage-badge" id="old-shape-badge">House</div>' +
        '  <div class="old-overlay" id="old-result-overlay" hidden>' +
        '    <div class="old-dialog" role="dialog" aria-modal="true" aria-labelledby="old-res-title">' +
        '      <h3 class="old-dialog-title" id="old-res-title">Level Complete!</h3>' +
        '      <div class="old-stars" id="old-res-stars" aria-label="Stars earned">★★★</div>' +
        '      <div class="old-metrics">' +
        '        <div class="old-metric"><span>Time</span><strong id="old-res-time">00:00</strong></div>' +
        '        <div class="old-metric"><span>Attempts</span><strong id="old-res-att">1</strong></div>' +
        '        <div class="old-metric"><span>Hints</span><strong id="old-res-hints">0</strong></div>' +
        '        <div class="old-metric"><span>XP Earned</span><strong id="old-res-xp">+50 XP</strong></div>' +
        '      </div>' +
        '      <div class="old-dialog-actions">' +
        '        <button type="button" class="old-btn old-btn-primary" id="old-next-btn">Next Level</button>' +
        '        <button type="button" class="old-btn" id="old-replay-btn">Replay</button>' +
        '        <button type="button" class="old-btn" id="old-back-btn">Back to Arcade</button>' +
        '      </div>' +
        '    </div>' +
        '  </div>' +
        '  <div class="old-overlay" id="old-levels-overlay" hidden>' +
        '    <div class="old-dialog" role="dialog" aria-modal="true" aria-labelledby="old-levels-title">' +
        '      <div class="old-dialog-head">' +
        '        <h3 class="old-dialog-title" id="old-levels-title">Select Level</h3>' +
        '        <button type="button" class="old-btn" id="old-levels-close" aria-label="Close level select">✕</button>' +
        '      </div>' +
        '      <div class="old-level-grid" id="old-level-grid"></div>' +
        '    </div>' +
        '  </div>' +
        '</div>' +
        '<div class="old-sr-only" id="old-live" aria-live="polite" aria-atomic="true"></div>';
      container.appendChild(root);

      const canvas = root.querySelector('#old-canvas');
      const ctx = canvas.getContext('2d');
      const stageWrap = root.querySelector('#old-stage-wrap');
      const liveEl = root.querySelector('#old-live');
      const lvlVal = root.querySelector('#old-lvl-val');
      const edgeVal = root.querySelector('#old-edge-val');
      const attVal = root.querySelector('#old-att-val');
      const timeVal = root.querySelector('#old-time-val');
      const shapeBadge = root.querySelector('#old-shape-badge');
      const undoBtn = root.querySelector('#old-undo-btn');
      const restartBtn = root.querySelector('#old-restart-btn');
      const hintBtn = root.querySelector('#old-hint-btn');
      const levelsBtn = root.querySelector('#old-levels-btn');
      const resultOverlay = root.querySelector('#old-result-overlay');
      const levelsOverlay = root.querySelector('#old-levels-overlay');
      const levelGrid = root.querySelector('#old-level-grid');
      const tierBtns = Array.from(root.querySelectorAll('[data-tier]'));

      function announce(msg) {
        liveEl.textContent = '';
        setTimeout(() => { liveEl.textContent = msg; }, 10);
      }

      function nodeToPx(node) {
        const L = state.layout;
        return {
          x: L.offsetX + node.x * L.scale,
          y: L.offsetY + node.y * L.scale,
        };
      }

      function resizeCanvas() {
        const rect = stageWrap.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const dpr = Math.min(global.devicePixelRatio || 1, 2);
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
        const pad = 28;
        const availW = Math.max(120, rect.width - pad * 2);
        const availH = Math.max(120, rect.height - pad * 2);
        const scale = Math.min(availW / 100, availH / 100);
        state.layout = {
          width: rect.width,
          height: rect.height,
          scale,
          offsetX: (rect.width - 100 * scale) / 2,
          offsetY: (rect.height - 100 * scale) / 2,
          dpr,
        };
      }

      function updateHud() {
        const lvl = state.level;
        if (state.mode === 'random') {
          lvlVal.textContent = 'Random';
        } else {
          lvlVal.textContent = (state.levelIndex + 1) + ' / ' + LEVELS.length;
        }
        edgeVal.textContent = state.claimedEdges.length + ' / ' + lvl.edges.length;
        attVal.textContent = String(state.attempts);
        const tStr = formatTime(state.elapsed);
        timeVal.textContent = tStr;
        if (typeof safeApi.setTimer === 'function') safeApi.setTimer(tStr);
        shapeBadge.textContent = lvl.tier + ' · ' + lvl.name;
        undoBtn.disabled = state.claimedEdges.length === 0 || state.won;
        hintBtn.textContent = 'Hint (' + (MAX_HINTS - state.hintsUsed) + ')';
        hintBtn.disabled = state.hintsUsed >= MAX_HINTS || state.won;

        tierBtns.forEach((btn) => {
          const t = btn.getAttribute('data-tier');
          const active = state.mode === 'random' ? t === 'Random' : lvl.tier === t;
          btn.classList.toggle('is-active', active);
        });
      }

      function loadLevel(idx, isRandom) {
        resultOverlay.hidden = true;
        levelsOverlay.hidden = true;
        state.mode = isRandom ? 'random' : 'campaign';
        if (isRandom) {
          state.level = generateRandomLevel();
        } else {
          state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, idx));
          state.level = LEVELS[state.levelIndex];
        }
        state.path = [];
        state.claimedEdges = [];
        state.claimedSet.clear();
        state.dragging = false;
        state.pointerPos = null;
        state.kbdNode = state.level.oddNodes.length === 2 ? state.level.oddNodes[0] : 0;
        state.attempts = 0;
        state.hintsUsed = 0;
        state.hintEdge = -1;
        state.elapsed = 0;
        state.won = false;
        state.winAnimStart = 0;
        state.resetAnimStart = 0;
        state.particles = [];
        state.lastActivity = performance.now();
        updateHud();
      }

      function triggerShake() {
        if (prefersReducedMotion()) return;
        stageWrap.classList.remove('is-shake');
        void stageWrap.offsetWidth;
        stageWrap.classList.add('is-shake');
      }

      function findEdgeBetween(a, b) {
        const edges = state.level.edges;
        for (let i = 0; i < edges.length; i++) {
          const [u, v] = edges[i];
          if ((u === a && v === b) || (u === b && v === a)) return i;
        }
        return -1;
      }

      function spawnParticles(x, y, count) {
        if (prefersReducedMotion()) return;
        const colors = ['#22d3ee', '#8a1cff', '#12d6a0', '#ff2d95', '#f5a524'];
        for (let i = 0; i < count; i++) {
          const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
          const spd = 1.2 + Math.random() * 2.8;
          state.particles.push({
            x,
            y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            life: 1,
            color: colors[i % colors.length],
            size: 2.5 + Math.random() * 2.5,
          });
        }
      }

      function handleWin() {
        state.won = true;
        state.dragging = false;
        state.pointerPos = null;
        state.winAnimStart = performance.now();
        playSfx(soundEnabled, 'win');
        announce('Level complete');

        // Particle burst at every node
        state.level.nodes.forEach((n) => {
          const p = nodeToPx(n);
          spawnParticles(p.x, p.y, 7);
        });

        // Calculate score, stars, XP
        const par = state.level.par || 15;
        const overPar = Math.max(0, state.elapsed - par);
        const levelScore = Math.max(100, 1000 - overPar * 5 - state.attempts * 100 - state.hintsUsed * 150);
        const stars = state.attempts === 0 && state.hintsUsed === 0 ? 3 : state.attempts <= 2 && state.hintsUsed <= 1 ? 2 : 1;
        const baseXP = state.level.tier === 'Hard' ? 150 : state.level.tier === 'Medium' ? 100 : 50;
        const xpEarned = baseXP + stars * 10;

        state.sessionScore += levelScore;
        if (typeof safeApi.setScore === 'function') safeApi.setScore(state.sessionScore);

        if (state.mode === 'campaign') {
          const lvlNum = state.levelIndex + 1;
          progress.starsByLevel[lvlNum] = Math.max(progress.starsByLevel[lvlNum] || 0, stars);
          progress.bestByLevel[lvlNum] = Math.max(progress.bestByLevel[lvlNum] || 0, levelScore);
          if (lvlNum >= progress.unlockedLevel && lvlNum < LEVELS.length) {
            progress.unlockedLevel = lvlNum + 1;
          }
        }
        saveProgress(progress, state.sessionScore);

        // Show result dialog after short celebration
        setTimeout(() => {
          if (state.destroyed) return;
          root.querySelector('#old-res-stars').innerHTML =
            '★'.repeat(stars) + '<span class="is-dim">' + '★'.repeat(3 - stars) + '</span>';
          root.querySelector('#old-res-time').textContent = formatTime(state.elapsed);
          root.querySelector('#old-res-att').textContent = String(state.attempts + 1);
          root.querySelector('#old-res-hints').textContent = String(state.hintsUsed);
          root.querySelector('#old-res-xp').textContent = '+' + xpEarned + ' XP';
          root.querySelector('#old-next-btn').textContent =
            state.mode === 'random' ? 'Next Random' : state.levelIndex + 1 < LEVELS.length ? 'Next Level' : 'Play Random';
          resultOverlay.hidden = false;
        }, prefersReducedMotion() ? 120 : 650);
      }

      function tryStepTo(targetNode) {
        if (state.won) return;
        state.lastActivity = performance.now();
        if (state.path.length === 0) {
          state.path.push(targetNode);
          state.kbdNode = targetNode;
          playSfx(soundEnabled, 'claim');
          updateHud();
          return;
        }
        const cur = state.path[state.path.length - 1];
        if (targetNode === cur) return;

        // Backtrack check: dragging back over last claimed edge
        if (state.path.length >= 2 && targetNode === state.path[state.path.length - 2]) {
          const removedEdge = state.claimedEdges.pop();
          state.claimedSet.delete(removedEdge);
          state.path.pop();
          state.kbdNode = targetNode;
          playSfx(soundEnabled, 'undo');
          updateHud();
          return;
        }

        const edgeIdx = findEdgeBetween(cur, targetNode);
        if (edgeIdx !== -1 && !state.claimedSet.has(edgeIdx)) {
          state.claimedEdges.push(edgeIdx);
          state.claimedSet.add(edgeIdx);
          state.path.push(targetNode);
          state.kbdNode = targetNode;
          if (state.hintEdge === edgeIdx) state.hintEdge = -1;
          playSfx(soundEnabled, 'claim');
          announce('Edge claimed');
          updateHud();
          if (state.claimedEdges.length === state.level.edges.length) {
            handleWin();
          }
        } else {
          // Invalid move (non-adjacent or already used edge)
          playSfx(soundEnabled, 'invalid');
          triggerShake();
          announce('Invalid move');
        }
      }

      function resetIncompleteStroke() {
        if (state.won || state.path.length === 0) return;
        if (state.claimedEdges.length > 0) {
          state.attempts += 1;
          state.resetEdges = state.claimedEdges.slice();
          state.resetAnimStart = performance.now();
        }
        state.path = [];
        state.claimedEdges = [];
        state.claimedSet.clear();
        state.dragging = false;
        state.pointerPos = null;
        updateHud();
      }

      function hitTestNode(clientX, clientY) {
        const rect = canvas.getBoundingClientRect();
        const px = clientX - rect.left;
        const py = clientY - rect.top;
        const hitR = Math.max(20, Math.min(30, 24 * (state.layout.scale / 3)));
        let best = -1;
        let bestDist = hitR;
        for (let i = 0; i < state.level.nodes.length; i++) {
          const p = nodeToPx(state.level.nodes[i]);
          const d = Math.hypot(px - p.x, py - p.y);
          if (d <= bestDist) {
            bestDist = d;
            best = i;
          }
        }
        return { nodeIdx: best, x: px, y: py };
      }

      // Pointer Events
      function onPointerDown(e) {
        if (state.won || !resultOverlay.hidden || !levelsOverlay.hidden) return;
        const hit = hitTestNode(e.clientX, e.clientY);
        if (hit.nodeIdx === -1) return;
        canvas.focus();
        try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
        state.dragging = true;
        state.pointerPos = { x: hit.x, y: hit.y };
        tryStepTo(hit.nodeIdx);
      }

      function onPointerMove(e) {
        if (!state.dragging || state.won) return;
        const hit = hitTestNode(e.clientX, e.clientY);
        state.pointerPos = { x: hit.x, y: hit.y };
        if (hit.nodeIdx !== -1) {
          tryStepTo(hit.nodeIdx);
        }
      }

      function onPointerUp(e) {
        if (!state.dragging) return;
        try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
        state.dragging = false;
        state.pointerPos = null;
        if (!state.won && state.claimedEdges.length < state.level.edges.length) {
          resetIncompleteStroke();
        }
      }

      // Keyboard Navigation
      function onKeyDown(e) {
        if (state.won || !resultOverlay.hidden || !levelsOverlay.hidden) return;
        const dirs = {
          ArrowUp: { dx: 0, dy: -1 },
          ArrowDown: { dx: 0, dy: 1 },
          ArrowLeft: { dx: -1, dy: 0 },
          ArrowRight: { dx: 1, dy: 0 },
        };
        if (dirs[e.key]) {
          e.preventDefault();
          const cur = state.level.nodes[state.kbdNode];
          const { dx, dy } = dirs[e.key];
          let best = -1;
          let bestScore = Infinity;
          for (let i = 0; i < state.level.nodes.length; i++) {
            if (i === state.kbdNode) continue;
            const n = state.level.nodes[i];
            const vx = n.x - cur.x;
            const vy = n.y - cur.y;
            const dot = vx * dx + vy * dy;
            if (dot <= 2) continue;
            const dist = Math.hypot(vx, vy);
            const score = dist - dot * 0.35;
            if (score < bestScore) {
              bestScore = score;
              best = i;
            }
          }
          if (best !== -1) {
            state.kbdNode = best;
            state.lastActivity = performance.now();
          }
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          tryStepTo(state.kbdNode);
        } else if (e.key === 'Backspace') {
          e.preventDefault();
          if (state.claimedEdges.length > 0) {
            const removed = state.claimedEdges.pop();
            state.claimedSet.delete(removed);
            state.path.pop();
            state.kbdNode = state.path[state.path.length - 1];
            playSfx(soundEnabled, 'undo');
            updateHud();
          }
        }
      }

      // Toolbar & Modal Listeners
      function openLevelSelect() {
        levelGrid.innerHTML = '';
        LEVELS.forEach((lvl, idx) => {
          const num = idx + 1;
          const unlocked = num <= progress.unlockedLevel;
          const stars = progress.starsByLevel[num] || 0;
          const tile = document.createElement('button');
          tile.type = 'button';
          tile.className = 'old-level-tile' + (idx === state.levelIndex && state.mode === 'campaign' ? ' is-current' : '');
          tile.disabled = !unlocked;
          tile.setAttribute('aria-label', 'Level ' + num + (unlocked ? ', ' + stars + ' stars' : ', locked'));
          tile.innerHTML =
            '<span>' + (unlocked ? num : '🔒') + '</span>' +
            '<span class="old-level-stars">' + (unlocked ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '') + '</span>';
          tile.addEventListener('click', () => loadLevel(idx, false));
          levelGrid.appendChild(tile);
        });
        levelsOverlay.hidden = false;
      }

      tierBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const t = btn.getAttribute('data-tier');
          if (t === 'Random') {
            loadLevel(0, true);
          } else {
            const firstInTier = LEVELS.findIndex((l) => l.tier === t);
            const target = firstInTier !== -1 ? Math.min(firstInTier, progress.unlockedLevel - 1) : 0;
            loadLevel(target, false);
          }
        });
      });

      undoBtn.addEventListener('click', () => {
        if (state.claimedEdges.length > 0 && !state.won) {
          const removed = state.claimedEdges.pop();
          state.claimedSet.delete(removed);
          state.path.pop();
          state.kbdNode = state.path[state.path.length - 1] || 0;
          playSfx(soundEnabled, 'undo');
          updateHud();
        }
      });

      restartBtn.addEventListener('click', () => {
        if (state.mode === 'random') loadLevel(0, true);
        else loadLevel(state.levelIndex, false);
      });

      hintBtn.addEventListener('click', () => {
        if (state.hintsUsed >= MAX_HINTS || state.won) return;
        const edgeIdx = findNextHintEdge(state.level, state.claimedSet, state.path);
        if (edgeIdx !== -1) {
          state.hintsUsed += 1;
          state.hintEdge = edgeIdx;
          state.lastActivity = performance.now();
          updateHud();
        }
      });

      levelsBtn.addEventListener('click', openLevelSelect);
      root.querySelector('#old-levels-close').addEventListener('click', () => { levelsOverlay.hidden = true; });
      root.querySelector('#old-replay-btn').addEventListener('click', () => {
        if (state.mode === 'random') loadLevel(0, true);
        else loadLevel(state.levelIndex, false);
      });
      root.querySelector('#old-next-btn').addEventListener('click', () => {
        if (state.mode === 'random' || state.levelIndex + 1 >= LEVELS.length) {
          loadLevel(0, true);
        } else {
          loadLevel(state.levelIndex + 1, false);
        }
      });
      root.querySelector('#old-back-btn').addEventListener('click', () => {
        if (typeof safeApi.onFinish === 'function') {
          safeApi.onFinish({
            score: state.sessionScore,
            won: true,
            xp: 50,
          });
        } else {
          resultOverlay.hidden = true;
        }
      });

      // Render Loop (60fps)
      function render(now) {
        if (state.destroyed) return;
        const L = state.layout;
        ctx.save();
        ctx.setTransform(L.dpr, 0, 0, L.dpr, 0, 0);
        ctx.clearRect(0, 0, L.width, L.height);

        const lvl = state.level;
        const nodesPx = lvl.nodes.map(nodeToPx);

        // 1. Unclaimed edges
        ctx.lineCap = 'round';
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        for (let i = 0; i < lvl.edges.length; i++) {
          if (state.claimedSet.has(i)) continue;
          const [a, b] = lvl.edges[i];
          ctx.beginPath();
          ctx.moveTo(nodesPx[a].x, nodesPx[a].y);
          ctx.lineTo(nodesPx[b].x, nodesPx[b].y);
          ctx.stroke();
        }

        // 2. Hint edge highlight
        if (state.hintEdge !== -1 && !state.won) {
          const [a, b] = lvl.edges[state.hintEdge];
          const pulse = 0.5 + 0.5 * Math.sin(now * 0.008);
          ctx.save();
          ctx.lineWidth = 7;
          ctx.strokeStyle = 'rgba(245, 165, 36, ' + (0.45 + pulse * 0.45) + ')';
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.moveTo(nodesPx[a].x, nodesPx[a].y);
          ctx.lineTo(nodesPx[b].x, nodesPx[b].y);
          ctx.stroke();
          ctx.restore();
        }

        // 3. Reset fade animation
        if (state.resetAnimStart && now - state.resetAnimStart < 280) {
          const alpha = 1 - (now - state.resetAnimStart) / 280;
          ctx.save();
          ctx.lineWidth = 6;
          ctx.strokeStyle = 'rgba(255, 45, 149, ' + alpha * 0.65 + ')';
          state.resetEdges.forEach((ei) => {
            const [a, b] = lvl.edges[ei];
            ctx.beginPath();
            ctx.moveTo(nodesPx[a].x, nodesPx[a].y);
            ctx.lineTo(nodesPx[b].x, nodesPx[b].y);
            ctx.stroke();
          });
          ctx.restore();
        }

        // 4. Claimed edges (glowing violet -> cyan gradient)
        const winElapsed = state.won ? now - state.winAnimStart : 0;
        for (let k = 0; k < state.claimedEdges.length; k++) {
          const ei = state.claimedEdges[k];
          const [a, b] = lvl.edges[ei];
          const pA = nodesPx[a];
          const pB = nodesPx[b];
          const grad = ctx.createLinearGradient(pA.x, pA.y, pB.x, pB.y);
          grad.addColorStop(0, '#8a1cff');
          grad.addColorStop(1, '#22d3ee');

          ctx.save();
          ctx.lineWidth = 7;
          ctx.strokeStyle = grad;
          ctx.shadowColor = '#22d3ee';
          ctx.shadowBlur = state.won && winElapsed > k * 45 ? 18 : 10;
          ctx.beginPath();
          ctx.moveTo(pA.x, pA.y);
          ctx.lineTo(pB.x, pB.y);
          ctx.stroke();
          ctx.restore();
        }

        // 5. Live pointer-following stroke segment
        if (state.dragging && state.pointerPos && state.path.length > 0 && !state.won) {
          const curP = nodesPx[state.path[state.path.length - 1]];
          ctx.save();
          ctx.lineWidth = 5;
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.85)';
          ctx.shadowColor = '#22d3ee';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.moveTo(curP.x, curP.y);
          ctx.lineTo(state.pointerPos.x, state.pointerPos.y);
          ctx.stroke();
          ctx.restore();
        }

        // 6. Nodes
        const visitedNodes = new Set(state.path);
        const startNode = state.path.length > 0 ? state.path[0] : -1;
        const currentNode = state.path.length > 0 ? state.path[state.path.length - 1] : -1;
        const showOddHint = !state.won && state.path.length === 0 && lvl.oddNodes.length === 2 && now - state.lastActivity >= INACTIVITY_MS;

        for (let i = 0; i < nodesPx.length; i++) {
          const p = nodesPx[i];
          const isStart = i === startNode;
          const isCur = i === currentNode;
          const isVisited = visitedNodes.has(i);
          const isKbd = i === state.kbdNode && document.activeElement === canvas;

          // 8s inactivity pulse on odd-degree nodes
          if (showOddHint && lvl.oddNodes.includes(i)) {
            const pulse = 0.5 + 0.5 * Math.sin(now * 0.006);
            ctx.beginPath();
            ctx.arc(p.x, p.y, 13 + pulse * 6, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(18, 214, 160, ' + (0.25 + pulse * 0.55) + ')';
            ctx.lineWidth = 2.5;
            ctx.stroke();
          }

          // Current node pulsing white ring
          if (isCur && !state.won) {
            const pulse = prefersReducedMotion() ? 0.5 : 0.5 + 0.5 * Math.sin(now * 0.009);
            ctx.beginPath();
            ctx.arc(p.x, p.y, 12 + pulse * 3, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
            ctx.lineWidth = 2.5;
            ctx.stroke();
          }

          // Keyboard focus ring
          if (isKbd) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 15, 0, Math.PI * 2);
            ctx.strokeStyle = '#f5a524';
            ctx.lineWidth = 2;
            ctx.stroke();
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, 9.5, 0, Math.PI * 2);
          if (isStart) {
            ctx.fillStyle = '#12d6a0';
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = '#ffffff';
            ctx.stroke();
          } else if (isVisited) {
            ctx.fillStyle = '#22d3ee';
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = '#0b1128';
            ctx.stroke();
          } else {
            ctx.fillStyle = '#0b1128';
            ctx.fill();
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = '#8a1cff';
            ctx.stroke();
          }
        }

        // 7. Celebration particles
        for (let i = state.particles.length - 1; i >= 0; i--) {
          const pt = state.particles[i];
          pt.x += pt.vx;
          pt.y += pt.vy;
          pt.life -= 0.025;
          if (pt.life <= 0) {
            state.particles.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = pt.life;
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.restore();
        state.rafId = global.requestAnimationFrame(render);
      }

      canvas.addEventListener('pointerdown', onPointerDown);
      canvas.addEventListener('pointermove', onPointerMove);
      canvas.addEventListener('pointerup', onPointerUp);
      canvas.addEventListener('pointercancel', onPointerUp);
      canvas.addEventListener('keydown', onKeyDown);
      global.addEventListener('resize', resizeCanvas);
      global.addEventListener('orientationchange', resizeCanvas);

      state.timerId = global.setInterval(() => {
        if (state.won || !resultOverlay.hidden || !levelsOverlay.hidden) return;
        state.elapsed += 1;
        const tStr = formatTime(state.elapsed);
        timeVal.textContent = tStr;
        if (typeof safeApi.setTimer === 'function') safeApi.setTimer(tStr);
      }, 1000);

      resizeCanvas();
      loadLevel(state.levelIndex, false);
      state.rafId = global.requestAnimationFrame(render);

      instance = {
        destroy() {
          state.destroyed = true;
          if (state.rafId) global.cancelAnimationFrame(state.rafId);
          if (state.timerId) global.clearInterval(state.timerId);
          canvas.removeEventListener('pointerdown', onPointerDown);
          canvas.removeEventListener('pointermove', onPointerMove);
          canvas.removeEventListener('pointerup', onPointerUp);
          canvas.removeEventListener('pointercancel', onPointerUp);
          canvas.removeEventListener('keydown', onKeyDown);
          global.removeEventListener('resize', resizeCanvas);
          global.removeEventListener('orientationchange', resizeCanvas);
        },
      };
    },

    destroy() {
      if (instance) {
        instance.destroy();
        instance = null;
      }
    },
  };

  global.OneLineDrawGame = OneLineDrawGame;

  /* ========================================================================
     8. STANDALONE FALLBACK (When opened outside Brain Amaze)
     ======================================================================== */
  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
      const standaloneTarget = document.getElementById('one-line-draw-standalone');
      if (standaloneTarget) {
        OneLineDrawGame.mount(standaloneTarget, {
          soundEnabled: true,
          difficulty: 'Easy',
          setScore() {},
          setTimer() {},
          onFinish() {},
        });
      }
    });
  }
})(window);
