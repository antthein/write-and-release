const PROMPTS = [
  'What felt heavy today?',
  'What would you tell a friend in your shoes?',
  'What are you ready to leave behind?',
  'No one will read this — write honestly.',
  'Let it be messy. You can release it when ready.',
];

const TOAST_MESSAGES = [
  'Released. It\'s gone.',
  'Let go. Breathe.',
  'You released it. Well done.',
  'Gone — like it never was.',
];

const RELEASE_MS = 1400;
const TOAST_MS = 3200;

document.addEventListener('DOMContentLoaded', () => {
  const textarea = document.getElementById('thoughtInput');
  const releaseBtn = document.getElementById('releaseBtn');
  const clearBtn = document.getElementById('clearBtn');
  const inputArea = document.getElementById('inputArea');
  const message = document.getElementById('message');
  const themeToggle = document.getElementById('themeToggle');
  const charCount = document.getElementById('charCount');
  const promptHint = document.getElementById('promptHint');
  const toastText = message.querySelector('.toast-text');
  const maxLen = Number(textarea.getAttribute('maxlength')) || 2000;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let isReleasing = false;
  let particleInterval = null;

  initTheme();
  setPrompt();
  updateControls();
  textarea.focus();

  textarea.addEventListener('input', updateControls);

  textarea.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!releaseBtn.disabled) releaseThought();
    }
    if (e.key === 'Escape' && textarea.value && !isReleasing) {
      e.preventDefault();
      clearText();
    }
  });

  releaseBtn.addEventListener('click', releaseThought);
  clearBtn.addEventListener('click', clearText);
  themeToggle.addEventListener('click', toggleTheme);

  window.addEventListener('beforeunload', () => {
    textarea.value = '';
  });

  if (!prefersReducedMotion) {
    startAmbientParticles();
  }

  const shortcutHint = document.querySelector('.shortcut-hint');
  if (shortcutHint && /Mac|iPhone|iPad/.test(navigator.platform)) {
    shortcutHint.innerHTML = '<kbd>⌘</kbd> + <kbd>Enter</kbd> to release';
  }

  function initTheme() {
    const saved = localStorage.getItem('wr-theme');
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = saved || (systemDark ? 'dark' : 'light');
    applyTheme(theme);
  }

  function applyTheme(theme) {
    document.body.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
    document.documentElement.style.colorScheme = theme === 'dark' ? 'dark' : 'light';
    themeToggle.setAttribute(
      'aria-label',
      theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
    );
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.content = theme === 'dark' ? '#14121a' : '#e8e4f0';
    }
  }

  function toggleTheme() {
    const next = document.body.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem('wr-theme', next);
  }

  function setPrompt() {
    const prompt = PROMPTS[Math.floor(Math.random() * PROMPTS.length)];
    promptHint.textContent = prompt;
  }

  function updateControls() {
    const len = textarea.value.length;
    const hasText = textarea.value.trim().length > 0;

    charCount.textContent = `${len} / ${maxLen}`;
    charCount.classList.toggle('near-limit', len >= maxLen * 0.9);

    releaseBtn.disabled = !hasText || isReleasing;
    clearBtn.disabled = !hasText || isReleasing;
  }

  function clearText() {
    if (isReleasing || !textarea.value) return;
    textarea.value = '';
    updateControls();
    textarea.focus();
  }

  function releaseThought() {
    if (isReleasing || !textarea.value.trim()) return;

    isReleasing = true;
    releaseBtn.disabled = true;
    clearBtn.disabled = true;
    releaseBtn.classList.add('releasing', 'fading-out');
    inputArea.classList.add('releasing');

    if (!prefersReducedMotion) {
      spawnBurstParticles();
    }

    setTimeout(() => {
      textarea.value = '';
      inputArea.classList.remove('releasing');
      releaseBtn.classList.remove('releasing', 'fading-out');
      isReleasing = false;
      updateControls();
      showToast();
      setPrompt();
      textarea.focus();
    }, prefersReducedMotion ? 200 : RELEASE_MS);
  }

  function showToast() {
    toastText.textContent = TOAST_MESSAGES[Math.floor(Math.random() * TOAST_MESSAGES.length)];
    message.hidden = false;
    message.classList.add('show');

    setTimeout(() => {
      message.classList.remove('show');
      setTimeout(() => {
        message.hidden = true;
      }, 400);
    }, TOAST_MS);
  }

  function spawnBurstParticles() {
    const rect = inputArea.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const count = 24;

    for (let i = 0; i < count; i += 1) {
      const el = document.createElement('div');
      el.className = 'burst-particle';
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const dist = 60 + Math.random() * 100;
      el.style.left = `${cx}px`;
      el.style.top = `${cy}px`;
      el.style.setProperty('--bx', `${Math.cos(angle) * dist}px`);
      el.style.setProperty('--by', `${Math.sin(angle) * dist - 40}px`);
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1000);
    }
  }

  function startAmbientParticles() {
    const container = document.getElementById('particles-container');
    if (!container) return;

    particleInterval = setInterval(() => {
      if (document.hidden) return;

      const particle = document.createElement('div');
      particle.className = 'particle';

      const size = Math.random() * 4 + 2;
      const left = Math.random() * 100;
      const duration = Math.random() * 18 + 14;
      const drift = `${(Math.random() - 0.5) * 80}px`;

      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      particle.style.left = `${left}%`;
      particle.style.setProperty('--float-duration', `${duration}s`);
      particle.style.setProperty('--drift', drift);

      container.appendChild(particle);
      setTimeout(() => particle.remove(), duration * 1000);
    }, 2200);
  }
});
