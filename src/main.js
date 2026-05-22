const STORAGE_KEY = 'cv-theme';
const BASE_PANIC = 8;
const MAX_PANIC = 140;

const panicPhrases = [
  'Модель сказала accuracy 0.99. Датасет тихо засмеялся.',
  'Кнопка нажата. Резюме делает `git stash` здравого смысла.',
  'CI задумался. Это не ошибка, это драматическая пауза.',
  'pandas держится. CSV улыбается слишком уверенно.',
  'Паника повышена, но pull request всё ещё выглядит прилично.',
  'Собеседование началось. Вопрос: "Расскажите о себе". Ответ: "import pandas as pd".',
  'Страница вспомнила все дедлайны и один забытый merge conflict.',
  'Jupyter Notebook включил режим "а почему эта ячейка работала вчера?".',
  'Кандидат стабилен. Данные уже нет.',
];

const weirdPhrases = [
  'git commit -m "почти финал"',
  'git push --force-with-fear',
  'git commit -m "ой"',
  '404: спокойствие не найдено',
  'accuracy: подозрительно;',
  'README смотрит осуждающе',
  'merge conflict внутри души',
  'pip install удача',
  'NaN detected',
  'git blame: это был я',
  'HTTP 418: я датасет',
  'CI моргнул первым',
  'notebook не закоммичен',
  'ветка ушла в лес',
];

const callCaptions = [
  'HR кивает. Возможно, это лаг. Возможно, уважение.',
  'Вопрос: “Почему именно Data Science?” Ответ строит график распределения.',
  'Камера показывает уверенность, хотя в фоне открыт `git status`.',
  'Кандидат делится экраном. Экран делится confusion matrix.',
  'Связь стабильная. Самооценка проходит кросс-валидацию.',
  'В чате написали: “видно и слышно”. Модель считает это true positive.',
  'HR спросил про переобучение. Где-то тихо закрылся лишний признак.',
];

const getInitialTheme = () => {
  const savedTheme = localStorage.getItem(STORAGE_KEY);

  if (savedTheme) {
    return savedTheme;
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
};

const applyTheme = (theme) => {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem(STORAGE_KEY, theme);
};

const themeToggle = document.getElementById('theme-toggle');
const interviewToggle = document.getElementById('interview-toggle');
const panicButton = document.getElementById('panic-button');
const panicOutput = document.getElementById('panic-output');
const panicMeterFill = document.getElementById('panic-meter-fill');
const toastZone = document.getElementById('toast-zone');
const swapLines = document.querySelectorAll('.swapline');
const candidateCard = document.querySelector('.candidate-card');
const callTimer = document.getElementById('call-timer');
const callCaption = document.getElementById('call-caption');

let panicLevel = BASE_PANIC;
let panicCombo = 0;
let isSerious = false;
let lastPanicAt = 0;
let comboTimerId;
let panicCooldownTimerId;
let panicDecayTimerId;
let interviewStartedAt = 0;
let callTimerId;
let callCaptionTimerId;

const setPanicLevel = (level) => {
  panicLevel = Math.max(BASE_PANIC, Math.min(level, MAX_PANIC));
  panicMeterFill?.style.setProperty('--panic', `${Math.min(panicLevel, 100)}%`);
};

const getWeirdnessStage = () => {
  if (panicLevel >= 132 || panicCombo >= 14) {
    return 7;
  }

  if (panicLevel >= 112 || panicCombo >= 12) {
    return 6;
  }

  if (panicLevel >= 92 || panicCombo >= 10) {
    return 5;
  }

  if (panicLevel >= 72 || panicCombo >= 8) {
    return 4;
  }

  if (panicLevel >= 52 || panicCombo >= 6) {
    return 3;
  }

  if (panicLevel >= 36 || panicCombo >= 4) {
    return 2;
  }

  if (panicLevel >= 18 || panicCombo >= 2) {
    return 1;
  }

  return 0;
};

const applyWeirdness = () => {
  const stage = getWeirdnessStage();
  const intensity = Math.min(panicLevel / 100 + panicCombo * 0.06, 1.85);
  const tilt = ((panicCombo % 2 === 0 ? 1 : -1) * intensity).toFixed(2);

  document.body.dataset.weirdness = String(stage);
  document.documentElement.style.setProperty('--weird-hue', `${stage * 31}deg`);
  document.documentElement.style.setProperty('--weird-tilt', `${tilt}deg`);
  document.documentElement.style.setProperty('--weird-scale', `${1 + stage * 0.011}`);
  document.documentElement.style.setProperty('--weird-overlay', `${stage * 0.055}`);
  document.documentElement.style.setProperty('--weird-blur', `${Math.max(stage - 4, 0) * 0.32}px`);
  document.documentElement.style.setProperty('--glitch-opacity', `${Math.max(stage - 2, 0) * 0.12}`);
  document.documentElement.style.setProperty('--panic-shift', `${stage * 3}px`);
};

const showToast = (text) => {
  if (!toastZone) {
    return;
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = text;
  toast.style.left = `${Math.floor(Math.random() * 68) + 8}%`;
  toast.style.top = `${Math.floor(Math.random() * 62) + 12}%`;

  toastZone.append(toast);
  window.setTimeout(() => toast.remove(), 2200);
};

const dropChaosSticker = () => {
  if (!toastZone || panicCombo < 3) {
    return;
  }

  const sticker = document.createElement('div');
  sticker.className = 'chaos-sticker';
  sticker.textContent = weirdPhrases[Math.floor(Math.random() * weirdPhrases.length)];
  sticker.style.left = `${Math.floor(Math.random() * 72) + 6}%`;
  sticker.style.top = `${Math.floor(Math.random() * 68) + 10}%`;
  sticker.style.setProperty('--sticker-rotate', `${Math.floor(Math.random() * 34) - 17}deg`);
  sticker.style.setProperty('--sticker-scale', `${1 + Math.min(panicCombo, 10) * 0.035}`);

  toastZone.append(sticker);
  window.setTimeout(() => sticker.remove(), 3600);
};

const burstChaos = () => {
  const stage = getWeirdnessStage();
  const stickerCount = Math.min(Math.max(stage - 1, 1), 7);

  for (let index = 0; index < stickerCount; index += 1) {
    dropChaosSticker();
  }
};

const updatePanicButton = () => {
  if (!panicButton) {
    return;
  }

  const stage = getWeirdnessStage();

  if (stage >= 7) {
    panicButton.textContent = 'ПАНИКА ПРИНЯЛА УПРАВЛЕНИЕ';
  } else if (stage >= 5) {
    panicButton.textContent = 'ещё паники? серьёзно?';
  } else if (stage >= 3) {
    panicButton.textContent = 'Кнопка паники дрожит';
  } else {
    panicButton.textContent = 'Кнопка паники';
  }
};

const calmPanicDown = () => {
  window.clearInterval(panicDecayTimerId);

  panicCombo = 0;
  panicDecayTimerId = window.setInterval(() => {
    setPanicLevel(panicLevel - 7);
    applyWeirdness();
    updatePanicButton();

    if (panicLevel <= BASE_PANIC) {
      window.clearInterval(panicDecayTimerId);
      setPanicLevel(BASE_PANIC);
      applyWeirdness();
      updatePanicButton();

      if (panicOutput) {
        panicOutput.textContent = 'Паника рассосалась. `git status` снова выглядит почти прилично.';
      }
    }
  }, 180);
};

const schedulePanicCooldown = () => {
  window.clearTimeout(panicCooldownTimerId);
  window.clearInterval(panicDecayTimerId);

  panicCooldownTimerId = window.setTimeout(calmPanicDown, 3000);
};

const updateCallTimer = () => {
  if (!callTimer || !interviewStartedAt) {
    return;
  }

  const seconds = Math.floor((Date.now() - interviewStartedAt) / 1000);
  const minutes = String(Math.floor(seconds / 60)).padStart(2, '0');
  const restSeconds = String(seconds % 60).padStart(2, '0');
  callTimer.textContent = `${minutes}:${restSeconds}`;
};

const setRandomCallCaption = () => {
  if (!callCaption) {
    return;
  }

  callCaption.textContent = callCaptions[Math.floor(Math.random() * callCaptions.length)];
};

const startInterviewCall = () => {
  interviewStartedAt = Date.now();
  updateCallTimer();
  setRandomCallCaption();
  window.clearInterval(callTimerId);
  window.clearInterval(callCaptionTimerId);
  callTimerId = window.setInterval(updateCallTimer, 1000);
  callCaptionTimerId = window.setInterval(setRandomCallCaption, 2800);
};

const stopInterviewCall = () => {
  interviewStartedAt = 0;
  window.clearInterval(callTimerId);
  window.clearInterval(callCaptionTimerId);

  if (callTimer) {
    callTimer.textContent = '00:00';
  }

  if (callCaption) {
    callCaption.textContent = 'Подключение установлено. Микрофон молчит, датасет подозревает.';
  }
};

const setInterviewMode = (enabled) => {
  isSerious = enabled;
  document.body.classList.toggle('is-serious', isSerious);
  interviewToggle?.setAttribute('aria-pressed', String(isSerious));

  if (interviewToggle) {
    interviewToggle.textContent = isSerious ? 'Завершить звонок' : 'Режим собеседования';
  }

  if (isSerious) {
    startInterviewCall();
  } else {
    stopInterviewCall();
  }

  swapLines.forEach((line) => {
    const nextText = isSerious ? line.dataset.serious : line.dataset.fun;
    if (nextText) {
      line.textContent = nextText;
    }
  });
};

applyTheme(getInitialTheme());
setPanicLevel(panicLevel);
applyWeirdness();

themeToggle?.addEventListener('click', () => {
  const currentTheme = document.documentElement.dataset.theme;
  applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
});

interviewToggle?.addEventListener('click', () => {
  setInterviewMode(!isSerious);
});

panicButton?.addEventListener('click', () => {
  const now = Date.now();
  const isFastClick = now - lastPanicAt < 850;
  panicCombo = isFastClick ? panicCombo + 1 : 1;
  lastPanicAt = now;

  const phrase = panicPhrases[Math.floor(Math.random() * panicPhrases.length)];
  document.body.dataset.chaos = 'true';
  setPanicLevel(panicLevel + 10 + panicCombo * 3);
  applyWeirdness();
  updatePanicButton();

  if (panicOutput) {
    panicOutput.textContent =
      panicCombo >= 7 ? `${phrase} Комбо паники x${panicCombo}. Экран уже спорит с реальностью.` : phrase;
  }

  showToast(phrase);
  burstChaos();
  schedulePanicCooldown();

  window.clearTimeout(comboTimerId);
  comboTimerId = window.setTimeout(() => {
    panicCombo = 0;
    applyWeirdness();
    updatePanicButton();
  }, 2400);

  window.setTimeout(() => {
    document.body.dataset.chaos = 'false';
  }, 340);
});

candidateCard?.addEventListener('pointermove', (event) => {
  const rect = candidateCard.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;

  candidateCard.style.setProperty('--tilt-x', `${x * 6}deg`);
  candidateCard.style.setProperty('--tilt-y', `${y * -6}deg`);
});

candidateCard?.addEventListener('pointerleave', () => {
  candidateCard.style.setProperty('--tilt-x', '0deg');
  candidateCard.style.setProperty('--tilt-y', '0deg');
});
