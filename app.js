'use strict';

const el = id => document.getElementById(id);
const langStorageKey = 'fr-cerfa-attestation.language';
const draftStorageKey = 'fr-cerfa-attestation.draft.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
let toastTimer = 0;

function hideToast() {
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'interactive');
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
}

function showToast(message, durationMs = 1800, action = null) {
  if (!toast) return;
  hideToast();
  toast.replaceChildren();
  const msgSpan = document.createElement('span');
  msgSpan.textContent = String(message ?? '');
  toast.append(msgSpan);
  if (action && typeof action.onClick === 'function') {
    toast.classList.add('interactive');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'toast-undo';
    btn.textContent = action.label;
    btn.onclick = () => {
      hideToast();
      action.onClick();
    };
    toast.append(btn);
  }
  if (typeof toast.showPopover === 'function') {
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(hideToast, durationMs);
}

// Global error escape hatch (robustness baseline)
function showErrorBanner() {
  const banner = el('errorBanner');
  if (banner) banner.hidden = false;
}
window.addEventListener('error', showErrorBanner);
window.addEventListener('unhandledrejection', showErrorBanner);

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(langStorageKey)); } catch {}
el('version').textContent = RELEASE + ' · Beta';
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function translate() {
  const code = currentLang();
  const t = messages[code] || messages.en;
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  for (const node of document.querySelectorAll('[data-text]')) {
    const val = t[node.dataset.text];
    if (val !== undefined) node.textContent = val;
  }
  const placeholderMap = {
    fullName: 'fullNamePlaceholder',
    birthPlace: 'birthPlacePlaceholder',
    address: 'addressPlaceholder',
    postalCode: 'postalCodePlaceholder',
    city: 'cityPlaceholder',
    recipient: 'recipientPlaceholder',
    subject: 'subjectPlaceholder',
    statement: 'statementPlaceholder',
    guestName: 'guestFullNamePlaceholder',
    guestBirthPlace: 'guestBirthPlacePlaceholder',
    signedAt: 'signedAtPlaceholder'
  };
  for (const [id, key] of Object.entries(placeholderMap)) {
    const input = el(id);
    if (input && t[key]) input.placeholder = t[key];
  }
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'fr-cerfa-attestation', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  renderDocument();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(langStorageKey, choice);
    else localStorage.removeItem(langStorageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};
window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

// --- Attestation Maker State & French Templates ---

const PRESETS = {
  custom: { subject: '', statement: '' },
  cohabitation: {
    subject: 'Attestation de vie commune',
    statement: 'Vivre maritalement (en union libre / concubinage) de façon stable et continue avec [Prénom NOM du/de la conjoint(e)], né(e) le [JJ/MM/AAAA] à [Lieu de naissance], à l’adresse indiquée ci-dessus depuis le [JJ/MM/AAAA].'
  },
  address: {
    subject: 'Attestation de domicile',
    statement: 'Résider de manière effective et permanente à l’adresse mentionnée ci-dessus, et ne pas disposer à ce jour de facture de fluide ou de quittance de loyer établie à mon nom propre.'
  },
  loss: {
    subject: 'Attestation sur l’honneur de perte de document',
    statement: 'Avoir égaré mon document [préciser la nature et le numéro du document] le [JJ/MM/AAAA] aux environs de [lieu], et m’engager à le restituer sans délai s’il venait à être retrouvé.'
  }
};

function todayIso() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function emptyDraft() {
  return {
    schemaVersion: 1,
    mode: 'honneur',
    preset: 'custom',
    civility: 'Mme',
    fullName: '',
    birthDate: '',
    birthPlace: '',
    address: '',
    postalCode: '',
    city: '',
    recipient: '',
    subject: '',
    statement: '',
    guestCivility: 'M.',
    guestName: '',
    guestBirthDate: '',
    guestBirthPlace: '',
    hostingSince: '',
    signedAt: '',
    signedDate: todayIso()
  };
}

function sanitizeDraft(raw) {
  const base = emptyDraft();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
  base.mode = raw.mode === 'hebergement' ? 'hebergement' : 'honneur';
  base.preset = Object.hasOwn(PRESETS, raw.preset) ? raw.preset : 'custom';
  base.civility = raw.civility === 'M.' ? 'M.' : 'Mme';
  base.guestCivility = raw.guestCivility === 'Mme' ? 'Mme' : 'M.';
  const textKeys = [
    'fullName', 'birthDate', 'birthPlace', 'address', 'postalCode', 'city',
    'recipient', 'subject', 'statement', 'guestName', 'guestBirthDate',
    'guestBirthPlace', 'hostingSince', 'signedAt', 'signedDate'
  ];
  for (const key of textKeys) {
    if (typeof raw[key] === 'string') base[key] = raw[key].slice(0, 2000);
  }
  if (!base.signedDate) base.signedDate = todayIso();
  return base;
}

function loadDraft() {
  try {
    const raw = localStorage.getItem(draftStorageKey);
    if (!raw) return emptyDraft();
    return sanitizeDraft(JSON.parse(raw));
  } catch {
    return emptyDraft();
  }
}

let state = loadDraft();
let mobileView = 'edit';
let undoSnapshot = null;

function saveDraft() {
  try {
    localStorage.setItem(draftStorageKey, JSON.stringify(state));
  } catch {}
}

function hasDraftContent() {
  return Boolean(
    state.fullName.trim() || state.address.trim() || state.statement.trim() || state.guestName.trim()
  );
}

// Used by site.js so installed PWA does not reload while typing.
window.hasDraftContent = hasDraftContent;

const FR_MONTHS = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'
];

function formatFrenchDate(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const month = FR_MONTHS[m - 1];
  if (!month || d < 1 || d > 31) return '';
  const dayLabel = d === 1 ? '1er' : String(d);
  return `${dayLabel} ${month} ${y}`;
}

function appendSpanOrPlaceholder(parent, value, placeholder) {
  const clean = (value || '').trim();
  if (clean) {
    parent.append(document.createTextNode(clean));
  } else {
    const span = document.createElement('span');
    span.className = 'letter-placeholder';
    span.textContent = `[${placeholder}]`;
    parent.append(span);
  }
}

function buildPlainText() {
  const isHeb = state.mode === 'hebergement';
  const name = state.fullName.trim() || '[Prénom NOM]';
  const birthDate = formatFrenchDate(state.birthDate) || '[date de naissance]';
  const birthPlace = state.birthPlace.trim() || '[lieu de naissance]';
  const addr = state.address.trim() || '[adresse]';
  const cpCity = [state.postalCode.trim(), state.city.trim()].filter(Boolean).join(' ') || '[Code postal Ville]';
  const fullAddr = `${addr}, ${cpCity}`;
  const place = (state.signedAt.trim() || state.city.trim()) || '[Ville]';
  const signedDate = formatFrenchDate(state.signedDate) || '[date]';

  const lines = [];
  lines.push(`${state.civility} ${name}`);
  lines.push(addr);
  lines.push(cpCity);
  lines.push('');
  lines.push(`Fait à ${place}, le ${signedDate}`);
  if (!isHeb && state.recipient.trim()) {
    lines.push('');
    lines.push(`À l’attention de : ${state.recipient.trim()}`);
  }
  lines.push('');
  lines.push(isHeb ? "ATTESTATION D'HÉBERGEMENT" : "ATTESTATION SUR L'HONNEUR");
  if (!isHeb && state.subject.trim()) {
    lines.push('');
    lines.push(`Objet : ${state.subject.trim()}`);
  }
  lines.push('');
  if (isHeb) {
    const gName = state.guestName.trim() || '[Prénom NOM de l’hébergé(e)]';
    const gBirthDate = formatFrenchDate(state.guestBirthDate) || '[date de naissance]';
    const gBirthPlace = state.guestBirthPlace.trim() || '[lieu de naissance]';
    const since = formatFrenchDate(state.hostingSince) || '[date de début]';
    lines.push(`Je soussigné(e) ${state.civility} ${name}, né(e) le ${birthDate} à ${birthPlace}, demeurant au ${fullAddr},`);
    lines.push('');
    lines.push(`atteste sur l’honneur héberger à mon domicile ci-dessus mentionné, à titre gratuit : ${state.guestCivility} ${gName}, né(e) le ${gBirthDate} à ${gBirthPlace}, et ce depuis le ${since}.`);
  } else {
    const body = state.statement.trim() || '[Texte de la déclaration sur l’honneur]';
    lines.push(`Je soussigné(e) ${state.civility} ${name}, né(e) le ${birthDate} à ${birthPlace}, demeurant au ${fullAddr},`);
    lines.push('');
    lines.push(`déclare sur l’honneur : ${body}`);
  }
  lines.push('');
  lines.push('J’ai connaissance des sanctions pénales encourues par l’auteur d’une fausse attestation (article 441-7 du Code pénal : un an d’emprisonnement et 15 000 euros d’amende).');
  lines.push('');
  lines.push('Fait pour servir et valoir ce que de droit.');
  lines.push('');
  lines.push(`Fait à ${place}, le ${signedDate}`);
  lines.push('');
  lines.push('Signature :');
  return lines.join('\n');
}

function updateCompletionStatus() {
  const pill = el('completionStatus');
  if (!pill) return;
  const required = state.mode === 'hebergement'
    ? [state.fullName, state.birthDate, state.address, state.city, state.guestName, state.hostingSince]
    : [state.fullName, state.birthDate, state.address, state.city, state.statement, state.signedDate];
  const filled = required.filter(v => String(v || '').trim().length > 0).length;
  pill.textContent = `${filled} / ${required.length}`;
  pill.classList.toggle('ready', filled === required.length);
}

function renderDocument() {
  const isHeb = state.mode === 'hebergement';
  const t = messages[currentLang()] || messages.en;

  el('modeHonneur').setAttribute('aria-pressed', String(!isHeb));
  el('modeHebergement').setAttribute('aria-pressed', String(isHeb));
  el('honneurFields').hidden = isHeb;
  el('hebergementFields').hidden = !isHeb;
  el('presetGroup').hidden = isHeb;
  el('hostingChecklist').hidden = !isHeb;
  el('declarantLegend').textContent = isHeb ? t.sectionHost : t.sectionDeclarant;

  const sender = el('docSender');
  sender.replaceChildren();
  sender.append(document.createTextNode(state.civility + ' '));
  appendSpanOrPlaceholder(sender, state.fullName, 'Prénom NOM');
  sender.append(document.createElement('br'));
  appendSpanOrPlaceholder(sender, state.address, 'Adresse');
  sender.append(document.createElement('br'));
  const cpCity = [state.postalCode.trim(), state.city.trim()].filter(Boolean).join(' ');
  appendSpanOrPlaceholder(sender, cpCity, 'Code postal Ville');

  const place = state.signedAt.trim() || state.city.trim();
  const dateText = formatFrenchDate(state.signedDate);
  const placeDate = el('docPlaceDate');
  placeDate.replaceChildren();
  placeDate.append(document.createTextNode('Fait à '));
  appendSpanOrPlaceholder(placeDate, place, 'Ville');
  placeDate.append(document.createTextNode(', le '));
  appendSpanOrPlaceholder(placeDate, dateText, 'date');

  const recipientEl = el('docRecipient');
  if (!isHeb && state.recipient.trim()) {
    recipientEl.hidden = false;
    recipientEl.textContent = 'À l’attention de :\n' + state.recipient.trim();
  } else {
    recipientEl.hidden = true;
    recipientEl.textContent = '';
  }

  el('docTitle').textContent = isHeb ? "ATTESTATION D'HÉBERGEMENT" : "ATTESTATION SUR L'HONNEUR";

  const subjectEl = el('docSubject');
  if (!isHeb && state.subject.trim()) {
    subjectEl.hidden = false;
    subjectEl.textContent = 'Objet : ' + state.subject.trim();
  } else {
    subjectEl.hidden = true;
    subjectEl.textContent = '';
  }

  const body = el('docBody');
  body.replaceChildren();

  const intro = document.createElement('p');
  intro.append(document.createTextNode(`Je soussigné(e) ${state.civility} `));
  appendSpanOrPlaceholder(intro, state.fullName, 'Prénom NOM');
  intro.append(document.createTextNode(', né(e) le '));
  appendSpanOrPlaceholder(intro, formatFrenchDate(state.birthDate), 'date de naissance');
  intro.append(document.createTextNode(' à '));
  appendSpanOrPlaceholder(intro, state.birthPlace, 'lieu de naissance');
  intro.append(document.createTextNode(', demeurant au '));
  appendSpanOrPlaceholder(intro, state.address, 'adresse');
  intro.append(document.createTextNode(', '));
  appendSpanOrPlaceholder(intro, cpCity, 'Code postal Ville');
  intro.append(document.createTextNode(','));
  body.append(intro);

  const mainPara = document.createElement('p');
  if (isHeb) {
    mainPara.append(document.createTextNode(`atteste sur l’honneur héberger à mon domicile ci-dessus mentionné, à titre gratuit : ${state.guestCivility} `));
    appendSpanOrPlaceholder(mainPara, state.guestName, 'Prénom NOM de l’hébergé(e)');
    mainPara.append(document.createTextNode(', né(e) le '));
    appendSpanOrPlaceholder(mainPara, formatFrenchDate(state.guestBirthDate), 'date de naissance');
    mainPara.append(document.createTextNode(' à '));
    appendSpanOrPlaceholder(mainPara, state.guestBirthPlace, 'lieu de naissance');
    mainPara.append(document.createTextNode(', et ce depuis le '));
    appendSpanOrPlaceholder(mainPara, formatFrenchDate(state.hostingSince), 'date de début');
    mainPara.append(document.createTextNode('.'));
  } else {
    mainPara.append(document.createTextNode('déclare sur l’honneur : '));
    appendSpanOrPlaceholder(mainPara, state.statement, 'Texte de la déclaration');
  }
  body.append(mainPara);

  const penal = document.createElement('p');
  penal.className = 'letter-penal';
  penal.textContent = 'J’ai connaissance des sanctions pénales encourues par l’auteur d’une fausse attestation (article 441-7 du Code pénal : un an d’emprisonnement et 15 000 euros d’amende).';
  body.append(penal);

  const closing = document.createElement('p');
  closing.textContent = 'Fait pour servir et valoir ce que de droit.';
  body.append(closing);

  const closingDate = el('docClosingDate');
  closingDate.replaceChildren();
  closingDate.append(document.createTextNode('Fait à '));
  appendSpanOrPlaceholder(closingDate, place, 'Ville');
  closingDate.append(document.createTextNode(', le '));
  appendSpanOrPlaceholder(closingDate, dateText, 'date');

  updateCompletionStatus();
}

function syncInputsFromState() {
  const fields = [
    'civility', 'fullName', 'birthDate', 'birthPlace', 'address', 'postalCode', 'city',
    'recipient', 'subject', 'statement', 'guestCivility', 'guestName',
    'guestBirthDate', 'guestBirthPlace', 'hostingSince', 'signedAt', 'signedDate'
  ];
  for (const id of fields) {
    const node = el(id);
    if (node) node.value = state[id] ?? '';
  }
  el('presetSelect').value = state.preset || 'custom';
}

function bindField(id, prop) {
  const node = el(id);
  if (!node) return;
  const eventName = node.tagName === 'SELECT' ? 'change' : 'input';
  node.addEventListener(eventName, () => {
    state[prop] = node.value;
    if (prop === 'subject' || prop === 'statement') {
      state.preset = 'custom';
      el('presetSelect').value = 'custom';
    }
    saveDraft();
    renderDocument();
  });
}

[
  ['civility', 'civility'],
  ['fullName', 'fullName'],
  ['birthDate', 'birthDate'],
  ['birthPlace', 'birthPlace'],
  ['address', 'address'],
  ['postalCode', 'postalCode'],
  ['city', 'city'],
  ['recipient', 'recipient'],
  ['subject', 'subject'],
  ['statement', 'statement'],
  ['guestCivility', 'guestCivility'],
  ['guestName', 'guestName'],
  ['guestBirthDate', 'guestBirthDate'],
  ['guestBirthPlace', 'guestBirthPlace'],
  ['hostingSince', 'hostingSince'],
  ['signedAt', 'signedAt'],
  ['signedDate', 'signedDate']
].forEach(([id, prop]) => bindField(id, prop));

function setMode(mode) {
  state.mode = mode === 'hebergement' ? 'hebergement' : 'honneur';
  saveDraft();
  renderDocument();
}

el('modeHonneur').onclick = () => setMode('honneur');
el('modeHebergement').onclick = () => setMode('hebergement');

el('presetSelect').onchange = () => {
  const key = el('presetSelect').value;
  const preset = PRESETS[key];
  if (!preset) return;
  state.preset = key;
  if (key !== 'custom') {
    state.subject = preset.subject;
    state.statement = preset.statement;
    el('subject').value = state.subject;
    el('statement').value = state.statement;
  }
  saveDraft();
  renderDocument();
};

el('sampleBtn').onclick = () => {
  state.civility = 'Mme';
  state.fullName = 'Camille MARTIN';
  state.birthDate = '1992-05-14';
  state.birthPlace = 'Lyon (69)';
  state.address = '18 rue de la République';
  state.postalCode = '69002';
  state.city = 'Lyon';
  state.signedAt = 'Lyon';
  state.signedDate = todayIso();
  if (state.mode === 'hebergement') {
    state.guestCivility = 'M.';
    state.guestName = 'Lucas BERNARD';
    state.guestBirthDate = '1994-11-03';
    state.guestBirthPlace = 'Nantes (44)';
    state.hostingSince = '2025-09-01';
  } else {
    state.recipient = 'Préfecture du Rhône';
    state.preset = 'cohabitation';
    state.subject = PRESETS.cohabitation.subject;
    state.statement = 'Vivre maritalement de façon stable et continue avec M. Lucas BERNARD, né le 3 novembre 1994 à Nantes (44), à l’adresse indiquée ci-dessus depuis le 1er septembre 2025.';
  }
  syncInputsFromState();
  saveDraft();
  renderDocument();
};

el('clearBtn').onclick = () => {
  const t = messages[currentLang()] || messages.en;
  undoSnapshot = { ...state };
  const mode = state.mode;
  state = emptyDraft();
  state.mode = mode;
  syncInputsFromState();
  saveDraft();
  renderDocument();
  showToast(t.clearedToast, 4500, {
    label: t.undo,
    onClick() {
      if (!undoSnapshot) return;
      state = sanitizeDraft(undoSnapshot);
      undoSnapshot = null;
      syncInputsFromState();
      saveDraft();
      renderDocument();
      showToast((messages[currentLang()] || messages.en).restoredToast, 1800);
    }
  });
};

function setMobileView(view) {
  mobileView = view === 'preview' ? 'preview' : 'edit';
  document.querySelector('.workspace').dataset.view = mobileView;
  el('tabEdit').setAttribute('aria-pressed', String(mobileView === 'edit'));
  el('tabPreview').setAttribute('aria-pressed', String(mobileView === 'preview'));
}

el('tabEdit').onclick = () => setMobileView('edit');
el('tabPreview').onclick = () => setMobileView('preview');

function triggerPrint() {
  if (typeof window.print === 'function') window.print();
}

async function copyAttestation() {
  const t = messages[currentLang()] || messages.en;
  const text = buildPlainText();
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      showToast(t.copiedToast);
      return;
    }
  } catch {}
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? t.copiedToast : t.copyFailedToast, ok ? 1800 : 2800);
  } catch {
    showToast(t.copyFailedToast, 2800);
  }
}

async function shareAttestation() {
  const t = messages[currentLang()] || messages.en;
  const isHeb = state.mode === 'hebergement';
  const title = isHeb ? "Attestation d'hébergement" : "Attestation sur l'honneur";
  const shareText = hasDraftContent()
    ? buildPlainText()
    : `${t.appTitle} — ${t.regionBadge}\nhttps://peterkuo.github.io/fr-cerfa-attestation/`;

  if (navigator.share) {
    try {
      await navigator.share({ title, text: shareText });
      showToast(t.sharedToast);
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
  }
  await copyAttestation();
}

el('printBtn').onclick = triggerPrint;
el('mobilePrintBtn').onclick = triggerPrint;
el('copyBtn').onclick = copyAttestation;
el('mobileCopyBtn').onclick = copyAttestation;
el('shareBtn').onclick = shareAttestation;

el('resetAppBtn').onclick = () => {
  try { localStorage.removeItem(draftStorageKey); } catch {}
  state = emptyDraft();
  syncInputsFromState();
  renderDocument();
  el('errorBanner').hidden = true;
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

syncInputsFromState();
translate();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
