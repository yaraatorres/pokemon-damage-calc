import { store } from './stateManager.js';
import { renderHpBar } from './hpBar.js';
import { bindTouchControls } from './touchControls.js';

const POKEBALL_TYPES = [
  {
    id: 'poke',
    label: 'Pokébola',
    topColor: '#ef4444',
    detail: ''
  },
  {
    id: 'love',
    label: 'Love Ball',
    topColor: '#f472b6',
    detail: `
      <path d="M 32 23 C 29 19, 23 20, 23 24 C 23 28, 32 31, 32 31 C 32 31, 41 28, 41 24 C 41 20, 35 19, 32 23 Z" fill="#fce7f3" />
    `
  },
  {
    id: 'great',
    label: 'Great Ball',
    topColor: '#0284c7',
    detail: `
      <path d="M 10 22 L 22 34 L 17 39 L 6 28 Z" fill="#ef4444" />
      <path d="M 54 22 L 42 34 L 47 39 L 58 28 Z" fill="#ef4444" />
    `
  },
  {
    id: 'ultra',
    label: 'Ultra Ball',
    topColor: '#1e293b',
    detail: `
      <path d="M 18 8 L 24 8 L 24 26 L 18 26 Z" fill="#facc15" />
      <path d="M 40 8 L 46 8 L 46 26 L 40 26 Z" fill="#facc15" />
    `
  },
  {
    id: 'master',
    label: 'Master Ball',
    topColor: '#7e22ce',
    detail: `
      <circle cx="16" cy="20" r="6" fill="#ec4899" />
      <circle cx="48" cy="20" r="6" fill="#ec4899" />
      <path d="M 25 22 L 25 13 L 32 19 L 39 13 L 39 22" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
    `
  }
];

function initMagicSparkles() {
  const canvas = document.getElementById('sparkle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = 0;
  let height = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener('resize', resize);

  // Paleta encantada: rosa claro, lilás, dourado estrela, branco perolado e azul-céu
  const colors = [
    { core: '#ffffff', glow: 'rgba(244, 114, 182, 0.9)' }, // Rosa mágico
    { core: '#fffbeb', glow: 'rgba(253, 224, 71, 0.9)' },  // Dourado estrela
    { core: '#ffffff', glow: 'rgba(192, 132, 252, 0.9)' }, // Lilás fada
    { core: '#f0f9ff', glow: 'rgba(125, 211, 252, 0.85)' } // Azul cristal
  ];

  const particles = Array.from({ length: 42 }, (_, idx) => {
    const palette = colors[idx % colors.length];
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 6 + 3.5,
      isStar: idx % 2 === 0, // Metade estrelinhas de 4 pontas, metade orbes brilhantes
      vx: (Math.random() - 0.5) * 0.35,
      vy: -(Math.random() * 0.4 + 0.15),
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: Math.random() * 0.035 + 0.015,
      palette
    };
  });

  function drawFourPointStar(x, y, radius, alpha, palette) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;

    // Halo luminoso suave
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 2.4);
    grad.addColorStop(0, palette.core);
    grad.addColorStop(0.4, palette.glow);
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 2.4, 0, Math.PI * 2);
    ctx.fill();

    // Estrela de 4 pontas cintilante
    ctx.fillStyle = palette.core;
    ctx.beginPath();
    const inner = radius * 0.24;
    ctx.moveTo(0, -radius);
    ctx.quadraticCurveTo(inner, -inner, radius, 0);
    ctx.quadraticCurveTo(inner, inner, 0, radius);
    ctx.quadraticCurveTo(-inner, inner, -radius, 0);
    ctx.quadraticCurveTo(-inner, -inner, 0, -radius);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function drawOrb(x, y, radius, alpha, palette) {
    ctx.save();
    ctx.globalAlpha = alpha;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, radius * 2);
    grad.addColorStop(0, palette.core);
    grad.addColorStop(0.45, palette.glow);
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    for (const p of particles) {
      p.x += p.vx + Math.sin(p.phase * 0.6) * 0.18;
      p.y += p.vy;
      p.phase += p.twinkleSpeed;

      // Reaparece suavemente na base ao sair pelo topo
      if (p.y < -20) {
        p.y = height + 20;
        p.x = Math.random() * width;
      }
      if (p.x < -20) p.x = width + 20;
      if (p.x > width + 20) p.x = -20;

      const twinkle = 0.35 + ((Math.sin(p.phase) + 1) / 2) * 0.65;
      const pulseSize = p.size * (0.8 + ((Math.sin(p.phase) + 1) / 2) * 0.45);

      if (p.isStar) {
        drawFourPointStar(p.x, p.y, pulseSize, twinkle, p.palette);
      } else {
        drawOrb(p.x, p.y, pulseSize * 0.55, twinkle * 0.9, p.palette);
      }
    }

    requestAnimationFrame(animate);
  }

  animate();
}

function getPokeballSvg(ballType, uid) {
  const clipId = `ball-clip-${uid}`;
  return `
    <svg class="pokeball-svg" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <clipPath id="${clipId}">
          <circle cx="32" cy="32" r="28" />
        </clipPath>
      </defs>

      <g clip-path="url(#${clipId})">
        <rect x="0" y="32" width="64" height="32" fill="#f8fafc" />
        <rect x="0" y="0" width="64" height="32" fill="${ballType.topColor}" />
        ${ballType.detail}
        <rect x="0" y="28.5" width="64" height="7" fill="#0f172a" />
      </g>

      <circle cx="32" cy="32" r="28" fill="none" stroke="#0f172a" stroke-width="4.5" />
      <circle cx="32" cy="32" r="9.5" fill="#f8fafc" stroke="#0f172a" stroke-width="4" />
      <circle cx="32" cy="32" r="4" fill="#e2e8f0" />
      <ellipse cx="22" cy="15" rx="5" ry="2.5" transform="rotate(-28 22 15)" fill="rgba(255,255,255,0.55)" />
    </svg>
  `;
}

function initPokeballSelectors() {
  const playerBallIndex = { p1: 0, p2: 1 }; // P1 começa com Pokébola, P2 com Love Ball
  const allBallClasses = POKEBALL_TYPES.map((b) => `ball-${b.id}`);

  document.querySelectorAll('[data-ball-selector]').forEach((btn) => {
    const playerId = btn.dataset.ballSelector;
    const zone = document.querySelector(`.player-zone[data-player="${playerId}"]`);

    const applyBallTheme = (animate = false) => {
      const ball = POKEBALL_TYPES[playerBallIndex[playerId]];
      btn.innerHTML = getPokeballSvg(ball, `${playerId}-${ball.id}`);
      btn.title = `${ball.label} (toque para trocar)`;

      if (zone) {
        zone.classList.remove(...allBallClasses);
        zone.classList.add(`ball-${ball.id}`);
      }

      if (animate) {
        btn.classList.remove('ball-spin');
        void btn.offsetWidth;
        btn.classList.add('ball-spin');
      }
    };

    applyBallTheme(false);

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      playerBallIndex[playerId] = (playerBallIndex[playerId] + 1) % POKEBALL_TYPES.length;
      if (navigator.vibrate) navigator.vibrate(15);
      applyBallTheme(true);
    });
  });
}

const comboState = {
  p1: { total: 0, el: null, timer: null },
  p2: { total: 0, el: null, timer: null }
};

function triggerBattleFeedback(playerId, delta) {
  const zone = document.querySelector(`.player-zone[data-player="${playerId}"]`);
  if (!zone) return;

  const card = zone.querySelector('.player-card');
  const hud = zone.querySelector('.battle-hud');
  const isDamage = delta < 0;

  if (card) {
    card.classList.remove('hit-damage', 'hit-heal');
    void card.offsetWidth;
    card.classList.add(isDamage ? 'hit-damage' : 'hit-heal');
  }

  if (!hud) return;
  const combo = comboState[playerId];

  if ((combo.total < 0 && delta > 0) || (combo.total > 0 && delta < 0)) {
    combo.total = 0;
  }

  combo.total += delta;

  if (!combo.el || !combo.el.isConnected) {
    const badge = document.createElement('span');
    badge.className = 'floating-delta';
    hud.appendChild(badge);
    combo.el = badge;
  }

  const el = combo.el;
  el.textContent = combo.total > 0 ? `+${combo.total}` : `${combo.total}`;
  el.classList.remove('is-damage', 'is-heal');
  el.classList.add(combo.total < 0 ? 'is-damage' : 'is-heal');

  el.style.animation = 'none';
  void el.offsetWidth;
  el.style.animation = '';

  clearTimeout(combo.timer);
  combo.timer = setTimeout(() => {
    el.remove();
    combo.el = null;
    combo.total = 0;
  }, 950);
}

function init() {
  const arena = document.getElementById('app');
  const rotateBtn = document.getElementById('btn-rotate-board');
  const p1Container = document.getElementById('hp-bar-p1');
  const p2Container = document.getElementById('hp-bar-p2');

  initMagicSparkles();
  initPokeballSelectors();

  const syncUI = (state) => {
    renderHpBar(p1Container, state.p1, 'p1');
    renderHpBar(p2Container, state.p2, 'p2');
  };

  store.subscribe(syncUI);
  syncUI(store.state);

  bindTouchControls(document, (playerId, delta) => {
    const prevHp = store.getPlayer(playerId)?.hp ?? 0;
    store.updateHp(playerId, delta);
    const nextHp = store.getPlayer(playerId)?.hp ?? 0;

    const actualDelta = nextHp - prevHp;
    if (actualDelta !== 0) {
      triggerBattleFeedback(playerId, actualDelta);
    }
  });

  const nameInputs = document.querySelectorAll('.pokemon-name, .player-label');
  nameInputs.forEach((input) => {
    const resizeInput = () => {
      const length = Math.max(6, input.value.length + 1);
      input.style.width = `${length}ch`;
    };
    resizeInput();
    input.addEventListener('input', resizeInput);
    input.addEventListener('blur', () => {
      if (!input.value.trim() && input.dataset.default) {
        input.value = input.dataset.default;
      }
      resizeInput();
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') input.blur();
    });
  });

  if (rotateBtn && arena) {
    let rotationState = 0;
    rotateBtn.addEventListener('click', () => {
      rotationState = (rotationState + 1) % 3;
      arena.classList.remove('tabletop-mode', 'board-flipped');

      if (rotationState === 1) {
        arena.classList.add('tabletop-mode');
      } else if (rotationState === 2) {
        arena.classList.add('board-flipped');
      }
    });
  }

  console.info('[Pokemon Calc Damage] Aplicação inicializada com sucesso.');
}

document.addEventListener('DOMContentLoaded', init);