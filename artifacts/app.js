let terms = [];
let currentIndex = 0;
let selectedDe = null;
let selectedPt = null;
let matched = 0;

// Simple sound effects
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playTone(freq, duration, type = 'sine') {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.frequency.value = freq;
  osc.type = type;
  gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

function playSuccess() { playTone(523, 0.15); setTimeout(() => playTone(659, 0.2), 100); }
function playError() { playTone(200, 0.25, 'square'); }

async function loadTerms() {
  const res = await fetch('terms.json');
  terms = await res.json();
  showTerm(0);
}

function showTerm(index) {
  currentIndex = index;
  const t = terms[index];
  document.getElementById('term-de').textContent = t.de;
  document.getElementById('term-pt').textContent = t.pt;
  document.getElementById('example').textContent = t.example;
  document.getElementById('example-pt').textContent = t.example_pt;
  document.getElementById('context').textContent = t.context;
  document.getElementById('progress-text').textContent = `${index + 1} / ${terms.length}`;

  document.getElementById('prev-btn').disabled = index === 0;
  document.getElementById('next-btn').disabled = index === terms.length - 1;
}

function speak(text) {
  // Better quality via Google Translate TTS (unofficial but works well for short phrases)
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=de&client=tw-ob`;
  const audio = new Audio(url);
  audio.play().catch(() => {
    // Fallback to browser TTS
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'de-DE';
      u.rate = 0.85;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    }
  });
}

document.getElementById('speak-btn').addEventListener('click', () => {
  speak(terms[currentIndex].de);
});

document.getElementById('prev-btn').addEventListener('click', () => {
  if (currentIndex > 0) showTerm(currentIndex - 1);
});

document.getElementById('next-btn').addEventListener('click', () => {
  if (currentIndex < terms.length - 1) showTerm(currentIndex + 1);
});

document.getElementById('to-practice-btn').addEventListener('click', () => {
  document.getElementById('study-section').classList.add('hidden');
  document.getElementById('practice-section').classList.remove('hidden');
  startPractice();
});

document.getElementById('back-to-study').addEventListener('click', () => {
  document.getElementById('practice-section').classList.add('hidden');
  document.getElementById('study-section').classList.remove('hidden');
});

document.getElementById('restart-practice').addEventListener('click', startPractice);

function startPractice() {
  matched = 0;
  selectedDe = null;
  selectedPt = null;
  const area = document.getElementById('matching-area');
  area.innerHTML = '';

  const des = [...terms].sort(() => Math.random() - 0.5);
  const pts = [...terms].sort(() => Math.random() - 0.5);

  des.forEach(t => {
    const btn = document.createElement('button');
    btn.className = 'match-btn';
    btn.textContent = t.de;
    btn.dataset.side = 'de';
    btn.dataset.id = t.id;
    btn.addEventListener('click', () => selectMatch(btn));
    area.appendChild(btn);
  });

  pts.forEach(t => {
    const btn = document.createElement('button');
    btn.className = 'match-btn';
    btn.textContent = t.pt;
    btn.dataset.side = 'pt';
    btn.dataset.id = t.id;
    btn.addEventListener('click', () => selectMatch(btn));
    area.appendChild(btn);
  });

  document.getElementById('practice-status').textContent = 'Combine o alemão com a tradução';
}

function selectMatch(btn) {
  if (btn.classList.contains('correct')) return;

  const side = btn.dataset.side;
  if (side === 'de') {
    if (selectedDe) selectedDe.classList.remove('selected');
    selectedDe = btn;
  } else {
    if (selectedPt) selectedPt.classList.remove('selected');
    selectedPt = btn;
  }
  btn.classList.add('selected');

  if (selectedDe && selectedPt) {
    checkMatch();
  }
}

function checkMatch() {
  const correct = selectedDe.dataset.id === selectedPt.dataset.id;
  if (correct) {
    selectedDe.classList.add('correct');
    selectedPt.classList.add('correct');
    playSuccess();
    matched++;
    if (matched === terms.length) {
      document.getElementById('practice-status').textContent = 'Parabéns! Você completou a rodada.';
      playSuccess();
    }
  } else {
    selectedDe.classList.add('wrong');
    selectedPt.classList.add('wrong');
    playError();
    setTimeout(() => {
      selectedDe.classList.remove('wrong', 'selected');
      selectedPt.classList.remove('wrong', 'selected');
    }, 500);
  }
  selectedDe = null;
  selectedPt = null;
}

document.getElementById('feedback-form').addEventListener('submit', (e) => {
  e.preventDefault();
  document.getElementById('feedback-form').classList.add('hidden');
  document.getElementById('form-thanks').classList.remove('hidden');
  console.log('Feedback:', Object.fromEntries(new FormData(e.target)));
});

loadTerms();
