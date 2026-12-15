const PRESETS = [
  {
    title: 'Tight Ambience (1/4 Note)',
    preBeats: 1 / 128,  // 3.23 ms при 145 BPM
    totalBeats: 1.0     // 413.79 ms при 145 BPM
  },
  {
    title: 'Small Room (1/2 Note)',
    preBeats: 1 / 32,   // 12.93 ms при 145 BPM
    totalBeats: 2.0     // 827.59 ms при 145 BPM
  },
  {
    title: 'Large Room (1 Bar)',
    preBeats: 1 / 16,   // 25.86 ms при 145 BPM
    totalBeats: 4.0     // 1655.17 ms при 145 BPM
  },
  {
    title: 'Hall (2 Bars)',
    preBeats: 1 / 8,    // 51.72 ms при 145 BPM
    totalBeats: 8.0     // 3310.34 ms при 145 BPM
  }
];


const bpmInput = document.getElementById('bpm-input');
const gridEl = document.getElementById('presets-grid');

function adjustInputWidth() {
  const len = Math.max(2, bpmInput.value.length);
  bpmInput.style.width = `${len + 1}ch`;
}

function calculateTimes(bpm) {
  const quarterMs = 60000 / bpm;

  return PRESETS.map((preset) => {
    const preMs = quarterMs * preset.preBeats;
    const totalMs = quarterMs * preset.totalBeats;
    const decayMs = Math.max(10, totalMs - preMs);

    return {
      title: preset.title,
      preDisplay: `${preMs.toFixed(2)} ms`,
      decayDisplay: `${decayMs.toFixed(2)} ms`,
      totalDisplay: `${totalMs.toFixed(2)} ms`,
      preCopy: preMs.toFixed(2),
      decayCopy: (decayMs / 1000).toFixed(2),
      totalCopy: (totalMs / 1000).toFixed(2)
    };
  });
}

async function copyText(value, btn) {
  try {
    await navigator.clipboard.writeText(value);
  } catch (err) {
    // Игнорируем ошибку доступа к буферу в режиме предпросмотра
  }

  if (btn.dataset.copying === 'true') return;
  btn.dataset.copying = 'true';

  btn.classList.add('copied');
  btn.textContent = 'Copied';

  setTimeout(() => {
    btn.classList.remove('copied');
    btn.textContent = 'Copy';
    btn.dataset.copying = 'false';
  }, 900);
}

function render(bpm) {
  const safeBpm = Math.min(999, Math.max(20, bpm || 128));
  const items = calculateTimes(safeBpm);
  gridEl.innerHTML = '';

  items.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'v-card';

    card.innerHTML = `
      <div class="v-card-title">${item.title}</div>

      <div class="v-param-block">
        <div class="v-param-label">PRE-DELAY</div>
        <div class="v-param-value">${item.preDisplay}</div>
        <button class="v-copy-btn" data-val="${item.preCopy}">Copy</button>
      </div>

      <div class="v-param-block">
        <div class="v-param-label">DECAY TIME</div>
        <div class="v-param-value">${item.decayDisplay}</div>
        <button class="v-copy-btn" data-val="${item.decayCopy}">Copy</button>
      </div>

      <div class="v-param-block">
        <div class="v-param-label">TOTAL REVERB TIME</div>
        <div class="v-param-value">${item.totalDisplay}</div>
        <button class="v-copy-btn" data-val="${item.totalCopy}">Copy</button>
      </div>
    `;

    card.querySelectorAll('.v-copy-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        copyText(btn.dataset.val, btn);
      });
    });

    gridEl.appendChild(card);
  });
}

// Пересчет при ручном вводе BPM
bpmInput.addEventListener('input', () => {
  adjustInputWidth();
  const val = parseFloat(bpmInput.value);
  if (val >= 20 && val <= 999) {
    render(val);
  }
});

// Если оставили поле пустым или ввели некорректное число — возвращаем 128 при потере фокуса
bpmInput.addEventListener('blur', () => {
  const val = parseFloat(bpmInput.value);
  if (!val || val < 20 || val > 999) {
    bpmInput.value = '128';
    adjustInputWidth();
    render(128);
  }
});

// Выделять всё число при клике, чтобы сразу вводить новое
bpmInput.addEventListener('focus', () => {
  bpmInput.select();
});

// Начальная отрисовка
adjustInputWidth();
render(128);
