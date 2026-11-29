/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Difficulty,
  FUN_FACTS,
  LEVEL_CONFIG,
  LevelConfig,
  QUESTION_BANK,
  QuizQuestion,
} from './data/questions';
import { SoundFX } from './utils/sound';
import { StoryboardModal } from './components/StoryboardModal';
import { ShareModal } from './components/ShareModal';

type GameScreenState = 'TITLE' | 'DASHBOARD' | 'PLAYING' | 'PAUSED' | 'QUIZ' | 'CAPTURING' | 'RESULT';

interface HighScores {
  easy: number;
  medium: number;
  hard: number;
}

interface BgStar {
  x: number;
  y: number;
  size: number;
  speed: number;
  alpha: number;
  color: string;
}

interface BgPlanet {
  x: number;
  y: number;
  r: number;
  color1: string;
  color2: string;
  ring: boolean;
  speed: number;
}

interface Asteroid {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  angle: number;
  rotSpeed: number;
  vertices: { x: number; y: number }[];
  craterOffset: { x: number; y: number; r: number };
}

interface QuestionStar {
  x: number;
  y: number;
  vy: number;
  radius: number;
  pulse: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

interface WrongHistoryItem {
  q: string;
  correctAnswer: string;
  explain: string;
}

interface RunState {
  cfg: LevelConfig;
  elapsed: number;
  score: number;
  distanceKm: number;
  maxSpeed: number;
  alienDistance: number;
  shakeTimer: number;
  shakeIntensity: number;
  captureTimer: number;
  player: {
    x: number;
    y: number;
    vx: number;
    radius: number;
    tilt: number;
    speed: number;
    boostTimer: number;
    slowTimer: number;
    invulnTimer: number;
  };
  alien: {
    x: number;
    y: number;
    radius: number;
    speed: number;
    boostTimer: number;
    slowTimer: number;
    wobblePhase: number;
  };
  asteroids: Asteroid[];
  stars: QuestionStar[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  asteroidSpawnTimer: number;
  starSpawnTimer: number;
  questionPool: QuizQuestion[];
  currentQuestion: QuizQuestion | null;
  quizLastResult: 'correct' | 'wrong' | null;
  quizTotal: number;
  quizCorrect: number;
  wrongHistory: WrongHistoryItem[];
}

interface ResultSummary {
  score: number;
  highScore: number;
  isNewRecord: boolean;
  distanceKm: number;
  maxSpeed: number;
  quizTotal: number;
  quizCorrect: number;
  accuracy: number;
  medal: string;
  rank: string;
  wrongHistory: WrongHistoryItem[];
  facts: { title: string; text: string }[];
}

const STORAGE_KEY = 'space_war_dewiasix_highscores_v1';

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function App() {
  const [gameState, setGameState] = useState<GameScreenState>('TITLE');
  const gameStateRef = useRef<GameScreenState>('TITLE');

  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('easy');
  const selectedDifficultyRef = useRef<Difficulty>('easy');

  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [highScores, setHighScores] = useState<HighScores>({ easy: 0, medium: 0, hard: 0 });
  const highScoresRef = useRef<HighScores>({ easy: 0, medium: 0, hard: 0 });

  const [storyboardOpen, setStoryboardOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  // Toast
  const [toast, setToast] = useState<{ text: string; type: 'info' | 'boost' | 'danger' | 'good' } | null>(null);
  const toastTimeoutRef = useRef<number | null>(null);

  // Quiz UI state
  const [activeQuiz, setActiveQuiz] = useState<QuizQuestion | null>(null);
  const [quizTimeLeft, setQuizTimeLeft] = useState<number>(15);
  const [quizSelectedIdx, setQuizSelectedIdx] = useState<number | null>(null);
  const [quizAnswered, setQuizAnswered] = useState<boolean>(false);
  const [quizIsTimeout, setQuizIsTimeout] = useState<boolean>(false);
  const quizTimerRef = useRef<number | null>(null);

  // Result UI state
  const [resultSummary, setResultSummary] = useState<ResultSummary | null>(null);

  // DOM Refs for high-frequency Canvas & HUD updates
  const frameRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hudScoreRef = useRef<HTMLSpanElement | null>(null);
  const hudDistRef = useRef<HTMLSpanElement | null>(null);
  const hudSpeedRef = useRef<HTMLSpanElement | null>(null);
  const hudRadarBarRef = useRef<HTMLDivElement | null>(null);
  const hudAlienStatusRef = useRef<HTMLSpanElement | null>(null);
  const radarPanelRef = useRef<HTMLDivElement | null>(null);
  const btnLeftRef = useRef<HTMLButtonElement | null>(null);
  const btnRightRef = useRef<HTMLButtonElement | null>(null);

  // Mutable engine refs
  const canvasSizeRef = useRef({ w: 390, h: 700 });
  const bgStarsRef = useRef<BgStar[]>([]);
  const bgPlanetsRef = useRef<BgPlanet[]>([]);
  const runRef = useRef<RunState | null>(null);
  const lastTimestampRef = useRef<number>(0);
  const inputRef = useRef({
    left: false,
    right: false,
    pointerActive: false,
    pointerTargetX: null as number | null,
  });

  const setSyncedGameState = useCallback((next: GameScreenState) => {
    gameStateRef.current = next;
    setGameState(next);
  }, []);

  const showGameToast = useCallback((text: string, type: 'info' | 'boost' | 'danger' | 'good' = 'info') => {
    setToast({ text, type });
    if (toastTimeoutRef.current) {
      window.clearTimeout(toastTimeoutRef.current);
    }
    toastTimeoutRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2600);
  }, []);

  const clearQuizTimer = useCallback(() => {
    if (quizTimerRef.current) {
      window.clearInterval(quizTimerRef.current);
      quizTimerRef.current = null;
    }
  }, []);

  const resetInputs = useCallback(() => {
    inputRef.current.left = false;
    inputRef.current.right = false;
    inputRef.current.pointerActive = false;
    inputRef.current.pointerTargetX = null;
    btnLeftRef.current?.classList.remove('active-press');
    btnRightRef.current?.classList.remove('active-press');
  }, []);

  // Load high scores from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const loaded: HighScores = {
          easy: Number(parsed.easy) || 0,
          medium: Number(parsed.medium) || 0,
          hard: Number(parsed.hard) || 0,
        };
        highScoresRef.current = loaded;
        setHighScores(loaded);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const saveHighScore = useCallback((level: Difficulty, score: number): boolean => {
    const rounded = Math.floor(score);
    const current = highScoresRef.current[level] || 0;
    if (rounded > current) {
      const updated = { ...highScoresRef.current, [level]: rounded };
      highScoresRef.current = updated;
      setHighScores(updated);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return true;
    }
    return false;
  }, []);

  const initBackgroundElements = useCallback((w: number, h: number) => {
    const stars: BgStar[] = [];
    for (let i = 0; i < 90; i++) {
      const layer = i < 45 ? 1 : i < 75 ? 2 : 3;
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        size: layer === 1 ? 1.1 : layer === 2 ? 1.8 : 2.6,
        speed: layer === 1 ? 26 : layer === 2 ? 62 : 125,
        alpha: layer === 1 ? 0.35 : layer === 2 ? 0.65 : 0.95,
        color: Math.random() > 0.8 ? '#bae6fd' : Math.random() > 0.85 ? '#fde68a' : '#ffffff',
      });
    }
    bgStarsRef.current = stars;
    bgPlanetsRef.current = [
      { x: w * 0.16, y: h * 0.25, r: 22, color1: '#f97316', color2: '#7c2d12', ring: false, speed: 12 },
      { x: w * 0.84, y: h * 0.72, r: 28, color1: '#fde047', color2: '#a16207', ring: true, speed: 9 },
    ];
  }, []);

  const submitQuizAnswer = useCallback(
    (selectedIndex: number) => {
      clearQuizTimer();
      const run = runRef.current;
      if (!run || !run.currentQuestion) return;

      const qObj = run.currentQuestion;
      const isCorrect = selectedIndex === qObj.answer;

      setQuizSelectedIdx(selectedIndex);
      setQuizIsTimeout(selectedIndex === -1);
      setQuizAnswered(true);

      if (isCorrect) {
        SoundFX.correctBoost();
        run.quizCorrect += 1;
        run.quizLastResult = 'correct';
      } else {
        SoundFX.wrongAnswer();
        run.quizLastResult = 'wrong';
        run.wrongHistory.push({
          q: qObj.q,
          correctAnswer: qObj.options[qObj.answer],
          explain: qObj.explain,
        });
      }
    },
    [clearQuizTimer]
  );

  const triggerQuizModal = useCallback(() => {
    const run = runRef.current;
    if (!run) return;
    resetInputs();
    SoundFX.starPickup();
    setSyncedGameState('QUIZ');

    if (run.questionPool.length === 0) {
      run.questionPool = shuffleArray(QUESTION_BANK[selectedDifficultyRef.current]);
    }
    const qObj = run.questionPool.pop()!;
    run.currentQuestion = qObj;
    run.quizTotal += 1;

    setActiveQuiz(qObj);
    setQuizSelectedIdx(null);
    setQuizAnswered(false);
    setQuizIsTimeout(false);
    setQuizTimeLeft(15);

    let timeLeft = 15.0;
    clearQuizTimer();
    quizTimerRef.current = window.setInterval(() => {
      if (gameStateRef.current !== 'QUIZ') {
        clearQuizTimer();
        return;
      }
      timeLeft -= 0.1;
      if (timeLeft <= 0) {
        setQuizTimeLeft(0);
        clearQuizTimer();
        submitQuizAnswer(-1);
      } else {
        setQuizTimeLeft(timeLeft);
      }
    }, 100);
  }, [clearQuizTimer, resetInputs, setSyncedGameState, submitQuizAnswer]);

  const spawnParticles = (x: number, y: number, color: string, count = 14, speedScale = 1) => {
    const run = runRef.current;
    if (!run) return;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (40 + Math.random() * 140) * speedScale;
      run.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.45 + Math.random() * 0.4,
        maxLife: 0.85,
        size: 2 + Math.random() * 3.5,
        color,
      });
    }
  };

  const addFloatingText = (x: number, y: number, text: string, color: string) => {
    const run = runRef.current;
    if (!run) return;
    run.floatingTexts.push({ x, y, text, color, life: 1.2, maxLife: 1.2 });
  };

  const resumeAfterQuiz = () => {
    SoundFX.click();
    const run = runRef.current;
    if (!run) return;

    if (run.quizLastResult === 'correct') {
      run.player.boostTimer = 4.2;
      run.player.slowTimer = 0;
      run.alienDistance = Math.min(100, run.alienDistance + 9);
      run.score += run.cfg.quizBonusScore;
      spawnParticles(run.player.x, run.player.y + 18, '#22d3ee', 26, 1.35);
      addFloatingText(run.player.x, run.player.y - 30, 'TURBO BOOST! +' + run.cfg.quizBonusScore, '#22d3ee');
      showGameToast('⚡ TURBO BOOST AKTIF! Pesawat melesat menjauhi Alien!', 'boost');
    } else {
      run.player.slowTimer = 2.2;
      run.alienDistance = Math.max(4, run.alienDistance - 6);
      addFloatingText(run.player.x, run.player.y - 28, 'KECEPATAN TURUN!', '#fb7185');
      showGameToast('⚠️ Pesawat melambat! Hati-hati Alien mendekat!', 'danger');
    }

    run.currentQuestion = null;
    setActiveQuiz(null);
    setSyncedGameState('PLAYING');
    lastTimestampRef.current = performance.now();
  };

  const startGame = useCallback(() => {
    SoundFX.init();
    SoundFX.click();
    clearQuizTimer();
    resetInputs();

    const diff = selectedDifficultyRef.current;
    const cfg = LEVEL_CONFIG[diff];
    const { w, h } = canvasSizeRef.current;

    runRef.current = {
      cfg,
      elapsed: 0,
      score: 0,
      distanceKm: 0,
      maxSpeed: cfg.playerBaseSpeed,
      alienDistance: 66,
      shakeTimer: 0,
      shakeIntensity: 0,
      captureTimer: 0,
      player: {
        x: w * 0.5,
        y: h * 0.56,
        vx: 0,
        radius: 20,
        tilt: 0,
        speed: cfg.playerBaseSpeed,
        boostTimer: 0,
        slowTimer: 0,
        invulnTimer: 0,
      },
      alien: {
        x: w * 0.5,
        y: h * 0.86,
        radius: 26,
        speed: cfg.alienBaseSpeed,
        boostTimer: 0,
        slowTimer: 0,
        wobblePhase: 0,
      },
      asteroids: [],
      stars: [],
      particles: [],
      floatingTexts: [],
      asteroidSpawnTimer: 0.9,
      starSpawnTimer: 2.6,
      questionPool: shuffleArray(QUESTION_BANK[diff]),
      currentQuestion: null,
      quizLastResult: null,
      quizTotal: 0,
      quizCorrect: 0,
      wrongHistory: [],
    };

    setActiveQuiz(null);
    setToast(null);
    setSyncedGameState('PLAYING');
    lastTimestampRef.current = performance.now();
    showGameToast('🚀 Misi Dimulai! Ambil Bintang ? untuk Turbo Boost!', 'boost');
  }, [clearQuizTimer, resetInputs, setSyncedGameState, showGameToast]);

  const togglePause = useCallback(() => {
    if (gameStateRef.current === 'PLAYING') {
      SoundFX.click();
      resetInputs();
      setSyncedGameState('PAUSED');
    } else if (gameStateRef.current === 'PAUSED') {
      SoundFX.click();
      setSyncedGameState('PLAYING');
      lastTimestampRef.current = performance.now();
    }
  }, [resetInputs, setSyncedGameState]);

  const goToTitle = () => {
    SoundFX.click();
    clearQuizTimer();
    resetInputs();
    setSyncedGameState('TITLE');
  };

  const goToDashboard = () => {
    SoundFX.click();
    clearQuizTimer();
    resetInputs();
    setSyncedGameState('DASHBOARD');
  };

  const handleSelectDifficulty = (lv: Difficulty) => {
    SoundFX.click();
    selectedDifficultyRef.current = lv;
    setSelectedDifficulty(lv);
  };

  const toggleSound = () => {
    const next = !SoundFX.enabled;
    SoundFX.enabled = next;
    setSoundEnabled(next);
    if (next) SoundFX.click();
  };

  const showResultScreen = useCallback(() => {
    const run = runRef.current;
    if (!run) return;

    const finalScore = Math.floor(run.score);
    const diff = selectedDifficultyRef.current;
    const isNewRecord = saveHighScore(diff, finalScore);

    let medal = '🥉';
    let rank = 'KADET ANTARIKSA';
    if (finalScore >= 3000) {
      medal = '🏆';
      rank = 'LEGENDA TATA SURYA';
    } else if (finalScore >= 1500) {
      medal = '🥇';
      rank = 'KOMANDAN GALAKSI';
    } else if (finalScore >= 500) {
      medal = '🥈';
      rank = 'PILOT ANDAL';
    }

    const acc = run.quizTotal > 0 ? Math.round((run.quizCorrect / run.quizTotal) * 100) : 0;

    setResultSummary({
      score: finalScore,
      highScore: highScoresRef.current[diff],
      isNewRecord,
      distanceKm: run.distanceKm,
      maxSpeed: run.maxSpeed,
      quizTotal: run.quizTotal,
      quizCorrect: run.quizCorrect,
      accuracy: acc,
      medal,
      rank,
      wrongHistory: run.wrongHistory.slice(0, 2),
      facts: shuffleArray(FUN_FACTS).slice(0, 2),
    });

    setSyncedGameState('RESULT');
  }, [saveHighScore, setSyncedGameState]);

  // Main Canvas loop, resize handler, and keyboard listeners
  useEffect(() => {
    const canvas = canvasRef.current;
    const frame = frameRef.current;
    if (!canvas || !frame) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      const rect = frame.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = rect.width || 390;
      const h = rect.height || 700;
      canvasSizeRef.current = { w, h };
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (bgStarsRef.current.length === 0) {
        initBackgroundElements(w, h);
      }
      const run = runRef.current;
      if (run) {
        run.player.x = Math.max(32, Math.min(w - 32, run.player.x));
        run.alien.x = Math.max(36, Math.min(w - 36, run.alien.x));
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const onKeyDown = (e: KeyboardEvent) => {
      if (gameStateRef.current !== 'PLAYING' && gameStateRef.current !== 'PAUSED') return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        inputRef.current.left = true;
        inputRef.current.pointerActive = false;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        inputRef.current.right = true;
        inputRef.current.pointerActive = false;
      }
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        togglePause();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') inputRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') inputRef.current.right = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const spawnAsteroid = (run: RunState, w: number) => {
      const margin = 32;
      const radius = 15 + Math.random() * 17;
      let x = margin + Math.random() * (w - margin * 2);

      for (const s of run.stars) {
        if (s.y < 140 && Math.abs(s.x - x) < 58) {
          x = ((x + w * 0.45) % (w - margin * 2)) + margin;
        }
      }

      const vertices: { x: number; y: number }[] = [];
      const sides = 8 + Math.floor(Math.random() * 4);
      for (let i = 0; i < sides; i++) {
        const angle = (i / sides) * Math.PI * 2;
        const r = radius * (0.76 + Math.random() * 0.34);
        vertices.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r });
      }

      const speed =
        run.cfg.asteroidSpeedMin + Math.random() * (run.cfg.asteroidSpeedMax - run.cfg.asteroidSpeedMin);
      run.asteroids.push({
        x,
        y: -radius - 15,
        vx: (Math.random() - 0.5) * 28,
        vy: speed,
        radius,
        angle: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 3.2,
        vertices,
        craterOffset: {
          x: (Math.random() - 0.5) * radius * 0.45,
          y: (Math.random() - 0.5) * radius * 0.45,
          r: radius * 0.28,
        },
      });
    };

    const spawnQuestionStar = (run: RunState, w: number) => {
      const margin = 44;
      const x = margin + Math.random() * (w - margin * 2);
      run.stars.push({
        x,
        y: -30,
        vy: 138 + Math.random() * 25,
        radius: 21,
        pulse: 0,
      });
    };

    const updateBackground = (dt: number, speedFactor: number) => {
      const { w, h } = canvasSizeRef.current;
      for (const s of bgStarsRef.current) {
        s.y += s.speed * speedFactor * dt;
        if (s.y > h + 5) {
          s.y = -5;
          s.x = Math.random() * w;
        }
      }
      for (const p of bgPlanetsRef.current) {
        p.y += p.speed * speedFactor * dt;
        if (p.y > h + p.r * 3) {
          p.y = -p.r * 3;
          p.x = 30 + Math.random() * (w - 60);
        }
      }
    };

    const updateEffects = (run: RunState, dt: number) => {
      for (let i = run.particles.length - 1; i >= 0; i--) {
        const pt = run.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
        if (pt.life <= 0) run.particles.splice(i, 1);
      }

      for (let i = run.floatingTexts.length - 1; i >= 0; i--) {
        const ft = run.floatingTexts[i];
        ft.y -= 36 * dt;
        ft.life -= dt;
        if (ft.life <= 0) run.floatingTexts.splice(i, 1);
      }
    };

    const updateHUD = (run: RunState) => {
      if (hudScoreRef.current) hudScoreRef.current.textContent = String(Math.floor(run.score));
      if (hudDistRef.current) hudDistRef.current.textContent = run.distanceKm.toFixed(1) + ' km';
      if (hudSpeedRef.current) hudSpeedRef.current.textContent = String(Math.round(run.player.speed));

      const pct = Math.max(0, Math.min(100, run.alienDistance));
      if (hudRadarBarRef.current) hudRadarBarRef.current.style.width = pct + '%';

      const panel = radarPanelRef.current;
      const status = hudAlienStatusRef.current;
      if (panel && status) {
        panel.classList.remove('animate-danger', 'border-rose-500', 'border-amber-400/70', 'border-slate-700/80');
        if (pct < 26) {
          panel.classList.add('animate-danger', 'border-rose-500');
          status.className = 'font-bold text-rose-400 flex items-center gap-1';
          status.innerHTML = '<span>🚨</span> BAHAYA! Alien Sangat Dekat!';
        } else if (pct < 52) {
          panel.classList.add('border-amber-400/70');
          status.className = 'font-bold text-amber-300 flex items-center gap-1';
          status.innerHTML = '<span>⚠️</span> Waspada! Alien Mengejar';
        } else {
          panel.classList.add('border-slate-700/80');
          status.className = 'font-bold text-emerald-300 flex items-center gap-1';
          status.innerHTML = '<span>🛸</span> Jarak Alien: Aman';
        }
      }
    };

    const updateGameplay = (run: RunState, dt: number) => {
      const { w, h } = canvasSizeRef.current;
      run.elapsed += dt;
      const p = run.player;
      const a = run.alien;
      const cfg = run.cfg;

      if (p.boostTimer > 0) p.boostTimer = Math.max(0, p.boostTimer - dt);
      if (p.slowTimer > 0) p.slowTimer = Math.max(0, p.slowTimer - dt);
      if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
      if (a.boostTimer > 0) a.boostTimer = Math.max(0, a.boostTimer - dt);
      if (a.slowTimer > 0) a.slowTimer = Math.max(0, a.slowTimer - dt);
      if (run.shakeTimer > 0) run.shakeTimer = Math.max(0, run.shakeTimer - dt);

      const rampBonus = Math.min(35, run.elapsed * cfg.rampPerSec);
      let targetPlayerSpeed = cfg.playerBaseSpeed + rampBonus * 0.55;
      if (p.boostTimer > 0) targetPlayerSpeed += 92;
      if (p.slowTimer > 0) targetPlayerSpeed -= 52;
      p.speed += (targetPlayerSpeed - p.speed) * Math.min(1, dt * 6);

      let targetAlienSpeed = cfg.alienBaseSpeed + rampBonus;
      if (a.boostTimer > 0) targetAlienSpeed += 58;
      if (a.slowTimer > 0) targetAlienSpeed -= 40;
      a.speed += (targetAlienSpeed - a.speed) * Math.min(1, dt * 5);

      if (p.speed > run.maxSpeed) run.maxSpeed = p.speed;

      run.distanceKm += (p.speed * dt) / 48;
      run.score += p.speed * dt * 0.14;

      const speedDiff = p.speed - a.speed;
      run.alienDistance = Math.max(0, Math.min(100, run.alienDistance + speedDiff * 0.145 * dt));

      const moveSpeed = 305;
      let moveDir = 0;
      if (inputRef.current.left) moveDir -= 1;
      if (inputRef.current.right) moveDir += 1;

      if (inputRef.current.pointerActive && inputRef.current.pointerTargetX !== null) {
        const diffX = inputRef.current.pointerTargetX - p.x;
        p.vx = Math.max(-moveSpeed * 1.45, Math.min(moveSpeed * 1.45, diffX * 11));
      } else {
        p.vx = moveDir * moveSpeed;
      }

      p.x += p.vx * dt;
      const minX = 28;
      const maxX = w - 28;
      if (p.x < minX) {
        p.x = minX;
        p.vx = 0;
      }
      if (p.x > maxX) {
        p.x = maxX;
        p.vx = 0;
      }

      const desiredTilt = (p.vx / moveSpeed) * 0.24;
      p.tilt += (desiredTilt - p.tilt) * Math.min(1, dt * 12);

      const targetPlayerY = p.boostTimer > 0 ? h * 0.50 : h * 0.56;
      p.y += (targetPlayerY - p.y) * Math.min(1, dt * 4);

      a.wobblePhase += dt * 4.5;
      let alienTargetX = p.x + Math.sin(a.wobblePhase * 0.5) * 18;

      let targetStar: QuestionStar | null = null;
      for (const s of run.stars) {
        if (s.y > p.y + 18 && s.y < a.y + 35) {
          targetStar = s;
          break;
        }
      }
      if (targetStar && run.alienDistance > 16) {
        alienTargetX = targetStar.x;
      } else if (run.alienDistance < 14) {
        alienTargetX = p.x;
      }

      const alienTrackSpeed = a.boostTimer > 0 ? 235 : 155;
      const adx = alienTargetX - a.x;
      a.x += Math.max(-alienTrackSpeed * dt, Math.min(alienTrackSpeed * dt, adx * 4.2 * dt));
      a.x = Math.max(36, Math.min(w - 36, a.x));

      const safeBottomY = h - 42;
      const captureY = p.y + 24;
      const normDist = run.alienDistance / 100;
      const desiredAlienY = captureY + normDist * (safeBottomY - captureY);
      a.y += (desiredAlienY - a.y) * Math.min(1, dt * 7);

      if (Math.random() < (p.boostTimer > 0 ? 0.9 : 0.45)) {
        run.particles.push({
          x: p.x + (Math.random() - 0.5) * 9,
          y: p.y + 24,
          vx: (Math.random() - 0.5) * 20,
          vy: 140 + (p.boostTimer > 0 ? 150 : 0),
          life: 0.25,
          maxLife: 0.25,
          size: p.boostTimer > 0 ? 4.2 : 2.6,
          color: p.boostTimer > 0 ? '#22d3ee' : p.slowTimer > 0 ? '#f97316' : '#60a5fa',
        });
      }
      if (a.boostTimer > 0 && Math.random() < 0.85) {
        run.particles.push({
          x: a.x + (Math.random() - 0.5) * 34,
          y: a.y + 10,
          vx: (Math.random() - 0.5) * 40,
          vy: 90 + Math.random() * 60,
          life: 0.35,
          maxLife: 0.35,
          size: 3.5,
          color: '#f43f5e',
        });
      }

      run.asteroidSpawnTimer -= dt;
      if (run.asteroidSpawnTimer <= 0) {
        spawnAsteroid(run, w);
        const speedUpFactor = Math.max(0.68, 1 - run.elapsed * 0.004);
        run.asteroidSpawnTimer = cfg.asteroidInterval * speedUpFactor * (0.8 + Math.random() * 0.4);
      }

      run.starSpawnTimer -= dt;
      if (run.starSpawnTimer <= 0) {
        spawnQuestionStar(run, w);
        run.starSpawnTimer = cfg.starInterval * (0.88 + Math.random() * 0.24);
      }

      const scrollMult = p.speed / cfg.playerBaseSpeed;
      for (let i = run.asteroids.length - 1; i >= 0; i--) {
        const ast = run.asteroids[i];
        ast.x += ast.vx * dt;
        ast.y += ast.vy * scrollMult * dt;
        ast.angle += ast.rotSpeed * dt;

        if (ast.x < ast.radius || ast.x > w - ast.radius) ast.vx *= -1;

        const distP = Math.hypot(ast.x - p.x, ast.y - p.y);
        if (distP < (ast.radius + p.radius) * 0.82 && p.invulnTimer <= 0) {
          SoundFX.asteroidHit();
          spawnParticles(ast.x, ast.y, '#94a3b8', 16, 1.1);
          spawnParticles(p.x, p.y, '#fb923c', 12, 0.9);
          p.slowTimer = 1.9;
          p.boostTimer = Math.max(0, p.boostTimer - 2.0);
          p.invulnTimer = 1.1;
          run.alienDistance = Math.max(2, run.alienDistance - 8);
          run.shakeTimer = 0.32;
          run.shakeIntensity = 7;
          addFloatingText(p.x, p.y - 24, 'NABRAK ASTEROID!', '#fb923c');
          showGameToast('💥 Menabrak Asteroid! Kecepatan turun & Alien mendekat!', 'danger');
          run.asteroids.splice(i, 1);
          continue;
        }

        if (ast.y > h + ast.radius + 30) {
          run.asteroids.splice(i, 1);
        }
      }

      for (let i = run.stars.length - 1; i >= 0; i--) {
        const star = run.stars[i];
        star.y += star.vy * Math.max(0.85, scrollMult * 0.88) * dt;
        star.pulse += dt * 6;

        const distPlayer = Math.hypot(star.x - p.x, star.y - p.y);
        if (distPlayer < star.radius + p.radius + 4) {
          spawnParticles(star.x, star.y, '#fbbf24', 20, 1.1);
          run.stars.splice(i, 1);
          triggerQuizModal();
          return;
        }

        const distAlien = Math.hypot(star.x - a.x, star.y - a.y);
        if (distAlien < star.radius + a.radius + 4) {
          run.stars.splice(i, 1);
          const alienSuccess = Math.random() < cfg.alienCorrectChance;
          if (alienSuccess) {
            SoundFX.alienBoost();
            a.boostTimer = 4.2;
            a.slowTimer = 0;
            run.alienDistance = Math.max(3, run.alienDistance - 7);
            spawnParticles(a.x, a.y, '#f43f5e', 24, 1.3);
            addFloatingText(a.x, a.y - 28, 'ALIEN BENAR! LAJU +', '#fb7185');
            showGameToast('🛸 Alien ambil Bintang ? & menjawab BENAR! Alien MELESAT!', 'danger');
          } else {
            SoundFX.alienFail();
            a.slowTimer = 2.6;
            run.alienDistance = Math.min(100, run.alienDistance + 5);
            spawnParticles(a.x, a.y, '#a855f7', 16, 0.9);
            addFloatingText(a.x, a.y - 28, 'ALIEN SALAH JAWAB!', '#4ade80');
            showGameToast('🛸 Alien ambil Bintang ? tapi SALAH jawab! Alien melambat!', 'good');
          }
          continue;
        }

        if (star.y > h + 40) {
          run.stars.splice(i, 1);
        }
      }

      updateEffects(run, dt);

      const physicalDist = Math.hypot(a.x - p.x, a.y - p.y);
      if (run.alienDistance <= 0.5 || physicalDist < p.radius + a.radius - 6) {
        resetInputs();
        SoundFX.gameOver();
        setSyncedGameState('CAPTURING');
        run.captureTimer = 1.15;
        run.shakeTimer = 0.6;
        run.shakeIntensity = 11;
        spawnParticles(p.x, p.y, '#f43f5e', 36, 1.5);
        spawnParticles(p.x, p.y, '#22d3ee', 24, 1.2);
        showGameToast('🛸 TERTANGKAP ALIEN! Sistem Pesawat Lumpuh!', 'danger');
        return;
      }

      updateHUD(run);
    };

    const renderScene = () => {
      const { w, h } = canvasSizeRef.current;
      const run = runRef.current;
      const state = gameStateRef.current;

      ctx.save();

      if (run && run.shakeTimer > 0 && (state === 'PLAYING' || state === 'CAPTURING')) {
        const sx = (Math.random() - 0.5) * run.shakeIntensity * 2;
        const sy = (Math.random() - 0.5) * run.shakeIntensity * 2;
        ctx.translate(sx, sy);
      }

      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, '#030616');
      bgGrad.addColorStop(0.55, '#08102c');
      bgGrad.addColorStop(1, '#100c2b');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(-15, -15, w + 30, h + 30);

      for (const pl of bgPlanetsRef.current) {
        ctx.save();
        ctx.translate(pl.x, pl.y);
        ctx.globalAlpha = 0.28;
        if (pl.ring) {
          ctx.beginPath();
          ctx.ellipse(0, 0, pl.r * 1.9, pl.r * 0.45, -0.3, 0, Math.PI * 2);
          ctx.strokeStyle = '#fde68a';
          ctx.lineWidth = 4;
          ctx.stroke();
        }
        const g = ctx.createRadialGradient(-pl.r * 0.3, -pl.r * 0.3, 3, 0, 0, pl.r);
        g.addColorStop(0, pl.color1);
        g.addColorStop(1, pl.color2);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, pl.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      const isTurbo = Boolean(run && run.player.boostTimer > 0 && state === 'PLAYING');
      for (const s of bgStarsRef.current) {
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        if (isTurbo && s.size > 1.5) {
          ctx.fillRect(s.x, s.y - 14, s.size * 0.85, 18);
        } else {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * 0.65, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      if (run && (state === 'PLAYING' || state === 'PAUSED' || state === 'QUIZ' || state === 'CAPTURING')) {
        // Space lanes
        ctx.save();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
        ctx.lineWidth = 1;
        ctx.setLineDash([14, 18]);
        ctx.lineDashOffset = -(run.elapsed * (run.player.speed * 1.4)) % 32;
        for (let i = 1; i < 3; i++) {
          const lx = (w / 3) * i;
          ctx.beginPath();
          ctx.moveTo(lx, 0);
          ctx.lineTo(lx, h);
          ctx.stroke();
        }
        ctx.restore();

        // Asteroids
        for (const ast of run.asteroids) {
          ctx.save();
          ctx.translate(ast.x, ast.y);
          ctx.rotate(ast.angle);
          ctx.beginPath();
          ast.vertices.forEach((v, idx) => {
            if (idx === 0) ctx.moveTo(v.x, v.y);
            else ctx.lineTo(v.x, v.y);
          });
          ctx.closePath();
          const grad = ctx.createRadialGradient(-ast.radius * 0.3, -ast.radius * 0.3, 2, 0, 0, ast.radius);
          grad.addColorStop(0, '#94a3b8');
          grad.addColorStop(0.65, '#475569');
          grad.addColorStop(1, '#1e293b');
          ctx.fillStyle = grad;
          ctx.fill();
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(ast.craterOffset.x, ast.craterOffset.y, ast.craterOffset.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
          ctx.fill();
          ctx.restore();
        }

        // Question Stars (?)
        for (const star of run.stars) {
          ctx.save();
          ctx.translate(star.x, star.y);
          const scale = 1 + Math.sin(star.pulse) * 0.08;
          ctx.scale(scale, scale);

          const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, star.radius * 1.85);
          halo.addColorStop(0, 'rgba(251, 191, 36, 0.72)');
          halo.addColorStop(0.55, 'rgba(245, 158, 11, 0.25)');
          halo.addColorStop(1, 'rgba(251, 191, 36, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(0, 0, star.radius * 1.85, 0, Math.PI * 2);
          ctx.fill();

          ctx.beginPath();
          const spikes = 5;
          const outerR = star.radius;
          const innerR = star.radius * 0.48;
          for (let i = 0; i < spikes * 2; i++) {
            const r = i % 2 === 0 ? outerR : innerR;
            const ang = (i * Math.PI) / spikes - Math.PI / 2;
            const sx = Math.cos(ang) * r;
            const sy = Math.sin(ang) * r;
            if (i === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.closePath();
          ctx.fillStyle = '#fbbf24';
          ctx.fill();
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.fillStyle = '#451a03';
          ctx.font = '900 15px Orbitron, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('?', 0, 1.5);
          ctx.restore();
        }

        // Particles
        for (const pt of run.particles) {
          ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // Alien UFO
        {
          const a = run.alien;
          ctx.save();
          ctx.translate(a.x, a.y);

          if (run.alienDistance < 35) {
            const beamAlpha = (1 - run.alienDistance / 35) * 0.35;
            const beamGrad = ctx.createLinearGradient(0, -10, 0, -90);
            beamGrad.addColorStop(
              0,
              a.boostTimer > 0 ? `rgba(244, 63, 94, ${beamAlpha + 0.15})` : `rgba(168, 85, 247, ${beamAlpha})`
            );
            beamGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
            ctx.fillStyle = beamGrad;
            ctx.beginPath();
            ctx.moveTo(-12, -10);
            ctx.lineTo(12, -10);
            ctx.lineTo(36, -90);
            ctx.lineTo(-36, -90);
            ctx.closePath();
            ctx.fill();
          }

          if (a.boostTimer > 0) {
            const aura = ctx.createRadialGradient(0, 0, 8, 0, 0, 48);
            aura.addColorStop(0, 'rgba(244, 63, 94, 0.55)');
            aura.addColorStop(0.65, 'rgba(225, 29, 72, 0.25)');
            aura.addColorStop(1, 'rgba(244, 63, 94, 0)');
            ctx.fillStyle = aura;
            ctx.beginPath();
            ctx.arc(0, 0, 48, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.beginPath();
          ctx.arc(0, -2, 16, Math.PI, 0);
          ctx.closePath();
          ctx.fillStyle = 'rgba(74, 222, 128, 0.35)';
          ctx.fill();
          ctx.strokeStyle = '#86efac';
          ctx.lineWidth = 1.4;
          ctx.stroke();

          ctx.fillStyle = '#22c55e';
          ctx.beginPath();
          ctx.ellipse(0, -6, 6, 7, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#020617';
          ctx.beginPath();
          ctx.ellipse(-2.4, -7, 1.8, 2.5, -0.3, 0, Math.PI * 2);
          ctx.ellipse(2.4, -7, 1.8, 2.5, 0.3, 0, Math.PI * 2);
          ctx.fill();

          const ufoGrad = ctx.createLinearGradient(-32, 0, 32, 8);
          if (a.boostTimer > 0) {
            ufoGrad.addColorStop(0, '#fb7185');
            ufoGrad.addColorStop(0.5, '#be123c');
            ufoGrad.addColorStop(1, '#4c0519');
          } else {
            ufoGrad.addColorStop(0, '#c084fc');
            ufoGrad.addColorStop(0.5, '#7e22ce');
            ufoGrad.addColorStop(1, '#3b0764');
          }
          ctx.fillStyle = ufoGrad;
          ctx.beginPath();
          ctx.ellipse(0, 2, 32, 10, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = a.boostTimer > 0 ? '#fda4af' : '#e9d5ff';
          ctx.lineWidth = 1.4;
          ctx.stroke();

          const lights = [-20, -10, 0, 10, 20];
          lights.forEach((lx, idx) => {
            const blink = Math.floor(run.elapsed * 8 + idx) % 2 === 0;
            ctx.fillStyle = blink ? '#fde047' : '#38bdf8';
            ctx.beginPath();
            ctx.arc(lx, 4, 2.3, 0, Math.PI * 2);
            ctx.fill();
          });

          ctx.restore();
        }

        // Player Ship
        if (state !== 'CAPTURING' || Math.floor(run.captureTimer * 18) % 2 === 0) {
          const p = run.player;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.tilt);

          if (p.invulnTimer > 0 && Math.floor(p.invulnTimer * 16) % 2 === 0) {
            ctx.globalAlpha = 0.45;
          }

          if (p.boostTimer > 0) {
            const shield = ctx.createRadialGradient(0, 0, 10, 0, 0, 38);
            shield.addColorStop(0, 'rgba(34, 211, 238, 0.08)');
            shield.addColorStop(0.75, 'rgba(34, 211, 238, 0.42)');
            shield.addColorStop(1, 'rgba(34, 211, 238, 0)');
            ctx.fillStyle = shield;
            ctx.beginPath();
            ctx.arc(0, 0, 38, 0, Math.PI * 2);
            ctx.fill();
          }

          const flameLen = (p.boostTimer > 0 ? 38 : 19) + Math.random() * 10;
          const fGrad = ctx.createLinearGradient(0, 18, 0, 18 + flameLen);
          fGrad.addColorStop(0, '#ffffff');
          fGrad.addColorStop(0.35, p.boostTimer > 0 ? '#22d3ee' : p.slowTimer > 0 ? '#fb923c' : '#38bdf8');
          fGrad.addColorStop(1, 'rgba(59, 130, 246, 0)');
          ctx.fillStyle = fGrad;
          ctx.beginPath();
          ctx.moveTo(-7, 18);
          ctx.lineTo(0, 18 + flameLen);
          ctx.lineTo(7, 18);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = '#0284c7';
          ctx.strokeStyle = '#7dd3fc';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-8, 2);
          ctx.lineTo(-27, 20);
          ctx.lineTo(-22, 24);
          ctx.lineTo(-7, 15);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(8, 2);
          ctx.lineTo(27, 20);
          ctx.lineTo(22, 24);
          ctx.lineTo(7, 15);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          const bodyGrad = ctx.createLinearGradient(0, -28, 0, 20);
          bodyGrad.addColorStop(0, '#f0f9ff');
          bodyGrad.addColorStop(0.5, '#38bdf8');
          bodyGrad.addColorStop(1, '#1d4ed8');
          ctx.fillStyle = bodyGrad;
          ctx.beginPath();
          ctx.moveTo(0, -28);
          ctx.quadraticCurveTo(13, -6, 9, 20);
          ctx.lineTo(-9, 20);
          ctx.quadraticCurveTo(-13, -6, 0, -28);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#bae6fd';
          ctx.stroke();

          ctx.fillStyle = '#0f172a';
          ctx.strokeStyle = p.boostTimer > 0 ? '#67e8f9' : '#22d3ee';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(0, -4, 4.5, 9, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.restore();
        }

        // Floating texts
        ctx.font = '800 12px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        for (const ft of run.floatingTexts) {
          ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
          ctx.fillStyle = '#020617';
          ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
          ctx.fillStyle = ft.color;
          ctx.fillText(ft.text, ft.x, ft.y);
        }
        ctx.globalAlpha = 1;
      }

      ctx.restore();
    };

    let rafId = 0;
    const loop = (timestamp: number) => {
      if (!lastTimestampRef.current) lastTimestampRef.current = timestamp;
      const rawDt = (timestamp - lastTimestampRef.current) / 1000;
      const dt = Math.min(rawDt, 0.05);
      lastTimestampRef.current = timestamp;

      const state = gameStateRef.current;
      const run = runRef.current;

      if (state === 'PLAYING' && run) {
        const speedFactor = (run.player.speed / 120) * (run.player.boostTimer > 0 ? 1.85 : 1);
        updateBackground(dt, speedFactor);
        updateGameplay(run, dt);
      } else if (state === 'CAPTURING' && run) {
        updateBackground(dt, 0.35);
        updateEffects(run, dt);
        run.captureTimer -= dt;
        if (run.shakeTimer > 0) run.shakeTimer = Math.max(0, run.shakeTimer - dt);
        if (run.captureTimer <= 0) {
          showResultScreen();
        }
      } else if (state === 'TITLE' || state === 'DASHBOARD' || state === 'RESULT') {
        updateBackground(dt, 0.55);
      }

      renderScene();
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      clearQuizTimer();
    };
  }, [clearQuizTimer, initBackgroundElements, resetInputs, setSyncedGameState, showGameToast, showResultScreen, togglePause, triggerQuizModal]);

  // Pointer drag handlers on canvas
  const getCanvasX = (clientX: number) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    return rect ? clientX - rect.left : clientX;
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (gameStateRef.current !== 'PLAYING') return;
    inputRef.current.pointerActive = true;
    inputRef.current.pointerTargetX = getCanvasX(e.clientX);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (gameStateRef.current !== 'PLAYING' || !inputRef.current.pointerActive) return;
    inputRef.current.pointerTargetX = getCanvasX(e.clientX);
  };

  const handleCanvasPointerUp = () => {
    inputRef.current.pointerActive = false;
  };

  const startHold = (side: 'left' | 'right') => (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (gameStateRef.current !== 'PLAYING') return;
    inputRef.current.pointerActive = false;
    inputRef.current[side] = true;
    e.currentTarget.classList.add('active-press');
  };

  const endHold = (side: 'left' | 'right') => (e: React.PointerEvent<HTMLButtonElement>) => {
    inputRef.current[side] = false;
    e.currentTarget.classList.remove('active-press');
  };

  const currentLevelCfg = LEVEL_CONFIG[selectedDifficulty];

  return (
    <>
      <div className="desktop-cosmos">
        <div ref={frameRef} id="gameFrame" className="portrait-shell">
          {/* Canvas Latar Galaksi Berbintang & Arena */}
          <canvas
            ref={canvasRef}
            id="gameCanvas"
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={handleCanvasPointerMove}
            onPointerUp={handleCanvasPointerUp}
            onPointerCancel={handleCanvasPointerUp}
            onPointerLeave={handleCanvasPointerUp}
            className="absolute inset-0 z-0 touch-none"
          />

          {/* Label Pengembang Permanen (Pojok Kanan Atas Semua Layar) */}
          <div
            id="devBadge"
            className="absolute top-2.5 right-2.5 z-40 pointer-events-none flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/85 border border-cyan-400/50 shadow-[0_0_12px_rgba(34,211,238,0.3)] backdrop-blur-md"
          >
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="font-orbitron text-[10px] sm:text-[11px] font-bold tracking-wider text-cyan-200">
              Kapten DewiAsix
            </span>
          </div>

          {/* =======================================================
              HALAMAN 1: HALAMAN JUDUL (TITLE SCREEN)
              ======================================================= */}
          {gameState === 'TITLE' && (
            <section className="relative z-20 flex flex-col justify-between h-full px-5 pt-12 pb-5">
              {/* Tombol Audio di Pojok Kiri Atas */}
              <button
                onClick={toggleSound}
                aria-label="Toggle Suara"
                className="absolute top-2.5 left-2.5 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/80 border border-slate-600/60 hover:border-cyan-400 text-xs font-semibold text-slate-200 transition cursor-pointer"
              >
                <span>{soundEnabled ? '🔊' : '🔇'}</span>
                <span className="text-[11px]">{soundEnabled ? 'Suara ON' : 'Suara OFF'}</span>
              </button>

              {/* Header & Judul */}
              <div className="text-center mt-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-[11px] font-bold tracking-widest uppercase mb-2">
                  <span>🪐</span> Game Edukasi IPA SMP
                </div>
                <h1 className="font-orbitron text-4xl sm:text-[42px] font-black tracking-wider text-white neon-title leading-none">
                  SPACE WAR
                </h1>
                <p className="mt-2 text-xs sm:text-sm font-medium text-cyan-100/90 tracking-wide">
                  Misi Penjelajahan Tata Surya
                </p>
              </div>

              {/* Ilustrasi SVG Pesawat Luar Angkasa, Bintang ?, Planet & UFO Alien */}
              <div className="relative flex-1 flex items-center justify-center my-2">
                <div className="absolute w-52 h-52 rounded-full bg-cyan-500/15 blur-3xl" />
                <div className="absolute w-40 h-40 translate-y-16 rounded-full bg-purple-600/20 blur-2xl" />

                <svg viewBox="0 0 280 250" className="w-full max-w-[250px] h-auto drop-shadow-[0_12px_24px_rgba(0,0,0,0.65)]">
                  <defs>
                    <linearGradient id="shipBody" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#e0f2fe" />
                      <stop offset="50%" stopColor="#38bdf8" />
                      <stop offset="100%" stopColor="#1d4ed8" />
                    </linearGradient>
                    <linearGradient id="thrusterFlame" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="40%" stopColor="#22d3ee" />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="ufoMetal" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#c084fc" />
                      <stop offset="50%" stopColor="#7e22ce" />
                      <stop offset="100%" stopColor="#3b0764" />
                    </linearGradient>
                    <radialGradient id="saturnGrad" cx="35%" cy="35%" r="65%">
                      <stop offset="0%" stopColor="#fde68a" />
                      <stop offset="60%" stopColor="#d97706" />
                      <stop offset="100%" stopColor="#78350f" />
                    </radialGradient>
                  </defs>

                  <g transform="translate(222, 46) rotate(-18)">
                    <ellipse cx="0" cy="0" rx="36" ry="9" fill="none" stroke="#fcd34d" strokeWidth="4" opacity="0.55" />
                    <circle cx="0" cy="0" r="18" fill="url(#saturnGrad)" />
                    <path d="M -36 0 A 36 9 0 0 0 36 0" fill="none" stroke="#fde68a" strokeWidth="4" opacity="0.85" />
                  </g>

                  <g transform="translate(55, 58)" className="animate-pulse">
                    <circle cx="0" cy="0" r="24" fill="#fbbf24" opacity="0.2" />
                    <polygon
                      points="0,-20 6,-7 20,-7 9,3 13,17 0,9 -13,17 -9,3 -20,-7 -6,-7"
                      fill="#fbbf24"
                      stroke="#fef08a"
                      strokeWidth="2"
                    />
                    <text
                      x="0"
                      y="5"
                      textAnchor="middle"
                      fill="#451a03"
                      fontFamily="Orbitron"
                      fontWeight="900"
                      fontSize="15"
                    >
                      ?
                    </text>
                  </g>

                  <polygon points="235,148 250,142 260,154 252,168 236,166 229,156" fill="#64748b" stroke="#94a3b8" strokeWidth="1.5" />
                  <circle cx="243" cy="153" r="3" fill="#475569" />

                  <g className="animate-float" transform="translate(140, 96)">
                    <path d="M -11 32 L 0 62 L 11 32 Z" fill="url(#thrusterFlame)" />
                    <path d="M -6 32 L 0 48 L 6 32 Z" fill="#ffffff" opacity="0.85" />
                    <path d="M -12 8 L -42 32 L -36 38 L -10 26 Z" fill="#0284c7" stroke="#7dd3fc" strokeWidth="1.2" />
                    <path d="M 12 8 L 42 32 L 36 38 L 10 26 Z" fill="#0284c7" stroke="#7dd3fc" strokeWidth="1.2" />
                    <path
                      d="M 0 -42 C 14 -18 17 10 13 32 L -13 32 C -17 10 -14 -18 0 -42 Z"
                      fill="url(#shipBody)"
                      stroke="#bae6fd"
                      strokeWidth="1.5"
                    />
                    <ellipse cx="0" cy="-6" rx="6.5" ry="13" fill="#0f172a" stroke="#22d3ee" strokeWidth="2" />
                    <ellipse cx="-2" cy="-10" rx="2" ry="5" fill="#67e8f9" opacity="0.7" />
                    <rect x="-2" y="12" width="4" height="20" rx="2" fill="#e0f2fe" />
                  </g>

                  <g className="animate-alien" transform="translate(132, 202)">
                    <polygon points="-16,-8 16,-8 34,-36 -34,-36" fill="#a855f7" opacity="0.16" />
                    <path d="M -22 0 A 22 20 0 0 1 22 0 Z" fill="#4ade80" fillOpacity="0.35" stroke="#86efac" strokeWidth="1.5" />
                    <ellipse cx="0" cy="-6" rx="8" ry="9" fill="#22c55e" />
                    <ellipse cx="-3" cy="-7" rx="2.2" ry="3" fill="#020617" transform="rotate(-15 -3 -7)" />
                    <ellipse cx="3" cy="-7" rx="2.2" ry="3" fill="#020617" transform="rotate(15 3 -7)" />
                    <ellipse cx="0" cy="4" rx="44" ry="13" fill="url(#ufoMetal)" stroke="#d8b4fe" strokeWidth="1.5" />
                    <ellipse cx="0" cy="8" rx="26" ry="6" fill="#f43f5e" opacity="0.85" />
                    <circle cx="-28" cy="4" r="3" fill="#fde047" />
                    <circle cx="-14" cy="9" r="3" fill="#38bdf8" />
                    <circle cx="0" cy="10" r="3" fill="#fde047" />
                    <circle cx="14" cy="9" r="3" fill="#38bdf8" />
                    <circle cx="28" cy="4" r="3" fill="#fde047" />
                  </g>
                </svg>
              </div>

              {/* Tombol Aksi Utama */}
              <div className="space-y-2.5">
                <button
                  onClick={goToDashboard}
                  className="btn-space-primary w-full py-3.5 px-6 rounded-2xl font-orbitron font-extrabold text-base tracking-wider text-white flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>🚀</span> MULAI MISI
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      SoundFX.click();
                      setStoryboardOpen(true);
                    }}
                    className="btn-space-secondary py-2.5 px-3 rounded-2xl font-bold text-xs text-cyan-200 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>📋</span> STORYBOARD
                  </button>

                  <button
                    onClick={() => {
                      SoundFX.click();
                      setShareOpen(true);
                    }}
                    className="btn-space-secondary py-2.5 px-3 rounded-2xl font-bold text-xs text-amber-200 border-amber-400/45 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>🔗</span> SHARE HTML
                  </button>
                </div>

                <p className="text-center text-[11px] text-slate-400 pt-0.5">
                  Jawab soal Tata Surya dari Bintang <span className="text-amber-300 font-bold">?</span> agar melesat jauh dari Alien!
                </p>
              </div>
            </section>
          )}

          {/* =======================================================
              HALAMAN 2: HALAMAN DASHBOARD (PILIH LEVEL & ATURAN)
              ======================================================= */}
          {gameState === 'DASHBOARD' && (
            <section className="relative z-20 flex flex-col h-full px-4 pt-12 pb-4 overflow-y-auto thin-scroll">
              <button
                onClick={goToTitle}
                className="absolute top-2.5 left-2.5 flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900/85 border border-slate-600/60 hover:border-cyan-400 text-xs font-semibold text-slate-200 transition cursor-pointer"
              >
                <span>←</span> Kembali
              </button>

              <div className="mb-3">
                <h2 className="font-orbitron text-xl font-extrabold text-white tracking-wide flex items-center gap-2">
                  <span>🛰️</span> DASHBOARD MISI
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">Pilih tingkat kesulitan eksplorasi Tata Surya:</p>
              </div>

              <div className="space-y-2.5 mb-3">
                {/* EASY */}
                <div
                  onClick={() => handleSelectDifficulty('easy')}
                  className={`level-card rounded-2xl p-3 cursor-pointer relative ${
                    selectedDifficulty === 'easy' ? 'selected-easy' : ''
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-orbitron text-[11px] font-bold">
                        EASY
                      </span>
                      <span className="text-sm font-bold text-white">Mudah (Kadet)</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block leading-none">REKOR</span>
                      <span className="font-orbitron text-xs font-bold text-emerald-300">{highScores.easy}</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-snug">
                    Alien pelan • Asteroid jarang • Soal dasar Tata Surya • Peluang Alien benar:{' '}
                    <strong className="text-emerald-300">45%</strong>
                  </p>
                </div>

                {/* MEDIUM */}
                <div
                  onClick={() => handleSelectDifficulty('medium')}
                  className={`level-card rounded-2xl p-3 cursor-pointer relative ${
                    selectedDifficulty === 'medium' ? 'selected-medium' : ''
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-300 font-orbitron text-[11px] font-bold">
                        MEDIUM
                      </span>
                      <span className="text-sm font-bold text-white">Sedang (Pilot)</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block leading-none">REKOR</span>
                      <span className="font-orbitron text-xs font-bold text-amber-300">{highScores.medium}</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-snug">
                    Alien sedang • Asteroid moderat • Soal menengah Tata Surya • Peluang Alien benar:{' '}
                    <strong className="text-amber-300">65%</strong>
                  </p>
                </div>

                {/* HARD */}
                <div
                  onClick={() => handleSelectDifficulty('hard')}
                  className={`level-card rounded-2xl p-3 cursor-pointer relative ${
                    selectedDifficulty === 'hard' ? 'selected-hard' : ''
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-rose-500/20 border border-rose-400/50 text-rose-300 font-orbitron text-[11px] font-bold">
                        HARD
                      </span>
                      <span className="text-sm font-bold text-white">Sulit (Komandan)</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block leading-none">REKOR</span>
                      <span className="font-orbitron text-xs font-bold text-rose-300">{highScores.hard}</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-snug">
                    Alien cepat • Asteroid padat • Soal analitis SMP • Peluang Alien benar:{' '}
                    <strong className="text-rose-300">80%</strong>
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-900/80 border border-cyan-500/30 p-3 mb-3">
                <div className="text-[11px] font-bold text-cyan-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <span>⚡</span> Aturan Misi Singkat
                </div>
                <ul className="text-[11px] text-slate-200 space-y-1 leading-snug">
                  <li>
                    • <strong>Hindari Asteroid</strong> agar pesawat tidak melambat.
                  </li>
                  <li>
                    • <strong>Ambil Bintang <span className="text-amber-300 font-bold">?</span></strong> lalu jawab soal Tata Surya untuk{' '}
                    <strong>Turbo Boost</strong>!
                  </li>
                  <li>
                    • <strong>Awas Alien!</strong> Jika Alien menabrak Bintang <span className="text-amber-300 font-bold">?</span> &amp; berhasil
                    menjawab, ia juga akan <strong>makin cepat mengejar</strong>!
                  </li>
                  <li>
                    • Kontrol: <strong>Geser layar</strong>, tombol <strong>◀ ▶</strong>, atau keyboard{' '}
                    <strong>A/D / Panah</strong>.
                  </li>
                </ul>
              </div>

              <div className="mt-auto pt-1 space-y-2">
                <button
                  onClick={startGame}
                  className="btn-space-primary w-full py-3.5 px-5 rounded-2xl font-orbitron font-extrabold text-sm sm:text-base tracking-wider text-white flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>🔥</span> TERBANG SEKARANG!
                </button>
              </div>
            </section>
          )}

          {/* =======================================================
              HALAMAN 3: HUD PERMAINAN & KONTROL VIRTUAL
              ======================================================= */}
          {(gameState === 'PLAYING' || gameState === 'PAUSED' || gameState === 'QUIZ' || gameState === 'CAPTURING') && (
            <section className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-2.5">
              <div className="space-y-2">
                <div className="flex items-start justify-between pr-[126px]">
                  <div className="pointer-events-auto flex items-center gap-1.5">
                    <button
                      onClick={togglePause}
                      aria-label="Jeda Permainan"
                      className="w-8 h-8 rounded-xl bg-slate-900/85 border border-cyan-400/40 text-cyan-200 flex items-center justify-center font-bold text-xs hover:bg-slate-800 active:scale-95 transition cursor-pointer"
                    >
                      ⏸
                    </button>
                    <div className="px-2.5 py-1 rounded-xl bg-slate-950/80 border border-slate-700/70 backdrop-blur-sm">
                      <div className="flex items-center gap-2">
                        <div>
                          <span className="block text-[9px] text-slate-400 leading-none">SKOR</span>
                          <span ref={hudScoreRef} className="font-orbitron text-xs font-extrabold text-cyan-300">
                            0
                          </span>
                        </div>
                        <div className="w-px h-5 bg-slate-700" />
                        <div>
                          <span className="block text-[9px] text-slate-400 leading-none">JARAK</span>
                          <span ref={hudDistRef} className="font-orbitron text-xs font-bold text-white">
                            0 km
                          </span>
                        </div>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-orbitron font-bold border ${currentLevelCfg.badgeClass}`}
                        >
                          {currentLevelCfg.label}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Radar Jarak Alien & Speedometer */}
                <div
                  ref={radarPanelRef}
                  className="px-3 py-1.5 rounded-xl bg-slate-950/80 border border-slate-700/80 backdrop-blur-sm transition-colors"
                >
                  <div className="flex items-center justify-between text-[10px] mb-1">
                    <span ref={hudAlienStatusRef} className="font-bold text-emerald-300 flex items-center gap-1">
                      <span>🛸</span> Jarak Alien: Aman
                    </span>
                    <span className="font-orbitron font-bold text-cyan-300">
                      ⚡ <span ref={hudSpeedRef}>{currentLevelCfg.playerBaseSpeed}</span> km/s
                    </span>
                  </div>
                  <div className="relative w-full h-2.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                    <div
                      ref={hudRadarBarRef}
                      className="h-full rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 transition-all duration-100"
                      style={{ width: '66%' }}
                    />
                  </div>
                </div>

                {/* Notifikasi Dinamis */}
                {toast && (
                  <div
                    className={`mx-auto max-w-[95%] px-3 py-1.5 rounded-xl text-center text-[11px] font-bold shadow-lg backdrop-blur-md border animate-pop ${
                      toast.type === 'boost'
                        ? 'bg-cyan-950/90 border-cyan-400 text-cyan-200'
                        : toast.type === 'danger'
                        ? 'bg-rose-950/95 border-rose-400 text-rose-200'
                        : toast.type === 'good'
                        ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200'
                        : 'bg-amber-950/90 border-amber-400 text-amber-200'
                    }`}
                  >
                    {toast.text}
                  </div>
                )}
              </div>

              {/* Tombol Kontrol Virtual Kiri & Kanan */}
              <div className="pointer-events-auto flex items-center justify-between gap-3 pb-1 px-1">
                <button
                  ref={btnLeftRef}
                  onPointerDown={startHold('left')}
                  onPointerUp={endHold('left')}
                  onPointerCancel={endHold('left')}
                  onPointerLeave={endHold('left')}
                  aria-label="Geser Kiri"
                  className="touch-pad-btn flex-1 py-3.5 rounded-2xl flex items-center justify-center gap-1.5 text-cyan-200 font-orbitron font-bold text-sm touch-none cursor-pointer"
                >
                  <span className="text-lg">◀</span> KIRI
                </button>
                <button
                  ref={btnRightRef}
                  onPointerDown={startHold('right')}
                  onPointerUp={endHold('right')}
                  onPointerCancel={endHold('right')}
                  onPointerLeave={endHold('right')}
                  aria-label="Geser Kanan"
                  className="touch-pad-btn flex-1 py-3.5 rounded-2xl flex items-center justify-center gap-1.5 text-cyan-200 font-orbitron font-bold text-sm touch-none cursor-pointer"
                >
                  KANAN <span className="text-lg">▶</span>
                </button>
              </div>
            </section>
          )}

          {/* =======================================================
              OVERLAY PAUSE
              ======================================================= */}
          {gameState === 'PAUSED' && (
            <div className="absolute inset-0 z-30 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-5">
              <div className="w-full max-w-[300px] rounded-3xl bg-slate-900 border border-cyan-400/40 p-5 text-center shadow-2xl animate-pop">
                <div className="text-3xl mb-1">⏸️</div>
                <h3 className="font-orbitron text-xl font-extrabold text-white mb-1">MISI DIJEDA</h3>
                <p className="text-xs text-slate-400 mb-4">Siap melanjutkan penjelajahan Tata Surya?</p>
                <div className="space-y-2.5">
                  <button
                    onClick={togglePause}
                    className="btn-space-primary w-full py-3 rounded-xl font-orbitron font-bold text-sm text-white cursor-pointer"
                  >
                    ▶ LANJUTKAN
                  </button>
                  <button
                    onClick={toggleSound}
                    className="btn-space-secondary w-full py-2.5 rounded-xl font-bold text-xs text-cyan-200 cursor-pointer"
                  >
                    {soundEnabled ? '🔊 Suara: ON' : '🔇 Suara: OFF'}
                  </button>
                  <button
                    onClick={goToDashboard}
                    className="w-full py-2.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 font-bold text-xs hover:bg-rose-900/60 transition cursor-pointer"
                  >
                    🏠 Keluar ke Dashboard
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* =======================================================
              POP-UP KUIS TATA SURYA (SAAT MENGAMBIL BINTANG ?)
              ======================================================= */}
          {gameState === 'QUIZ' && activeQuiz && (
            <div className="absolute inset-0 z-30 bg-slate-950/88 backdrop-blur-md flex items-center justify-center p-3.5">
              <div className="w-full rounded-3xl bg-slate-900/95 border-2 border-amber-400/60 p-4 shadow-[0_0_35px_rgba(251,191,36,0.25)] animate-pop max-h-[90%] overflow-y-auto thin-scroll">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="w-6 h-6 rounded-full bg-amber-400 text-amber-950 font-orbitron font-black text-xs flex items-center justify-center">
                      ?
                    </span>
                    <span className="font-orbitron text-xs font-bold text-amber-300 tracking-wide">KUIS TURBO BOOST</span>
                  </div>
                  <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-800 border border-slate-600">
                    <span className="text-xs">⏱️</span>
                    <span className="font-orbitron text-xs font-extrabold text-amber-300">{Math.ceil(quizTimeLeft)}s</span>
                  </div>
                </div>

                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mb-3">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-cyan-400 transition-all duration-100"
                    style={{ width: `${(quizTimeLeft / 15) * 100}%` }}
                  />
                </div>

                <div className="p-3 rounded-2xl bg-slate-950/90 border border-slate-700/80 mb-3">
                  <p className="text-[13px] sm:text-sm font-semibold text-white leading-snug">{activeQuiz.q}</p>
                </div>

                <div className="space-y-2 mb-3">
                  {activeQuiz.options.map((optText, idx) => {
                    const letters = ['A', 'B', 'C', 'D'];
                    let btnClass =
                      'bg-slate-800/90 hover:bg-slate-700/90 border-slate-600/80 text-slate-100';
                    if (quizAnswered) {
                      if (idx === activeQuiz.answer) {
                        btnClass = 'bg-emerald-900/80 border-emerald-400 text-emerald-100';
                      } else if (idx === quizSelectedIdx && quizSelectedIdx !== activeQuiz.answer) {
                        btnClass = 'bg-rose-900/80 border-rose-400 text-rose-100';
                      } else {
                        btnClass = 'bg-slate-800/90 border-slate-600/80 text-slate-100 opacity-55';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        disabled={quizAnswered}
                        onClick={() => submitQuizAnswer(idx)}
                        className={`w-full text-left px-3 py-2.5 rounded-xl border text-xs sm:text-[13px] font-medium flex items-start gap-2.5 transition active:scale-[0.99] cursor-pointer disabled:cursor-default ${btnClass}`}
                      >
                        <span className="shrink-0 w-5 h-5 rounded-md bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 font-orbitron font-bold text-[11px] flex items-center justify-center mt-0.5">
                          {letters[idx]}
                        </span>
                        <span className="leading-snug">{optText}</span>
                      </button>
                    );
                  })}
                </div>

                {quizAnswered && (
                  <>
                    <div
                      className={`rounded-2xl p-3 text-xs leading-snug mb-3 border animate-pop ${
                        quizSelectedIdx === activeQuiz.answer
                          ? 'bg-emerald-950/85 border-emerald-400/70'
                          : 'bg-rose-950/85 border-rose-400/70'
                      }`}
                    >
                      <div
                        className={`font-orbitron font-bold text-xs mb-1 ${
                          quizSelectedIdx === activeQuiz.answer ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        {quizSelectedIdx === activeQuiz.answer
                          ? '✅ BENAR! TURBO BOOST AKTIF (+KECEPATAN & SKOR)'
                          : quizIsTimeout
                          ? '⏱️ WAKTU HABIS! Pesawat sedikit melambat.'
                          : '❌ KURANG TEPAT! Alien makin mendekat.'}
                      </div>
                      <p className="text-slate-100">{activeQuiz.explain}</p>
                    </div>

                    <button
                      onClick={resumeAfterQuiz}
                      className="btn-space-primary w-full py-3 rounded-xl font-orbitron font-extrabold text-xs tracking-wider text-white cursor-pointer"
                    >
                      {quizSelectedIdx === activeQuiz.answer ? '🚀 AKTIFKAN TURBO BOOST!' : '⚡ LANJUTKAN MISI'}
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* =======================================================
              HALAMAN 4: HALAMAN HASIL PERMAINAN (RESULT SCREEN)
              ======================================================= */}
          {gameState === 'RESULT' && resultSummary && (
            <section className="relative z-20 flex flex-col h-full px-4 pt-12 pb-4 overflow-y-auto thin-scroll">
              <div className="text-center mb-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/50 text-rose-300 text-[10px] font-orbitron font-bold tracking-widest uppercase mb-1.5">
                  <span>🛸</span> TERTANGKAP ALIEN! MISI BERAKHIR
                </div>
                <div className="text-4xl my-1">{resultSummary.medal}</div>
                <h2 className="font-orbitron text-lg font-extrabold text-amber-300 tracking-wide">
                  {resultSummary.rank}
                </h2>
                {resultSummary.isNewRecord && (
                  <div className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-400 text-amber-300 text-[10px] font-bold">
                    ✨ REKOR BARU TERCIPTA! ✨
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="rounded-2xl bg-slate-900/90 border border-cyan-500/35 p-2.5 text-center">
                  <span className="block text-[10px] text-slate-400 font-semibold">SKOR AKHIR</span>
                  <span className="font-orbitron text-xl font-black text-cyan-300">{resultSummary.score}</span>
                </div>
                <div className="rounded-2xl bg-slate-900/90 border border-amber-500/35 p-2.5 text-center">
                  <span className="block text-[10px] text-slate-400 font-semibold">REKOR TERBAIK</span>
                  <span className="font-orbitron text-xl font-black text-amber-300">{resultSummary.highScore}</span>
                </div>
                <div className="rounded-2xl bg-slate-900/85 border border-slate-700 p-2 text-center">
                  <span className="block text-[10px] text-slate-400">JARAK TEMPUH</span>
                  <span className="font-orbitron text-sm font-bold text-white">
                    {resultSummary.distanceKm.toFixed(1)} km
                  </span>
                </div>
                <div className="rounded-2xl bg-slate-900/85 border border-slate-700 p-2 text-center">
                  <span className="block text-[10px] text-slate-400">KECEPATAN MAKS</span>
                  <span className="font-orbitron text-sm font-bold text-cyan-200">
                    {Math.round(resultSummary.maxSpeed)} km/s
                  </span>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-900/85 border border-purple-500/35 p-2.5 mb-3 flex items-center justify-between">
                <div>
                  <span className="block text-[10px] text-purple-300 font-bold uppercase tracking-wider">
                    Performa Kuis Tata Surya
                  </span>
                  <span className="text-xs font-semibold text-white">
                    {resultSummary.quizCorrect} / {resultSummary.quizTotal} Soal Benar
                  </span>
                </div>
                <div className="px-3 py-1 rounded-xl bg-purple-500/20 border border-purple-400/40 font-orbitron text-sm font-extrabold text-purple-200">
                  {resultSummary.accuracy}%
                </div>
              </div>

              <div className="rounded-2xl bg-slate-900/85 border border-cyan-500/30 p-3 mb-3 flex-1">
                <div className="text-[11px] font-bold text-cyan-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  {resultSummary.wrongHistory.length > 0 ? (
                    <>
                      <span>📝</span> Evaluasi Soal yang Perlu Dipelajari
                    </>
                  ) : (
                    <>
                      <span>🌟</span> Fakta Menarik Tata Surya
                    </>
                  )}
                </div>
                <div className="space-y-2 text-[11px] text-slate-200 leading-snug">
                  {resultSummary.wrongHistory.length > 0
                    ? resultSummary.wrongHistory.map((item, i) => (
                        <div key={i} className="p-2 rounded-xl bg-slate-950/80 border border-slate-700/80">
                          <p className="font-semibold text-white mb-0.5">{item.q}</p>
                          <p className="text-emerald-300 font-bold">Jawaban Benar: {item.correctAnswer}</p>
                          <p className="text-slate-300 text-[10px] mt-0.5">{item.explain}</p>
                        </div>
                      ))
                    : resultSummary.facts.map((f, i) => (
                        <div key={i} className="p-2 rounded-xl bg-slate-950/80 border border-cyan-500/25">
                          <p className="font-bold text-cyan-300 mb-0.5">{f.title}</p>
                          <p className="text-slate-200 text-[10px]">{f.text}</p>
                        </div>
                      ))}
                </div>
              </div>

              <div className="space-y-2 mt-auto pt-1">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={startGame}
                    className="btn-space-primary py-3 rounded-2xl font-orbitron font-extrabold text-xs tracking-wider text-white flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>🔄</span> MAIN LAGI
                  </button>
                  <button
                    onClick={goToDashboard}
                    className="btn-space-secondary py-3 rounded-2xl font-orbitron font-bold text-xs tracking-wider text-cyan-200 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>🛰️</span> DASHBOARD
                  </button>
                </div>
                <button
                  onClick={() => {
                    SoundFX.click();
                    setShareOpen(true);
                  }}
                  className="btn-space-secondary w-full py-2.5 rounded-2xl font-bold text-xs text-amber-200 border-amber-400/45 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>🔗</span> BAGIKAN / UNDUH FILE HTML
                </button>
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Modal Storyboard 1 Halaman */}
      <StoryboardModal
        open={storyboardOpen}
        onClose={() => {
          SoundFX.click();
          setStoryboardOpen(false);
        }}
      />

      {/* Modal Bagikan & Unduh HTML */}
      <ShareModal open={shareOpen} onClose={() => setShareOpen(false)} />
    </>
  );
}
