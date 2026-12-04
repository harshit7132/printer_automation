// Floating RAG-powered AI Assistant with customer movement/confusion tracking & error recovery.
import { $, esc, api } from './common.js';
import { t, getLang } from './i18n.js';

const TRAIL_KEY = 'emitra_nav_trail';
const NUDGE_AT_KEY = 'emitra_ai_nudge_at';
const MAX_TRAIL = 20;
const BOUNCE_WINDOW_MS = 45_000;
const IDLE_MS = 35_000;
const NUDGE_COOLDOWN_MS = 40_000;

let mounted = false;
let panelOpen = false;
let idleTimer = null;
let errorCount = 0;
let disabledTapCount = 0;

function currentStep() {
  const activeStep = document.querySelector('[data-step]:not(.hidden)');
  return activeStep ? Number(activeStep.dataset.step) || 0 : 0;
}

function readTrail() {
  try {
    return JSON.parse(sessionStorage.getItem(TRAIL_KEY) || '[]');
  } catch {
    return [];
  }
}

function pushTrail(entry) {
  try {
    const trail = readTrail();
    const last = trail[trail.length - 1];
    if (last && last.path === entry.path && last.step === entry.step && entry.at - last.at < 1200) return trail;
    trail.push(entry);
    sessionStorage.setItem(TRAIL_KEY, JSON.stringify(trail.slice(-MAX_TRAIL)));
    return trail;
  } catch {
    return [];
  }
}

function canNudge() {
  if (panelOpen) return false;
  try {
    const last = Number(sessionStorage.getItem(NUDGE_AT_KEY) || '0');
    return Date.now() - last > NUDGE_COOLDOWN_MS;
  } catch {
    return true;
  }
}

function markNudge() {
  try {
    sessionStorage.setItem(NUDGE_AT_KEY, String(Date.now()));
  } catch { /* ignore */ }
}

function formatReply(text) {
  return esc(text)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\n/g, '<br>');
}

async function askRag(payload) {
  return api('/api/ai/assist', {
    method: 'POST',
    body: {
      lang: getLang(),
      page: location.pathname + (location.hash || ''),
      step: currentStep(),
      history: readTrail().slice(-10),
      ...payload,
    },
  });
}

export function initAiWidget() {
  if (mounted) return;
  mounted = true;

  const root = document.createElement('div');
  root.className = 'ai-root';
  root.id = 'aiWidgetRoot';
  root.innerHTML = `
    <div class="ai-nudge hidden" id="aiNudge" role="status">
      <div class="ai-nudge-top">
        <span id="aiNudgeText"></span>
        <button type="button" class="ai-nudge-x" id="aiNudgeClose" aria-label="Close">✕</button>
      </div>
      <div class="ai-nudge-actions" id="aiNudgeActions"></div>
    </div>
    <section class="ai-panel hidden" id="aiPanel" aria-label="AI Assistant">
      <header class="ai-head">
        <div>
          <b id="aiTitle">${esc(t('ai_title'))}</b>
          <small id="aiSub">${esc(t('ai_sub'))}</small>
        </div>
        <button type="button" id="aiCloseBtn" aria-label="Close">✕</button>
      </header>
      <div class="ai-msgs" id="aiMsgs"></div>
      <div class="ai-sugs" id="aiSugs"></div>
      <form class="ai-form" id="aiForm" autocomplete="off">
        <input type="text" id="aiInput" maxlength="300" placeholder="${esc(t('ai_ph'))}">
        <button class="btn btn-primary btn-sm" type="submit" id="aiSendBtn">${esc(t('ai_send'))}</button>
      </form>
    </section>
    <button class="ai-fab" type="button" id="aiFab">
      <span>✨</span>
      <span id="aiFabLabel">${esc(t('ai_btn'))}</span>
    </button>
  `;
  document.body.append(root);

  const msgsEl = $('#aiMsgs', root);
  const sugsEl = $('#aiSugs', root);
  const panelEl = $('#aiPanel', root);
  const nudgeEl = $('#aiNudge', root);
  const nudgeTextEl = $('#aiNudgeText', root);
  const nudgeActsEl = $('#aiNudgeActions', root);
  const inputEl = $('#aiInput', root);

  function syncLift() {
    const bar = document.getElementById('bottomBar');
    root.classList.toggle('lift', !!(bar && !bar.classList.contains('hidden')));
  }
  syncLift();
  const bar = document.getElementById('bottomBar');
  if (bar && 'MutationObserver' in window) {
    new MutationObserver(syncLift).observe(bar, { attributes: true, attributeFilter: ['class'] });
  }

  function addMessage(role, text, actions = []) {
    const div = document.createElement('div');
    div.className = `ai-msg ${role}`;
    div.innerHTML = role === 'user' ? esc(text) : formatReply(text);
    if (role === 'bot' && actions.length) {
      const wrap = document.createElement('div');
      wrap.className = 'ai-acts';
      wrap.innerHTML = actions.map((a) => `<a class="ai-act-btn" href="${esc(a.href)}">${esc(a.label)} →</a>`).join('');
      div.append(wrap);
    }
    msgsEl.append(div);
    msgsEl.scrollTop = msgsEl.scrollHeight;
  }

  function renderSuggestions(list) {
    sugsEl.innerHTML = (list || []).map((q) => `<button type="button" class="ai-sug">${esc(q)}</button>`).join('');
  }

  function openPanel(prefill = null) {
    panelOpen = true;
    nudgeEl.classList.add('hidden');
    panelEl.classList.remove('hidden');
    if (prefill) {
      if (!msgsEl.children.length) {
        addMessage('bot', prefill.reply, prefill.actions);
      } else {
        addMessage('bot', prefill.reply, prefill.actions);
      }
      if (prefill.suggestions) renderSuggestions(prefill.suggestions);
    } else if (!msgsEl.children.length) {
      askRag({ signal: 'init' })
        .then((r) => {
          if (!msgsEl.children.length) addMessage('bot', r.reply, r.actions);
          renderSuggestions(r.suggestions);
        })
        .catch(() => addMessage('bot', t('ai_welcome')));
    }
    setTimeout(() => inputEl?.focus(), 60);
  }

  function closePanel() {
    panelOpen = false;
    panelEl.classList.add('hidden');
  }

  function showNudge(headline, response) {
    if (!canNudge()) return;
    markNudge();
    nudgeTextEl.textContent = headline;
    nudgeActsEl.innerHTML = `
      <button type="button" class="btn btn-sm btn-primary" id="aiNudgeOpen">${esc(getLang() === 'hi' ? 'मदद देखें' : 'Show help')}</button>
      ${(response.actions || []).slice(0, 2).map((a) => `<a class="ai-act-btn" href="${esc(a.href)}">${esc(a.label)}</a>`).join('')}
    `;
    nudgeEl.classList.remove('hidden');
    $('#aiNudgeOpen', root)?.addEventListener('click', () => openPanel(response));
  }

  async function submitQuery(q) {
    const clean = q.trim();
    if (!clean) return;
    addMessage('user', clean);
    inputEl.value = '';
    try {
      const res = await askRag({ query: clean });
      addMessage('bot', res.reply, res.actions);
      renderSuggestions(res.suggestions);
    } catch {
      addMessage('bot', t('e_net'));
    }
  }

  $('#aiFab', root).addEventListener('click', () => {
    if (panelOpen) closePanel();
    else openPanel();
  });
  $('#aiCloseBtn', root).addEventListener('click', closePanel);
  $('#aiNudgeClose', root).addEventListener('click', () => nudgeEl.classList.add('hidden'));

  $('#aiForm', root).addEventListener('submit', (e) => {
    e.preventDefault();
    submitQuery(inputEl.value);
  });

  sugsEl.addEventListener('click', (e) => {
    const b = e.target.closest('.ai-sug');
    if (b) submitQuery(b.textContent);
  });

  // Update labels when user switches language
  window.addEventListener('langchange', () => {
    $('#aiTitle', root).textContent = t('ai_title');
    $('#aiSub', root).textContent = t('ai_sub');
    $('#aiFabLabel', root).textContent = t('ai_btn');
    inputEl.placeholder = t('ai_ph');
    $('#aiSendBtn', root).textContent = t('ai_send');
    askRag({ signal: 'init' }).then((r) => renderSuggestions(r.suggestions)).catch(() => {});
  });

  // -------- Movement & Confusion Tracking --------
  function checkConfusion(trail) {
    const now = Date.now();
    const recent = trail.filter((x) => now - x.at <= BOUNCE_WINDOW_MS);
    const distinctRoutes = new Set(recent.map((x) => x.path));
    // Trigger if bouncing back and forth across screens/steps >= 4 times in 45s
    if (recent.length >= 4 && (distinctRoutes.size >= 2 || recent.some((x, idx) => idx >= 2 && x.step === recent[idx - 2].step && x.path === recent[idx - 2].path))) {
      askRag({ signal: 'bounce' }).then((res) => showNudge(t('ai_confused_toast'), res)).catch(() => {});
    }
  }

  function recordPosition() {
    const trail = pushTrail({
      path: location.pathname + (location.hash || ''),
      step: currentStep(),
      at: Date.now(),
    });
    checkConfusion(trail);
    resetIdleTimer();
    if (panelOpen) {
      askRag({ signal: 'init' }).then((r) => renderSuggestions(r.suggestions)).catch(() => {});
    }
  }

  function resetIdleTimer() {
    clearTimeout(idleTimer);
    // Only watch for hesitation on interactive workflow pages
    if (!['/print', '/design', '/tools', '/order'].includes(location.pathname)) return;
    idleTimer = setTimeout(() => {
      if (document.hidden || panelOpen) return;
      askRag({ signal: 'idle' }).then((res) => {
        const msg = getLang() === 'hi' ? 'आगे बढ़ने में मदद चाहिए?' : 'Need help with this step?';
        showNudge(msg, res);
      }).catch(() => {});
    }, IDLE_MS);
  }

  recordPosition();
  window.addEventListener('hashchange', recordPosition);
  ['input', 'change', 'pointerdown'].forEach((ev) => {
    document.addEventListener(ev, resetIdleTimer, { passive: true });
  });

  // Watch step switches ([data-step] class changes) on /print and /design
  if ('MutationObserver' in window) {
    const stepObserver = new MutationObserver(() => {
      syncLift();
      recordPosition();
    });
    document.querySelectorAll('[data-step]').forEach((el) => {
      stepObserver.observe(el, { attributes: true, attributeFilter: ['class'] });
    });
  }

  // Detect clicking disabled primary buttons (e.g. clicking Upload before selecting files)
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button:disabled');
    if (!btn) return;
    disabledTapCount++;
    if (disabledTapCount >= 2) {
      disabledTapCount = 0;
      const hint = getLang() === 'hi'
        ? 'पहले फ़ाइल या विकल्प चुनें — मदद के लिए यहाँ दबाएं'
        : 'Please select a file or fill required fields first — tap for help';
      askRag({ errorText: btn.textContent || 'disabled button' }).then((res) => showNudge(hint, res)).catch(() => {});
    }
  }, true);

  // -------- Error Recovery Listener --------
  window.addEventListener('app:error', (e) => {
    const msg = e.detail?.message || '';
    const field = e.detail?.field || '';
    const code = e.detail?.code || '';
    errorCount++;
    if (!msg) return;
    askRag({ errorCode: code, errorText: `${msg} ${field}`.trim() }).then((res) => {
      const headline = res.title || msg;
      showNudge(headline, res);
      if (panelOpen) {
        addMessage('bot', res.reply, res.actions);
      }
    }).catch(() => {});
  });
}
