/* ==========================================================================
   Brain Amaze — Complete Vanilla JS Application
   Organized into:
   1. State & Storage (localStorage key: "brainAmaze")
   2. Web Audio Sound Engine
   3. Game Catalog & Inline SVG Illustrations
   4. Achievements & Leaderboard Data
   5. UI Rendering & Filters
   6. Game Shell & Engine
   7. All 12 Playable Games
   8. Initialization & Event Listeners
   ========================================================================== */

(function () {
  'use strict';

  /* ========================================================================
     1. STATE & STORAGE
     ======================================================================== */
  const STORAGE_KEY = 'brainAmaze';

  const AVATAR_SWATCHES = [
    { id: 'purple', glyph: '✦', color: '#8a1cff' },
    { id: 'blue', glyph: '◆', color: '#2f6bff' },
    { id: 'magenta', glyph: '◉', color: '#ff2d95' },
    { id: 'green', glyph: '○', color: '#12d6a0' },
    { id: 'amber', glyph: '✹', color: '#f5a524' },
    { id: 'indigo', glyph: '◎', color: '#5b4bff' },
  ];

  function createDefaultState() {
    return {
      profile: {
        name: 'Mind Explorer',
        avatarId: 'purple',
      },
      theme: 'dark',
      sound: true,
      xp: 0,
      gamesPlayed: 0,
      streak: 0,
      lastPlayedDate: null,
      dailyCompletedDate: null,
      highScores: {},
      winsByGame: {},
      achievements: {},
    };
  }

  function loadState() {
    const def = createDefaultState();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      return {
        ...def,
        ...parsed,
        profile: { ...def.profile, ...(parsed.profile || {}) },
        highScores: { ...(parsed.highScores || {}) },
        winsByGame: { ...(parsed.winsByGame || {}) },
        achievements: { ...(parsed.achievements || {}) },
      };
    } catch (err) {
      return def;
    }
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Gracefully ignore blocked/full localStorage
    }
  }

  let state = loadState();

  function getLocalDateKey(dateObj) {
    const d = dateObj || new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  /* ========================================================================
     2. WEB AUDIO SOUND ENGINE
     ======================================================================== */
  let audioCtx = null;
  function playTone(freq, duration, type) {
    if (!state.sound) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (err) {
      // Audio optional
    }
  }

  const sfx = {
    tap: () => playTone(520, 0.06, 'sine'),
    good: () => {
      playTone(587, 0.09, 'triangle');
      setTimeout(() => playTone(880, 0.14, 'triangle'), 70);
    },
    bad: () => playTone(190, 0.18, 'sawtooth'),
    win: () => {
      playTone(523, 0.1, 'triangle');
      setTimeout(() => playTone(659, 0.1, 'triangle'), 90);
      setTimeout(() => playTone(784, 0.2, 'triangle'), 180);
    },
  };

  /* ========================================================================
     3. GAME CATALOG & INLINE SVG ILLUSTRATIONS
     ======================================================================== */
  const GAMES = [
    {
      id: 'memory-match',
      title: 'Memory Match',
      category: 'Memory Games',
      difficulty: 'Easy',
      minutes: 2,
      description: 'Flip geometric cards and pair matching symbols using spatial recall.',
      howToPlay: 'Tap any two cards to flip them and match all 8 symbol pairs in as few moves and seconds as possible.',
      artBg: 'linear-gradient(135deg, rgba(138,28,255,0.22), rgba(91,75,255,0.12))',
      illustration: `
        <svg viewBox="0 0 220 120" fill="none">
          <g transform="translate(30 22) rotate(-10)">
            <rect width="46" height="66" rx="9" fill="#1e1b4b" stroke="#a78bfa" stroke-width="2"/>
            <path d="M23 20l3 8 8 3-8 3-3 8-3-8-8-3 8-3 3-8z" fill="#a78bfa"/>
          </g>
          <g transform="translate(86 16)">
            <rect width="48" height="68" rx="9" fill="#0f172a" stroke="#12d6a0" stroke-width="2"/>
            <path d="M15 35l6 6 12-14" stroke="#12d6a0" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
          <g transform="translate(142 22) rotate(10)">
            <rect width="46" height="66" rx="9" fill="#1e1b4b" stroke="#ff2d95" stroke-width="2"/>
            <circle cx="23" cy="33" r="10" stroke="#ff2d95" stroke-width="3.5"/>
          </g>
        </svg>`,
    },
    {
      id: 'number-genius',
      title: 'Number Genius',
      category: 'Math Games',
      difficulty: 'Medium',
      minutes: 3,
      description: 'Decode progressions, alternating differences, and numerical patterns.',
      howToPlay: 'Find the underlying rule in each number sequence and enter the missing value across 10 rounds.',
      artBg: 'linear-gradient(135deg, rgba(47,107,255,0.22), rgba(14,22,51,0.4))',
      illustration: `
        <svg viewBox="0 0 220 120" fill="none">
          <path d="M46 42 Q110 10 174 42" stroke="#22d3ee" stroke-width="2" stroke-dasharray="4 4"/>
          <rect x="24" y="44" width="38" height="38" rx="9" fill="#0e1633" stroke="#64748b" stroke-width="1.5"/>
          <rect x="70" y="44" width="38" height="38" rx="9" fill="#0e1633" stroke="#64748b" stroke-width="1.5"/>
          <rect x="116" y="44" width="38" height="38" rx="9" fill="#0e1633" stroke="#64748b" stroke-width="1.5"/>
          <rect x="162" y="44" width="38" height="38" rx="9" fill="#2f6bff" stroke="#22d3ee" stroke-width="2"/>
          <text x="43" y="69" text-anchor="middle" fill="#f4f6ff" font-family="Space Mono" font-weight="700" font-size="16">2</text>
          <text x="89" y="69" text-anchor="middle" fill="#f4f6ff" font-family="Space Mono" font-weight="700" font-size="16">6</text>
          <text x="135" y="69" text-anchor="middle" fill="#f4f6ff" font-family="Space Mono" font-weight="700" font-size="15">14</text>
          <text x="181" y="69" text-anchor="middle" fill="#ffffff" font-family="Space Mono" font-weight="700" font-size="17">?</text>
        </svg>`,
    },
    {
      id: 'pattern-master',
      title: 'Pattern Master',
      category: 'Logic Games',
      difficulty: 'Medium',
      minutes: 3,
      description: 'Complete 3×3 geometric matrices by deducing shape and rotation rules.',
      howToPlay: 'Inspect each 3×3 matrix row by row and choose the tile that completes the final cell.',
      artBg: 'linear-gradient(135deg, rgba(91,75,255,0.24), rgba(138,28,255,0.12))',
      illustration: `
        <svg viewBox="0 0 220 120" fill="none">
          <g transform="translate(65 14)">
            <rect x="0" y="0" width="26" height="26" rx="5" fill="#0e1633" stroke="#475569"/>
            <rect x="32" y="0" width="26" height="26" rx="5" fill="#0e1633" stroke="#475569"/>
            <rect x="64" y="0" width="26" height="26" rx="5" fill="#0e1633" stroke="#475569"/>
            <rect x="0" y="32" width="26" height="26" rx="5" fill="#0e1633" stroke="#475569"/>
            <rect x="32" y="32" width="26" height="26" rx="5" fill="#0e1633" stroke="#475569"/>
            <rect x="64" y="32" width="26" height="26" rx="5" fill="#0e1633" stroke="#475569"/>
            <rect x="0" y="64" width="26" height="26" rx="5" fill="#0e1633" stroke="#475569"/>
            <rect x="32" y="64" width="26" height="26" rx="5" fill="#0e1633" stroke="#475569"/>
            <rect x="64" y="64" width="26" height="26" rx="5" fill="#8a1cff" stroke="#22d3ee"/>
            <rect x="7" y="7" width="12" height="12" rx="2" fill="#ff2d95"/>
            <polygon points="45,7 52,19 38,19" fill="#12d6a0"/>
            <circle cx="77" cy="13" r="6" fill="#2f6bff"/>
            <polygon points="13,39 20,51 6,51" fill="#12d6a0"/>
            <circle cx="45" cy="45" r="6" fill="#2f6bff"/>
            <rect x="71" y="39" width="12" height="12" rx="2" fill="#ff2d95"/>
            <circle cx="13" cy="77" r="6" fill="#2f6bff"/>
            <rect x="39" y="71" width="12" height="12" rx="2" fill="#ff2d95"/>
            <text x="77" y="82" text-anchor="middle" fill="#ffffff" font-family="Space Mono" font-weight="700" font-size="14">?</text>
          </g>
        </svg>`,
    },
    {
      id: 'brain-reflex',
      title: 'Brain Reflex',
      category: 'Speed Challenges',
      difficulty: 'Easy',
      minutes: 1,
      description: 'Measure your pure visual reaction latency down to the millisecond.',
      howToPlay: 'Wait for the pad to turn green, then tap immediately across 5 attempts without jumping the gun.',
      artBg: 'linear-gradient(135deg, rgba(18,214,160,0.22), rgba(16,185,129,0.08))',
      illustration: `
        <svg viewBox="0 0 220 120" fill="none">
          <circle cx="110" cy="56" r="42" stroke="#12d6a0" stroke-opacity="0.25" stroke-width="2"/>
          <circle cx="110" cy="56" r="29" stroke="#12d6a0" stroke-opacity="0.55" stroke-width="2"/>
          <circle cx="110" cy="56" r="18" fill="#12d6a0" fill-opacity="0.2" stroke="#12d6a0" stroke-width="2"/>
          <polygon points="113,43 103,57 111,57 108,69 118,55 110,55" fill="#12d6a0"/>
          <rect x="82" y="88" width="56" height="20" rx="10" fill="#0e1633" stroke="#12d6a0"/>
          <text x="110" y="102" text-anchor="middle" fill="#12d6a0" font-family="Space Mono" font-weight="700" font-size="10">192ms</text>
        </svg>`,
    },
    {
      id: 'word-scramble',
      title: 'Word Scramble',
      category: 'Word Games',
      difficulty: 'Easy',
      minutes: 2,
      description: 'Unscramble shuffled letter tiles into valid words before the clock ticks down.',
      howToPlay: 'Tap or type the scrambled letters to spell the target word; each solved word adds bonus seconds.',
      artBg: 'linear-gradient(135deg, rgba(255,45,149,0.22), rgba(138,28,255,0.12))',
      illustration: `
        <svg viewBox="0 0 220 120" fill="none">
          <g transform="translate(22 40) rotate(-6)">
            <rect width="32" height="36" rx="7" fill="#ff2d95"/>
            <text x="16" y="24" text-anchor="middle" fill="#fff" font-family="Space Mono" font-weight="700" font-size="17">B</text>
          </g>
          <g transform="translate(58 34) rotate(5)">
            <rect width="32" height="36" rx="7" fill="#0e1633" stroke="#ff2d95" stroke-width="2"/>
            <text x="16" y="24" text-anchor="middle" fill="#fff" font-family="Space Mono" font-weight="700" font-size="17">R</text>
          </g>
          <g transform="translate(94 40) rotate(-4)">
            <rect width="32" height="36" rx="7" fill="#ff2d95"/>
            <text x="16" y="24" text-anchor="middle" fill="#fff" font-family="Space Mono" font-weight="700" font-size="17">A</text>
          </g>
          <g transform="translate(130 35) rotate(6)">
            <rect width="32" height="36" rx="7" fill="#0e1633" stroke="#ff2d95" stroke-width="2"/>
            <text x="16" y="24" text-anchor="middle" fill="#fff" font-family="Space Mono" font-weight="700" font-size="17">I</text>
          </g>
          <g transform="translate(166 40) rotate(-5)">
            <rect width="32" height="36" rx="7" fill="#ff2d95"/>
            <text x="16" y="24" text-anchor="middle" fill="#fff" font-family="Space Mono" font-weight="700" font-size="17">N</text>
          </g>
        </svg>`,
    },
    {
      id: 'logic-challenge',
      title: 'Logic Challenge',
      category: 'Logic Games',
      difficulty: 'Hard',
      minutes: 4,
      description: 'Tackle deductive reasoning riddles, syllogisms, and truth-teller puzzles.',
      howToPlay: 'Read each deduction puzzle carefully and select the only logically valid conclusion across 6 rounds.',
      artBg: 'linear-gradient(135deg, rgba(138,28,255,0.22), rgba(47,107,255,0.12))',
      illustration: `
        <svg viewBox="0 0 220 120" fill="none">
          <rect x="26" y="24" width="58" height="28" rx="8" fill="#0e1633" stroke="#a78bfa" stroke-width="1.8"/>
          <text x="55" y="43" text-anchor="middle" fill="#f4f6ff" font-family="Space Mono" font-weight="700" font-size="12">P → Q</text>
          <line x1="84" y1="38" x2="132" y2="38" stroke="#a78bfa" stroke-width="2"/>
          <rect x="132" y="24" width="58" height="28" rx="8" fill="#0e1633" stroke="#a78bfa" stroke-width="1.8"/>
          <text x="161" y="43" text-anchor="middle" fill="#f4f6ff" font-family="Space Mono" font-weight="700" font-size="12">Q → R</text>
          <line x1="110" y1="38" x2="110" y2="72" stroke="#12d6a0" stroke-width="2"/>
          <rect x="74" y="72" width="72" height="26" rx="13" fill="#12d6a0" fill-opacity="0.2" stroke="#12d6a0" stroke-width="1.8"/>
          <text x="110" y="89" text-anchor="middle" fill="#12d6a0" font-family="Space Mono" font-weight="700" font-size="11">TRUE</text>
        </svg>`,
    },
    {
      id: 'sudoku-master',
      title: 'Sudoku Master',
      category: 'Logic Games',
      difficulty: 'Medium',
      minutes: 5,
      description: 'Fill the classic 9×9 grid so every row, column, and 3×3 box holds 1–9.',
      howToPlay: 'Select a cell and enter 1–9; use Notes mode, Undo, or up to 3 Hints to complete the 9×9 puzzle.',
      artBg: 'linear-gradient(135deg, rgba(47,107,255,0.24), rgba(34,211,238,0.1))',
      illustration: `
        <svg viewBox="0 0 220 120" fill="none">
          <g transform="translate(65 15)">
            <rect width="90" height="90" rx="8" fill="#0e1633" stroke="#60a5fa" stroke-width="2"/>
            <line x1="30" y1="0" x2="30" y2="90" stroke="#334155" stroke-width="1.5"/>
            <line x1="60" y1="0" x2="60" y2="90" stroke="#334155" stroke-width="1.5"/>
            <line x1="0" y1="30" x2="90" y2="30" stroke="#334155" stroke-width="1.5"/>
            <line x1="0" y1="60" x2="90" y2="60" stroke="#334155" stroke-width="1.5"/>
            <rect x="31" y="31" width="28" height="28" fill="#2f6bff"/>
            <text x="15" y="21" text-anchor="middle" fill="#9aa4c7" font-family="Space Mono" font-size="14">4</text>
            <text x="75" y="21" text-anchor="middle" fill="#9aa4c7" font-family="Space Mono" font-size="14">9</text>
            <text x="45" y="51" text-anchor="middle" fill="#ffffff" font-family="Space Mono" font-weight="700" font-size="16">7</text>
            <text x="15" y="81" text-anchor="middle" fill="#9aa4c7" font-family="Space Mono" font-size="14">2</text>
            <text x="75" y="81" text-anchor="middle" fill="#9aa4c7" font-family="Space Mono" font-size="14">5</text>
          </g>
        </svg>`,
    },
    {
      id: 'color-confusion',
      title: 'Color Confusion',
      category: 'Speed Challenges',
      difficulty: 'Medium',
      minutes: 1,
      description: 'Beat the Stroop effect by separating ink color from written color words.',
      howToPlay: 'Ignore what the word says and tap the color of the INK it is drawn in before 60 seconds expire.',
      artBg: 'linear-gradient(135deg, rgba(255,77,109,0.22), rgba(255,45,149,0.12))',
      illustration: `
        <svg viewBox="0 0 220 120" fill="none">
          <rect x="52" y="20" width="116" height="44" rx="10" fill="#0e1633" stroke="#ff2d95" stroke-width="2"/>
          <text x="110" y="49" text-anchor="middle" fill="#22d3ee" font-family="Outfit" font-weight="700" font-size="22">BLUE</text>
          <circle cx="80" cy="88" r="10" fill="#ff2d95"/>
          <circle cx="110" cy="88" r="10" fill="#22d3ee"/>
          <circle cx="140" cy="88" r="10" fill="#12d6a0"/>
        </svg>`,
    },
    {
      id: 'quick-math',
      title: 'Quick Math',
      category: 'Math Games',
      difficulty: 'Easy',
      minutes: 1,
      description: 'Solve rapid-fire arithmetic expressions under a high-tempo 45s timer.',
      howToPlay: 'Pick the correct answer as fast as possible to build your streak multiplier within 45 seconds.',
      artBg: 'linear-gradient(135deg, rgba(245,165,36,0.22), rgba(255,77,109,0.08))',
      illustration: `
        <svg viewBox="0 0 220 120" fill="none">
          <rect x="34" y="18" width="152" height="40" rx="10" fill="#0e1633" stroke="#f5a524" stroke-width="1.8"/>
          <text x="110" y="44" text-anchor="middle" fill="#f4f6ff" font-family="Space Mono" font-weight="700" font-size="16">18 × 4 = ?</text>
          <rect x="52" y="72" width="52" height="28" rx="8" fill="#12d6a0" fill-opacity="0.22" stroke="#12d6a0"/>
          <text x="78" y="91" text-anchor="middle" fill="#12d6a0" font-family="Space Mono" font-weight="700" font-size="14">72</text>
          <rect x="116" y="72" width="52" height="28" rx="8" fill="#0e1633" stroke="#64748b"/>
          <text x="142" y="91" text-anchor="middle" fill="#9aa4c7" font-family="Space Mono" font-weight="700" font-size="14">68</text>
        </svg>`,
    },
    {
      id: 'find-odd-one',
      title: 'Find the Odd One',
      category: 'Visual Puzzles',
      difficulty: 'Easy',
      minutes: 2,
      description: 'Spot the single outlier tile hiding inside a dense grid of look-alike glyphs.',
      howToPlay: 'Tap the single unique glyph in each expanding grid; you have 3 lives and a 2-minute cap.',
      artBg: 'linear-gradient(135deg, rgba(34,211,238,0.2), rgba(18,214,160,0.1))',
      illustration: `
        <svg viewBox="0 0 220 120" fill="none">
          <g transform="translate(68 18)">
            <circle cx="14" cy="14" r="9" fill="#22d3ee"/>
            <circle cx="42" cy="14" r="9" fill="#22d3ee"/>
            <circle cx="70" cy="14" r="9" fill="#22d3ee"/>
            <circle cx="14" cy="42" r="9" fill="#22d3ee"/>
            <polygon points="42,32 52,51 32,51" fill="#ff2d95"/>
            <circle cx="70" cy="42" r="9" fill="#22d3ee"/>
            <circle cx="14" cy="70" r="9" fill="#22d3ee"/>
            <circle cx="42" cy="70" r="9" fill="#22d3ee"/>
            <circle cx="70" cy="70" r="9" fill="#22d3ee"/>
          </g>
        </svg>`,
    },
    {
      id: 'sequence-master',
      title: 'Sequence Master',
      category: 'Memory Games',
      difficulty: 'Medium',
      minutes: 2,
      description: 'Watch the illuminated pad sequence and replay it in exact order.',
      howToPlay: 'Observe the glowing pads and repeat the exact sequence; each round adds one more step.',
      artBg: 'linear-gradient(135deg, rgba(138,28,255,0.22), rgba(255,45,149,0.12))',
      illustration: `
        <svg viewBox="0 0 220 120" fill="none">
          <g transform="translate(68 16)">
            <rect x="0" y="0" width="38" height="38" rx="9" fill="#8a1cff"/>
            <rect x="46" y="0" width="38" height="38" rx="9" fill="#2f6bff"/>
            <rect x="0" y="46" width="38" height="38" rx="9" fill="#12d6a0"/>
            <rect x="46" y="46" width="38" height="38" rx="9" fill="#ff2d95"/>
          </g>
        </svg>`,
    },
    {
      id: 'visual-puzzle',
      title: 'Visual Puzzle',
      category: 'Visual Puzzles',
      difficulty: 'Hard',
      minutes: 3,
      description: 'Test mental rotation, mirror symmetry, and 3D block counting skills.',
      howToPlay: 'Solve 10 spatial challenges mixing rotated shapes, mirror reflections, and 3D block counts.',
      artBg: 'linear-gradient(135deg, rgba(138,28,255,0.22), rgba(34,211,238,0.14))',
      illustration: `
        <svg viewBox="0 0 220 120" fill="none">
          <g transform="translate(65 14)">
            <polygon points="45,8 84,30 45,52 6,30" fill="#22d3ee"/>
            <polygon points="6,30 45,52 45,92 6,70" fill="#2f6bff"/>
            <polygon points="84,30 45,52 45,92 84,70" fill="#12d6a0"/>
          </g>
        </svg>`,
    },
    {
      id: 'one-line-draw',
      title: 'One Line Draw',
      category: 'Logic Games',
      difficulty: 'Easy',
      minutes: 3,
      description: 'Trace the whole shape in a single unbroken stroke without retracing a line.',
      howToPlay: 'Drag from a dot along every line once. Don\'t lift your finger or reuse a line.',
      artBg: 'linear-gradient(135deg, rgba(15,118,110,0.26), rgba(138,28,255,0.22))',
      illustration: (window.OneLineDrawGame && window.OneLineDrawGame.cardIllustration) || '',
    },
  ];

  /* ========================================================================
     4. ACHIEVEMENTS DATA
     ======================================================================== */
  const ACHIEVEMENTS = [
    { id: 'first-victory', title: 'First Victory', desc: 'Win your very first game in Brain Amaze.', goal: 1 },
    { id: 'memory-master', title: 'Memory Master', desc: 'Win 3 Memory Games (Memory Match or Sequence Master).', goal: 3 },
    { id: 'speed-demon', title: 'Speed Demon', desc: 'Win 3 Speed Challenges (Brain Reflex or Color Confusion).', goal: 3 },
    { id: 'puzzle-genius', title: 'Puzzle Genius', desc: 'Win 4 Logic Games or Visual Puzzles.', goal: 4 },
    { id: 'seven-day-streak', title: 'Seven-Day Streak', desc: 'Train your mind on 7 consecutive days.', goal: 7 },
    { id: 'math-prodigy', title: 'Math Prodigy', desc: 'Win 3 Math Games (Number Genius or Quick Math).', goal: 3 },
    { id: 'wordsmith', title: 'Wordsmith', desc: 'Win 3 rounds of Word Scramble.', goal: 3 },
    { id: 'daily-champion', title: 'Daily Champion', desc: 'Complete a featured Daily Brain Challenge.', goal: 1 },
  ];

  /* ========================================================================
     5. UI RENDERING & FILTERS
     ======================================================================== */
  const filters = {
    search: '',
    difficulty: 'All',
    category: 'All Games',
    group: null,
  };

  function getDailyGame() {
    const now = new Date();
    const dayNumber = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
    return GAMES[dayNumber % GAMES.length];
  }

  function applyTheme(theme) {
    state.theme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', state.theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', state.theme === 'light' ? '#f5f6ff' : '#050816');

    const heroLabel = document.getElementById('hero-theme-label');
    const heroIcon = document.getElementById('hero-theme-icon');
    const footerBtn = document.getElementById('footer-theme-toggle');
    const modalVal = document.getElementById('modal-theme-val');
    const modalIcon = document.getElementById('modal-theme-icon');

    const isLight = state.theme === 'light';
    if (heroLabel) heroLabel.textContent = isLight ? 'Dark Mode' : 'Light Mode';
    if (heroIcon) {
      heroIcon.innerHTML = isLight
        ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'
        : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
    }
    if (footerBtn) footerBtn.textContent = isLight ? 'Switch to Dark Theme' : 'Switch to Light Theme';
    if (modalVal) modalVal.textContent = isLight ? 'Light' : 'Dark';
    if (modalIcon) modalIcon.textContent = isLight ? '☀️' : '🌙';
  }

  function getSwatch(id) {
    return AVATAR_SWATCHES.find((s) => s.id === id) || AVATAR_SWATCHES[0];
  }

  function getPersonalBestOverall() {
    const scores = Object.values(state.highScores || {});
    return scores.length ? Math.max(...scores) : 0;
  }

  function renderProfileHeaderAndStats() {
    const swatch = getSwatch(state.profile.avatarId);
    const navAvatar = document.getElementById('nav-avatar');
    const navName = document.getElementById('nav-name');
    const navXp = document.getElementById('nav-xp');
    if (navAvatar) {
      navAvatar.textContent = swatch.glyph;
      navAvatar.style.background = swatch.color;
    }
    if (navName) navName.textContent = state.profile.name || 'Mind Explorer';
    if (navXp) navXp.textContent = `${state.xp.toLocaleString()} XP`;

    document.getElementById('stat-games').textContent = state.gamesPlayed.toLocaleString();
    document.getElementById('stat-xp').textContent = state.xp.toLocaleString();
    document.getElementById('stat-streak').textContent = `${state.streak} ${state.streak === 1 ? 'Day' : 'Days'}`;
    document.getElementById('stat-best').textContent = getPersonalBestOverall().toLocaleString();
  }

  function renderDailyBanner() {
    const g = getDailyGame();
    document.getElementById('daily-difficulty').textContent = `Difficulty: ${g.difficulty}`;
    document.getElementById('daily-title').textContent = `Daily Focus: ${g.title}`;
    document.getElementById('daily-desc').textContent =
      `${g.description} Complete today's featured run to claim your bonus XP and keep your daily training streak alive.`;

    const btn = document.getElementById('daily-start-btn');
    const claimed = state.dailyCompletedDate === getLocalDateKey();
    btn.textContent = claimed ? 'Play Daily Again ✦' : 'Start Challenge ✦';
  }

  function updateCountdown() {
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
    const diff = Math.max(0, Math.floor((midnight - now) / 1000));
    const h = String(Math.floor(diff / 3600)).padStart(2, '0');
    const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
    const s = String(diff % 60).padStart(2, '0');
    document.getElementById('daily-countdown').textContent = `${h}:${m}:${s}`;
  }

  function createGameCardHTML(game) {
    const best = state.highScores[game.id];
    const bestDisplay = best !== undefined && best > 0 ? best.toLocaleString() : 'Not played';
    return `
      <article class="game-card">
        <div class="game-art" style="background:${game.artBg}">
          ${game.illustration}
        </div>
        <div class="game-card-body">
          <div class="game-meta-row">
            <span>${game.category}</span>
            <span>${game.difficulty} · ${game.minutes} min</span>
          </div>
          <h3 class="game-card-title">${game.title}</h3>
          <p class="game-card-desc">${game.description}</p>
          <div class="game-card-footer">
            <div>
              <div class="best-score-label">Best Score</div>
              <div class="best-score-val mono">${bestDisplay}</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm play-game-btn" data-game-id="${game.id}">
              ▶ Play Now
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function renderTrending() {
    const track = document.getElementById('trending-track');
    track.innerHTML = GAMES.slice(0, 6).map(createGameCardHTML).join('');
  }

  function renderArcade() {
    const grid = document.getElementById('arcade-grid');
    const empty = document.getElementById('arcade-empty');
    const q = filters.search.trim().toLowerCase();

    const filtered = GAMES.filter((g) => {
      if (filters.difficulty !== 'All' && g.difficulty !== filters.difficulty) return false;
      if (filters.group) {
        if (filters.group === 'memory' && g.category !== 'Memory Games') return false;
        if (filters.group === 'logic-math' && !['Logic Games', 'Math Games'].includes(g.category)) return false;
        if (filters.group === 'speed-word-visual' && !['Speed Challenges', 'Word Games', 'Visual Puzzles'].includes(g.category)) return false;
      } else if (filters.category !== 'All Games' && g.category !== filters.category) {
        return false;
      }
      if (q) {
        const hay = `${g.title} ${g.category} ${g.description} ${g.difficulty}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      grid.innerHTML = '';
      empty.hidden = false;
    } else {
      empty.hidden = true;
      grid.innerHTML = filtered.map(createGameCardHTML).join('');
    }
  }

  function getAchievementProgress(achId) {
    const w = state.winsByGame || {};
    const totalWins = Object.values(w).reduce((a, b) => a + b, 0);
    switch (achId) {
      case 'first-victory': return Math.min(1, totalWins);
      case 'memory-master': return Math.min(3, (w['memory-match'] || 0) + (w['sequence-master'] || 0));
      case 'speed-demon': return Math.min(3, (w['brain-reflex'] || 0) + (w['color-confusion'] || 0));
      case 'puzzle-genius':
        return Math.min(4, (w['pattern-master'] || 0) + (w['logic-challenge'] || 0) + (w['sudoku-master'] || 0) + (w['find-odd-one'] || 0) + (w['visual-puzzle'] || 0) + (w['one-line-draw'] || 0));
      case 'seven-day-streak': return Math.min(7, state.streak || 0);
      case 'math-prodigy': return Math.min(3, (w['number-genius'] || 0) + (w['quick-math'] || 0));
      case 'wordsmith': return Math.min(3, w['word-scramble'] || 0);
      case 'daily-champion': return state.achievements['daily-champion'] ? 1 : 0;
      default: return 0;
    }
  }

  function checkAndUnlockAchievements() {
    let unlockedNow = [];
    ACHIEVEMENTS.forEach((ach) => {
      const prog = getAchievementProgress(ach.id);
      if (prog >= ach.goal && !state.achievements[ach.id]) {
        state.achievements[ach.id] = true;
        unlockedNow.push(ach.title);
      }
    });
    unlockedNow.forEach((title) => showToast(`Achievement unlocked: ${title}`));
  }

  function renderAchievements() {
    const grid = document.getElementById('achievements-grid');
    let unlockedCount = 0;

    grid.innerHTML = ACHIEVEMENTS.map((ach) => {
      const prog = getAchievementProgress(ach.id);
      const unlocked = Boolean(state.achievements[ach.id]) || prog >= ach.goal;
      if (unlocked) unlockedCount++;
      const pct = Math.min(100, Math.round((prog / ach.goal) * 100));

      return `
        <article class="ach-card ${unlocked ? 'is-unlocked' : 'is-locked'}">
          <div class="ach-top">
            <span class="ach-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="8" r="6"/>
                <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/>
              </svg>
            </span>
            <span class="ach-status">${unlocked ? '✓ Unlocked' : '🔒 Locked'}</span>
          </div>
          <h3 class="ach-title">${ach.title}</h3>
          <p class="ach-desc">${ach.desc}</p>
          <div class="ach-progress-row">
            <div class="ach-bar"><div class="ach-bar-fill" style="width:${pct}%"></div></div>
            <span class="ach-progress-text mono">${prog} / ${ach.goal}</span>
          </div>
        </article>
      `;
    }).join('');

    document.getElementById('achievements-count').textContent = `${unlockedCount} / ${ACHIEVEMENTS.length} Unlocked`;
  }

  function showToast(msg) {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3600);
  }

  function renderAll() {
    renderProfileHeaderAndStats();
    renderDailyBanner();
    renderTrending();
    renderArcade();
    renderAchievements();
  }

  /* ========================================================================
     6. GAME SHELL & ENGINE
     ======================================================================== */
  const shellEl = document.getElementById('game-shell');
  const boardEl = document.getElementById('game-board');
  const scoreEl = document.getElementById('shell-score');
  const timerEl = document.getElementById('shell-timer');
  const pauseOverlay = document.getElementById('shell-pause-overlay');
  const resultOverlay = document.getElementById('shell-result-overlay');
  const pauseBtn = document.getElementById('shell-pause-btn');

  let activeSession = null;

  function formatMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = String(Math.floor(s / 60)).padStart(2, '0');
    const r = String(s % 60).padStart(2, '0');
    return `${m}:${r}`;
  }

  function startGame(gameId, isDailyRun) {
    const game = GAMES.find((g) => g.id === gameId);
    if (!game) return;

    cleanupActiveSession();

    activeSession = {
      game,
      isDailyRun: Boolean(isDailyRun),
      score: 0,
      elapsed: 0,
      countdown: null,
      paused: false,
      ended: false,
      intervalId: null,
      cleanupFns: [],
    };

    document.getElementById('shell-game-title').textContent = game.title;
    document.getElementById('shell-how-tooltip').textContent = game.howToPlay;
    document.getElementById('shell-how-tooltip').hidden = true;
    document.getElementById('shell-how-btn').setAttribute('aria-expanded', 'false');
    scoreEl.textContent = '0';
    timerEl.textContent = '00:00';
    pauseBtn.textContent = 'Pause';
    pauseOverlay.hidden = true;
    resultOverlay.hidden = true;
    shellEl.hidden = false;
    document.body.style.overflow = 'hidden';

    const ctx = {
      board: boardEl,
      setScore: (val) => {
        if (!activeSession) return;
        activeSession.score = Math.max(0, Math.round(val));
        scoreEl.textContent = activeSession.score.toLocaleString();
      },
      addScore: (delta) => {
        if (!activeSession) return;
        activeSession.score = Math.max(0, Math.round(activeSession.score + delta));
        scoreEl.textContent = activeSession.score.toLocaleString();
      },
      getScore: () => (activeSession ? activeSession.score : 0),
      getElapsed: () => (activeSession ? activeSession.elapsed : 0),
      setCountdown: (seconds, onExpire) => {
        if (!activeSession) return;
        activeSession.countdown = seconds;
        activeSession.onExpire = onExpire;
        timerEl.textContent = formatMMSS(seconds);
      },
      addTime: (seconds) => {
        if (!activeSession || activeSession.countdown === null) return;
        activeSession.countdown = Math.max(0, activeSession.countdown + seconds);
        timerEl.textContent = formatMMSS(activeSession.countdown);
      },
      isPaused: () => (activeSession ? activeSession.paused : false),
      onCleanup: (fn) => {
        if (activeSession) activeSession.cleanupFns.push(fn);
      },
      finish: (finalScore, won) => finishGame(finalScore, won),
    };

    activeSession.intervalId = window.setInterval(() => {
      if (!activeSession || activeSession.paused || activeSession.ended) return;
      activeSession.elapsed += 1;
      if (activeSession.countdown !== null) {
        activeSession.countdown -= 1;
        timerEl.textContent = formatMMSS(activeSession.countdown);
        if (activeSession.countdown <= 0 && activeSession.onExpire) {
          activeSession.onExpire();
        }
      } else {
        timerEl.textContent = formatMMSS(activeSession.elapsed);
      }
    }, 1000);

    const launcher = GAME_LAUNCHERS[game.id];
    if (launcher) launcher(ctx);
  }

  function cleanupActiveSession() {
    if (!activeSession) return;
    if (activeSession.intervalId) clearInterval(activeSession.intervalId);
    activeSession.cleanupFns.forEach((fn) => {
      try { fn(); } catch (e) {}
    });
    activeSession = null;
  }

  function closeGameShell() {
    cleanupActiveSession();
    shellEl.hidden = true;
    document.body.style.overflow = '';
    boardEl.innerHTML = '';
  }

  function togglePause() {
    if (!activeSession || activeSession.ended) return;
    activeSession.paused = !activeSession.paused;
    pauseOverlay.hidden = !activeSession.paused;
    pauseBtn.textContent = activeSession.paused ? 'Resume' : 'Pause';
  }

  function finishGame(finalScore, won) {
    if (!activeSession || activeSession.ended) return;
    activeSession.ended = true;
    if (activeSession.intervalId) clearInterval(activeSession.intervalId);

    const game = activeSession.game;
    const cleanScore = Math.max(0, Math.round(finalScore));
    scoreEl.textContent = cleanScore.toLocaleString();

    const prevBest = state.highScores[game.id] || 0;
    const isNewBest = cleanScore > 0 && cleanScore > prevBest;
    if (isNewBest) {
      state.highScores[game.id] = cleanScore;
    }

    const baseXP = game.difficulty === 'Hard' ? 150 : game.difficulty === 'Medium' ? 100 : 50;
    let earnedXP = won ? baseXP + Math.min(100, Math.floor(cleanScore / 20)) : Math.min(25, Math.floor(cleanScore / 40));

    // Daily bonus +250 XP once per day
    const todayKey = getLocalDateKey();
    const isDaily = activeSession.isDailyRun || game.id === getDailyGame().id;
    if (won && isDaily && state.dailyCompletedDate !== todayKey) {
      state.dailyCompletedDate = todayKey;
      state.achievements['daily-champion'] = true;
      earnedXP += 250;
    }

    // Streak update on any completed game
    if (state.lastPlayedDate !== todayKey) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yKey = getLocalDateKey(yesterday);
      state.streak = state.lastPlayedDate === yKey ? state.streak + 1 : 1;
      state.lastPlayedDate = todayKey;
    }

    state.gamesPlayed += 1;
    state.xp += earnedXP;
    if (won) {
      state.winsByGame[game.id] = (state.winsByGame[game.id] || 0) + 1;
      sfx.win();
    } else {
      sfx.bad();
    }

    checkAndUnlockAchievements();
    saveState();
    renderAll();

    document.getElementById('result-badge').textContent = won ? 'Victory!' : 'Run Complete';
    document.getElementById('result-heading').textContent = won ? `${game.title} Cleared!` : 'Good Effort — Try Again!';
    document.getElementById('result-new-best').hidden = !isNewBest;
    document.getElementById('result-score').textContent = cleanScore.toLocaleString();
    document.getElementById('result-xp').textContent = `+${earnedXP} XP`;
    resultOverlay.hidden = false;
  }

  /* ========================================================================
     7. ALL 12 PLAYABLE GAMES
     ======================================================================== */
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  const GAME_LAUNCHERS = {
    /* 1. Memory Match */
    'memory-match': (ctx) => {
      const symbols = ['✦', '◆', '▲', '●', '★', '⬡', '❖', '✿'];
      const deck = shuffle([...symbols, ...symbols]);
      let flipped = [];
      let matched = 0;
      let moves = 0;
      let locked = false;

      ctx.board.innerHTML = `
        <div class="game-header-info">
          <span>Match all 8 pairs</span>
          <span id="mem-moves" class="mono">Moves: 0</span>
        </div>
        <div class="memory-grid" id="mem-grid"></div>
      `;
      const grid = ctx.board.querySelector('#mem-grid');
      const movesEl = ctx.board.querySelector('#mem-moves');

      deck.forEach((sym, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mem-card';
        btn.setAttribute('aria-label', `Card ${idx + 1}`);
        btn.textContent = '?';
        btn.addEventListener('click', () => {
          if (ctx.isPaused() || locked || btn.classList.contains('is-flipped') || btn.classList.contains('is-matched')) return;
          sfx.tap();
          btn.classList.add('is-flipped');
          btn.textContent = sym;
          flipped.push({ btn, sym });
          if (flipped.length === 2) {
            moves += 1;
            movesEl.textContent = `Moves: ${moves}`;
            locked = true;
            const [a, b] = flipped;
            if (a.sym === b.sym) {
              sfx.good();
              a.btn.classList.add('is-matched');
              b.btn.classList.add('is-matched');
              matched += 1;
              ctx.addScore(150);
              flipped = [];
              locked = false;
              if (matched === symbols.length) {
                const timeBonus = Math.max(0, 300 - ctx.getElapsed() * 3);
                const moveBonus = Math.max(0, 300 - moves * 10);
                ctx.finish(ctx.getScore() + timeBonus + moveBonus, true);
              }
            } else {
              setTimeout(() => {
                a.btn.classList.remove('is-flipped');
                b.btn.classList.remove('is-flipped');
                a.btn.textContent = '?';
                b.btn.textContent = '?';
                flipped = [];
                locked = false;
              }, 600);
            }
          }
        });
        grid.appendChild(btn);
      });
    },

    /* 2. Number Genius */
    'number-genius': (ctx) => {
      let round = 1;
      const maxRounds = 10;
      let correctCount = 0;

      function genSeq(r) {
        const type = r % 4;
        let seq = [];
        if (type === 0) {
          const start = 2 + Math.floor(Math.random() * 10);
          const diff = 3 + r;
          for (let i = 0; i < 5; i++) seq.push(start + i * diff);
        } else if (type === 1) {
          const start = 1 + Math.floor(Math.random() * 4);
          const ratio = r > 5 ? 3 : 2;
          for (let i = 0; i < 5; i++) seq.push(start * Math.pow(ratio, i));
        } else if (type === 2) {
          let val = 3 + Math.floor(Math.random() * 6);
          seq.push(val);
          for (let i = 1; i < 5; i++) {
            val += i % 2 === 1 ? 3 + r : 1 + Math.floor(r / 2);
            seq.push(val);
          }
        } else {
          const offset = 1 + Math.floor(Math.random() * 5);
          for (let i = 0; i < 5; i++) seq.push((i + offset) * (i + offset));
        }
        const missingIdx = 1 + Math.floor(Math.random() * 4);
        const answer = seq[missingIdx];
        return { seq, missingIdx, answer };
      }

      function renderRound() {
        const { seq, missingIdx, answer } = genSeq(round);
        ctx.board.innerHTML = `
          <div class="game-header-info">
            <span>Round ${round} / ${maxRounds}</span>
            <span class="mono">Correct: ${correctCount}</span>
          </div>
          <div class="seq-row">
            ${seq.map((n, i) => `<div class="seq-tile ${i === missingIdx ? 'is-missing' : ''}">${i === missingIdx ? '?' : n}</div>`).join('')}
          </div>
          <form id="ng-form" style="display:flex;gap:10px;justify-content:center;max-width:340px;margin:0 auto;">
            <input type="number" id="ng-input" class="field-input mono" style="flex:1;text-align:center;" placeholder="Answer" required />
            <button type="submit" class="btn btn-primary">Submit</button>
          </form>
        `;
        const input = ctx.board.querySelector('#ng-input');
        input.focus();
        ctx.board.querySelector('#ng-form').addEventListener('submit', (e) => {
          e.preventDefault();
          if (ctx.isPaused()) return;
          const val = Number(input.value);
          if (val === answer) {
            sfx.good();
            correctCount += 1;
            ctx.addScore(120 + round * 15);
          } else {
            sfx.bad();
          }
          if (round >= maxRounds) {
            ctx.finish(ctx.getScore(), correctCount >= 6);
          } else {
            round += 1;
            renderRound();
          }
        });
      }
      renderRound();
    },

    /* 3. Pattern Master */
    'pattern-master': (ctx) => {
      let round = 1;
      const maxRounds = 8;
      let correct = 0;
      const shapes = ['circle', 'square', 'triangle'];
      const colors = ['#ff2d95', '#12d6a0', '#2f6bff', '#f5a524'];

      function cellSVG(shape, color, rot) {
        const g =
          shape === 'circle'
            ? `<circle cx="24" cy="24" r="10" fill="${color}"/>`
            : shape === 'square'
            ? `<rect x="14" y="14" width="20" height="20" rx="3" fill="${color}"/>`
            : `<polygon points="24,11 36,35 12,35" fill="${color}"/>`;
        return `<svg width="48" height="48" viewBox="0 0 48 48"><g transform="rotate(${rot} 24 24)">${g}</g></svg>`;
      }

      function renderRound() {
        const sShift = shuffle(shapes);
        const cShift = shuffle(colors);
        const cells = [];
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) {
            const shape = sShift[(r + c) % 3];
            const color = cShift[(r + c) % 3];
            const rot = ((r + c) * 90) % 360;
            cells.push({ shape, color, rot });
          }
        }
        const answer = cells[8];
        const opts = [answer];
        while (opts.length < 6) {
          const cand = {
            shape: shapes[Math.floor(Math.random() * shapes.length)],
            color: colors[Math.floor(Math.random() * colors.length)],
            rot: (Math.floor(Math.random() * 4) * 90) % 360,
          };
          if (!opts.some((o) => o.shape === cand.shape && o.color === cand.color && o.rot === cand.rot)) {
            opts.push(cand);
          }
        }
        const mixedOpts = shuffle(opts);

        ctx.board.innerHTML = `
          <div class="game-header-info">
            <span>Matrix ${round} / ${maxRounds}</span>
            <span class="mono">Solved: ${correct}</span>
          </div>
          <div class="matrix-3x3">
            ${cells
              .map((cell, idx) =>
                idx === 8
                  ? `<div class="matrix-cell mono" style="border-color:var(--cyan);color:var(--cyan);font-size:20px;">?</div>`
                  : `<div class="matrix-cell">${cellSVG(cell.shape, cell.color, cell.rot)}</div>`
              )
              .join('')}
          </div>
          <div class="options-grid options-grid-3">
            ${mixedOpts
              .map(
                (o, i) => `<button type="button" class="option-btn pm-opt" data-idx="${i}" style="display:flex;justify-content:center;">${cellSVG(o.shape, o.color, o.rot)}</button>`
              )
              .join('')}
          </div>
        `;

        ctx.board.querySelectorAll('.pm-opt').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (ctx.isPaused()) return;
            const chosen = mixedOpts[Number(btn.dataset.idx)];
            if (chosen.shape === answer.shape && chosen.color === answer.color && chosen.rot === answer.rot) {
              sfx.good();
              correct += 1;
              ctx.addScore(140);
            } else {
              sfx.bad();
            }
            if (round >= maxRounds) {
              ctx.finish(ctx.getScore(), correct >= 5);
            } else {
              round += 1;
              renderRound();
            }
          });
        });
      }
      renderRound();
    },

    /* 4. Brain Reflex */
    'brain-reflex': (ctx) => {
      let attempt = 0;
      const maxAttempts = 5;
      const times = [];
      let stateMode = 'waiting'; // waiting | ready | early
      let readyAt = 0;
      let timeoutId = null;

      ctx.onCleanup(() => {
        if (timeoutId) clearTimeout(timeoutId);
      });

      function nextAttempt() {
        attempt += 1;
        stateMode = 'waiting';
        renderPad('Wait for Green...', 'Tap as soon as the pad turns green.');
        const delay = 1500 + Math.random() * 3500;
        timeoutId = setTimeout(() => {
          if (ctx.isPaused()) {
            nextAttempt();
            return;
          }
          stateMode = 'ready';
          readyAt = performance.now();
          renderPad('TAP NOW!', 'Go!');
        }, delay);
      }

      function renderPad(headline, sub) {
        const avg = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0;
        ctx.board.innerHTML = `
          <div class="game-header-info">
            <span>Attempt ${Math.min(attempt, maxAttempts)} / ${maxAttempts}</span>
            <span class="mono">Avg: ${avg ? avg + ' ms' : '—'}</span>
          </div>
          <button type="button" id="reflex-pad" class="reflex-pad ${stateMode === 'ready' ? 'is-ready' : stateMode === 'early' ? 'is-early' : ''}">
            <span>${headline}</span>
            <span style="font-size:14px;font-weight:400;opacity:0.85;">${sub}</span>
          </button>
        `;
        ctx.board.querySelector('#reflex-pad').addEventListener('click', () => {
          if (ctx.isPaused()) return;
          if (stateMode === 'waiting') {
            if (timeoutId) clearTimeout(timeoutId);
            sfx.bad();
            stateMode = 'early';
            times.push(650); // Early tap penalty
            renderPad('Too Early! (+650ms penalty)', 'Tap to continue');
            setTimeout(() => {
              if (attempt >= maxAttempts) finishReflex();
              else nextAttempt();
            }, 900);
          } else if (stateMode === 'ready') {
            const ms = Math.max(80, Math.round(performance.now() - readyAt));
            sfx.good();
            times.push(ms);
            const avgNow = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
            ctx.setScore(avgNow);
            if (attempt >= maxAttempts) {
              finishReflex();
            } else {
              nextAttempt();
            }
          }
        });
      }

      function finishReflex() {
        const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
        // Score is average ms (lower is better), win if under 450ms
        ctx.finish(avg, avg <= 450);
      }

      nextAttempt();
    },

    /* 5. Word Scramble (120+ built-in words) */
    'word-scramble': (ctx) => {
      const WORDS = [
        'BRAIN','LOGIC','FOCUS','SPARK','PUZZLE','MEMORY','NEURON','SYNAPSE','CIPHER','MATRIX',
        'VECTOR','QUARTZ','PRISM','ORBIT','GALAXY','ZENITH','APEX','VERTEX','BINARY','CODEC',
        'PYTHON','SYNTAX','MODULE','SIGNAL','STREAM','BEACON','RADIUS','SPHERE','CUBIC','PRIMAL',
        'NUMBER','FACTOR','PRIME','DIVIDE','MULTI','SUMMIT','RIDDLE','SOLVER','CLEVER','BRIGHT',
        'FLASH','QUICK','SPEED','REFLEX','AGILE','ALERT','SHARP','KEEN','WITTED','MENTAL',
        'THINK','LEARN','STUDY','CRAFT','BUILD','CREATE','DESIGN','PLANET','COMET','METEOR',
        'QUASAR','NEBULA','COSMOS','PHOTON','PROTON','ATOMIC','FUSION','ENERGY','KINETIC','STATIC',
        'MAGNET','ARCADE','GAMING','PLAYER','STREAK','TROPHY','REWARD','TARGET','CHANCE','OPTION',
        'RESULT','ANSWER','STATUS','LEADER','FILTER','SEARCH','SCROLL','TOGGLE','BUTTON','BORDER',
        'SHADOW','VIOLET','INDIGO','COBALT','CYANIC','SILVER','AMBER','CRIMSON','EMERALD','SCARLET',
        'ANCHOR','BRIDGE','CASTLE','DESERT','FOREST','GLACIER','HARBOR','ISLAND','JUNGLE','CANYON',
        'MEADOW','VALLEY','SUMMIT','RIVER','OCEAN','BREEZE','THUNDER','AURORA','HORIZON','ECLIPSE'
      ];
      let solved = 0;
      let currentWord = '';
      let scrambled = [];
      let pickedIndices = [];

      ctx.setCountdown(60, () => {
        ctx.finish(ctx.getScore(), solved >= 3);
      });

      function nextWord() {
        currentWord = WORDS[Math.floor(Math.random() * WORDS.length)];
        scrambled = shuffle(currentWord.split(''));
        if (scrambled.join('') === currentWord) scrambled.reverse();
        pickedIndices = [];
        renderWord();
      }

      function renderWord() {
        const built = pickedIndices.map((i) => scrambled[i]).join('');
        ctx.board.innerHTML = `
          <div class="game-header-info">
            <span>Unscramble the word</span>
            <span class="mono">Solved: ${solved}</span>
          </div>
          <div class="quiz-prompt mono" style="letter-spacing:0.18em;min-height:36px;">${built || '____'}</div>
          <div class="word-tiles">
            ${scrambled
              .map(
                (ch, idx) =>
                  `<button type="button" class="letter-tile ${pickedIndices.includes(idx) ? 'is-used' : ''}" data-idx="${idx}">${ch}</button>`
              )
              .join('')}
          </div>
          <div style="display:flex;gap:10px;justify-content:center;margin-top:14px;">
            <button type="button" class="btn btn-ghost btn-sm" id="ws-clear">Clear</button>
            <button type="button" class="btn btn-ghost btn-sm" id="ws-skip">Skip</button>
          </div>
        `;

        ctx.board.querySelectorAll('.letter-tile').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (ctx.isPaused()) return;
            const idx = Number(btn.dataset.idx);
            if (pickedIndices.includes(idx)) return;
            sfx.tap();
            pickedIndices.push(idx);
            const attempt = pickedIndices.map((i) => scrambled[i]).join('');
            if (attempt.length === currentWord.length) {
              if (attempt === currentWord) {
                sfx.good();
                solved += 1;
                ctx.addScore(100 + currentWord.length * 15);
                ctx.addTime(4);
                nextWord();
              } else {
                sfx.bad();
                pickedIndices = [];
                renderWord();
              }
            } else {
              renderWord();
            }
          });
        });

        ctx.board.querySelector('#ws-clear').addEventListener('click', () => {
          pickedIndices = [];
          renderWord();
        });
        ctx.board.querySelector('#ws-skip').addEventListener('click', nextWord);
      }

      function onKey(e) {
        if (ctx.isPaused() || shellEl.hidden) return;
        const k = e.key.toUpperCase();
        if (k === 'BACKSPACE') {
          pickedIndices.pop();
          renderWord();
          return;
        }
        if (/^[A-Z]$/.test(k)) {
          const idx = scrambled.findIndex((ch, i) => ch === k && !pickedIndices.includes(i));
          if (idx !== -1) {
            const tile = ctx.board.querySelector(`.letter-tile[data-idx="${idx}"]`);
            if (tile) tile.click();
          }
        }
      }
      window.addEventListener('keydown', onKey);
      ctx.onCleanup(() => window.removeEventListener('keydown', onKey));

      nextWord();
    },

    /* 6. Logic Challenge (12+ built-in riddles, 6 random per run) */
    'logic-challenge': (ctx) => {
      const BANK = [
        {
          q: 'All A are B. Some B are C. Which statement MUST be true?',
          opts: ['Some A are C', 'No A are C', 'All A are B', 'All C are A'],
          ans: 2,
          exp: 'Only the given premise "All A are B" is guaranteed; A and C need not overlap.',
        },
        {
          q: 'Alex says: "Bob is lying." Bob says: "Alex is telling the truth." Who is lying?',
          opts: ['Alex', 'Bob', 'Both', 'Impossible to tell'],
          ans: 0,
          exp: 'If Alex told the truth, Bob would be lying, contradicting Bob saying Alex tells the truth. Thus Alex lies.',
        },
        {
          q: 'If it rains, the street gets wet. The street is NOT wet. What follows?',
          opts: ['It rained', 'It did not rain', 'A truck washed it', 'Unknown'],
          ans: 1,
          exp: 'By modus tollens: P → Q and ¬Q implies ¬P (it did not rain).',
        },
        {
          q: 'Maya is taller than Liam. Noah is shorter than Liam. Who is the shortest?',
          opts: ['Maya', 'Liam', 'Noah', 'Tie'],
          ans: 2,
          exp: 'Maya > Liam > Noah, so Noah is the shortest.',
        },
        {
          q: 'A bat and a ball cost $1.10 total. The bat costs $1.00 more than the ball. How much is the ball?',
          opts: ['$0.10', '$0.05', '$0.15', '$0.01'],
          ans: 1,
          exp: '$0.05 + $1.05 = $1.10, with a $1.00 difference.',
        },
        {
          q: 'If 5 machines take 5 minutes to make 5 widgets, how long do 100 machines take to make 100 widgets?',
          opts: ['100 minutes', '20 minutes', '5 minutes', '1 minute'],
          ans: 2,
          exp: 'Each machine makes 1 widget in 5 minutes, so 100 machines make 100 widgets in 5 minutes.',
        },
        {
          q: 'Every programmer in the room drinks coffee. Sam does not drink coffee. Therefore:',
          opts: ['Sam is a programmer', 'Sam is not a programmer in the room', 'Sam likes tea', 'No one drinks coffee'],
          ans: 1,
          exp: 'Contrapositive: if you do not drink coffee, you are not a programmer in the room.',
        },
        {
          q: 'Three boxes are labeled Apples, Oranges, Mixed — ALL labels are wrong. You pick one fruit from "Mixed" and get an Apple. What is in "Mixed"?',
          opts: ['Only Apples', 'Only Oranges', 'Mixed', 'Empty'],
          ans: 0,
          exp: 'Since "Mixed" is wrongly labeled and contains an Apple, it must be Only Apples.',
        },
        {
          q: 'In a race, you overtake the person in 2nd place. What place are you in now?',
          opts: ['1st place', '2nd place', '3rd place', 'Last'],
          ans: 1,
          exp: 'You took the 2nd-place runner’s spot, so you are in 2nd place.',
        },
        {
          q: 'No reptiles have fur. All snakes are reptiles. What is guaranteed?',
          opts: ['Some snakes have fur', 'No snakes have fur', 'All animals are snakes', 'Snakes are mammals'],
          ans: 1,
          exp: 'Snakes are a subset of reptiles, and no reptiles have fur.',
        },
        {
          q: 'If tomorrow is two days after Thursday, what day is today?',
          opts: ['Friday', 'Saturday', 'Sunday', 'Thursday'],
          ans: 0,
          exp: 'Two days after Thursday is Saturday; if tomorrow is Saturday, today is Friday.',
        },
        {
          q: 'A lily pad doubles in size daily. It covers a pond in 48 days. When was the pond half-covered?',
          opts: ['Day 24', 'Day 47', 'Day 36', 'Day 46'],
          ans: 1,
          exp: 'Doubling each day means the day before full (Day 48) it was half full (Day 47).',
        },
      ];

      const set = shuffle(BANK).slice(0, 6);
      let idx = 0;
      let correct = 0;

      function renderQ() {
        const item = set[idx];
        ctx.board.innerHTML = `
          <div class="game-header-info">
            <span>Puzzle ${idx + 1} / ${set.length}</span>
            <span class="mono">Correct: ${correct}</span>
          </div>
          <p class="quiz-prompt" style="font-size:18px;">${item.q}</p>
          <div class="options-grid">
            ${item.opts.map((o, i) => `<button type="button" class="option-btn lc-opt" data-i="${i}">${o}</button>`).join('')}
          </div>
          <div id="lc-exp" style="margin-top:16px;font-size:13px;color:var(--text-secondary);" hidden></div>
          <div id="lc-next-wrap" style="margin-top:14px;text-align:right;" hidden>
            <button type="button" class="btn btn-primary btn-sm" id="lc-next">Next →</button>
          </div>
        `;

        let answered = false;
        ctx.board.querySelectorAll('.lc-opt').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (answered || ctx.isPaused()) return;
            answered = true;
            const chosen = Number(btn.dataset.i);
            if (chosen === item.ans) {
              sfx.good();
              btn.classList.add('is-correct');
              correct += 1;
              ctx.addScore(180);
            } else {
              sfx.bad();
              btn.classList.add('is-wrong');
              ctx.board.querySelector(`.lc-opt[data-i="${item.ans}"]`).classList.add('is-correct');
            }
            const expEl = ctx.board.querySelector('#lc-exp');
            expEl.textContent = item.exp;
            expEl.hidden = false;
            ctx.board.querySelector('#lc-next-wrap').hidden = false;
          });
        });

        ctx.board.querySelector('#lc-next').addEventListener('click', () => {
          idx += 1;
          if (idx >= set.length) ctx.finish(ctx.getScore(), correct >= 4);
          else renderQ();
        });
      }
      renderQ();
    },

    /* 7. Sudoku Master */
    'sudoku-master': (ctx) => {
      // Generate valid 9x9 board by permuting a canonical Latin grid
      const base = [
        [1,2,3,4,5,6,7,8,9],
        [4,5,6,7,8,9,1,2,3],
        [7,8,9,1,2,3,4,5,6],
        [2,3,4,5,6,7,8,9,1],
        [5,6,7,8,9,1,2,3,4],
        [8,9,1,2,3,4,5,6,7],
        [3,4,5,6,7,8,9,1,2],
        [6,7,8,9,1,2,3,4,5],
        [9,1,2,3,4,5,6,7,8],
      ];
      const mapNums = shuffle([1,2,3,4,5,6,7,8,9]);
      const solution = base.map((row) => row.map((n) => mapNums[n - 1]));

      let difficulty = 'Medium';
      let givensCount = 38;
      let board = [];
      let fixed = [];
      let notes = [];
      let undoStack = [];
      let selected = -1;
      let notesMode = false;
      let hintsLeft = 3;

      function initBoard(diff) {
        difficulty = diff;
        givensCount = diff === 'Easy' ? 46 : diff === 'Hard' ? 30 : 38;
        const indices = shuffle([...Array(81).keys()]).slice(0, givensCount);
        const keep = new Set(indices);
        board = Array(81).fill(0);
        fixed = Array(81).fill(false);
        notes = Array.from({ length: 81 }, () => new Set());
        undoStack = [];
        selected = -1;
        hintsLeft = 3;
        for (let i = 0; i < 81; i++) {
          if (keep.has(i)) {
            const r = Math.floor(i / 9), c = i % 9;
            board[i] = solution[r][c];
            fixed[i] = true;
          }
        }
        renderSudoku();
      }

      function hasConflict(idx) {
        const val = board[idx];
        if (!val) return false;
        const r = Math.floor(idx / 9), c = idx % 9;
        const br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3;
        for (let i = 0; i < 9; i++) {
          if (i !== c && board[r * 9 + i] === val) return true;
          if (i !== r && board[i * 9 + c] === val) return true;
        }
        for (let rr = br; rr < br + 3; rr++) {
          for (let cc = bc; cc < bc + 3; cc++) {
            const k = rr * 9 + cc;
            if (k !== idx && board[k] === val) return true;
          }
        }
        return false;
      }

      function checkWin() {
        for (let i = 0; i < 81; i++) {
          const r = Math.floor(i / 9), c = i % 9;
          if (board[i] !== solution[r][c]) return false;
        }
        return true;
      }

      function renderSudoku() {
        ctx.board.innerHTML = `
          <div class="game-header-info">
            <div class="segmented">
              ${['Easy', 'Medium', 'Hard'].map((d) => `<button type="button" class="seg-btn sd-diff ${d === difficulty ? 'is-active' : ''}" data-d="${d}">${d}</button>`).join('')}
            </div>
            <span class="mono">Hints: ${hintsLeft}</span>
          </div>
          <div class="sudoku-grid" id="sd-grid">
            ${board
              .map((val, i) => {
                const r = Math.floor(i / 9), c = i % 9;
                const cls = [
                  'sudoku-cell',
                  fixed[i] ? 'is-given' : '',
                  i === selected ? 'is-selected' : '',
                  hasConflict(i) ? 'is-conflict' : '',
                  c === 2 || c === 5 ? 'is-thick-right' : '',
                  r === 2 || r === 5 ? 'is-thick-bottom' : '',
                ].filter(Boolean).join(' ');
                let inner = val ? val : '';
                if (!val && notes[i].size > 0) {
                  inner = `<div class="sudoku-notes">${[1,2,3,4,5,6,7,8,9].map((n) => `<span>${notes[i].has(n) ? n : ''}</span>`).join('')}</div>`;
                }
                return `<button type="button" class="${cls}" data-i="${i}">${inner}</button>`;
              })
              .join('')}
          </div>
          <div class="sudoku-controls" style="margin-bottom:10px;">
            ${[1,2,3,4,5,6,7,8,9].map((n) => `<button type="button" class="btn btn-ghost btn-sm sd-num" data-n="${n}">${n}</button>`).join('')}
            <button type="button" class="btn btn-ghost btn-sm" id="sd-erase">Erase</button>
          </div>
          <div class="sudoku-controls">
            <button type="button" class="btn btn-ghost btn-sm" id="sd-notes">${notesMode ? 'Notes: ON' : 'Notes: OFF'}</button>
            <button type="button" class="btn btn-ghost btn-sm" id="sd-undo">Undo</button>
            <button type="button" class="btn btn-primary btn-sm" id="sd-hint">Hint (${hintsLeft})</button>
          </div>
        `;

        ctx.board.querySelectorAll('.sd-diff').forEach((b) => {
          b.addEventListener('click', () => initBoard(b.dataset.d));
        });
        ctx.board.querySelectorAll('.sudoku-cell').forEach((c) => {
          c.addEventListener('click', () => {
            selected = Number(c.dataset.i);
            renderSudoku();
          });
        });
        ctx.board.querySelectorAll('.sd-num').forEach((b) => {
          b.addEventListener('click', () => {
            if (selected < 0 || fixed[selected] || ctx.isPaused()) return;
            const n = Number(b.dataset.n);
            sfx.tap();
            if (notesMode) {
              if (notes[selected].has(n)) notes[selected].delete(n);
              else notes[selected].add(n);
            } else {
              undoStack.push({ idx: selected, prev: board[selected] });
              board[selected] = n;
              notes[selected].clear();
              if (checkWin()) {
                const winTime = Math.max(1, ctx.getElapsed());
                ctx.finish(winTime, true);
                return;
              }
            }
            renderSudoku();
          });
        });
        ctx.board.querySelector('#sd-erase').addEventListener('click', () => {
          if (selected < 0 || fixed[selected]) return;
          undoStack.push({ idx: selected, prev: board[selected] });
          board[selected] = 0;
          notes[selected].clear();
          renderSudoku();
        });
        ctx.board.querySelector('#sd-notes').addEventListener('click', () => {
          notesMode = !notesMode;
          renderSudoku();
        });
        ctx.board.querySelector('#sd-undo').addEventListener('click', () => {
          const last = undoStack.pop();
          if (!last) return;
          board[last.idx] = last.prev;
          renderSudoku();
        });
        ctx.board.querySelector('#sd-hint').addEventListener('click', () => {
          if (hintsLeft <= 0) return;
          const emptyIdx = board.findIndex((v, i) => !fixed[i] && v !== solution[Math.floor(i / 9)][i % 9]);
          if (emptyIdx === -1) return;
          hintsLeft -= 1;
          board[emptyIdx] = solution[Math.floor(emptyIdx / 9)][emptyIdx % 9];
          fixed[emptyIdx] = true;
          sfx.good();
          if (checkWin()) {
            ctx.finish(Math.max(1, ctx.getElapsed()), true);
            return;
          }
          renderSudoku();
        });
      }

      initBoard('Medium');
    },

    /* 8. Color Confusion (Stroop) */
    'color-confusion': (ctx) => {
      const COLORS = [
        { name: 'RED', hex: '#ff4d6d' },
        { name: 'BLUE', hex: '#2f6bff' },
        { name: 'GREEN', hex: '#12d6a0' },
        { name: 'AMBER', hex: '#f5a524' },
        { name: 'VIOLET', hex: '#a78bfa' },
      ];
      let streak = 0;

      ctx.setCountdown(60, () => {
        ctx.finish(ctx.getScore(), ctx.getScore() >= 400);
      });

      function renderStroop() {
        const wordObj = COLORS[Math.floor(Math.random() * COLORS.length)];
        const inkObj = COLORS[Math.floor(Math.random() * COLORS.length)];
        ctx.board.innerHTML = `
          <div class="game-header-info">
            <span>Tap the INK color (ignore the word)</span>
            <span class="mono">Streak: ${streak}</span>
          </div>
          <div class="quiz-prompt" style="font-size:44px;color:${inkObj.hex};margin:24px 0;">${wordObj.name}</div>
          <div class="options-grid">
            ${COLORS.map((c) => `<button type="button" class="option-btn cc-opt" data-name="${c.name}" style="border-color:${c.hex};color:${c.hex};">${c.name}</button>`).join('')}
          </div>
        `;
        ctx.board.querySelectorAll('.cc-opt').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (ctx.isPaused()) return;
            if (btn.dataset.name === inkObj.name) {
              sfx.good();
              streak += 1;
              ctx.addScore(50 + Math.min(50, streak * 5));
            } else {
              sfx.bad();
              streak = 0;
              ctx.addScore(-30);
            }
            renderStroop();
          });
        });
      }
      renderStroop();
    },

    /* 9. Quick Math */
    'quick-math': (ctx) => {
      let streak = 0;
      ctx.setCountdown(45, () => {
        ctx.finish(ctx.getScore(), ctx.getScore() >= 300);
      });

      function nextProblem() {
        const ops = ['+', '−', '×', '÷'];
        const op = ops[Math.floor(Math.random() * ops.length)];
        let a, b, ans;
        if (op === '+') {
          a = 8 + Math.floor(Math.random() * 40);
          b = 6 + Math.floor(Math.random() * 40);
          ans = a + b;
        } else if (op === '−') {
          a = 20 + Math.floor(Math.random() * 50);
          b = 4 + Math.floor(Math.random() * (a - 3));
          ans = a - b;
        } else if (op === '×') {
          a = 3 + Math.floor(Math.random() * 14);
          b = 3 + Math.floor(Math.random() * 12);
          ans = a * b;
        } else {
          b = 2 + Math.floor(Math.random() * 11);
          ans = 2 + Math.floor(Math.random() * 12);
          a = b * ans;
        }

        const count = streak >= 3 ? 4 : 2;
        const opts = new Set([ans]);
        while (opts.size < count) {
          const offset = (Math.floor(Math.random() * 7) + 1) * (Math.random() > 0.5 ? 1 : -1);
          if (ans + offset >= 0) opts.add(ans + offset);
        }
        const optList = shuffle([...opts]);

        ctx.board.innerHTML = `
          <div class="game-header-info">
            <span>Multiplier: ${1 + Math.floor(streak / 3)}x</span>
            <span class="mono">Streak: ${streak}</span>
          </div>
          <div class="quiz-prompt mono" style="font-size:36px;margin:20px 0;">${a} ${op} ${b} = ?</div>
          <div class="options-grid">
            ${optList.map((v) => `<button type="button" class="option-btn qm-opt mono" data-v="${v}">${v}</button>`).join('')}
          </div>
        `;

        ctx.board.querySelectorAll('.qm-opt').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (ctx.isPaused()) return;
            if (Number(btn.dataset.v) === ans) {
              sfx.good();
              streak += 1;
              ctx.addScore(40 * (1 + Math.floor(streak / 3)));
            } else {
              sfx.bad();
              streak = 0;
            }
            nextProblem();
          });
        });
      }
      nextProblem();
    },

    /* 10. Find the Odd One */
    'find-odd-one': (ctx) => {
      let level = 1;
      let lives = 3;
      ctx.setCountdown(120, () => {
        ctx.finish(ctx.getScore(), level >= 4);
      });

      const PAIRS = [
        ['●', '▲'],
        ['◆', '❖'],
        ['★', '✦'],
        ['■', '▣'],
        ['◐', '◑'],
        ['☀', '☼'],
      ];

      function renderLevel() {
        const size = Math.min(6, 3 + Math.floor((level - 1) / 2));
        const total = size * size;
        const oddIdx = Math.floor(Math.random() * total);
        const [normal, odd] = PAIRS[level % PAIRS.length];

        ctx.board.innerHTML = `
          <div class="game-header-info">
            <span>Level ${level} (${size}×${size})</span>
            <span class="mono">Lives: ${'♥'.repeat(lives)}</span>
          </div>
          <div class="odd-grid" style="grid-template-columns:repeat(${size},minmax(0,1fr));">
            ${Array.from({ length: total })
              .map((_, i) => {
                const isOdd = i === oddIdx;
                return `<button type="button" class="odd-cell" data-odd="${isOdd ? '1' : '0'}" style="font-size:${size >= 5 ? 20 : 24}px;color:${isOdd ? '#ff2d95' : '#22d3ee'};">${isOdd ? odd : normal}</button>`;
              })
              .join('')}
          </div>
        `;

        ctx.board.querySelectorAll('.odd-cell').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (ctx.isPaused()) return;
            if (btn.dataset.odd === '1') {
              sfx.good();
              ctx.addScore(80 + level * 20);
              level += 1;
              renderLevel();
            } else {
              sfx.bad();
              lives -= 1;
              if (lives <= 0) {
                ctx.finish(ctx.getScore(), level >= 4);
              } else {
                renderLevel();
              }
            }
          });
        });
      }
      renderLevel();
    },

    /* 11. Sequence Master */
    'sequence-master': (ctx) => {
      const PADS = [
        { id: 0, color: '#8a1cff', freq: 330, label: 'Violet' },
        { id: 1, color: '#2f6bff', freq: 440, label: 'Blue' },
        { id: 2, color: '#12d6a0', freq: 554, label: 'Green' },
        { id: 3, color: '#ff2d95', freq: 659, label: 'Pink' },
      ];
      const sequence = [];
      let userIdx = 0;
      let playingBack = true;

      ctx.board.innerHTML = `
        <div class="game-header-info">
          <span id="sm-status">Watch the sequence…</span>
          <span class="mono" id="sm-len">Length: 0</span>
        </div>
        <div class="simon-grid">
          ${PADS.map((p) => `<button type="button" class="simon-pad" data-id="${p.id}" aria-label="${p.label} pad" style="background:${p.color};color:${p.color};"></button>`).join('')}
        </div>
      `;

      const statusEl = ctx.board.querySelector('#sm-status');
      const lenEl = ctx.board.querySelector('#sm-len');
      const padEls = [...ctx.board.querySelectorAll('.simon-pad')];

      function flashPad(id) {
        const el = padEls[id];
        if (!el) return;
        el.classList.add('is-lit');
        playTone(PADS[id].freq, 0.22, 'sine');
        setTimeout(() => el.classList.remove('is-lit'), 280);
      }

      function nextRound() {
        sequence.push(Math.floor(Math.random() * 4));
        userIdx = 0;
        playingBack = true;
        lenEl.textContent = `Length: ${sequence.length}`;
        statusEl.textContent = 'Watch the sequence…';

        sequence.forEach((padId, step) => {
          setTimeout(() => {
            if (!activeSession) return;
            flashPad(padId);
            if (step === sequence.length - 1) {
              setTimeout(() => {
                playingBack = false;
                statusEl.textContent = 'Your turn! Repeat the order.';
              }, 340);
            }
          }, (step + 1) * 520);
        });
      }

      padEls.forEach((btn) => {
        btn.addEventListener('click', () => {
          if (playingBack || ctx.isPaused()) return;
          const id = Number(btn.dataset.id);
          flashPad(id);
          if (id === sequence[userIdx]) {
            userIdx += 1;
            if (userIdx === sequence.length) {
              ctx.setScore(sequence.length);
              setTimeout(nextRound, 550);
            }
          } else {
            const bestLen = Math.max(0, sequence.length - 1);
            ctx.finish(bestLen, bestLen >= 3);
          }
        });
      });

      nextRound();
    },

    /* 12. Visual Puzzle */
    'visual-puzzle': (ctx) => {
      let round = 1;
      const maxRounds = 10;
      let correct = 0;

      function shapeSVG(rot, mirror) {
        const sx = mirror ? -1 : 1;
        return `
          <svg width="64" height="64" viewBox="0 0 64 64">
            <g transform="translate(32 32) rotate(${rot}) scale(${sx} 1) translate(-32 -32)">
              <path d="M18 14h24v12H30v24H18V14z" fill="#22d3ee"/>
              <circle cx="44" cy="44" r="6" fill="#ff2d95"/>
            </g>
          </svg>`;
      }

      function renderRound() {
        const type = round % 3;
        if (type === 0) {
          // Block counting
          const cols = 2 + Math.floor(Math.random() * 3);
          const heights = Array.from({ length: cols }, () => 1 + Math.floor(Math.random() * 4));
          const total = heights.reduce((a, b) => a + b, 0);
          const opts = shuffle([total, total + 1, Math.max(1, total - 1), total + 2]);
          const bars = heights
            .map((h, i) => {
              let blocks = '';
              for (let k = 0; k < h; k++) {
                blocks += `<rect x="${30 + i * 36}" y="${84 - k * 20}" width="28" height="18" rx="3" fill="#22d3ee" stroke="#0b1128" stroke-width="2"/>`;
              }
              return blocks;
            })
            .join('');

          ctx.board.innerHTML = `
            <div class="game-header-info"><span>Round ${round} / ${maxRounds} · Block Counting</span><span class="mono">Correct: ${correct}</span></div>
            <p class="quiz-prompt" style="font-size:18px;">How many blocks are in this stack?</p>
            <div style="display:flex;justify-content:center;margin-bottom:16px;">
              <svg width="200" height="115" viewBox="0 0 200 115">${bars}</svg>
            </div>
            <div class="options-grid">
              ${opts.map((v) => `<button type="button" class="option-btn vp-opt mono" data-ok="${v === total ? '1' : '0'}">${v} blocks</button>`).join('')}
            </div>
          `;
        } else {
          // Rotation or mirror symmetry
          const baseRot = [0, 90, 180, 270][Math.floor(Math.random() * 4)];
          const isMirrorQ = type === 2;
          const targetRot = (baseRot + 90) % 360;
          const answer = { rot: targetRot, mirror: isMirrorQ };
          const opts = shuffle([
            answer,
            { rot: targetRot, mirror: !isMirrorQ },
            { rot: (targetRot + 90) % 360, mirror: !isMirrorQ },
            { rot: (targetRot + 180) % 360, mirror: !isMirrorQ },
          ]);

          ctx.board.innerHTML = `
            <div class="game-header-info"><span>Round ${round} / ${maxRounds} · ${isMirrorQ ? 'Mirror + Rotate' : 'Mental Rotation'}</span><span class="mono">Correct: ${correct}</span></div>
            <p class="quiz-prompt" style="font-size:18px;">${isMirrorQ ? 'Which shape is rotated 90° clockwise AND mirrored?' : 'Which shape is rotated 90° clockwise?'}</p>
            <div style="display:flex;justify-content:center;margin-bottom:16px;">${shapeSVG(baseRot, false)}</div>
            <div class="options-grid">
              ${opts
                .map(
                  (o) =>
                    `<button type="button" class="option-btn vp-opt" data-ok="${o.rot === answer.rot && o.mirror === answer.mirror ? '1' : '0'}" style="display:flex;justify-content:center;">${shapeSVG(o.rot, o.mirror)}</button>`
                )
                .join('')}
            </div>
          `;
        }

        ctx.board.querySelectorAll('.vp-opt').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (ctx.isPaused()) return;
            if (btn.dataset.ok === '1') {
              sfx.good();
              correct += 1;
              ctx.addScore(130);
            } else {
              sfx.bad();
            }
            if (round >= maxRounds) ctx.finish(ctx.getScore(), correct >= 6);
            else {
              round += 1;
              renderRound();
            }
          });
        });
      }
      renderRound();
    },

    /* 13. One Line Draw */
    'one-line-draw'(ctx) {
      if (!window.OneLineDrawGame) return;
      window.OneLineDrawGame.mount(ctx.board, {
        setScore: ctx.setScore,
        setTimer: () => {},
        onFinish: ({ score, won }) => ctx.finish(score, won),
        soundEnabled: state.sound,
        difficulty: 'Easy',
      });
      ctx.onCleanup(() => window.OneLineDrawGame.destroy());
    },
  };

  /* ========================================================================
     8. PROFILE MODAL, NAVIGATION & INITIALIZATION
     ======================================================================== */
  const profileModal = document.getElementById('profile-modal');
  let draftAvatarId = state.profile.avatarId;
  let lastFocusedBeforeModal = null;

  function openProfileModal() {
    lastFocusedBeforeModal = document.activeElement;
    draftAvatarId = state.profile.avatarId;
    document.getElementById('profile-name-input').value = state.profile.name || 'Mind Explorer';
    document.getElementById('reset-confirm-box').hidden = true;
    renderAvatarSwatches();
    renderSoundTile();
    renderHighScoresBox();
    profileModal.hidden = false;
    document.getElementById('profile-name-input').focus();
  }

  function closeProfileModal() {
    profileModal.hidden = true;
    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
      lastFocusedBeforeModal.focus();
    }
  }

  function renderAvatarSwatches() {
    const wrap = document.getElementById('avatar-swatches');
    wrap.innerHTML = AVATAR_SWATCHES.map(
      (s) =>
        `<button type="button" class="swatch-btn ${s.id === draftAvatarId ? 'is-selected' : ''}" data-id="${s.id}" style="background:${s.color};" role="radio" aria-checked="${s.id === draftAvatarId}" aria-label="Avatar ${s.id}">${s.glyph}</button>`
    ).join('');
    wrap.querySelectorAll('.swatch-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        draftAvatarId = btn.dataset.id;
        renderAvatarSwatches();
      });
    });
  }

  function renderSoundTile() {
    document.getElementById('modal-sound-icon').textContent = state.sound ? '🔊' : '🔇';
    document.getElementById('modal-sound-val').textContent = state.sound ? 'On' : 'Off';
  }

  function renderHighScoresBox() {
    const box = document.getElementById('modal-highscores');
    box.innerHTML = GAMES.map((g) => {
      const val = state.highScores[g.id] || 0;
      return `<div class="hs-row"><span class="hs-name">${g.title}</span><span class="hs-val mono">${val}</span></div>`;
    }).join('');
  }

  function toggleTheme() {
    applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    saveState();
  }

  function bindEvents() {
    // Theme toggles
    document.getElementById('hero-theme-toggle').addEventListener('click', toggleTheme);
    document.getElementById('footer-theme-toggle').addEventListener('click', toggleTheme);
    document.getElementById('modal-theme-toggle').addEventListener('click', toggleTheme);

    // Daily Challenge triggers
    const startDaily = () => startGame(getDailyGame().id, true);
    document.getElementById('hero-daily-btn').addEventListener('click', startDaily);
    document.getElementById('stage-sparkle-btn').addEventListener('click', startDaily);
    document.getElementById('daily-start-btn').addEventListener('click', startDaily);

    // Trending carousel arrows
    const track = document.getElementById('trending-track');
    document.getElementById('carousel-prev').addEventListener('click', () => {
      track.scrollBy({ left: -276, behavior: 'smooth' });
    });
    document.getElementById('carousel-next').addEventListener('click', () => {
      track.scrollBy({ left: 276, behavior: 'smooth' });
    });

    // Category tiles -> scroll to arcade & apply group filter
    document.querySelectorAll('.category-tile').forEach((tile) => {
      tile.addEventListener('click', () => {
        filters.group = tile.dataset.group;
        filters.category = 'All Games';
        document.querySelectorAll('#category-chips .chip').forEach((c) => {
          c.classList.toggle('is-active', c.dataset.category === 'All Games');
        });
        renderArcade();
        document.getElementById('arcade').scrollIntoView({ behavior: 'smooth' });
      });
    });

    // Search, difficulty, category chips
    document.getElementById('arcade-search').addEventListener('input', (e) => {
      filters.search = e.target.value;
      renderArcade();
    });

    document.querySelectorAll('#arcade .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        filters.difficulty = btn.dataset.difficulty;
        document.querySelectorAll('#arcade .seg-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderArcade();
      });
    });

    document.querySelectorAll('#category-chips .chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        filters.group = null;
        filters.category = chip.dataset.category;
        document.querySelectorAll('#category-chips .chip').forEach((c) => c.classList.toggle('is-active', c === chip));
        renderArcade();
      });
    });

    document.getElementById('reset-filters-btn').addEventListener('click', () => {
      filters.search = '';
      filters.difficulty = 'All';
      filters.category = 'All Games';
      filters.group = null;
      document.getElementById('arcade-search').value = '';
      document.querySelectorAll('#arcade .seg-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.difficulty === 'All'));
      document.querySelectorAll('#category-chips .chip').forEach((c) => c.classList.toggle('is-active', c.dataset.category === 'All Games'));
      renderArcade();
    });

    // Play buttons (delegated)
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.play-game-btn');
      if (btn) startGame(btn.dataset.gameId, false);
    });

    // Mobile hamburger
    const hamBtn = document.getElementById('hamburger-btn');
    const mobileNav = document.getElementById('mobile-nav');
    hamBtn.addEventListener('click', () => {
      const isOpen = mobileNav.hidden;
      mobileNav.hidden = !isOpen;
      hamBtn.setAttribute('aria-expanded', String(isOpen));
    });
    document.querySelectorAll('.mobile-nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.hidden = true;
        hamBtn.setAttribute('aria-expanded', 'false');
      });
    });

    // Active nav highlight on scroll
    const navAnchors = document.querySelectorAll('.nav-link');
    const sectionIds = ['home', 'arcade', 'categories', 'daily'];
    window.addEventListener('scroll', () => {
      let current = 'home';
      sectionIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 140) current = id;
      });
      navAnchors.forEach((a) => a.classList.toggle('is-active', a.dataset.section === current));
    });

    // Profile Modal events
    document.getElementById('open-profile-btn').addEventListener('click', openProfileModal);
    document.getElementById('footer-profile-btn').addEventListener('click', openProfileModal);
    document.getElementById('profile-close-btn').addEventListener('click', closeProfileModal);
    profileModal.addEventListener('click', (e) => {
      if (e.target === profileModal) closeProfileModal();
    });

    document.getElementById('modal-sound-toggle').addEventListener('click', () => {
      state.sound = !state.sound;
      renderSoundTile();
      saveState();
      if (state.sound) sfx.tap();
    });

    document.getElementById('profile-save-btn').addEventListener('click', () => {
      const nameVal = document.getElementById('profile-name-input').value.trim().slice(0, 20);
      state.profile.name = nameVal || 'Mind Explorer';
      state.profile.avatarId = draftAvatarId;
      saveState();
      renderAll();
      closeProfileModal();
      showToast('Profile saved');
    });

    document.getElementById('reset-trigger-btn').addEventListener('click', () => {
      document.getElementById('reset-confirm-box').hidden = false;
    });
    document.getElementById('reset-cancel-btn').addEventListener('click', () => {
      document.getElementById('reset-confirm-box').hidden = true;
    });
    document.getElementById('reset-confirm-btn').addEventListener('click', () => {
      const keepTheme = state.theme;
      state = createDefaultState();
      state.theme = keepTheme;
      saveState();
      renderAll();
      renderHighScoresBox();
      document.getElementById('profile-name-input').value = state.profile.name;
      draftAvatarId = state.profile.avatarId;
      renderAvatarSwatches();
      document.getElementById('reset-confirm-box').hidden = true;
      showToast('Local progress reset');
    });

    // Focus trap & Esc on profile modal
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!profileModal.hidden) closeProfileModal();
        else if (!shellEl.hidden && activeSession && !activeSession.ended) togglePause();
      }
      if (e.key === 'Tab' && !profileModal.hidden) {
        const focusables = [...profileModal.querySelectorAll('button:not([hidden]), input:not([hidden])')].filter(
          (el) => el.offsetParent !== null
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    // Game shell controls
    document.getElementById('shell-back-btn').addEventListener('click', closeGameShell);
    document.getElementById('result-back-btn').addEventListener('click', closeGameShell);
    document.getElementById('result-play-again').addEventListener('click', () => {
      if (!activeSession) return;
      startGame(activeSession.game.id, activeSession.isDailyRun);
    });
    pauseBtn.addEventListener('click', togglePause);
    document.getElementById('shell-resume-btn').addEventListener('click', togglePause);
    document.getElementById('shell-how-btn').addEventListener('click', () => {
      const tip = document.getElementById('shell-how-tooltip');
      const next = !tip.hidden;
      tip.hidden = next;
      document.getElementById('shell-how-btn').setAttribute('aria-expanded', String(!next));
    });
  }

  /* ========================================================================
     BOOT & PWA REGISTRATION
     ======================================================================== */
  applyTheme(state.theme);
  renderAll();
  updateCountdown();
  setInterval(updateCountdown, 1000);
  bindEvents();

  let deferredInstallPrompt = null;
  const pwaInstallBtn = document.getElementById('pwa-install-btn');

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (pwaInstallBtn) pwaInstallBtn.hidden = false;
  });

  if (pwaInstallBtn) {
    pwaInstallBtn.addEventListener('click', () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      deferredInstallPrompt.userChoice.then(() => {
        deferredInstallPrompt = null;
        pwaInstallBtn.hidden = true;
      });
    });
  }

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    if (pwaInstallBtn) pwaInstallBtn.hidden = true;
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
    });
  }
})();
