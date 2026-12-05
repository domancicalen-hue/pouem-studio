const $ = (id) => document.getElementById(id);
const canvas = $('previewCanvas');
const ctx = canvas.getContext('2d');
const video = $('sourceVideo');
const image = new Image();
video.loop = true;
video.preload = 'auto';
const state = {
  loaded: false,
  playing: false,
  startedAt: 0,
  duration: 10,
  sourceDuration: 0,
  mediaType: 'video',
  mediaReady: false,
  imageObjectUrl: null,
  objectUrl: null,
  audioContext: null,
  audioSource: null,
  audioDestination: null,
  ambientAudio: null,
  ambientObjectUrl: null,
  ambientSource: null,
};
const controls = {
  text: $('textInput'),
  screenDuration: $('screenDurationSelect'),
  font: $('fontSelect'),
  animation: $('animationSelect'),
  size: $('sizeInput'),
  width: $('widthInput'),
  speed: $('speedInput'),
  x: $('xInput'),
  y: $('yInput'),
  line: $('lineInput'),
  duration: $('durationInput'),
  startDelay: $('startDelayInput'),
  longDuration: $('longDurationInput'),
  style: $('styleSelect'),
  color: $('colorInput'),
  align: $('alignSelect'),
  shadow: $('shadowInput'),
  glow: $('glowInput'),
  overlayColor: $('overlayColorInput'),
  overlayOpacity: $('overlayOpacityInput'),
  backdrop: $('backdropSelect'),
  backdropOpacity: $('backdropOpacityInput'),
  vignette: $('vignetteInput'),
  motion: $('motionSelect'),
  motionIntensity: $('motionIntensityInput'),
  audio: $('audioInput'),
  exportFormat: $('exportFormatSelect'),
  signature: $('signatureInput'),
  signatureFont: $('signatureFontSelect'),
  signatureSize: $('signatureSizeInput'),
  signatureSpeed: $('signatureSpeedInput'),
  signatureGap: $('signatureGapInput'),
  signatureStyle: $('signatureStyleSelect'),
  signatureOutline: $('signatureOutlineInput'),
};
const outputs = {
  size: $('sizeValue'),
  width: $('widthValue'),
  speed: $('speedValue'),
  x: $('xValue'),
  y: $('yValue'),
  line: $('lineValue'),
  duration: $('durationValue'),
  startDelay: $('startDelayValue'),
  color: $('colorHex'),
  signatureSize: $('signatureSizeValue'),
  signatureSpeed: $('signatureSpeedValue'),
  signatureGap: $('signatureGapValue'),
  signatureOutline: $('signatureOutlineValue'),
  overlayOpacity: $('overlayOpacityValue'),
  backdropOpacity: $('backdropOpacityValue'),
  overlayColor: $('overlayColorValue'),
  motionIntensity: $('motionIntensityValue'),
};
const fontPicker = $('fontPicker');
const positionButtons = [...document.querySelectorAll('.position-point')];
const xQuickInput = $('xQuickInput');
const yQuickInput = $('yQuickInput');
const FONT_GROUPS = [
  { label: 'Classici', note: 'Eleganti e poetici', fonts: ['Cormorant Garamond', 'Playfair Display', 'Libre Baskerville', 'EB Garamond', 'Lora', 'Cinzel'] },
  { label: 'Moderni', note: 'Puliti e contemporanei', fonts: ['DM Sans', 'Space Grotesk', 'Montserrat', 'Raleway', 'Arial', 'Trebuchet MS'] },
  { label: 'Display / social', note: 'Grandi e molto visibili', fonts: ['Anton', 'Bebas Neue', 'Oswald', 'Archivo Black', 'Abril Fatface', 'Bangers', 'Pacifico'] },
  { label: 'Manoscritti', note: 'Caldi e personali', fonts: ['Dancing Script', 'Great Vibes', 'Allura', 'Caveat', 'Permanent Marker'] },
  { label: 'Carattere', note: 'Marcati e riconoscibili', fonts: ['Special Elite', 'Georgia', 'Courier New', 'Trebuchet MS'] },
];
const FONT_OPTIONS = FONT_GROUPS.flatMap((group) => group.fonts);
const SETTINGS_KEY = 'poetry-video-maker-settings-v1';
const PRESETS = {
  poetico: { font: 'Cormorant Garamond', animation: 'fade', size: '7', width: '82', speed: '1', x: '50', y: '72', line: '1.25', style: 'clean', color: '#fff8ea', align: 'center', shadow: true, glow: false },
  documentario: { font: 'EB Garamond', animation: 'rise', size: '6', width: '78', speed: '0.75', x: '50', y: '76', line: '1.2', style: 'block-shadow', color: '#fff8ea', align: 'center', shadow: true, glow: false },
  social: { font: 'Anton', animation: 'typewriter', size: '8', width: '88', speed: '1.25', x: '50', y: '68', line: '1.05', style: 'outline-white', color: '#ffffff', align: 'center', shadow: true, glow: false },
  minimal: { font: 'DM Sans', animation: 'softzoom', size: '5.5', width: '76', speed: '0.75', x: '50', y: '76', line: '1.35', style: 'clean', color: '#f4f0e8', align: 'center', shadow: false, glow: false },
  neon: { font: 'Space Grotesk', animation: 'blur', size: '6.5', width: '84', speed: '1', x: '50', y: '70', line: '1.15', style: 'neon-blue', color: '#d9fbff', align: 'center', shadow: false, glow: true },
  reset: { font: 'Cormorant Garamond', animation: 'typewriter', size: '7', width: '82', speed: '1', x: '50', y: '72', line: '1.2', style: 'clean', color: '#fff8ea', align: 'center', shadow: true, glow: false },
};
let deferredInstallPrompt = null;
let ffmpegInstance = null;
let ffmpegLoadPromise = null;
const MP4_TIMEOUT_MS = 120000;
let lastTextSelection = { start: 0, end: 0 };
const exportProgressUi = {
  panel: $('exportProgress'),
  phase: $('exportPhase'),
  percent: $('exportPercent'),
  bar: $('exportProgressBar'),
  elapsed: $('exportElapsed'),
  eta: $('exportEta'),
};
let exportStartedAt = 0;
let exportProgressValue = 0;
let exportPhaseValue = 'Preparazione export…';
let exportProgressTimer = null;

function withTimeout(promise, milliseconds, message) {
  let timeoutId;
  const timeout = new Promise((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error(message)), milliseconds);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timeoutId));
}

function setMessage(text, type = '') {
  const el = $('message');
  el.textContent = text;
  el.className = `message ${type}`;
}

function formatClock(seconds) {
  const safeSeconds = Math.max(0, Math.floor(Number(seconds) || 0));
  return `${String(Math.floor(safeSeconds / 60)).padStart(2, '0')}:${String(safeSeconds % 60).padStart(2, '0')}`;
}

function updateExportProgress(percent, phase = exportPhaseValue) {
  if (!exportProgressUi.panel) return;
  exportProgressValue = Math.max(0, Math.min(100, Number(percent) || 0));
  exportPhaseValue = phase;
  const elapsed = exportStartedAt ? (performance.now() - exportStartedAt) / 1000 : 0;
  const eta = exportProgressValue > 1 ? elapsed * (100 - exportProgressValue) / exportProgressValue : null;
  exportProgressUi.phase.textContent = exportPhaseValue;
  exportProgressUi.percent.textContent = `${Math.round(exportProgressValue)}%`;
  exportProgressUi.bar.style.width = `${exportProgressValue}%`;
  exportProgressUi.elapsed.textContent = formatClock(elapsed);
  exportProgressUi.eta.textContent = eta === null || !Number.isFinite(eta) ? '—' : formatClock(eta);
}

function startExportProgress() {
  if (!exportProgressUi.panel) return;
  exportStartedAt = performance.now();
  exportProgressValue = 0;
  exportPhaseValue = 'Preparazione export…';
  exportProgressUi.panel.hidden = false;
  updateExportProgress(0, exportPhaseValue);
  clearInterval(exportProgressTimer);
  exportProgressTimer = setInterval(() => updateExportProgress(exportProgressValue, exportPhaseValue), 1000);
}

function finishExportProgress(success) {
  if (!exportProgressUi.panel) return;
  clearInterval(exportProgressTimer);
  updateExportProgress(success ? 100 : exportProgressValue, success ? 'MP4 pronto. Download completato.' : 'Export non completato.');
  if (success) setTimeout(() => { exportProgressUi.panel.hidden = true; }, 3500);
}

async function getFFmpeg() {
  if (ffmpegInstance) return ffmpegInstance;
  if (ffmpegLoadPromise) return ffmpegLoadPromise;
  ffmpegLoadPromise = (async () => {
    setMessage('Preparazione del convertitore MP4… al primo utilizzo può richiedere qualche secondo.');
    const [{ FFmpeg }, { toBlobURL }] = await Promise.all([
      import('https://esm.sh/@ffmpeg/ffmpeg@0.12.15'),
      import('https://esm.sh/@ffmpeg/util@0.12.2'),
    ]);
    const ffmpeg = new FFmpeg();
    ffmpeg.on('progress', ({ progress }) => {
      setMessage(`Conversione MP4 in corso… ${Math.round(progress * 100)}%`);
      updateExportProgress(70 + progress * 30, 'Conversione MP4 in corso…');
    });
    const baseURL = 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm';
    const workerSource = await fetch(new URL('ffmpeg/worker.js', document.baseURI)).then((response) => {
      if (!response.ok) throw new Error(`Worker FFmpeg non disponibile (${response.status})`);
      return response.text();
    });
    const localWorkerURL = URL.createObjectURL(new Blob([
      workerSource
        .replaceAll('"./const.js"', `"${new URL('ffmpeg/const.js', document.baseURI).href}"`)
        .replaceAll('"./errors.js"', `"${new URL('ffmpeg/errors.js', document.baseURI).href}"`),
    ], { type: 'text/javascript' }));
    await ffmpeg.load({
      // Il worker viene creato come Blob della stessa origine dell’app;
      // così esm.sh non può trasformarlo in un Worker cross-origin.
      classWorkerURL: localWorkerURL,
      coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
      wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
    });
    ffmpegInstance = ffmpeg;
    return ffmpeg;
  })().catch((error) => {
    ffmpegLoadPromise = null;
    throw error;
  });
  return ffmpegLoadPromise;
}

async function convertToMp4(webmBlob, durationSeconds = null) {
  const [{ fetchFile }] = await Promise.all([
    import('https://esm.sh/@ffmpeg/util@0.12.2'),
  ]);
  const ffmpeg = await getFFmpeg();
  await ffmpeg.writeFile('poetry-input.webm', await fetchFile(webmBlob));
  const scaleFilter = canvas.width < canvas.height
    ? 'scale=-2:1280:flags=fast_bilinear'
    : 'scale=1280:-2:flags=fast_bilinear';
  const scaleArgs = ['-vf', scaleFilter];
  const durationArgs = Number.isFinite(Number(durationSeconds)) && Number(durationSeconds) > 0
    ? ['-t', String(Number(durationSeconds))]
    : [];
  const attempts = [
    ['H.264 + AAC · 720p', [...scaleArgs, '-c:v', 'libx264', '-preset', 'ultrafast', '-tune', 'zerolatency', '-crf', '28', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k']],
    ['MPEG-4 + AAC · 720p', [...scaleArgs, '-c:v', 'mpeg4', '-q:v', '7', '-c:a', 'aac', '-b:a', '96k']],
    ['MPEG-4 senza audio · 720p', [...scaleArgs, '-c:v', 'mpeg4', '-q:v', '7', '-an']],
  ];
  let lastError;
  for (const [label, codecArgs] of attempts) {
    try {
      try { await ffmpeg.deleteFile('poetry-output.mp4'); } catch {}
      setMessage(`Conversione MP4: ${label}…`);
      await ffmpeg.exec([
        '-i', 'poetry-input.webm',
        ...codecArgs,
        ...durationArgs,
        '-shortest',
        '-movflags', '+faststart',
        'poetry-output.mp4',
      ]);
      lastError = null;
      break;
    } catch (error) {
      lastError = error;
      console.warn(`Tentativo MP4 fallito: ${label}`, error);
    }
  }
  if (lastError) throw lastError;
  const data = await ffmpeg.readFile('poetry-output.mp4');
  return new Blob([data], { type: 'video/mp4' });
}

async function exportNativeMp4(finalDuration, audioStream) {
  if (!('VideoEncoder' in window) || !('VideoFrame' in window)) {
    throw new Error('WebCodecs non disponibile in questo browser.');
  }
  const {
    Output,
    BufferTarget,
    Mp4OutputFormat,
    CanvasSource,
    MediaStreamAudioTrackSource,
    Quality,
  } = await import('https://esm.sh/mediabunny@1.66.3');
  const fps = 24;
  const target = new BufferTarget();
  const output = new Output({ target, format: new Mp4OutputFormat() });
  const videoSource = new CanvasSource(canvas, {
    codec: 'avc',
    quality: new Quality({ bitrate: 5_000_000 }),
  });
  output.addVideoTrack(videoSource, { frameRate: fps });
  let audioSource = null;
  const audioTrack = audioStream?.getAudioTracks?.()[0];
  if (audioTrack && MediaStreamAudioTrackSource) {
    audioSource = new MediaStreamAudioTrackSource(audioTrack, {
      codec: 'aac',
      quality: new Quality({ bitrate: 96_000 }),
    });
    output.addAudioTrack(audioSource);
  }
  await output.start();
  video.currentTime = 0;
  await video.play().catch(() => {});
  const totalFrames = Math.max(1, Math.ceil(finalDuration * fps));
  for (let index = 0; index < totalFrames; index += 1) {
    const elapsed = index / fps;
    // Manteniamo l’acquisizione sincronizzata con la riproduzione reale.
    // Cercare il video a ogni frame è troppo costoso su molti smartphone e
    // può lasciare l’export in attesa durante la fase di finalizzazione.
    const frameStartedAt = performance.now();
    keepSourceVideoRunning(elapsed, finalDuration);
    drawFrame(getTextProgress(elapsed), getOutroAlpha(elapsed, finalDuration), elapsed / finalDuration);
    await videoSource.add(elapsed, 1 / fps, { keyFrame: index === 0 || index % (fps * 2) === 0 });
    if (index % fps === 0) {
      const nativeProgress = Math.round((elapsed / finalDuration) * 100);
      setMessage(`Creazione MP4 nativa… ${nativeProgress}%`);
      updateExportProgress(nativeProgress, 'Creazione MP4 nativa…');
    }
    const remainingFrameTime = (1000 / fps) - (performance.now() - frameStartedAt);
    if (remainingFrameTime > 0) {
      await new Promise((resolve) => setTimeout(resolve, remainingFrameTime));
    }
  }
  video.pause();
  // Chiudere la traccia live prima del finalize evita che l’audio continui
  // oltre la durata video e faccia fallire o deformi il file MP4.
  if (audioTrack?.readyState === 'live') audioTrack.stop();
  await output.finalize();
  if (!target.buffer) throw new Error('Mediabunny non ha prodotto un buffer MP4.');
  return new Blob([target.buffer], { type: 'video/mp4' });
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

// Alcuni browser o vecchie versioni dell’app possono aver salvato i caratteri
// letterali "\\n" invece di un vero ritorno a capo. Normalizziamo entrambi i casi.
function normalizeText(value) {
  return String(value ?? '')
    .replace(/\\r\\n/g, '\n')
    .replace(/\\n/g, '\n')
    .replace(/\r\n?/g, '\n');
}

function normalizeTextField() {
  const before = controls.text.value;
  const after = normalizeText(before);
  if (before !== after) {
    const cursor = controls.text.selectionStart;
    controls.text.value = after;
    const nextCursor = Math.max(0, Math.min(after.length, cursor - (before.length - after.length)));
    controls.text.setSelectionRange(nextCursor, nextCursor);
  }
  return after;
}

function renderFontPicker() {
  fontPicker.innerHTML = FONT_GROUPS.map((group) => `
    <section class="font-group">
      <div class="font-group-heading"><strong>${group.label}</strong><small>${group.note}</small></div>
      <div class="font-group-options">${group.fonts.map((font) => `
        <button type="button" class="font-option" data-font="${font}" role="option">
          <span class="font-sample" style="font-family: '${font}', sans-serif">Aa</span>
          <span class="font-name">${font}</span>
        </button>
      `).join('')}</div>
    </section>
  `).join('');
  fontPicker.querySelectorAll('.font-option').forEach((button) => {
    button.addEventListener('click', () => {
      controls.font.value = button.dataset.font;
      controls.font.dispatchEvent(new Event('input', { bubbles: true }));
    });
  });
}

function populateFontSelect() {
  controls.font.innerHTML = FONT_OPTIONS.map((font) => `<option value="${font}">${font}</option>`).join('');
}

function syncFontPicker() {
  fontPicker.querySelectorAll('.font-option').forEach((button) => {
    const selected = button.dataset.font === controls.font.value;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-selected', String(selected));
  });
}

function updateFontPreview() {
  const preview = $('fontPreview');
  const fontName = controls.font.value;
  const family = `"${fontName}", sans-serif`;
  preview.dataset.font = fontName;
  preview.style.setProperty('font-family', family, 'important');
  preview.style.fontWeight = '600';
  preview.textContent = normalizeText(controls.text.value).split('\n')[0] || 'Some people leave quietly.';
  syncFontPicker();
  if (document.fonts?.load) {
    document.fonts.load(`600 16px "${fontName}"`).then(() => {
      if (preview.dataset.font === fontName) preview.style.setProperty('font-family', family, 'important');
    }).catch(() => {});
  }
}

function syncPresetButtons(activePreset = '') {
  document.querySelectorAll('.preset-button').forEach((button) => {
    const selected = button.dataset.preset === activePreset;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-selected', String(selected));
  });
}

function applyPreset(name) {
  const preset = PRESETS[name];
  if (!preset) return;
  Object.entries(preset).forEach(([key, value]) => {
    const control = controls[key];
    if (!control) return;
    if (control.type === 'checkbox') control.checked = Boolean(value);
    else control.value = String(value);
  });
  updateLabels();
  saveSettings();
  syncPresetButtons(name);
  if (state.loaded && !state.playing) drawFrame(0.55);
  setMessage(name === 'reset' ? 'Impostazioni base ripristinate.' : `Preset “${name}” applicato.`, 'good');
}

function saveSettings() {
  const data = {};
  Object.entries(controls).forEach(([key, el]) => {
    if (el.type === 'file') return;
    data[key] = el.type === 'checkbox' ? el.checked : el.value;
  });
  data.text = normalizeText(data.text);
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(data));
}

function restoreSettings() {
  try {
    const data = JSON.parse(localStorage.getItem(SETTINGS_KEY) || 'null');
    if (!data) return;
    Object.entries(controls).forEach(([key, el]) => {
      if (el.type === 'file') return;
      if (data[key] === undefined) return;
      if (el.type === 'checkbox') el.checked = Boolean(data[key]);
      else el.value = key === 'text' ? normalizeText(data[key]) : data[key];
    });
    // Riscrive subito i dati già presenti nel formato corretto.
    saveSettings();
  } catch (error) {
    console.warn('Impostazioni non ripristinate', error);
  }
}

function applyAlignmentAnchor() {
  const anchors = { left: '8', center: '50', right: '92' };
  const anchor = anchors[controls.align.value];
  if (anchor) controls.x.value = anchor;
}

function splitTextPages(value) {
  const pages = normalizeText(value)
    .split(/(?:^|\n)\s*(?:⟦\s*SCHERMATA\s*⟧|---)\s*(?=\n|$)/i)
    .map((page) => page.trim())
    .filter(Boolean);
  return pages.length ? pages : [''];
}

function renderScreenTimeline() {
  const timeline = $('screenTimeline');
  if (!timeline) return;
  const pages = splitTextPages(normalizeText(controls.text.value));
  timeline.innerHTML = pages.map((page, index) => `<button type="button" class="timeline-segment" data-screen-index="${index}" title="Schermata ${index + 1}"><span>${index + 1}</span><small>${(page || 'Vuota').replace(/[<>]/g, '').slice(0, 22)}</small></button>`).join('');
  timeline.querySelectorAll('.timeline-segment').forEach((button) => {
    button.addEventListener('click', () => {
      const marker = `⟦ SCHERMATA ⟧`;
      const parts = normalizeText(controls.text.value).split(/(?:^|\n)\s*(?:⟦\s*SCHERMATA\s*⟧|---)\s*(?=\n|$)/i);
      const index = Number(button.dataset.screenIndex);
      if (index <= 0) controls.text.focus();
      else {
        const position = parts.slice(0, index).join(`\n\n${marker}\n\n`).length + `\n\n${marker}\n\n`.length;
        controls.text.focus();
        controls.text.setSelectionRange(position, position);
      }
    });
  });
}

function insertScreenBreak() {
  const field = controls.text;
  const fieldIsActive = document.activeElement === field;
  const start = fieldIsActive
    ? (field.selectionStart ?? lastTextSelection.start ?? field.value.length)
    : Math.min(lastTextSelection.start ?? field.value.length, field.value.length);
  const end = fieldIsActive
    ? (field.selectionEnd ?? start)
    : Math.min(lastTextSelection.end ?? start, field.value.length);
  const before = field.value.slice(0, start).replace(/\s*$/, '');
  const after = field.value.slice(end).replace(/^\s*/, '');
  field.value = `${before}\n\n⟦ SCHERMATA ⟧\n\n${after}`;
  const cursor = before.length + '\n\n⟦ SCHERMATA ⟧\n\n'.length;
  lastTextSelection = { start: cursor, end: cursor };
  field.focus();
  field.setSelectionRange(cursor, cursor);
  saveSettings();
  updateLabels();
  setMessage('Nuova schermata inserita nel punto selezionato.', 'good');
  if (state.loaded && !state.playing) drawFrame(0.55);
}

function updateLabels() {
  const screenCount = splitTextPages(normalizeText(controls.text.value)).length;
  outputs.size.textContent = `${controls.size.value}%`;
  outputs.width.textContent = `${controls.width.value}%`;
  outputs.speed.textContent = `${controls.speed.value}×`;
  if (outputs.x) outputs.x.textContent = `${controls.x.value}%`;
  if (outputs.y) outputs.y.textContent = `${controls.y.value}%`;
  if (outputs.line) outputs.line.textContent = controls.line.value;
  controls.duration.max = controls.longDuration.checked ? '60' : '30';
  if (!controls.longDuration.checked && Number(controls.duration.value) > 30) {
    controls.duration.value = '30';
  }
  // La durata del cursore è sempre la durata totale del testo.
  // Le schermate vengono distribuite dentro questo intervallo, invece di
  // sostituirlo con numero-schermate × durata predefinita.
  const selectedDuration = Number(controls.duration.value) || 2;
  outputs.duration.textContent = `${selectedDuration}s`;
  outputs.startDelay.textContent = `${controls.startDelay.value}s`;
  outputs.color.textContent = controls.color.value;
  outputs.signatureSize.textContent = `${controls.signatureSize.value}%`;
  outputs.signatureSpeed.textContent = `${controls.signatureSpeed.value}×`;
  outputs.signatureGap.textContent = `${controls.signatureGap.value}%`;
  outputs.signatureOutline.textContent = `${Number(controls.signatureOutline.value).toFixed(2)}×`;
  outputs.overlayOpacity.textContent = `${controls.overlayOpacity.value}%`;
  outputs.backdropOpacity.textContent = `${controls.backdropOpacity.value}%`;
  outputs.overlayColor.textContent = controls.overlayColor.value;
  outputs.motionIntensity.textContent = `${controls.motionIntensity.value}%`;
  xQuickInput.value = controls.x.value;
  yQuickInput.value = controls.y.value;
  $('xQuickValue').textContent = `${controls.x.value}%`;
  $('yQuickValue').textContent = `${controls.y.value}%`;
  positionButtons.forEach((button) => {
    const [x, y] = button.dataset.position.split(',');
    button.classList.toggle('selected', x === controls.x.value && y === controls.y.value);
  });
  state.duration = Number(controls.duration.value) || 2;
  updateFontPreview();
  renderScreenTimeline();
}

function updateTimingLabels() {
  const duration = Number(controls.duration.value) || 2;
  const startDelay = Number(controls.startDelay.value) || 0;
  outputs.duration.textContent = `${duration}s`;
  outputs.startDelay.textContent = `${startDelay}s`;
}

// L’esportazione non può durare più del filmato sorgente: altrimenti il
// video HTML termina, mentre il MediaRecorder continua a registrare l’ultimo
// frame del canvas, producendo il blocco segnalato dall’utente.
function getFinalDuration() {
  const sourceDuration = Number(video.duration) || state.sourceDuration;
  const textEnd = getStartDelay() + state.duration;
  return sourceDuration > 0 ? Math.max(textEnd, sourceDuration) : textEnd;
}

function getStartDelay() {
  return Math.max(0, Number(controls.startDelay.value) || 0);
}

function getTextProgress(elapsed) {
  const startDelay = getStartDelay();
  const configuredEnd = startDelay + Math.max(0.1, state.duration);
  const finalDuration = getFinalDuration();
  const outroClearance = Math.min(1.8, Math.max(1.2, finalDuration * 0.06));
  const cleanOutroStart = Math.max(startDelay + 0.1, finalDuration - outroClearance);
  const sourceDuration = Number(video.duration) || state.sourceDuration;
  const textEnd = sourceDuration > 0 ? Math.min(configuredEnd, cleanOutroStart) : configuredEnd;
  // Dopo la durata impostata non restituiamo più progresso 1: null fa sì che
  // drawFrame smetta di disegnare il testo invece di lasciarlo fino all'outro.
  if (elapsed < startDelay || elapsed >= textEnd) return null;
  return Math.min(1, Math.max(0, (elapsed - startDelay) / Math.max(0.1, state.duration)));
}

function getOutroAlpha(elapsed, finalDuration) {
  const fadeDuration = Math.min(1.5, Math.max(0.9, finalDuration * 0.06));
  const fadeStart = Math.max(0, finalDuration - fadeDuration);
  if (elapsed <= fadeStart) return 1;
  return Math.max(0, Math.min(1, (finalDuration - elapsed) / fadeDuration));
}

function keepSourceVideoRunning(elapsed, finalDuration) {
  if (state.mediaType !== 'video') return;
  // Il browser gestisce il passaggio tra una ripetizione e l’altra.
  // Evitiamo currentTime = 0, che può mostrare un fotogramma vuoto/sfarfallante.
  if (elapsed < finalDuration && video.paused) video.play().catch(() => {});
}

Object.values(controls).forEach((el) => {
  const refreshFromControl = () => {
    if (el === controls.text) normalizeTextField();
    updateLabels();
    saveSettings();
    if (el !== controls.text) syncPresetButtons('');
    if (!state.playing) drawFrame(getTextProgress(0));
  };
  el.addEventListener('input', refreshFromControl);
  el.addEventListener('change', refreshFromControl);
});

['focus', 'click', 'keyup', 'select', 'input'].forEach((eventName) => {
  controls.text.addEventListener(eventName, () => {
    lastTextSelection = {
      start: controls.text.selectionStart ?? controls.text.value.length,
      end: controls.text.selectionEnd ?? controls.text.selectionStart ?? controls.text.value.length,
    };
  });
});

// Aggiornamento diretto per gli slider temporali: su alcuni touchscreen
// l'evento generico può arrivare in ritardo durante il trascinamento.
['input', 'change'].forEach((eventName) => {
  controls.duration.addEventListener(eventName, updateTimingLabels);
  controls.startDelay.addEventListener(eventName, updateTimingLabels);
});

$('screenBreakButton').addEventListener('click', insertScreenBreak);
controls.audio.addEventListener('change', () => {
  const file = controls.audio.files?.[0];
  if (!file) return;
  if (state.ambientSource) {
    try { state.ambientSource.disconnect(); } catch {}
    state.ambientSource = null;
  }
  if (state.ambientObjectUrl) URL.revokeObjectURL(state.ambientObjectUrl);
  state.ambientObjectUrl = URL.createObjectURL(file);
  state.ambientAudio = new Audio(state.ambientObjectUrl);
  state.ambientAudio.loop = true;
  state.ambientAudio.volume = 0.35;
  $('audioName').textContent = `${file.name} · volume 35%`;
  $('removeAudioButton').hidden = false;
  if (state.playing) state.ambientAudio.play().catch(() => {});
});

$('removeAudioButton').addEventListener('click', () => {
  if (state.ambientSource) {
    try { state.ambientSource.disconnect(); } catch {}
    state.ambientSource = null;
  }
  if (state.ambientAudio) {
    state.ambientAudio.pause();
    state.ambientAudio.currentTime = 0;
    state.ambientAudio.src = '';
  }
  if (state.ambientObjectUrl) URL.revokeObjectURL(state.ambientObjectUrl);
  state.ambientAudio = null;
  state.ambientObjectUrl = null;
  controls.audio.value = '';
  $('audioName').textContent = 'Nessun suono aggiunto';
  $('removeAudioButton').hidden = true;
  setMessage('Audio rimosso. Il video continuerà senza suono aggiunto.', 'good');
});
controls.screenDuration.addEventListener('change', () => {
  const screenCount = splitTextPages(normalizeText(controls.text.value)).length;
  const perScreen = Number(controls.screenDuration.value) || 4;
  const total = Math.max(2, screenCount * perScreen);
  controls.duration.value = String(Math.min(Number(controls.duration.max) || 30, total));
  updateLabels();
  saveSettings();
  if (!state.playing) drawFrame(0.55);
});
controls.duration.addEventListener('change', () => {
  updateLabels();
  saveSettings();
  if (!state.playing) drawFrame(0.55);
});

xQuickInput.addEventListener('input', () => {
  controls.x.value = xQuickInput.value;
  controls.x.dispatchEvent(new Event('input', { bubbles: true }));
});
yQuickInput.addEventListener('input', () => {
  controls.y.value = yQuickInput.value;
  controls.y.dispatchEvent(new Event('input', { bubbles: true }));
});
positionButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const [x, y] = button.dataset.position.split(',');
    controls.x.value = x;
    controls.y.value = y;
    controls.x.dispatchEvent(new Event('input', { bubbles: true }));
  });
});

controls.align.addEventListener('change', () => {
  applyAlignmentAnchor();
  updateLabels();
  saveSettings();
  if (!state.playing) drawFrame(0.55);
});

document.querySelectorAll('.preset-button').forEach((button) => {
  button.addEventListener('click', () => applyPreset(button.dataset.preset));
});

function activateMedia(type, width, height, label) {
  if (type === 'image' && (!image.complete || !image.naturalWidth)) {
    setMessage('La foto non è ancora pronta per l’anteprima. Riprova a caricarla.', 'error');
    return;
  }
  state.loaded = true;
  state.mediaType = type;
  state.mediaReady = true;
  state.sourceDuration = type === 'video' ? Number(video.duration) || 0 : 0;
  canvas.width = width || 1080;
  canvas.height = height || 1920;
  $('videoMeta').textContent = type === 'video'
    ? `${canvas.width}×${canvas.height} · ${video.duration.toFixed(1)}s`
    : `${canvas.width}×${canvas.height} · foto animabile`;
  $('emptyState').style.display = 'none';
  $('playButton').disabled = false;
  $('exportButton').disabled = false;
  setMessage(type === 'video' ? 'Video pronto. Regola il testo e premi Anteprima.' : 'Foto pronta. Scegli un movimento e premi Anteprima.', 'good');
  drawFrame(0.55);
}

$('videoInput').addEventListener('change', (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
  if (state.imageObjectUrl) URL.revokeObjectURL(state.imageObjectUrl);
  state.objectUrl = URL.createObjectURL(file);
  state.imageObjectUrl = null;
  state.mediaType = 'video';
  state.mediaReady = false;
  image.onload = null;
  image.onerror = null;
  video.src = state.objectUrl;
  video.load();
  video.onloadedmetadata = () => activateMedia('video', video.videoWidth, video.videoHeight, file.name);
});

$('imageInput').addEventListener('change', (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
  if (state.imageObjectUrl) URL.revokeObjectURL(state.imageObjectUrl);
  state.objectUrl = null;
  state.imageObjectUrl = URL.createObjectURL(file);
  state.mediaType = 'image';
  state.mediaReady = false;
  video.onloadedmetadata = null;
  video.pause();
  video.removeAttribute('src');
  video.load();
  image.onload = () => activateMedia('image', image.naturalWidth, image.naturalHeight, file.name);
  image.onerror = () => {
    state.mediaReady = false;
    setMessage('Impossibile leggere questa foto. Prova JPG, PNG o WebP.', 'error');
  };
  image.src = state.imageObjectUrl;
});

$('playButton').addEventListener('click', () => {
  if (!state.loaded) return;
  if (state.playing) stopPreview();
  else startPreview();
});
$('exportButton').addEventListener('click', exportVideo);

function fitVideo(motionProgress = 0) {
  const source = state.mediaType === 'image' ? image : video;
  if (state.mediaType === 'image' && (!state.mediaReady || !image.complete || !image.naturalWidth)) return;
  const vw = source.videoWidth || source.naturalWidth || canvas.width;
  const vh = source.videoHeight || source.naturalHeight || canvas.height;
  const baseScale = Math.max(canvas.width / vw, canvas.height / vh);
  const motion = controls.motion.value;
  const intensity = Number(controls.motionIntensity.value) / 100;
  const progress = Math.max(0, Math.min(1, Number(motionProgress) || 0));
  const zoom = motion === 'zoom'
    ? 1 + 0.22 * intensity * progress
    : motion === 'none'
      ? 1
      : 1 + 0.16 * intensity;
  const scale = baseScale * zoom;
  const w = vw * scale;
  const h = vh * scale;
  let offsetX = (canvas.width - w) / 2;
  let offsetY = (canvas.height - h) / 2;
  const travelX = Math.max(0, w - canvas.width) * 0.9;
  const travelY = Math.max(0, h - canvas.height) * 0.9;
  if (motion === 'pan-left') offsetX += travelX * (progress - 0.5);
  if (motion === 'pan-right') offsetX -= travelX * (progress - 0.5);
  if (motion === 'pan-up') offsetY += travelY * (progress - 0.5);
  if (motion === 'pan-down') offsetY -= travelY * (progress - 0.5);
  ctx.drawImage(source, offsetX, offsetY, w, h);
}

function drawAtmosphere() {
  const opacity = Number(controls.overlayOpacity.value) / 100;
  if (opacity > 0) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.fillStyle = controls.overlayColor.value;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }
  if (controls.vignette.checked) {
    const gradient = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, Math.min(canvas.width, canvas.height) * 0.2, canvas.width / 2, canvas.height / 2, Math.max(canvas.width, canvas.height) * 0.72);
    gradient.addColorStop(0, 'rgba(0,0,0,0)');
    gradient.addColorStop(0.68, 'rgba(0,0,0,.08)');
    gradient.addColorStop(1, 'rgba(0,0,0,.72)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
}

function wrapText(text, maxWidth, font) {
  ctx.font = font;
  const result = [];
  const paragraphs = normalizeText(text).split('\n');
  for (const paragraph of paragraphs) {
    if (!paragraph.trim()) {
      result.push({ text: '', start: 0, end: 0 });
      continue;
    }
    const words = paragraph.split(/\s+/);
    let line = '';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(word).width > maxWidth) {
        if (line) {
          result.push({ text: line, start: 0, end: 0 });
          line = '';
        }
        let chunk = '';
        for (const character of word) {
          const next = `${chunk}${character}`;
          if (ctx.measureText(next).width > maxWidth && chunk) {
            result.push({ text: chunk, start: 0, end: 0 });
            chunk = character;
          } else {
            chunk = next;
          }
        }
        line = chunk;
      } else if (ctx.measureText(test).width > maxWidth && line) {
        result.push({ text: line, start: 0, end: 0 });
        line = word;
      } else {
        line = test;
      }
    }
    if (line) result.push({ text: line, start: 0, end: 0 });
  }
  let cursor = 0;
  return result.map((line) => {
    const start = cursor;
    cursor += line.text.length;
    const output = { ...line, start, end: cursor };
    cursor += 1;
    return output;
  });
}

function drawText(progress, overlayAlpha = 1) {
  const allText = normalizeText(controls.text.value);
  const pages = splitTextPages(allText);
  const pageDuration = Math.max(0.1, Number(controls.screenDuration.value) || 4);
  const safeProgress = Math.max(0, Math.min(1, Number(progress) || 0));
  const pageIndex = Math.min(pages.length - 1, Math.floor(safeProgress * pages.length));
  const pageProgress = pages.length > 1
    ? safeProgress >= 1
      ? 1
      : Math.min(1, safeProgress * pages.length - pageIndex)
    : safeProgress;
  const text = pages[pageIndex];
  const isLastPage = pageIndex === pages.length - 1;
  const transition = pages.length > 1 ? Math.min(0.2, 0.45 / pageDuration) : 0;
  const pageAlpha = pages.length > 1
    ? safeProgress >= 1
      ? 1
      : Math.min(1, pageProgress / Math.max(0.01, transition), (1 - pageProgress) / Math.max(0.01, transition))
    : 1;
  progress = pageProgress;
  const requestedFontSize = Math.max(24, canvas.width * Number(controls.size.value) / 100);
  const requestedWidth = canvas.width * Number(controls.width.value) / 100;
  const rawX = canvas.width * Number(controls.x.value) / 100;
  const edgePadding = Math.max(16, canvas.width * 0.018);
  const align = controls.align.value;
  let x = rawX;
  let maxWidth = requestedWidth;
  if (align === 'center') {
    maxWidth = Math.min(requestedWidth, Math.max(48, 2 * Math.min(rawX - edgePadding, canvas.width - edgePadding - rawX)));
    x = Math.max(edgePadding + maxWidth / 2, Math.min(canvas.width - edgePadding - maxWidth / 2, rawX));
  } else if (align === 'left') {
    x = Math.max(edgePadding, Math.min(canvas.width - edgePadding, rawX));
    maxWidth = Math.min(requestedWidth, Math.max(48, canvas.width - x - edgePadding));
  } else {
    x = Math.max(edgePadding, Math.min(canvas.width - edgePadding, rawX));
    maxWidth = Math.min(requestedWidth, Math.max(48, x - edgePadding));
  }
  const yCenter = canvas.height * Number(controls.y.value) / 100;
  const maxHeight = Math.max(48, 2 * Math.min(yCenter - edgePadding, canvas.height - edgePadding - yCenter));
  let fontSize = requestedFontSize;
  let font = `600 ${fontSize}px "${controls.font.value}", sans-serif`;
  let lines = wrapText(text, maxWidth, font);
  let lineHeight = fontSize * Number(controls.line.value);
  const signatureText = normalizeText(controls.signature.value).trim();
  const signatureGap = canvas.height * Number(controls.signatureGap.value) / 100;
  let signatureFontSize = Math.max(20, canvas.width * Number(controls.signatureSize.value) / 100);
  const signatureMaxWidth = align === 'center'
    ? canvas.width - edgePadding * 2
    : align === 'right'
      ? Math.max(40, x - edgePadding)
      : Math.max(40, canvas.width - x - edgePadding);
  if (signatureText) {
    ctx.save();
    ctx.font = `500 ${signatureFontSize}px "${controls.signatureFont.value}", cursive`;
    const measuredSignatureWidth = ctx.measureText(signatureText).width;
    if (measuredSignatureWidth > signatureMaxWidth) {
      signatureFontSize = Math.max(10, signatureFontSize * (signatureMaxWidth / measuredSignatureWidth));
    }
    ctx.restore();
  }
  const signatureHeight = signatureText && isLastPage ? signatureFontSize * 1.15 + signatureGap : 0;
  while (fontSize > 16 && lines.length * lineHeight + signatureHeight > maxHeight) {
    fontSize = Math.max(16, fontSize * 0.92);
    font = `600 ${fontSize}px "${controls.font.value}", sans-serif`;
    lines = wrapText(text, maxWidth, font);
    lineHeight = fontSize * Number(controls.line.value);
  }
  const textHeight = Math.max(lineHeight, Math.min(lines.length * lineHeight, Math.max(lineHeight, maxHeight - signatureHeight)));
  const totalHeight = textHeight + signatureHeight;
  let y = yCenter - totalHeight / 2;
  const mode = controls.animation.value;
  const speed = Number(controls.speed.value);
  // La velocità modifica il ritmo, ma il testo deve comunque completarsi
  // entro la schermata per lasciare spazio alla firma. Con valori bassi la
  // scrittura è più lenta, senza restare bloccata a metà.
  const typewriterWindow = Math.min(0.9, Math.max(0.35, 0.8 / Math.max(0.1, speed)));
  const revealProgress = Math.min(1, progress / typewriterWindow);
  let visibleChars = text.length;
  let currentCharAlpha = 1;
  if (mode === 'typewriter') {
    const exactChars = text.length * revealProgress;
    visibleChars = Math.floor(exactChars);
    currentCharAlpha = exactChars - visibleChars;
  }
  if (mode === 'words') {
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    const allowed = Math.ceil(words * Math.min(1, progress * speed * 1.3));
    visibleChars = text.split(/\s+/).slice(0, allowed).join(' ').length;
  }
  let offsetY = 0;
  let alpha = 1;
  if (mode === 'fade') alpha = Math.min(1, progress * speed * 1.7);
  if (mode === 'rise') offsetY = (1 - Math.min(1, progress * speed * 1.6)) * fontSize * 0.8;
  let textScale = 1;
  let textSlide = 0;
  let textBlur = 0;
  if (mode === 'softzoom') {
    const entrance = Math.min(1, progress * speed * 1.35);
    textScale = 0.9 + entrance * 0.1;
    alpha = Math.min(1, entrance * 1.35);
  }
  if (mode === 'blur') {
    const focus = Math.min(1, progress * speed * 1.45);
    textBlur = (1 - focus) * fontSize * 0.18;
    alpha = Math.min(1, focus * 1.25);
  }
  if (mode === 'slide') {
    const entrance = Math.min(1, progress * speed * 1.35);
    textSlide = (1 - entrance) * fontSize * 1.4;
    alpha = Math.min(1, entrance * 1.25);
  }
  if (mode === 'pulse') {
    const breath = (Math.sin(progress * Math.PI * 2.4 * speed) + 1) / 2;
    textScale = 0.985 + breath * 0.015;
    alpha = 0.82 + breath * 0.18;
  }
  if (mode === 'drift') {
    offsetY = Math.sin(progress * Math.PI * 2 * speed) * fontSize * 0.16;
    textSlide = Math.cos(progress * Math.PI * 1.5 * speed) * fontSize * 0.12;
  }
  if (mode === 'shimmer') {
    const entrance = Math.min(1, progress * speed * 1.35);
    alpha = Math.min(1, entrance * 1.25);
    textScale = 0.97 + entrance * 0.03;
  }
  const textRevealEnd = mode === 'typewriter'
    ? typewriterWindow
    : mode === 'words'
      ? Math.min(1, 1 / Math.max(0.01, speed * 1.3))
      : mode === 'fade'
        ? Math.min(1, 1 / Math.max(0.01, speed * 1.7))
        : mode === 'rise'
          ? Math.min(1, 1 / Math.max(0.01, speed * 1.6))
          : mode === 'softzoom' || mode === 'slide'
            ? Math.min(1, 1 / Math.max(0.01, speed * 1.35))
            : mode === 'blur'
              ? Math.min(1, 1 / Math.max(0.01, speed * 1.45))
              : mode === 'pulse' || mode === 'drift' || mode === 'shimmer'
                ? Math.min(1, 1 / Math.max(0.01, speed * 1.35))
                : 0;

  alpha *= pageAlpha * overlayAlpha;

  ctx.save();
  ctx.font = font;
  ctx.textAlign = controls.align.value;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = controls.color.value;
  ctx.globalAlpha = alpha;
  ctx.filter = textBlur > 0 ? `blur(${textBlur}px)` : 'none';
  ctx.beginPath();
  ctx.rect(edgePadding, edgePadding, canvas.width - edgePadding * 2, canvas.height - edgePadding * 2);
  ctx.clip();
  if (controls.backdrop.value !== 'none') {
    const padX = fontSize * 0.42;
    const padY = fontSize * 0.3;
    const boxWidth = Math.min(canvas.width - edgePadding * 2, maxWidth + padX * 2);
    const boxX = controls.align.value === 'center' ? x - boxWidth / 2 : controls.align.value === 'right' ? x - boxWidth : x;
    const boxY = y - lineHeight / 2 - padY;
    ctx.save();
    ctx.globalAlpha = Number(controls.backdropOpacity.value) / 100;
    ctx.fillStyle = controls.backdrop.value === 'solid' ? '#05060a' : controls.backdrop.value === 'glass' ? '#07151b' : '#080910';
    ctx.shadowColor = controls.backdrop.value === 'soft' ? 'rgba(0,0,0,.5)' : 'transparent';
    ctx.shadowBlur = controls.backdrop.value === 'soft' ? fontSize * 0.8 : 0;
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxWidth, textHeight + padY * 2, controls.backdrop.value === 'glass' ? fontSize * 0.32 : fontSize * 0.18);
    ctx.fill();
    ctx.restore();
  }
  if (controls.shadow.checked) {
    ctx.shadowColor = 'rgba(0,0,0,.65)';
    ctx.shadowBlur = fontSize * 0.22;
    ctx.shadowOffsetY = fontSize * 0.06;
  }
  if (controls.glow.checked) {
    ctx.shadowColor = controls.color.value;
    ctx.shadowBlur = fontSize * 0.32;
  }
  const style = controls.style.value;
  const outlineColor = {
    'outline-white': '#fff8ea',
    'outline-black': '#0a0810',
    'outline-pink': '#ff72bf',
    'outline-blue': '#75e8ff',
    'neon-pink': '#ff59c7',
    'neon-blue': '#55e8ff',
    'block-shadow': '#09070e',
  }[style];
  if (outlineColor) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = style === 'block-shadow' ? fontSize * 0.16 : fontSize * 0.08;
    ctx.strokeStyle = outlineColor;
    if (style === 'neon-pink' || style === 'neon-blue') {
      ctx.shadowColor = outlineColor;
      ctx.shadowBlur = fontSize * 0.45;
    }
  }
  for (const line of lines) {
    let count = line.text.length;
    if (mode === 'typewriter' || mode === 'words') {
      count = Math.max(0, Math.min(line.text.length, visibleChars - line.start));
    }
    const hasCurrentCharacter = mode === 'typewriter'
      && visibleChars >= line.start
      && visibleChars < line.end
      && currentCharAlpha > 0;
    const visibleLine = line.text.slice(0, count + (hasCurrentCharacter ? 1 : 0));
    if (visibleLine) {
      // Disegnando a sinistra e calcolando manualmente l’allineamento,
      // il cursore corrente può dissolversi senza spostare tutta la riga.
      const lineWidth = ctx.measureText(visibleLine).width;
      const lineX = controls.align.value === 'center'
        ? x - lineWidth / 2
        : controls.align.value === 'right' ? x - lineWidth : x;
      ctx.textAlign = 'left';
      const visualX = lineX + textSlide;
      const drawSegment = (segment, segmentX, segmentAlpha) => {
        if (!segment) return;
        ctx.save();
        ctx.globalAlpha = segmentAlpha;
        const segmentWidth = ctx.measureText(segment).width;
        const segmentCenter = segmentX + segmentWidth / 2;
        if (textScale !== 1) {
          ctx.translate(segmentCenter, y + offsetY);
          ctx.scale(textScale, textScale);
          ctx.translate(-segmentCenter, -(y + offsetY));
        }
        if (outlineColor) ctx.strokeText(segment, segmentX, y + offsetY);
        ctx.fillText(segment, segmentX, y + offsetY);
        ctx.restore();
      };
      if (hasCurrentCharacter && currentCharAlpha < 1) {
        const stable = visibleLine.slice(0, -1);
        const current = visibleLine.slice(-1);
        drawSegment(stable, visualX, alpha);
        drawSegment(current, visualX + ctx.measureText(stable).width, alpha * currentCharAlpha);
      } else {
        drawSegment(visibleLine, visualX, alpha);
      }
      ctx.textAlign = controls.align.value;
    }
    y += lineHeight;
  }
  if (signatureText && isLastPage) {
    const signatureSpeed = Number(controls.signatureSpeed.value);
    const signatureDuration = Math.min(0.32, Math.max(0.12, 0.22 / Math.max(0.1, signatureSpeed)));
    const signatureDurationProgress = signatureDuration / Math.max(0.1, state.duration);
    const signatureStart = Math.min(0.72, Math.max(0.35, textRevealEnd - signatureDurationProgress * 0.25));
    const signatureReveal = Math.min(1, Math.max(0, (progress - signatureStart) / Math.max(0.02, signatureDurationProgress)) * signatureSpeed);
    ctx.save();
    ctx.font = `500 ${signatureFontSize}px "${controls.signatureFont.value}", cursive`;
    ctx.textAlign = controls.align.value;
    ctx.textBaseline = 'top';
    ctx.fillStyle = controls.color.value;
    ctx.globalAlpha = alpha * signatureReveal;
    const signatureStyle = controls.signatureStyle.value;
    const signatureOutlineWidth = signatureFontSize * Number(controls.signatureOutline.value);
    ctx.shadowColor = signatureStyle === 'glow'
      ? controls.color.value
      : signatureStyle === 'shadow' || controls.shadow.checked
        ? 'rgba(0,0,0,.55)'
        : 'transparent';
    ctx.shadowBlur = signatureStyle === 'glow'
      ? signatureFontSize * 0.32
      : signatureStyle === 'shadow' || controls.shadow.checked
        ? signatureFontSize * 0.18
        : 0;
    const signatureChars = Math.floor(signatureText.length * signatureReveal);
    const visibleSignature = signatureText.slice(0, signatureChars);
    const signatureY = y + signatureGap;
    if (visibleSignature) {
      if (signatureStyle === 'outline-black' || signatureStyle === 'outline-white') {
        ctx.save();
        ctx.lineJoin = 'round';
        ctx.lineWidth = signatureOutlineWidth;
        ctx.strokeStyle = signatureStyle === 'outline-black' ? '#09070e' : '#fff8ea';
        ctx.strokeText(visibleSignature, x, signatureY);
        ctx.restore();
      }
      ctx.fillText(visibleSignature, x, signatureY);
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawFrame(progress, overlayAlpha = 1, motionProgress = 0) {
  if (!state.loaded) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  fitVideo(motionProgress);
  drawAtmosphere();
  if (progress !== null) drawText(progress, overlayAlpha);
}

function loop() {
  if (!state.playing) return;
  const elapsed = (performance.now() - state.startedAt) / 1000;
  const finalDuration = getFinalDuration();
  keepSourceVideoRunning(elapsed, finalDuration);
  drawFrame(getTextProgress(elapsed), getOutroAlpha(elapsed, finalDuration), elapsed / finalDuration);
  if (elapsed >= finalDuration) {
    // Il frame finale è già stato disegnato senza testo quando la durata è
    // terminata: non ridisegnare il primo frame sopra l’outro.
    stopPreview({ resetFrame: false });
    return;
  }
  requestAnimationFrame(loop);
}

function startPreview() {
  state.playing = true;
  state.startedAt = performance.now();
  if (state.mediaType === 'video') {
    video.currentTime = 0;
    video.play().catch(() => {});
  }
  state.ambientAudio?.play().catch(() => {});
  $('playButton').textContent = '■ Ferma';
  setMessage(state.mediaType === 'image' ? 'Anteprima in corso… sfondo animato, testo fermo.' : 'Anteprima in corso…', 'good');
  loop();
}

function stopPreview({ resetFrame = true } = {}) {
  state.playing = false;
  video.pause();
  if (state.ambientAudio) {
    state.ambientAudio.pause();
    state.ambientAudio.currentTime = 0;
  }
  $('playButton').textContent = '▶ Anteprima';
  if (state.loaded && resetFrame) drawFrame(getTextProgress(0));
}

async function exportVideo() {
  if (!state.loaded) return;
  const button = $('exportButton');
  const originalCanvasSize = { width: canvas.width, height: canvas.height };
  let exportCanvasResized = false;
  let exportSucceeded = false;
  button.disabled = true;
  button.textContent = 'Esportazione…';
  startExportProgress();
  setMessage('Sto creando il video nel browser. Non chiudere questa scheda.');
  try {
    const finalDuration = getFinalDuration();
    const exportSizes = { vertical: [720, 1280], square: [1080, 1080], landscape: [1280, 720] };
    const [exportWidth, exportHeight] = exportSizes[controls.exportFormat.value] || exportSizes.vertical;
    canvas.width = exportWidth;
    canvas.height = exportHeight;
    exportCanvasResized = true;
    drawFrame(0.55);
    let audioStream;
    try {
      if (!state.audioContext) {
        state.audioContext = new AudioContext();
        state.audioSource = state.audioContext.createMediaElementSource(video);
        state.audioDestination = state.audioContext.createMediaStreamDestination();
        state.audioSource.connect(state.audioDestination);
        state.audioSource.connect(state.audioContext.destination);
      }
      if (state.ambientAudio && !state.ambientSource) {
        state.ambientSource = state.audioContext.createMediaElementSource(state.ambientAudio);
        state.ambientSource.connect(state.audioDestination);
        state.ambientSource.connect(state.audioContext.destination);
      }
      await state.audioContext.resume();
      if (state.ambientAudio) {
        state.ambientAudio.currentTime = 0;
        await state.ambientAudio.play().catch(() => {});
      }
      audioStream = state.audioDestination.stream;
    } catch (error) {
      audioStream = null;
    }
    const hasAudioTrack = Boolean(audioStream?.getAudioTracks?.().length);
    try {
      setMessage(hasAudioTrack ? 'Creazione MP4 nativa con audio…' : 'Creazione MP4 nativa…');
      const mp4Blob = await withTimeout(
        exportNativeMp4(finalDuration, hasAudioTrack ? audioStream : null),
        MP4_TIMEOUT_MS,
        'L’encoder MP4 nativo ha superato il tempo massimo.',
      );
      downloadBlob(mp4Blob, `poetry-video-${Date.now()}.mp4`);
      setMessage('Video MP4 esportato correttamente.', 'good');
      exportSucceeded = true;
      return;
    } catch (nativeVideoError) {
      console.warn('Export MP4 nativo non riuscito, uso il percorso di compatibilità', nativeVideoError);
    }
    if (!hasAudioTrack) {
      try {
        setMessage('Secondo tentativo MP4 senza audio…');
        const mp4Blob = await withTimeout(
          exportNativeMp4(finalDuration, null),
          MP4_TIMEOUT_MS,
          'L’encoder MP4 nativo ha superato il tempo massimo.',
        );
        downloadBlob(mp4Blob, `poetry-video-${Date.now()}.mp4`);
        setMessage('Video MP4 esportato correttamente senza audio.', 'good');
        exportSucceeded = true;
        return;
      } catch (nativeVideoError) {
        console.warn('Export MP4 nativo senza audio non riuscito, uso il percorso di compatibilità', nativeVideoError);
      }
    }
    const stream = canvas.captureStream(24);
    if (audioStream?.getAudioTracks()?.length) stream.addTrack(audioStream.getAudioTracks()[0]);
    const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
      ? 'video/webm;codecs=vp9,opus'
      : 'video/webm';
    const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 7000000 });
    const chunks = [];
    recorder.ondataavailable = (event) => {
      if (event.data.size) chunks.push(event.data);
    };
    const done = new Promise((resolve) => { recorder.onstop = resolve; });
    video.currentTime = 0;
    if (state.ambientAudio) {
      state.ambientAudio.currentTime = 0;
      state.ambientAudio.play().catch(() => {});
    }
    await video.play().catch((playError) => {
      console.warn('Riproduzione automatica non disponibile durante l’esportazione', playError);
    });
    const started = performance.now();
    recorder.start(100);
    const tick = () => {
      const elapsed = (performance.now() - started) / 1000;
      keepSourceVideoRunning(elapsed, finalDuration);
      updateExportProgress(Math.min(68, (elapsed / finalDuration) * 68), 'Registrazione video…');
      const textProgress = getTextProgress(elapsed);
      drawFrame(textProgress, getOutroAlpha(elapsed, finalDuration), elapsed / finalDuration);
      if (elapsed >= finalDuration) {
        video.pause();
        state.ambientAudio?.pause();
        recorder.stop();
      } else {
        requestAnimationFrame(tick);
      }
    };
    tick();
    await done;
    const webmBlob = new Blob(chunks, { type: mime });
    try {
      setMessage('Video creato. Conversione locale in MP4…');
      updateExportProgress(70, 'Conversione locale in MP4…');
      const mp4Blob = await withTimeout(
        convertToMp4(webmBlob, finalDuration),
        MP4_TIMEOUT_MS,
        'La conversione MP4 ha superato il tempo massimo.',
      );
      downloadBlob(mp4Blob, `poetry-video-${Date.now()}.mp4`);
      setMessage('Video MP4 esportato correttamente. Il file è stato elaborato solo nel browser.', 'good');
      exportSucceeded = true;
    } catch (conversionError) {
      console.error('Conversione MP4 non riuscita', conversionError);
      if (ffmpegInstance) {
        try { ffmpegInstance.terminate(); } catch {}
        ffmpegInstance = null;
        ffmpegLoadPromise = null;
      }
      downloadBlob(webmBlob, `poetry-video-${Date.now()}.webm`);
      setMessage('MP4 troppo lenta o non disponibile: ho scaricato il WebM come fallback. Il video non è andato perso.', 'error');
    }
  } catch (error) {
    console.error(error);
    setMessage('Esportazione non riuscita in questo browser. Prova Chrome o Edge.', 'error');
  } finally {
    finishExportProgress(exportSucceeded);
    state.ambientAudio?.pause();
    if (exportCanvasResized) {
      canvas.width = originalCanvasSize.width;
      canvas.height = originalCanvasSize.height;
      drawFrame(0.55);
    }
    button.disabled = false;
    button.textContent = 'Esporta video';
  }
}

populateFontSelect();
renderFontPicker();
restoreSettings();
applyAlignmentAnchor();
updateLabels();
const menuToggle = $('menuToggle');
const mobileMenu = $('mobileMenu');
menuToggle?.addEventListener('click', () => {
  const willOpen = mobileMenu.hidden;
  mobileMenu.hidden = !willOpen;
  menuToggle.setAttribute('aria-expanded', String(willOpen));
  menuToggle.querySelector('span').textContent = willOpen ? 'Chiudi' : 'Menu';
});
mobileMenu?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    mobileMenu.hidden = true;
    menuToggle?.setAttribute('aria-expanded', 'false');
    const label = menuToggle?.querySelector('span');
    if (label) label.textContent = 'Menu';
  });
});
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  $('installButton').hidden = false;
});
$('installButton').addEventListener('click', async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  $('installButton').hidden = true;
});
window.addEventListener('appinstalled', () => {
  $('installButton').hidden = true;
  setMessage('App installata sulla schermata principale.', 'good');
});
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register(new URL('sw.js', document.baseURI)).catch((error) => console.warn('Offline non disponibile', error));
}
