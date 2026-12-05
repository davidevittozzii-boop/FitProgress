// ============================================================================
// FITPROGRESS — APP.JS (PARTE 1 di 2)
// Firebase, Stato Globale, Navigazione & Sub-pagine, Backup Retrocompatibile,
// Profilo/Metabolismo/Misure, Alimentazione & Check Energia
// ============================================================================

// ==================== CONFIGURAZIONE FIREBASE (fitprogress-23e53) ====================
const firebaseConfig = {
  apiKey: "AIzaSyCcZliSUu1hyZxtwhCtmGWiI5QNcSWiUAQ",
  authDomain: "fitprogress-23e53.firebaseapp.com",
  projectId: "fitprogress-23e53",
  storageBucket: "fitprogress-23e53.firebasestorage.app",
  messagingSenderId: "986438672711",
  appId: "1:986438672711:web:5595f501ab3831372eac62",
  measurementId: "G-BZPM1R3BY7"
};

let fbApp = null;
let fbAuth = null;
let fbDb = null;
let currentCloudUser = null;
let authModalMode = 'login';
let isSyncingToCloud = false;

function initFirebaseService() {
    try {
        if (typeof firebase !== 'undefined' && firebaseConfig.apiKey) {
            if (!firebase.apps.length) {
                fbApp = firebase.initializeApp(firebaseConfig);
            } else {
                fbApp = firebase.app();
            }
            fbAuth = firebase.auth();
            fbDb = firebase.firestore();

            fbAuth.onAuthStateChanged(async (user) => {
                currentCloudUser = user || null;
                updateCloudAccountUI();

                if (currentCloudUser) {
                    await pullUserDataFromCloudOnLogin(currentCloudUser.uid);
                    checkDailyMidnightSync(false);
                }
            });
        }
    } catch (err) {
        console.warn("Firebase non inizializzato:", err);
    }
}

// ==================== VARIABILI GLOBALI ====================
let selectedDbExercise = null;
let calCurrentDate = new Date();
let currentMapBaseDate = null;
let currentMapRange = 1;
let currentDomsFilters = [];
let activeWorkoutDayKey = null;
let progSearchQuery = '';

// Modalità inserimento Progressi per esercizio ('standard' | 'failure')
let progInputModes = {};

// Stato pagina "Nuova Scheda" (usato nella Parte 2)
let newRoutineDraft = {
    name: '',
    daysCount: 4,
    days: {},
    activeSearchDayKey: null,
    selectedSearchEx: null
};

// Stato Alimentazione
let selectedHomeFood = null;
let currentPortionSize = 'M';
let currentCondimentLevel = 'norm';
let selectedOnlineFood = null;
let onlineSearchResultsCache = [];
let selectedGymFood = null;
let currentGymMultiplier = 1;
let selectedCheatFood = null;
let currentCheatCombo = 'single';

// Grafici & Conferme
let chartInstances = {};
let chartViewModes = {};
let confirmCallback = null;

// ==================== HELPER GLOBALI ====================
function getHistKey(exName) {
    return 'hist_' + String(exName || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function getTodayStr() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function getCurrentTimeStr() {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function formatDate(ds) {
    if (!ds) return '';
    const p = String(ds).split('-');
    if (p.length === 3) return `${p[2]}/${p[1]}`;
    const d = new Date(ds);
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function escapeHtml(str) {
    return String(str || '')
        .replace(/&/g, '&' + 'amp;')
        .replace(/</g, '&' + 'lt;')
        .replace(/>/g, '&' + 'gt;')
        .replace(/"/g, '&' + 'quot;')
        .replace(/'/g, '&' + '#39;');
}

function safeParseJSON(raw, fallback) {
    if (raw === null || raw === undefined || raw === '') return fallback;
    if (typeof raw !== 'string') return raw;
    try {
        return JSON.parse(raw);
    } catch (e) {
        return fallback;
    }
}

// ==================== HELPER LOG STANDARD & CEDIMENTO ====================
function isFailureLog(log) {
    return !!(log && log.mode === 'failure' && Array.isArray(log.setDetails) && log.setDetails.length > 0);
}

function getLogTotalSets(log) {
    if (!log) return 0;
    if (isFailureLog(log)) return log.setDetails.length;
    return parseInt(log.sets, 10) || 0;
}

function getLogTotalReps(log) {
    if (!log) return 0;
    if (isFailureLog(log)) {
        return log.setDetails.reduce((acc, s) => acc + (parseFloat(s.reps) || 0), 0);
    }
    return (parseFloat(log.sets) || 0) * (parseFloat(log.reps) || 0);
}

function getLogAvgReps(log) {
    if (!log) return 10;
    if (isFailureLog(log)) {
        const count = log.setDetails.length;
        return count > 0 ? getLogTotalReps(log) / count : 10;
    }
    return parseFloat(log.reps) || 10;
}

function getLogMaxWeight(log) {
    if (!log) return 0;
    if (isFailureLog(log)) {
        return Math.max(0, ...log.setDetails.map(s => parseFloat(s.weight) || 0));
    }
    return parseFloat(log.weight) || 0;
}

function getLogVolume(log) {
    if (!log) return 0;
    if (isFailureLog(log)) {
        return log.setDetails.reduce((acc, s) => acc + ((parseFloat(s.reps) || 0) * (parseFloat(s.weight) || 0)), 0);
    }
    return (parseFloat(log.sets) || 0) * (parseFloat(log.reps) || 0) * (parseFloat(log.weight) || 0);
}

function getLogBest1RM(log) {
    if (!log) return 0;
    if (isFailureLog(log)) {
        let best = 0;
        log.setDetails.forEach(s => {
            const w = parseFloat(s.weight) || 0;
            const r = parseFloat(s.reps) || 0;
            if (w > 0) {
                const est = +(w * (1 + r / 30)).toFixed(1);
                if (est > best) best = est;
            }
        });
        return best;
    }
    const w = parseFloat(log.weight) || 0;
    const r = parseFloat(log.reps) || 0;
    return w > 0 ? +(w * (1 + r / 30)).toFixed(1) : 0;
}

function hasVariableSetWeights(setDetails) {
    if (!Array.isArray(setDetails) || setDetails.length <= 1) return false;
    const firstW = parseFloat(setDetails[0].weight) || 0;
    return setDetails.some(s => (parseFloat(s.weight) || 0) !== firstW);
}

// ==================== STATO ROUTINE & NORMALIZZAZIONE ====================
const defaultRoutineData = {
    name: "La Mia Scheda",
    days: {
        giorno1: { title: "Giorno 1", desc: "Inizia ad aggiungere esercizi", exercises: [] }
    }
};

let allRoutines = safeParseJSON(localStorage.getItem('all_saved_routines'), null);
if (!allRoutines || typeof allRoutines !== 'object' || Object.keys(allRoutines).length === 0) {
    allRoutines = { "default-routine-id": JSON.parse(JSON.stringify(defaultRoutineData)) };
}
let activeRoutineId = localStorage.getItem('active_routine_id') || Object.keys(allRoutines)[0];
if (!allRoutines[activeRoutineId]) activeRoutineId = Object.keys(allRoutines)[0];
let currentRoutine = allRoutines[activeRoutineId];

function getSortedDayKeys(daysObj = currentRoutine.days) {
    if (!daysObj || typeof daysObj !== 'object') return [];
    return Object.keys(daysObj).sort((a, b) => {
        const titleA = (daysObj[a] && daysObj[a].title) ? String(daysObj[a].title) : '';
        const titleB = (daysObj[b] && daysObj[b].title) ? String(daysObj[b].title) : '';
        const matchA = titleA.match(/\d+/) || a.match(/\d+/);
        const matchB = titleB.match(/\d+/) || b.match(/\d+/);
        const numA = matchA ? parseInt(matchA[0], 10) : 999;
        const numB = matchB ? parseInt(matchB[0], 10) : 999;
        if (numA !== numB) return numA - numB;
        return a.localeCompare(b);
    });
}

function normalizeAllRoutinesDaysOrder() {
    if (!allRoutines || typeof allRoutines !== 'object') return;
    for (const rId of Object.keys(allRoutines)) {
        const rData = allRoutines[rId];
        if (!rData || !rData.days || Object.keys(rData.days).length === 0) {
            if (rData) rData.days = { giorno1: { title: "Giorno 1", desc: "Sessione di allenamento", exercises: [] } };
            continue;
        }
        const sortedDays = {};
        getSortedDayKeys(rData.days).forEach(k => {
            sortedDays[k] = rData.days[k];
            if (!Array.isArray(sortedDays[k].exercises)) sortedDays[k].exercises = [];
        });
        rData.days = sortedDays;
    }
    if (!allRoutines[activeRoutineId]) activeRoutineId = Object.keys(allRoutines)[0];
    currentRoutine = allRoutines[activeRoutineId];
}

function saveAllRoutines() {
    normalizeAllRoutinesDaysOrder();
    localStorage.setItem('all_saved_routines', JSON.stringify(allRoutines));
    localStorage.setItem('active_routine_id', activeRoutineId);
}

normalizeAllRoutinesDaysOrder();

function migrateHistory() {
    for (const [, rData] of Object.entries(allRoutines)) {
        if (!rData || !rData.days) continue;
        for (const [, d] of Object.entries(rData.days)) {
            (d.exercises || []).forEach(ex => {
                const oldKey = `hist-${ex.id}`;
                const oldDataStr = localStorage.getItem(oldKey);
                if (oldDataStr) {
                    const hk = getHistKey(ex.name);
                    const oldData = safeParseJSON(oldDataStr, []);
                    const newData = safeParseJSON(localStorage.getItem(hk), []);
                    if (Array.isArray(oldData)) {
                        oldData.forEach(o => {
                            if (!newData.some(n => n.date === o.date && n.sets === o.sets && n.reps === o.reps && n.weight === o.weight)) {
                                newData.push(o);
                            }
                        });
                    }
                    newData.sort((a, b) => new Date(b.date) - new Date(a.date));
                    localStorage.setItem(hk, JSON.stringify(newData));
                    localStorage.removeItem(oldKey);
                }
            });
        }
    }
}

// ==================== AVVIO APPLICAZIONE ====================
document.addEventListener("DOMContentLoaded", () => {
    migrateHistory();
    caricaProfilo();
    renderMeasurements();

    const todayStr = getTodayStr();
    ['measure-date', 'prog-date', 'diet-date', 'diary-inspect-date'].forEach(id => {
        const el = document.getElementById(id);
        if (el && !el.value) el.value = todayStr;
    });

    if (typeof initCalendarDropdowns === 'function') initCalendarDropdowns();
    if (typeof buildDaysNavigation === 'function') buildDaysNavigation();
    if (typeof renderWorkouts === 'function') renderWorkouts();
    if (typeof renderProgressioni === 'function') renderProgressioni();
    if (typeof renderMonthlyCalendar === 'function') renderMonthlyCalendar();
    renderNutritionDashboard();
    updateProfileMetabolicSummary();
    updateCloudAccountUI();

    // Landing page iniziale: SCHEDA
    switchMainTab('workout');

    initFirebaseService();

    setInterval(() => {
        if (currentCloudUser) autoSyncIfTimePassed();
    }, 15 * 60 * 1000);

    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible" && currentCloudUser) {
            autoSyncIfTimePassed();
        }
    });
});

// ==================== GESTIONE SUB-PAGINE A SCHERMO INTERO ====================
function openSubpage(pageId) {
    const page = document.getElementById(pageId);
    if (!page) return;
    page.classList.add('open');
    document.body.style.overflow = 'hidden';

    if (pageId === 'subpage-profile-account') {
        caricaProfilo();
        updateCloudAccountUI();
    } else if (pageId === 'subpage-profile-dati') {
        caricaProfilo();
        updateProfileMetabolicSummary();
        renderMeasurements();
    }
}

function closeSubpage(pageId) {
    const page = document.getElementById(pageId);
    if (page) page.classList.remove('open');
    const anyOpen = document.querySelector('.app-subpage.open');
    if (!anyOpen) document.body.style.overflow = '';
}

function closeAllSubpages() {
    document.querySelectorAll('.app-subpage.open').forEach(p => p.classList.remove('open'));
    document.body.style.overflow = '';
}

// ==================== CONFERMA ELIMINAZIONE GLOBALE ====================
function showCustomConfirm(msg, cb, confirmLabel = "Elimina") {
    const msgEl = document.getElementById('confirm-msg');
    const modal = document.getElementById('custom-confirm-modal');
    if (!msgEl || !modal) {
        if (confirm(msg) && typeof cb === 'function') cb();
        return;
    }
    msgEl.innerText = msg;
    const yesBtn = modal.querySelector('button[onclick="confirmYes()"]');
    if (yesBtn) yesBtn.innerText = confirmLabel;
    confirmCallback = cb;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeConfirm() {
    const modal = document.getElementById('custom-confirm-modal');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
    confirmCallback = null;
}

function confirmYes() {
    const cb = confirmCallback;
    closeConfirm();
    if (typeof cb === 'function') cb();
}

// ==================== NAVIGAZIONE PRINCIPALE (5 SCHEDE) ====================
function switchMainTab(tab) {
    closeAllSubpages();

    ['profilo', 'workout', 'alimentazione', 'progressioni', 'report'].forEach(t => {
        const btn = document.getElementById(`nav-btn-${t}`);
        if (btn) {
            if (t === tab) {
                btn.classList.remove('bottom-nav-inactive');
                btn.classList.add('bottom-nav-active');
            } else {
                btn.classList.remove('bottom-nav-active');
                btn.classList.add('bottom-nav-inactive');
            }
        }
        const content = document.getElementById(`main-tab-${t}-content`);
        if (content) {
            if (t === tab) {
                content.style.display = 'block';
                content.classList.add('active');
            } else {
                content.style.display = 'none';
                content.classList.remove('active');
            }
        }
    });

    const headerTitle = document.getElementById('main-header-title');
    const headerSub = document.getElementById('main-header-subtitle');
    const headerBtn = document.getElementById('header-action-btn');
    const dynNav = document.getElementById('dynamic-nav-container');
    const iconBadge = document.getElementById('header-icon-badge');

    if (tab === 'profilo') {
        if (headerTitle) headerTitle.innerText = "Profilo";
        if (headerSub) headerSub.innerText = "Account, misure, calendario & backup";
        if (iconBadge) iconBadge.innerHTML = `<i class="fas fa-user text-sm"></i>`;
        if (headerBtn) { headerBtn.classList.add('hidden'); headerBtn.classList.remove('flex'); }
        if (dynNav) dynNav.classList.add('hidden');
        updateProfileMetabolicSummary();
        updateCloudAccountUI();
        if (typeof renderMonthlyCalendar === 'function') renderMonthlyCalendar();
    } else if (tab === 'workout') {
        if (headerTitle) headerTitle.innerText = "Scheda";
        if (headerSub) headerSub.innerText = currentRoutine ? currentRoutine.name : "La Mia Scheda";
        if (iconBadge) iconBadge.innerHTML = `<i class="fas fa-dumbbell text-sm"></i>`;
        if (headerBtn) { headerBtn.classList.remove('hidden'); headerBtn.classList.add('flex'); }
        if (dynNav) dynNav.classList.remove('hidden');
        if (typeof buildDaysNavigation === 'function') buildDaysNavigation();
        if (typeof renderWorkouts === 'function') renderWorkouts();
        if (typeof reopenCurrentTab === 'function') reopenCurrentTab();
    } else if (tab === 'progressioni') {
        if (headerTitle) headerTitle.innerText = "Progressi";
        if (headerSub) headerSub.innerText = "Carichi, sforzo & analisi grafica";
        if (iconBadge) iconBadge.innerHTML = `<i class="fas fa-chart-line text-sm"></i>`;
        if (headerBtn) { headerBtn.classList.add('hidden'); headerBtn.classList.remove('flex'); }
        if (dynNav) dynNav.classList.add('hidden');
        if (typeof renderProgressioni === 'function') renderProgressioni();
    } else if (tab === 'alimentazione') {
        if (headerTitle) headerTitle.innerText = "Dieta";
        if (headerSub) headerSub.innerText = "Calorie, macro & bilancio energetico";
        if (iconBadge) iconBadge.innerHTML = `<i class="fas fa-utensils text-sm"></i>`;
        if (headerBtn) { headerBtn.classList.add('hidden'); headerBtn.classList.remove('flex'); }
        if (dynNav) dynNav.classList.add('hidden');
        renderNutritionDashboard();
    } else if (tab === 'report') {
        if (headerTitle) headerTitle.innerText = "Report";
        if (headerSub) headerSub.innerText = "Fuochi, gradi, ranked & analisi";
        if (iconBadge) iconBadge.innerHTML = `<i class="fas fa-chart-pie text-sm"></i>`;
        if (headerBtn) { headerBtn.classList.add('hidden'); headerBtn.classList.remove('flex'); }
        if (dynNav) dynNav.classList.add('hidden');
        if (typeof renderReportDashboard === 'function') renderReportDashboard();
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
}

// ==================== AUTENTICAZIONE & CLOUD SYNC ====================
async function autoSyncIfTimePassed() {
    const now = new Date();
    const meta = safeParseJSON(localStorage.getItem('cloud_sync_meta'), {});
    const todayStr = getTodayStr();
    if (meta.lastSyncDate !== todayStr || (now.getHours() >= 3 && now.getHours() < 4)) {
        await syncToCloud(false);
    }
}

function updateCloudAccountUI() {
    const subEl = document.getElementById('cloud-acc-subtitle');
    const statusEl = document.getElementById('cloud-status-text');
    const lastSyncEl = document.getElementById('cloud-last-sync-text');
    const pillEl = document.getElementById('cloud-status-pill');
    const miniPill = document.getElementById('profile-cloud-pill-mini');
    const outBox = document.getElementById('cloud-logged-out-box');
    const inBox = document.getElementById('cloud-logged-in-box');

    const lastSyncMeta = safeParseJSON(localStorage.getItem('cloud_sync_meta'), null);
    if (lastSyncEl) {
        lastSyncEl.innerText = lastSyncMeta && lastSyncMeta.lastSyncAt
            ? `Ultimo sync: ${lastSyncMeta.lastSyncAt}`
            : 'Ultimo sync: Mai';
    }

    if (currentCloudUser) {
        const emailLabel = currentCloudUser.email || 'Account attivo';
        if (subEl) subEl.innerText = `Connesso: ${emailLabel}`;
        if (statusEl) statusEl.innerText = emailLabel;
        const activeCls = "text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-400/45";
        if (pillEl) { pillEl.className = activeCls; pillEl.innerText = "Cloud Attivo"; }
        if (miniPill) { miniPill.className = activeCls; miniPill.innerText = "Cloud"; }
        if (outBox) outBox.classList.add('hidden');
        if (inBox) inBox.classList.remove('hidden');
    } else {
        if (subEl) subEl.innerText = "Modalità locale • Accedi per sincronizzare";
        if (statusEl) statusEl.innerText = "Ospite (Solo Locale)";
        const localCls = "text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-slate-900 text-slate-300 border border-slate-700";
        if (pillEl) { pillEl.className = localCls; pillEl.innerText = "Locale"; }
        if (miniPill) { miniPill.className = localCls; miniPill.innerText = "Locale"; }
        if (outBox) outBox.classList.remove('hidden');
        if (inBox) inBox.classList.add('hidden');
    }
}

function openAuthModal(mode = 'login') {
    switchAuthMode(mode);
    const errEl = document.getElementById('auth-error-msg');
    if (errEl) { errEl.classList.add('hidden'); errEl.innerText = ''; }
    const m = document.getElementById('auth-modal');
    if (m) { m.classList.remove('hidden'); m.classList.add('flex'); }
}

function closeAuthModal() {
    const m = document.getElementById('auth-modal');
    if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
}

function switchAuthMode(mode) {
    authModalMode = mode;
    const tLogin = document.getElementById('auth-tab-login');
    const tReg = document.getElementById('auth-tab-register');
    const title = document.getElementById('auth-modal-title');
    const submitBtn = document.getElementById('auth-submit-btn');

    if (mode === 'login') {
        if (tLogin) tLogin.className = "py-2 rounded-lg text-xs font-extrabold plasma-btn-primary";
        if (tReg) tReg.className = "py-2 rounded-lg text-xs font-bold text-slate-400 hover:text-white";
        if (title) title.innerHTML = `<i class="fas fa-sign-in-alt text-cyan-400"></i> Accedi al tuo Account`;
        if (submitBtn) submitBtn.innerText = "Accedi e Recupera Dati";
    } else {
        if (tReg) tReg.className = "py-2 rounded-lg text-xs font-extrabold bg-emerald-600 text-white shadow";
        if (tLogin) tLogin.className = "py-2 rounded-lg text-xs font-bold text-slate-400 hover:text-white";
        if (title) title.innerHTML = `<i class="fas fa-user-plus text-emerald-400"></i> Crea Nuovo Account`;
        if (submitBtn) submitBtn.innerText = "Registrati e Salva su Cloud";
    }
}

function showAuthError(msg) {
    const errEl = document.getElementById('auth-error-msg');
    if (!errEl) return;
    errEl.innerText = msg;
    errEl.classList.remove('hidden');
}

async function submitEmailAuth() {
    if (!fbAuth) return showAuthError("Servizio Firebase non disponibile. Controlla la connessione.");
    const email = (document.getElementById('auth-email').value || '').trim();
    const password = document.getElementById('auth-password').value || '';
    const btn = document.getElementById('auth-submit-btn');

    if (!email || !password) return showAuthError("Inserisci sia email che password.");
    if (password.length < 6) return showAuthError("La password deve avere almeno 6 caratteri.");

    btn.disabled = true;
    btn.innerText = "Attendere...";

    try {
        if (authModalMode === 'login') {
            await fbAuth.signInWithEmailAndPassword(email, password);
        } else {
            await fbAuth.createUserWithEmailAndPassword(email, password);
        }
        closeAuthModal();
    } catch (err) {
        let friendly = err.message || "Errore durante l'autenticazione.";
        if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
            friendly = "Email o password non corretti.";
        } else if (err.code === 'auth/email-already-in-use') {
            friendly = "Questa email è già registrata. Passa alla scheda Accedi.";
        } else if (err.code === 'auth/invalid-email') {
            friendly = "Indirizzo email non valido.";
        }
        showAuthError(friendly);
    } finally {
        btn.disabled = false;
        switchAuthMode(authModalMode);
    }
}

async function sendPasswordReset() {
    if (!fbAuth) return showAuthError("Servizio Firebase non disponibile.");
    const email = (document.getElementById('auth-email').value || '').trim();
    if (!email) return showAuthError("Inserisci prima la tua email per ricevere il link di recupero.");
    try {
        await fbAuth.sendPasswordResetEmail(email);
        showAuthError("Email di recupero inviata! Controlla anche la cartella Spam.");
    } catch (err) {
        showAuthError("Impossibile inviare l'email di recupero. Verifica l'indirizzo.");
    }
}

function handleGoogleLoginClick() {
    alert("Su APK Cordova/WebView il popup Google standard viene bloccato da Google. Usa l'accesso con Email e Password (già attivo e funzionante su APK).");
}

async function logoutCloudUser() {
    if (!fbAuth) return;
    showCustomConfirm("Vuoi uscire dall'account cloud? I dati locali resteranno su questo dispositivo.", async () => {
        try {
            await fbAuth.signOut();
            currentCloudUser = null;
            updateCloudAccountUI();
        } catch (err) {
            alert("Errore durante il logout.");
        }
    }, "Esci");
}

function collectLocalSnapshot() {
    const snapshot = {
        user_profile: safeParseJSON(localStorage.getItem('user_profile'), null),
        all_saved_routines: safeParseJSON(localStorage.getItem('all_saved_routines'), null),
        active_routine_id: localStorage.getItem('active_routine_id') || null,
        measurements_history: safeParseJSON(localStorage.getItem('measurements_history'), []),
        exercise_history: {},
        diet_logs: {},
        water_logs: {},
        exercise_prefs: {},
        updatedAt: new Date().toISOString(),
        lastSyncDate: getTodayStr()
    };

    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key) continue;
        if (key.startsWith('hist_')) {
            snapshot.exercise_history[key] = safeParseJSON(localStorage.getItem(key), []);
        } else if (key.startsWith('diet_log_')) {
            snapshot.diet_logs[key] = safeParseJSON(localStorage.getItem(key), []);
        } else if (key.startsWith('water_log_')) {
            snapshot.water_logs[key] = parseInt(localStorage.getItem(key) || '0', 10);
        } else if (key.startsWith('order-') || key.endsWith('-sets') || key.endsWith('-reps') || key.endsWith('-rest')) {
            snapshot.exercise_prefs[key] = localStorage.getItem(key);
        }
    }
    return snapshot;
}

function applyCloudSnapshotToLocal(data) {
    if (!data || typeof data !== 'object') return;

    if (data.user_profile) localStorage.setItem('user_profile', JSON.stringify(data.user_profile));
    if (data.all_saved_routines && Object.keys(data.all_saved_routines).length > 0) {
        allRoutines = data.all_saved_routines;
        localStorage.setItem('all_saved_routines', JSON.stringify(allRoutines));
    }
    if (data.active_routine_id && allRoutines[data.active_routine_id]) {
        activeRoutineId = data.active_routine_id;
    } else {
        activeRoutineId = Object.keys(allRoutines)[0];
    }
    localStorage.setItem('active_routine_id', activeRoutineId);
    normalizeAllRoutinesDaysOrder();
    localStorage.setItem('all_saved_routines', JSON.stringify(allRoutines));

    if (Array.isArray(data.measurements_history)) {
        localStorage.setItem('measurements_history', JSON.stringify(data.measurements_history));
    }
    if (data.exercise_history && typeof data.exercise_history === 'object') {
        for (const [hk, arr] of Object.entries(data.exercise_history)) {
            localStorage.setItem(hk, JSON.stringify(arr || []));
        }
    }
    if (data.diet_logs && typeof data.diet_logs === 'object') {
        for (const [dk, arr] of Object.entries(data.diet_logs)) {
            localStorage.setItem(dk, JSON.stringify(arr || []));
        }
    }
    if (data.water_logs && typeof data.water_logs === 'object') {
        for (const [wk, val] of Object.entries(data.water_logs)) {
            localStorage.setItem(wk, String(val || 0));
        }
    }
    if (data.exercise_prefs && typeof data.exercise_prefs === 'object') {
        for (const [pk, val] of Object.entries(data.exercise_prefs)) {
            if (val !== null && val !== undefined) localStorage.setItem(pk, String(val));
        }
    }

    refreshAllAppViews();
}

function refreshAllAppViews() {
    migrateHistory();
    normalizeAllRoutinesDaysOrder();
    caricaProfilo();
    renderMeasurements();
    updateProfileMetabolicSummary();
    updateCloudAccountUI();
    if (typeof buildDaysNavigation === 'function') buildDaysNavigation();
    if (typeof renderWorkouts === 'function') renderWorkouts();
    if (typeof renderProgressioni === 'function') renderProgressioni();
    if (typeof renderMonthlyCalendar === 'function') renderMonthlyCalendar();
    renderNutritionDashboard();
    if (typeof renderReportDashboard === 'function') renderReportDashboard();
    if (typeof reopenCurrentTab === 'function') reopenCurrentTab();
}

async function pullUserDataFromCloudOnLogin(uid) {
    if (!fbDb || !uid) return;
    const localSnapshot = collectLocalSnapshot();
    const hasHist = Object.keys(localSnapshot.exercise_history || {}).length > 0;
    const hasLocalData = localSnapshot.user_profile ||
                         hasHist ||
                         (localSnapshot.measurements_history && localSnapshot.measurements_history.length > 0) ||
                         (localSnapshot.diet_logs && Object.keys(localSnapshot.diet_logs).length > 0);

    if (hasLocalData) {
        updateCloudAccountUI();
        return;
    }

    try {
        const docRef = fbDb.collection('users').doc(uid).collection('appData').doc('snapshot');
        const snap = await docRef.get();
        if (snap.exists && snap.data()) {
            applyCloudSnapshotToLocal(snap.data());
            const nowStr = new Date().toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' });
            localStorage.setItem('cloud_sync_meta', JSON.stringify({ lastSyncDate: getTodayStr(), lastSyncAt: nowStr }));
            updateCloudAccountUI();
        }
    } catch (err) {
        console.warn("Errore durante il recupero dal cloud:", err);
    }
}

async function checkDailyMidnightSync(showAlert = false) {
    if (!currentCloudUser || !fbDb) return;
    const todayStr = getTodayStr();
    const meta = safeParseJSON(localStorage.getItem('cloud_sync_meta'), {});
    if (meta.lastSyncDate !== todayStr) {
        await syncToCloud(showAlert);
    }
}

async function syncToCloud(showFeedback = true) {
    if (!fbDb || !currentCloudUser) {
        if (showFeedback) alert("Accedi con il tuo account Email/Password per sincronizzare i dati sul cloud.");
        return;
    }
    if (isSyncingToCloud) return;
    isSyncingToCloud = true;

    const btn = document.getElementById('btn-manual-sync');
    const origBtnHtml = btn ? btn.innerHTML : '';
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Sync...`;
    }

    try {
        const snapshot = collectLocalSnapshot();
        await fbDb.collection('users').doc(currentCloudUser.uid).collection('appData').doc('snapshot').set(snapshot, { merge: true });
        const nowStr = new Date().toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' });
        localStorage.setItem('cloud_sync_meta', JSON.stringify({ lastSyncDate: getTodayStr(), lastSyncAt: nowStr }));
        updateCloudAccountUI();
        if (showFeedback) alert("Sincronizzazione cloud completata! Tutti i tuoi progressi sono al sicuro.");
    } catch (err) {
        console.error("Errore sincronizzazione cloud:", err);
        if (showFeedback) alert("Errore durante la sincronizzazione cloud. I tuoi dati restano salvati in locale.");
    } finally {
        isSyncingToCloud = false;
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = origBtnHtml;
        }
    }
}

// ==================== BACKUP RETROCOMPATIBILE (ESPORTA / IMPORTA) ====================
function openExportModal() {
    const backup = {};
    for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k) backup[k] = localStorage.getItem(k);
    }

    const titleEl = document.getElementById('backup-title');
    const subEl = document.getElementById('backup-subtitle');
    const fileTools = document.getElementById('backup-file-tools');
    const dlBtn = document.getElementById('backup-download-btn');
    const txt = document.getElementById('backup-text');
    const btn = document.getElementById('backup-action-btn');

    if (titleEl) titleEl.innerHTML = `<i class="fas fa-file-export text-cyan-400 mr-2"></i>Esporta Backup`;
    if (subEl) subEl.innerText = "Copia il testo qui sotto o scarica il file .json per mettere al sicuro schede, progressi, dieta e misure.";
    if (fileTools) fileTools.classList.add('hidden');
    if (dlBtn) dlBtn.classList.remove('hidden');
    if (txt) txt.value = JSON.stringify(backup);

    if (btn) {
        btn.innerText = "Copia negli appunti";
        btn.onclick = async () => {
            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(txt.value);
                } else {
                    txt.select();
                    document.execCommand('copy');
                }
                btn.innerText = "Copiato!";
                setTimeout(() => { btn.innerText = "Copia negli appunti"; }, 2000);
            } catch (e) {
                txt.select();
                document.execCommand('copy');
                btn.innerText = "Copiato!";
                setTimeout(() => { btn.innerText = "Copia negli appunti"; }, 2000);
            }
        };
    }

    const modal = document.getElementById('backup-modal');
    if (modal) { modal.classList.remove('hidden'); modal.classList.add('flex'); }
}

function downloadBackupFile() {
    const txt = document.getElementById('backup-text');
    if (!txt || !txt.value) return;
    const blob = new Blob([txt.value], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FitProgress-Backup-${getTodayStr()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function openImportModal() {
    const titleEl = document.getElementById('backup-title');
    const subEl = document.getElementById('backup-subtitle');
    const fileTools = document.getElementById('backup-file-tools');
    const dlBtn = document.getElementById('backup-download-btn');
    const txt = document.getElementById('backup-text');
    const btn = document.getElementById('backup-action-btn');

    if (titleEl) titleEl.innerHTML = `<i class="fas fa-file-import text-emerald-400 mr-2"></i>Importa Backup`;
    if (subEl) subEl.innerText = "Compatibile al 100% con i backup esportati dalla vecchia versione dell'app. Incolla il JSON o carica un file.";
    if (fileTools) fileTools.classList.remove('hidden');
    if (dlBtn) dlBtn.classList.add('hidden');
    if (txt) txt.value = "";

    if (btn) {
        btn.innerText = "Ripristina Tutti i Dati";
        btn.onclick = () => {
            const raw = (txt.value || '').trim();
            if (!raw) return alert("Incolla prima il contenuto del backup oppure seleziona un file.");
            importBackupPayload(raw);
        };
    }

    const modal = document.getElementById('backup-modal');
    if (modal) { modal.classList.remove('hidden'); modal.classList.add('flex'); }
}

function handleBackupFileSelected(event) {
    const file = event.target && event.target.files ? event.target.files[0] : null;
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        const txt = document.getElementById('backup-text');
        if (txt) txt.value = String(e.target.result || '');
    };
    reader.readAsText(file);
    event.target.value = '';
}

function importBackupPayload(rawText) {
    let parsed;
    try {
        parsed = JSON.parse(rawText);
    } catch (err) {
        alert("Il testo inserito non è un JSON valido. Controlla di aver copiato l'intero backup dall'inizio '{' alla fine '}'.");
        return;
    }

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        alert("Formato backup non riconosciuto.");
        return;
    }

    showCustomConfirm(
        "ATTENZIONE: I dati attuali verranno sostituiti con quelli del backup. Procedere con il ripristino?",
        () => {
            try {
                const isStructuredSnapshot = !!(parsed.exercise_history || parsed.diet_logs || parsed.water_logs || parsed.exercise_prefs);
                localStorage.clear();

                if (isStructuredSnapshot) {
                    applyCloudSnapshotToLocal(parsed);
                } else {
                    for (const [key, val] of Object.entries(parsed)) {
                        if (val === undefined || val === null) continue;
                        if (typeof val === 'string') {
                            localStorage.setItem(key, val);
                        } else {
                            localStorage.setItem(key, JSON.stringify(val));
                        }
                    }
                    allRoutines = safeParseJSON(localStorage.getItem('all_saved_routines'), null);
                    if (!allRoutines || typeof allRoutines !== 'object' || Object.keys(allRoutines).length === 0) {
                        allRoutines = { "default-routine-id": JSON.parse(JSON.stringify(defaultRoutineData)) };
                    }
                    activeRoutineId = localStorage.getItem('active_routine_id') || Object.keys(allRoutines)[0];
                    if (!allRoutines[activeRoutineId]) activeRoutineId = Object.keys(allRoutines)[0];
                    currentRoutine = allRoutines[activeRoutineId];
                    migrateHistory();
                    saveAllRoutines();
                }

                closeBackupModal();
                alert("Backup importato con successo! Tutti i tuoi progressi sono stati recuperati.");
                location.reload();
            } catch (err) {
                console.error("Errore import backup:", err);
                alert("Si è verificato un errore durante il ripristino del backup.");
            }
        },
        "Ripristina"
    );
}

function closeBackupModal() {
    const modal = document.getElementById('backup-modal');
    if (modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); }
}

// ==================== PROFILO, MASSA GRASSA/MAGRA & METABOLISMO ====================
function toggleLbmCalculator() {
    const box = document.getElementById('lbm-calc-box');
    if (!box) return;
    box.classList.toggle('hidden');
    if (!box.classList.contains('hidden')) prefillLbmCalcFromProfile();
}

function toggleCalcFianchiField() {
    const sessoEl = document.getElementById('calc-lbm-sesso');
    const wrap = document.getElementById('calc-lbm-fianchi-wrap');
    if (!sessoEl || !wrap) return;
    if (sessoEl.value === 'F') wrap.classList.remove('opacity-50');
    else wrap.classList.add('opacity-50');
}

function prefillLbmCalcFromProfile() {
    const sesso = document.getElementById('prof-sesso')?.value || 'M';
    const altezza = document.getElementById('prof-altezza')?.value || '';
    const peso = document.getElementById('prof-peso')?.value || '';

    if (document.getElementById('calc-lbm-sesso')) document.getElementById('calc-lbm-sesso').value = sesso;
    if (altezza && document.getElementById('calc-lbm-altezza')) document.getElementById('calc-lbm-altezza').value = altezza;
    if (peso && document.getElementById('calc-lbm-peso')) document.getElementById('calc-lbm-peso').value = peso;

    const hist = safeParseJSON(localStorage.getItem('measurements_history'), []);
    if (hist.length > 0) {
        if (document.getElementById('calc-lbm-vita') && !document.getElementById('calc-lbm-vita').value && hist[0].vita) {
            document.getElementById('calc-lbm-vita').value = hist[0].vita;
        }
        if (document.getElementById('calc-lbm-fianchi') && !document.getElementById('calc-lbm-fianchi').value && hist[0].fianchi) {
            document.getElementById('calc-lbm-fianchi').value = hist[0].fianchi;
        }
    }
    toggleCalcFianchiField();
}

function eseguiCalcoloMassaMagra() {
    const sesso = document.getElementById('calc-lbm-sesso')?.value || 'M';
    const altezza = parseFloat(document.getElementById('calc-lbm-altezza')?.value);
    const peso = parseFloat(document.getElementById('calc-lbm-peso')?.value);
    const collo = parseFloat(document.getElementById('calc-lbm-collo')?.value);
    const vita = parseFloat(document.getElementById('calc-lbm-vita')?.value);
    const fianchi = parseFloat(document.getElementById('calc-lbm-fianchi')?.value);
    const resBox = document.getElementById('calc-lbm-result');
    if (!resBox) return;

    if (!altezza || !peso || !collo || !vita || (sesso === 'F' && !fianchi)) {
        resBox.classList.remove('hidden');
        resBox.innerHTML = `<span class="text-rose-400 font-bold"><i class="fas fa-exclamation-circle mr-1"></i>Compila tutte le misure richieste.</span>`;
        return;
    }

    let bf = 0;
    if (sesso === 'M') {
        if (vita - collo <= 0) {
            resBox.classList.remove('hidden');
            resBox.innerHTML = `<span class="text-rose-400 font-bold">La vita deve essere maggiore del collo.</span>`;
            return;
        }
        bf = 495 / (1.0324 - 0.19077 * Math.log10(vita - collo) + 0.15456 * Math.log10(altezza)) - 450;
    } else {
        if (vita + fianchi - collo <= 0) {
            resBox.classList.remove('hidden');
            resBox.innerHTML = `<span class="text-rose-400 font-bold">Controlla le misure inserite.</span>`;
            return;
        }
        bf = 495 / (1.29579 - 0.35004 * Math.log10(vita + fianchi - collo) + 0.22100 * Math.log10(altezza)) - 450;
    }

    bf = Math.max(4, Math.min(60, bf));
    const lbm = +(peso * (1 - bf / 100)).toFixed(1);
    const bfRounded = +bf.toFixed(1);

    if (document.getElementById('prof-lbm')) document.getElementById('prof-lbm').value = lbm;
    const bfBadge = document.getElementById('prof-bf-badge');
    if (bfBadge) {
        bfBadge.innerText = `BF stimata: ${bfRounded}%`;
        bfBadge.classList.remove('hidden');
    }

    resBox.classList.remove('hidden');
    resBox.innerHTML = `
        <div>
            <div class="font-extrabold text-emerald-300">Massa Grassa: ${bfRounded}%</div>
            <div class="text-[10px] text-slate-300">Massa Magra: ${lbm} kg</div>
        </div>
        <span class="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-lg text-[10px] font-bold">Applicata ✓</span>
    `;
}

function salvaProfiloEMisure(section) {
    const pExisting = safeParseJSON(localStorage.getItem('user_profile'), {});
    const profilo = { ...pExisting };

    if (section === 'personal') {
        profilo.nome = document.getElementById('prof-nome')?.value || '';
        profilo.cognome = document.getElementById('prof-cognome')?.value || '';
        localStorage.setItem('user_profile', JSON.stringify(profilo));
        const msg = document.getElementById('prof-personal-msg');
        if (msg) { msg.classList.remove('hidden'); setTimeout(() => msg.classList.add('hidden'), 3000); }
        return;
    }

    if (section === 'kcal') {
        const pesoVal = parseFloat(document.getElementById('prof-peso')?.value);
        const lbmVal = parseFloat(document.getElementById('prof-lbm')?.value);
        let bfCalc = null;
        if (pesoVal > 0 && lbmVal > 0 && lbmVal < pesoVal) {
            bfCalc = +(((pesoVal - lbmVal) / pesoVal) * 100).toFixed(1);
        }

        profilo.sesso = document.getElementById('prof-sesso')?.value || 'M';
        profilo.eta = document.getElementById('prof-eta')?.value || '';
        profilo.peso = document.getElementById('prof-peso')?.value || '';
        profilo.altezza = document.getElementById('prof-altezza')?.value || '';
        profilo.attivita = document.getElementById('prof-attivita')?.value || '1.375';
        profilo.obiettivo = document.getElementById('prof-obiettivo')?.value || 'maint';
        profilo.lbm = lbmVal > 0 ? lbmVal : '';
        profilo.bf = bfCalc;
        profilo.collo = document.getElementById('calc-lbm-collo')?.value || profilo.collo || '';

        localStorage.setItem('user_profile', JSON.stringify(profilo));
        updateProfileMetabolicSummary();
        renderNutritionDashboard();
        const msg = document.getElementById('prof-msg');
        if (msg) { msg.classList.remove('hidden'); setTimeout(() => msg.classList.add('hidden'), 3000); }
        return;
    }

    if (section === 'measures') {
        const date = document.getElementById('measure-date')?.value;
        const m = {
            date,
            spalle: document.getElementById('meas-spalle')?.value || '',
            petto: document.getElementById('meas-petto')?.value || '',
            braccia: document.getElementById('meas-braccia')?.value || '',
            vita: document.getElementById('meas-vita')?.value || '',
            fianchi: document.getElementById('meas-fianchi')?.value || '',
            cosce: document.getElementById('meas-cosce')?.value || '',
            polpacci: document.getElementById('meas-polpacci')?.value || ''
        };

        if (date && (m.spalle || m.petto || m.braccia || m.vita || m.fianchi || m.cosce || m.polpacci)) {
            const hist = safeParseJSON(localStorage.getItem('measurements_history'), []);
            const existingIdx = hist.findIndex(x => x.date === date);
            if (existingIdx >= 0) hist[existingIdx] = m;
            else hist.unshift(m);
            hist.sort((a, b) => new Date(b.date) - new Date(a.date));
            localStorage.setItem('measurements_history', JSON.stringify(hist));
            ['spalle', 'petto', 'braccia', 'vita', 'fianchi', 'cosce', 'polpacci'].forEach(id => {
                const el = document.getElementById(`meas-${id}`);
                if (el) el.value = '';
            });
            renderMeasurements();
            const msg = document.getElementById('prof-meas-msg');
            if (msg) { msg.classList.remove('hidden'); setTimeout(() => msg.classList.add('hidden'), 3000); }
        }
    }
}

function caricaProfilo() {
    const p = safeParseJSON(localStorage.getItem('user_profile'), null);
    if (!p) return;

    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
    setVal('prof-nome', p.nome);
    setVal('prof-cognome', p.cognome);
    setVal('prof-sesso', p.sesso || 'M');
    setVal('prof-eta', p.eta);
    setVal('prof-peso', p.peso);
    setVal('prof-altezza', p.altezza);
    setVal('prof-attivita', p.attivita || '1.375');
    setVal('prof-obiettivo', p.obiettivo || 'maint');
    setVal('prof-lbm', p.lbm);
    if (p.collo) setVal('calc-lbm-collo', p.collo);

    const bfBadge = document.getElementById('prof-bf-badge');
    if (bfBadge && p.bf) {
        bfBadge.innerText = `BF stimata: ${p.bf}%`;
        bfBadge.classList.remove('hidden');
    }

    const subDati = document.getElementById('profile-dati-subtitle');
    if (subDati && (p.peso || p.altezza || p.bf)) {
        const parts = [];
        if (p.peso) parts.push(`${p.peso} kg`);
        if (p.altezza) parts.push(`${p.altezza} cm`);
        if (p.bf) parts.push(`BF ${p.bf}%`);
        subDati.innerText = parts.join(' • ');
    }
}

function updateProfileMetabolicSummary() {
    const targets = calculateMacroTargets();
    const lbmEl = document.getElementById('prof-summary-lbm');
    const formEl = document.getElementById('prof-summary-formula');
    const bmrEl = document.getElementById('prof-summary-bmr');
    const tdeeEl = document.getElementById('prof-summary-tdee');
    if (!lbmEl || !bmrEl || !tdeeEl) return;

    if (!targets.valid) {
        lbmEl.innerText = '-- kg';
        bmrEl.innerText = '-- kcal';
        tdeeEl.innerText = '-- kcal';
        return;
    }

    lbmEl.innerText = targets.lbm ? `${targets.lbm} kg` : 'N/D';
    if (formEl) formEl.innerText = targets.formula;
    bmrEl.innerText = `${targets.bmr} kcal`;
    tdeeEl.innerText = `${targets.tdeeBase} kcal`;
}

function calculateMacroTargets() {
    const p = safeParseJSON(localStorage.getItem('user_profile'), {});
    const peso = parseFloat(p.peso), altezza = parseFloat(p.altezza), eta = parseFloat(p.eta);
    const sesso = p.sesso || 'M', act = parseFloat(p.attivita) || 1.375, goal = p.obiettivo || 'maint';
    const lbm = parseFloat(p.lbm);

    if ((!peso || !altezza || !eta) && !(lbm > 0 && peso > 0)) {
        return { valid: false, kcal: 2000, p: 130, c: 220, f: 65, bmr: 1600, tdeeBase: 2000, lbm: null, formula: 'Standard', goal };
    }

    let bmr = 0;
    let formulaUsed = 'Mifflin-St Jeor';

    if (lbm > 0 && (!peso || lbm < peso)) {
        bmr = 370 + (21.6 * lbm);
        formulaUsed = 'Katch-McArdle';
    } else {
        bmr = (10 * peso) + (6.25 * altezza) - (5 * eta) + (sesso === 'M' ? 5 : -161);
    }

    const tdeeBase = bmr * act;
    let targetKcal = tdeeBase;
    const refWeight = (lbm > 0) ? lbm : peso;
    let protPerKg = (lbm > 0) ? 2.2 : 1.8;
    let fatPerKg = 0.9;

    if (goal === 'cut') {
        targetKcal = tdeeBase * 0.80;
        protPerKg = (lbm > 0) ? 2.4 : 2.0;
        fatPerKg = 0.8;
    } else if (goal === 'bulk') {
        targetKcal = tdeeBase * 1.15;
        protPerKg = (lbm > 0) ? 2.1 : 1.8;
        fatPerKg = 1.0;
    }

    targetKcal = Math.round(targetKcal);
    const targetP = Math.round(refWeight * protPerKg);
    const targetF = Math.round((peso || refWeight) * fatPerKg);
    const remainingKcal = targetKcal - (targetP * 4) - (targetF * 9);
    const targetC = Math.max(50, Math.round(remainingKcal / 4));

    return {
        valid: true,
        kcal: targetKcal,
        p: targetP,
        c: targetC,
        f: targetF,
        bmr: Math.round(bmr),
        tdeeBase: Math.round(tdeeBase),
        lbm: lbm > 0 ? lbm : null,
        formula: formulaUsed,
        goal
    };
}

function renderMeasurements() {
    const c = document.getElementById('measurements-history');
    if (!c) return;
    const hist = safeParseJSON(localStorage.getItem('measurements_history'), []);
    c.innerHTML = '';

    if (hist.length === 0) {
        c.innerHTML = `<div class="text-xs text-slate-500 text-center py-4 plasma-inner-box rounded-xl">Nessuna misurazione salvata.</div>`;
        return;
    }

    hist.forEach((m, i) => {
        const badges = [
            m.spalle ? `<span class="bg-slate-900 px-2 py-0.5 rounded-md border border-slate-700 text-[11px]"><b class="text-cyan-400">Spalle:</b> ${m.spalle}cm</span>` : '',
            m.petto ? `<span class="bg-slate-900 px-2 py-0.5 rounded-md border border-slate-700 text-[11px]"><b class="text-cyan-400">Petto:</b> ${m.petto}cm</span>` : '',
            m.braccia ? `<span class="bg-slate-900 px-2 py-0.5 rounded-md border border-slate-700 text-[11px]"><b class="text-amber-400">Braccia:</b> ${m.braccia}cm</span>` : '',
            m.vita ? `<span class="bg-slate-900 px-2 py-0.5 rounded-md border border-slate-700 text-[11px]"><b class="text-emerald-400">Vita:</b> ${m.vita}cm</span>` : '',
            m.fianchi ? `<span class="bg-slate-900 px-2 py-0.5 rounded-md border border-slate-700 text-[11px]"><b class="text-emerald-400">Fianchi:</b> ${m.fianchi}cm</span>` : '',
            m.cosce ? `<span class="bg-slate-900 px-2 py-0.5 rounded-md border border-slate-700 text-[11px]"><b class="text-fuchsia-400">Cosce:</b> ${m.cosce}cm</span>` : '',
            m.polpacci ? `<span class="bg-slate-900 px-2 py-0.5 rounded-md border border-slate-700 text-[11px]"><b class="text-fuchsia-400">Polpacci:</b> ${m.polpacci}cm</span>` : ''
        ].filter(Boolean).join(' ');

        c.innerHTML += `
            <div class="plasma-inner-box rounded-xl p-3 flex justify-between items-start gap-2">
                <div>
                    <div class="text-xs font-extrabold text-white mb-2 flex items-center gap-1.5">
                        <i class="far fa-calendar text-cyan-400"></i> ${formatDate(m.date)}
                    </div>
                    <div class="flex flex-wrap gap-1.5 text-slate-200">${badges}</div>
                </div>
                <button onclick="deleteMeasurement(${i})" class="text-slate-500 hover:text-rose-400 p-1.5"><i class="fas fa-trash-alt text-xs"></i></button>
            </div>`;
    });
}

function deleteMeasurement(i) {
    showCustomConfirm("Vuoi eliminare questa misurazione corporea dallo storico?", () => {
        const hist = safeParseJSON(localStorage.getItem('measurements_history'), []);
        hist.splice(i, 1);
        localStorage.setItem('measurements_history', JSON.stringify(hist));
        renderMeasurements();
    });
}

// ==================== STIMA KCAL PALESTRA & ALIMENTAZIONE (DIETA) ====================
function calculateWorkoutCaloriesForDate(dateStr) {
    const p = safeParseJSON(localStorage.getItem('user_profile'), {});
    const peso = parseFloat(p.peso) || 70;
    const lbm = parseFloat(p.lbm) || (peso * 0.82);
    const massFactor = Math.max(0.75, Math.min(1.45, lbm / 62));

    let totalSets = 0;
    let totalKcal = 0;

    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key || !key.startsWith('hist_')) continue;
        const logs = safeParseJSON(localStorage.getItem(key), []);
        const dayLogs = logs.filter(l => l.date === dateStr);
        if (dayLogs.length === 0) continue;

        let muscleMultiplier = 1.0;
        if (typeof exerciseDB !== 'undefined') {
            const dbEx = exerciseDB.find(e => getHistKey(e.name) === key);
            if (dbEx && dbEx.muscles) {
                const mSum = Object.values(dbEx.muscles).reduce((a, b) => a + b, 0);
                muscleMultiplier = 0.75 + Math.min(0.65, mSum * 0.08);
            }
        }

        dayLogs.forEach(log => {
            const sets = getLogTotalSets(log);
            const reps = getLogAvgReps(log);
            if (sets <= 0) return;

            let effortMult = 1.0;
            if (log.effort === 'easy') effortMult = 0.85;
            else if (log.effort === 'hard') effortMult = 1.20;
            if (isFailureLog(log)) effortMult = Math.max(effortMult, 1.15);

            const repFactor = Math.max(0.8, Math.min(1.3, reps / 10));
            const kcalPerSet = 7.5 * massFactor * muscleMultiplier * effortMult * repFactor;

            totalSets += sets;
            totalKcal += sets * kcalPerSet;
        });
    }

    if (totalSets > 0) totalKcal += 25 * massFactor;
    return { kcal: Math.round(totalKcal), sets: totalSets };
}

function getDietDateKey(customDateStr = null) {
    const dateVal = customDateStr || document.getElementById('diet-date')?.value || getTodayStr();
    return 'diet_log_' + dateVal;
}

function getWaterDateKey(customDateStr = null) {
    const dateVal = customDateStr || document.getElementById('diet-date')?.value || getTodayStr();
    return 'water_log_' + dateVal;
}

function updateWaterCount(delta) {
    const wKey = getWaterDateKey();
    let cur = parseInt(localStorage.getItem(wKey) || '0', 10);
    cur = Math.max(0, cur + delta);
    localStorage.setItem(wKey, String(cur));
    renderNutritionDashboard();
}

function renderNutritionDashboard() {
    const targets = calculateMacroTargets();
    const warningEl = document.getElementById('diet-profile-warning');
    if (warningEl) {
        if (!targets.valid) warningEl.classList.remove('hidden');
        else warningEl.classList.add('hidden');
    }

    const currentDateStr = document.getElementById('diet-date')?.value || getTodayStr();
    const workoutBurn = calculateWorkoutCaloriesForDate(currentDateStr);
    const effectiveTargetKcal = targets.kcal + workoutBurn.kcal;

    const glasses = parseInt(localStorage.getItem(getWaterDateKey()) || '0', 10);
    const liters = (glasses * 0.25).toFixed(2).replace(/\.00$/, '.0').replace(/(\.\d)0$/, '$1');
    if (document.getElementById('water-glasses-count')) document.getElementById('water-glasses-count').innerText = glasses;
    if (document.getElementById('water-liters-count')) document.getElementById('water-liters-count').innerText = liters;
    if (document.getElementById('water-progress-bar')) document.getElementById('water-progress-bar').style.width = `${Math.min(100, (glasses / 8) * 100)}%`;

    const logs = safeParseJSON(localStorage.getItem(getDietDateKey()), []);
    let totKcal = 0, totP = 0, totC = 0, totF = 0;
    logs.forEach(item => { totKcal += item.kcal; totP += item.p; totC += item.c; totF += item.f; });

    const setText = (id, v) => { const el = document.getElementById(id); if (el) el.innerText = v; };
    setText('kcal-current', Math.round(totKcal));
    setText('kcal-target', effectiveTargetKcal);
    setText('macro-p-cur', Math.round(totP));
    setText('macro-p-tar', targets.p);
    setText('macro-c-cur', Math.round(totC));
    setText('macro-c-tar', targets.c + Math.round(workoutBurn.kcal / 4));
    setText('macro-f-cur', Math.round(totF));
    setText('macro-f-tar', targets.f);

    const kcalPct = Math.min(100, Math.round((totKcal / effectiveTargetKcal) * 100));
    const kcalBar = document.getElementById('kcal-progress-bar');
    const badge = document.getElementById('kcal-status-badge');
    if (kcalBar && badge) {
        kcalBar.style.width = `${kcalPct}%`;
        const ratio = totKcal / effectiveTargetKcal;
        if (ratio < 0.85) {
            kcalBar.className = "h-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-300 rounded-full";
            badge.className = "text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-800 text-cyan-300 border border-cyan-500/30";
            badge.innerText = `Mancano ${Math.max(0, effectiveTargetKcal - Math.round(totKcal))} kcal`;
        } else if (ratio <= 1.08) {
            kcalBar.className = "h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-300 rounded-full";
            badge.className = "text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-950/70 text-emerald-300 border border-emerald-500/40";
            badge.innerText = "Target Raggiunto!";
        } else {
            kcalBar.className = "h-full bg-gradient-to-r from-rose-500 to-pink-500 transition-all duration-300 rounded-full";
            badge.className = "text-[11px] font-bold px-2.5 py-1 rounded-full bg-rose-950/70 text-rose-300 border border-rose-500/40";
            badge.innerText = `Sforato di ${Math.round(totKcal) - effectiveTargetKcal} kcal`;
        }
    }

    if (document.getElementById('macro-p-bar')) document.getElementById('macro-p-bar').style.width = `${Math.min(100, (totP / targets.p) * 100)}%`;
    if (document.getElementById('macro-c-bar')) document.getElementById('macro-c-bar').style.width = `${Math.min(100, (totC / (targets.c + Math.round(workoutBurn.kcal / 4))) * 100)}%`;
    if (document.getElementById('macro-f-bar')) document.getElementById('macro-f-bar').style.width = `${Math.min(100, (totF / targets.f) * 100)}%`;

    const totalOut = targets.tdeeBase + workoutBurn.kcal;
    const netBalance = Math.round(totKcal) - totalOut;

    const elTdeeBase = document.getElementById('bal-tdee-base');
    if (elTdeeBase) {
        elTdeeBase.innerText = targets.tdeeBase;
        setText('bal-bmr-sub', `BMR: ${targets.bmr} (${targets.lbm ? 'Katch' : 'Mifflin'})`);
        setText('bal-workout-kcal', workoutBurn.kcal);
        setText('bal-workout-sets', `${workoutBurn.sets} serie oggi`);
        setText('bal-total-out', totalOut);

        const goalPill = document.getElementById('energy-goal-pill');
        const goalNames = { cut: '🔥 Obiettivo: Deficit (-20%)', maint: '⚖️ Obiettivo: Mantenimento', bulk: '💪 Obiettivo: Surplus (+15%)' };
        if (goalPill) goalPill.innerText = goalNames[targets.goal] || 'Mantenimento';

        const netValEl = document.getElementById('bal-net-value');
        const netDescEl = document.getElementById('bal-net-desc');
        const netBoxEl = document.getElementById('bal-net-box');
        const techCommentEl = document.getElementById('bal-tech-comment');

        const sign = netBalance > 0 ? '+' : '';
        const stateWord = netBalance < -80 ? 'Deficit' : (netBalance > 80 ? 'Surplus' : 'Pareggio');
        if (netValEl) netValEl.innerText = `${sign}${netBalance} kcal`;

        if (logs.length === 0) {
            if (netValEl) netValEl.className = "text-base font-extrabold text-slate-400";
            if (netDescEl) netDescEl.innerText = "Registra i pasti di oggi per calcolare Surplus o Deficit reale.";
            if (netBoxEl) netBoxEl.className = "plasma-inner-box p-3 rounded-xl flex justify-between items-center";
            if (techCommentEl) techCommentEl.innerHTML = `<b>Analisi Nutrizionale:</b> Nessun pasto registrato per la data odierna. Inserisci almeno un pasto per sbloccare il commento tecnico.`;
        } else {
            let isGood = false;
            if (targets.goal === 'cut' && netBalance <= -150 && netBalance >= -800) isGood = true;
            else if (targets.goal === 'bulk' && netBalance >= 100 && netBalance <= 600) isGood = true;
            else if (targets.goal === 'maint' && Math.abs(netBalance) <= 200) isGood = true;

            if (isGood) {
                if (netValEl) netValEl.className = "text-base font-extrabold text-emerald-400";
                if (netBoxEl) netBoxEl.className = "bg-emerald-950/35 p-3 rounded-xl border border-emerald-500/40 flex justify-between items-center";
                if (netDescEl) netDescEl.innerHTML = `<span class="text-emerald-300 font-bold">${stateWord} ideale</span> per la sessione di oggi!`;
                if (techCommentEl) techCommentEl.innerHTML = `<i class="fas fa-check-circle text-emerald-400 mr-1"></i><b>Commento Tecnico:</b> Ottimo lavoro! L'apporto energetico e le scorte di glicogeno sono allineate all'obiettivo.`;
            } else {
                if (netValEl) netValEl.className = "text-base font-extrabold text-amber-400";
                if (netBoxEl) netBoxEl.className = "plasma-inner-box p-3 rounded-xl border-amber-500/35 flex justify-between items-center";
                if (netBalance < 0) {
                    const diffMancanti = Math.abs(netBalance);
                    if (netDescEl) netDescEl.innerHTML = `Sei in <b>Deficit</b> di ${diffMancanti} kcal.`;
                    if (techCommentEl) {
                        if (targets.goal === 'bulk' || targets.goal === 'maint' || (targets.goal === 'cut' && diffMancanti > 400)) {
                            techCommentEl.innerHTML = `<i class="fas fa-info-circle text-amber-400 mr-1"></i><b>Commento Tecnico & Soluzione:</b> Sei sotto target energetico di ${diffMancanti} kcal. Puoi aggiungere <b>1 banana o 2 gallette con miele</b> (+120/150 kcal) oppure una manciata di frutta secca.`;
                        } else {
                            techCommentEl.innerHTML = `<i class="fas fa-info-circle text-amber-400 mr-1"></i><b>Commento Tecnico:</b> Sei in deficit marcato (definizione). Mantieni alte le proteine e cura l'idratazione.`;
                        }
                    }
                } else {
                    if (netDescEl) netDescEl.innerHTML = `Sei in <b>Surplus</b> di +${netBalance} kcal.`;
                    if (techCommentEl) techCommentEl.innerHTML = `<i class="fas fa-arrow-up text-amber-400 mr-1"></i><b>Commento Tecnico:</b> Hai assunto più calorie del dispendio totale giornaliero. Perfetto in bulk; se sei in definizione controlla gli extra.`;
                }
            }
        }
    }

    const listContainer = document.getElementById('daily-meals-list');
    if (!listContainer) return;
    listContainer.innerHTML = '';

    if (logs.length === 0) {
        listContainer.innerHTML = `<div class="text-center text-xs text-slate-400 py-8 plasma-card rounded-2xl border-dashed">Nessun pasto registrato in questa data. Premi <b>Registra Pasto</b>!</div>`;
        return;
    }

    const mealOrder = ["Colazione", "Pranzo", "Cena", "Spuntino"];
    mealOrder.forEach(mealType => {
        const mealItems = logs.map((item, idx) => ({ ...item, originalIdx: idx })).filter(x => x.mealType === mealType);
        if (mealItems.length === 0) return;
        const subKcal = mealItems.reduce((acc, x) => acc + x.kcal, 0);
        let html = `<div class="plasma-card rounded-2xl p-3.5"><div class="flex justify-between items-center border-b border-slate-800 pb-2 mb-2.5"><h4 class="font-extrabold text-cyan-400 text-sm">${mealType}</h4><span class="text-xs font-bold bg-slate-950 px-2.5 py-0.5 rounded-full text-slate-200 border border-violet-500/30">${Math.round(subKcal)} kcal</span></div><div class="space-y-2">`;
        mealItems.forEach(item => {
            let itemBadge = '';
            if (item.isCheat) itemBadge = `<span class="bg-orange-600/30 border border-orange-500/50 text-orange-300 text-[9px] font-bold px-1.5 py-0.5 rounded ml-1.5">SGARRO</span>`;
            else if (item.isGym) itemBadge = `<span class="bg-emerald-600/30 border border-emerald-500/50 text-emerald-300 text-[9px] font-bold px-1.5 py-0.5 rounded ml-1.5">GYM</span>`;
            const timeTag = item.time ? `<span class="bg-slate-900 text-slate-300 border border-slate-700 text-[9px] font-mono px-1.5 py-0.5 rounded mr-1.5"><i class="far fa-clock mr-0.5 text-cyan-400"></i>${item.time}</span>` : '';
            html += `<div class="flex justify-between items-center plasma-inner-box p-2.5 rounded-xl ${item.isCheat ? 'border-orange-500/35' : (item.isGym ? 'border-emerald-500/35' : '')}"><div class="flex-1 pr-2"><div class="text-xs font-bold text-slate-100 flex items-center flex-wrap">${timeTag}${escapeHtml(item.name)}${itemBadge}</div><div class="text-[10px] text-slate-400 mt-1">${escapeHtml(item.details)} • <span class="text-cyan-400 font-semibold">P: ${item.p}g</span> | <span class="text-amber-400 font-semibold">C: ${item.c}g</span> | <span class="text-fuchsia-400 font-semibold">G: ${item.f}g</span></div></div><div class="flex items-center gap-2"><span class="text-xs font-extrabold text-white whitespace-nowrap">${item.kcal} kcal</span><button onclick="deleteFoodLog(${item.originalIdx})" class="text-slate-500 hover:text-rose-400 p-1"><i class="fas fa-times"></i></button></div></div>`;
        });
        html += `</div></div>`;
        listContainer.innerHTML += html;
    });
}

function deleteFoodLog(idx) {
    showCustomConfirm("Vuoi eliminare questo alimento dal diario giornaliero?", () => {
        const key = getDietDateKey();
        const logs = safeParseJSON(localStorage.getItem(key), []);
        logs.splice(idx, 1);
        localStorage.setItem(key, JSON.stringify(logs));
        renderNutritionDashboard();
    });
}

function getLoggedDietDates() {
    const dateSet = new Set();
    for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('diet_log_')) {
            const arr = safeParseJSON(localStorage.getItem(k), []);
            if (arr.length > 0) dateSet.add(k.replace('diet_log_', ''));
        } else if (k && k.startsWith('water_log_')) {
            const w = parseInt(localStorage.getItem(k) || '0', 10);
            if (w > 0) dateSet.add(k.replace('water_log_', ''));
        }
    }
    return Array.from(dateSet).sort((a, b) => new Date(b) - new Date(a));
}

function openFoodDiaryModal() {
    const currentSelected = document.getElementById('diet-date')?.value || getTodayStr();
    if (document.getElementById('diary-inspect-date')) document.getElementById('diary-inspect-date').value = currentSelected;
    renderDiaryLoggedDatesPills();
    renderDiaryModalContent();
    const m = document.getElementById('food-diary-modal');
    if (m) { m.classList.remove('hidden'); m.classList.add('flex'); }
}

function closeFoodDiaryModal() {
    const m = document.getElementById('food-diary-modal');
    if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
}

function renderDiaryLoggedDatesPills() {
    const pillsContainer = document.getElementById('diary-logged-dates-pills');
    if (!pillsContainer) return;
    const dates = getLoggedDietDates();
    pillsContainer.innerHTML = '';
    if (dates.length === 0) {
        pillsContainer.innerHTML = `<span class="text-[11px] text-slate-500 italic">Nessuna giornata salvata finora.</span>`;
        return;
    }
    dates.slice(0, 12).forEach(dStr => {
        const btn = document.createElement('button');
        btn.className = "px-2.5 py-1 rounded-full text-xs font-semibold plasma-btn-ghost text-cyan-300 shrink-0";
        btn.innerText = formatDate(dStr);
        btn.onclick = () => {
            document.getElementById('diary-inspect-date').value = dStr;
            renderDiaryModalContent();
        };
        pillsContainer.appendChild(btn);
    });
}

function renderDiaryModalContent() {
    const dStr = document.getElementById('diary-inspect-date')?.value || getTodayStr();
    const targets = calculateMacroTargets();
    const logs = safeParseJSON(localStorage.getItem(getDietDateKey(dStr)), []);
    const glasses = parseInt(localStorage.getItem(getWaterDateKey(dStr)) || '0', 10);
    const liters = (glasses * 0.25).toFixed(2).replace(/\.00$/, '.0').replace(/(\.\d)0$/, '$1');
    let totKcal = 0, totP = 0, totC = 0, totF = 0;
    logs.forEach(x => { totKcal += x.kcal; totP += x.p; totC += x.c; totF += x.f; });

    const workoutBurn = calculateWorkoutCaloriesForDate(dStr);
    const netBal = Math.round(totKcal) - (targets.tdeeBase + workoutBurn.kcal);

    const summaryEl = document.getElementById('diary-modal-summary');
    if (summaryEl) {
        summaryEl.innerHTML = `<div class="flex justify-between items-center border-b border-slate-800 pb-2 mb-2.5"><span class="text-xs font-bold text-slate-300">Riepilogo del ${formatDate(dStr)}</span><span class="text-sm font-extrabold text-white">${Math.round(totKcal)} <span class="text-xs font-normal text-slate-400">/ ${targets.kcal + workoutBurn.kcal} kcal</span></span></div><div class="grid grid-cols-4 gap-1.5 text-center text-xs"><div class="bg-slate-900 p-2 rounded-lg"><div class="text-[10px] text-cyan-400 font-bold">Proteine</div><div class="font-bold text-white mt-0.5">${Math.round(totP)}g</div></div><div class="bg-slate-900 p-2 rounded-lg"><div class="text-[10px] text-amber-400 font-bold">Carbo</div><div class="font-bold text-white mt-0.5">${Math.round(totC)}g</div></div><div class="bg-slate-900 p-2 rounded-lg"><div class="text-[10px] text-fuchsia-400 font-bold">Grassi</div><div class="font-bold text-white mt-0.5">${Math.round(totF)}g</div></div><div class="bg-slate-900 p-2 rounded-lg border border-cyan-500/30"><div class="text-[10px] text-cyan-400 font-bold"><i class="fas fa-tint mr-0.5"></i>Acqua</div><div class="font-bold text-cyan-300 mt-0.5">${glasses} (${liters}L)</div></div></div><div class="mt-2 pt-2 border-t border-slate-800 flex justify-between text-[11px] text-slate-400"><span>🔥 Palestra: <b class="text-orange-400">+${workoutBurn.kcal} kcal</b></span><span>Bilancio: <b class="text-white">${netBal > 0 ? '+' : ''}${netBal} kcal</b></span></div>`;
    }

    const mealsEl = document.getElementById('diary-modal-meals');
    if (!mealsEl) return;
    mealsEl.innerHTML = '';
    if (logs.length === 0) {
        mealsEl.innerHTML = `<div class="text-center text-xs text-slate-500 py-6 plasma-inner-box rounded-xl">Nessun pasto registrato in questa data.</div>`;
        return;
    }

    const mealOrder = ["Colazione", "Pranzo", "Cena", "Spuntino"];
    mealOrder.forEach(mType => {
        const items = logs.filter(x => x.mealType === mType);
        if (items.length === 0) return;
        let block = `<div class="plasma-inner-box p-3 rounded-xl"><div class="text-xs font-bold text-cyan-400 mb-1.5">${mType}</div><div class="space-y-1.5">`;
        items.forEach(it => {
            const tBadge = it.time ? `<span class="text-[10px] font-mono text-cyan-300 mr-1">[${it.time}]</span>` : '';
            block += `<div class="flex justify-between items-center text-xs border-b border-slate-800 pb-1 last:border-none last:pb-0"><div class="pr-2"><span class="font-semibold text-slate-200">${tBadge}${escapeHtml(it.name)}</span><div class="text-[10px] text-slate-400">${escapeHtml(it.details)} (P:${it.p}g C:${it.c}g G:${it.f}g)</div></div><span class="font-bold text-slate-100 shrink-0">${it.kcal} kcal</span></div>`;
        });
        block += `</div></div>`;
        mealsEl.innerHTML += block;
    });
}

function loadDiaryDateIntoMainView() {
    const inspected = document.getElementById('diary-inspect-date')?.value;
    if (inspected && document.getElementById('diet-date')) {
        document.getElementById('diet-date').value = inspected;
        renderNutritionDashboard();
    }
    closeFoodDiaryModal();
}

function openFoodModal() {
    selectedHomeFood = null;
    selectedGymFood = null;
    selectedCheatFood = null;
    if (document.getElementById('food-meal-time')) document.getElementById('food-meal-time').value = getCurrentTimeStr();
    ['home-food-config', 'online-food-config', 'gym-food-config', 'cheat-food-config'].forEach(id => document.getElementById(id)?.classList.add('hidden'));
    ['home-food-search', 'gym-food-search', 'cheat-food-search'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    filterHomeFoodList();
    filterGymFoodList();
    filterCheatFoodList();
    const m = document.getElementById('food-modal');
    if (m) { m.classList.remove('hidden'); m.classList.add('flex'); }
}

function closeFoodModal() {
    const m = document.getElementById('food-modal');
    if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
}

function switchFoodModalTab(mode) {
    const btnHome = document.getElementById('tab-btn-homefood');
    const btnOnline = document.getElementById('tab-btn-onlinefood');
    const btnGym = document.getElementById('tab-btn-gymfood');
    const btnCheat = document.getElementById('tab-btn-cheatfood');
    const inactiveClass = "py-2 px-1 rounded-lg text-[11px] font-bold text-slate-400 hover:text-white transition-all truncate";
    [btnHome, btnOnline, btnGym, btnCheat].forEach(b => { if (b) b.className = inactiveClass; });
    ['food-tab-home', 'food-tab-online', 'food-tab-gym', 'food-tab-cheat'].forEach(id => document.getElementById(id)?.classList.add('hidden'));

    if (mode === 'home') {
        if (btnHome) btnHome.className = "py-2 px-1 rounded-lg text-[11px] font-bold bg-violet-600 text-white shadow transition-all truncate";
        document.getElementById('food-tab-home')?.classList.remove('hidden');
    } else if (mode === 'online') {
        if (btnOnline) btnOnline.className = "py-2 px-1 rounded-lg text-[11px] font-bold bg-cyan-600 text-white shadow transition-all truncate";
        document.getElementById('food-tab-online')?.classList.remove('hidden');
    } else if (mode === 'gym') {
        if (btnGym) btnGym.className = "py-2 px-1 rounded-lg text-[11px] font-bold bg-emerald-600 text-white shadow transition-all truncate";
        document.getElementById('food-tab-gym')?.classList.remove('hidden');
    } else if (mode === 'cheat') {
        if (btnCheat) btnCheat.className = "py-2 px-1 rounded-lg text-[11px] font-bold bg-orange-600 text-white shadow transition-all truncate";
        document.getElementById('food-tab-cheat')?.classList.remove('hidden');
    }
}

function filterHomeFoodList() {
    const cat = document.getElementById('home-food-cat')?.value || 'Tutti';
    const q = (document.getElementById('home-food-search')?.value || '').toLowerCase().trim();
    const listEl = document.getElementById('home-food-list');
    if (!listEl || typeof homeFoodDB === 'undefined') return;
    listEl.innerHTML = '';
    const filtered = homeFoodDB.filter(item => (cat === 'Tutti' || item.cat === cat) && (!q || item.name.toLowerCase().includes(q)));
    if (filtered.length === 0) {
        listEl.innerHTML = `<div class="text-xs text-slate-500 text-center py-4">Nessun piatto trovato. Prova nelle altre schede.</div>`;
        return;
    }
    filtered.forEach(item => {
        const div = document.createElement('div');
        div.className = "p-2.5 hover:bg-slate-800/80 cursor-pointer flex justify-between items-center transition-colors";
        div.innerHTML = `<div><div class="text-xs font-bold text-slate-200">${item.name}</div><div class="text-[10px] text-slate-400">${item.desc}</div></div><span class="text-xs font-semibold text-cyan-400 shrink-0 ml-2">${item.kcal} kcal</span>`;
        div.onclick = () => selectHomeFoodItem(item);
        listEl.appendChild(div);
    });
}

function selectHomeFoodItem(item) {
    selectedHomeFood = item;
    document.getElementById('selected-home-food-name').innerText = item.name;
    document.getElementById('selected-home-food-desc').innerText = item.desc;
    document.getElementById('home-food-config').classList.remove('hidden');
    const guide = (typeof portionGuides !== 'undefined' && portionGuides[item.cat]) ? portionGuides[item.cat] : portionGuides["Secondi"];
    ['S', 'M', 'L', 'XL'].forEach(sz => {
        const subEl = document.getElementById(`size-sub-${sz}`);
        if (subEl && guide && guide.sub[sz]) subEl.innerText = guide.sub[sz];
    });
    setPortionSize('M');
    setCondimentLevel('norm');
}

function setPortionSize(size) {
    currentPortionSize = size;
    ['S', 'M', 'L', 'XL'].forEach(s => {
        const btn = document.getElementById(`size-btn-${s}`);
        if (btn) btn.classList.toggle('active', s === size);
    });
    if (selectedHomeFood && typeof portionGuides !== 'undefined') {
        const guide = portionGuides[selectedHomeFood.cat] || portionGuides["Secondi"];
        const helperText = document.getElementById('portion-visual-text');
        if (helperText && guide && guide.help[size]) helperText.innerHTML = guide.help[size];
    }
    updateHomeFoodPreview();
}

function setCondimentLevel(level) {
    currentCondimentLevel = level;
    ['low', 'norm', 'high'].forEach(l => {
        const btn = document.getElementById(`cond-btn-${l}`);
        if (btn) btn.classList.toggle('active', l === level);
    });
    updateHomeFoodPreview();
}

function getCalculatedHomeFoodMacros() {
    if (!selectedHomeFood) return { kcal: 0, p: 0, c: 0, f: 0 };
    const sizeMultipliers = { S: 0.5, M: 1.0, L: 1.5, XL: 2.0 };
    const mult = sizeMultipliers[currentPortionSize] || 1.0;
    let p = Math.round(selectedHomeFood.p * mult);
    let c = Math.round(selectedHomeFood.c * mult);
    let f = Math.round(selectedHomeFood.f * mult);
    if (selectedHomeFood.cat !== "Frutta") {
        if (currentCondimentLevel === 'low') f = Math.max(0, f - 4);
        else if (currentCondimentLevel === 'high') f += 9;
    }
    const kcal = Math.round((p * 4) + (c * 4) + (f * 9));
    return { kcal, p, c, f };
}

function updateHomeFoodPreview() {
    const res = getCalculatedHomeFoodMacros();
    document.getElementById('preview-kcal').innerText = res.kcal;
    document.getElementById('preview-p').innerText = res.p + 'g';
    document.getElementById('preview-c').innerText = res.c + 'g';
    document.getElementById('preview-f').innerText = res.f + 'g';
}

function saveHomeFoodMeal() {
    if (!selectedHomeFood) return;
    const res = getCalculatedHomeFoodMacros();
    const mealType = document.getElementById('food-meal-type').value;
    const mealTime = document.getElementById('food-meal-time').value || getCurrentTimeStr();
    const guide = (typeof portionGuides !== 'undefined' && portionGuides[selectedHomeFood.cat]) ? portionGuides[selectedHomeFood.cat] : portionGuides["Secondi"];
    const sizeLabel = (guide && guide.sub[currentPortionSize]) ? guide.sub[currentPortionSize] : `Taglia ${currentPortionSize}`;
    const condLabels = { low: 'Cond. Leggero', norm: 'Cond. Normale', high: 'Cond. Ricco' };
    const newEntry = {
        mealType, time: mealTime, name: selectedHomeFood.name,
        details: `${currentPortionSize}: ${sizeLabel} (${condLabels[currentCondimentLevel]})`,
        kcal: res.kcal, p: res.p, c: res.c, f: res.f, isCheat: false, isGym: false
    };
    const key = getDietDateKey();
    const logs = safeParseJSON(localStorage.getItem(key), []);
    logs.push(newEntry);
    localStorage.setItem(key, JSON.stringify(logs));
    closeFoodModal();
    renderNutritionDashboard();
}

async function searchOnlineFood() {
    const q = (document.getElementById('online-food-query')?.value || '').trim();
    const resBox = document.getElementById('online-food-results');
    if (!resBox || q.length < 2) return;
    resBox.innerHTML = `<div class="text-xs text-cyan-400 text-center py-6"><i class="fas fa-spinner fa-spin mr-2"></i>Ricerca nel database mondiale...</div>`;
    try {
        const url = `https://it.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=15`;
        const response = await fetch(url);
        const data = await response.json();
        onlineSearchResultsCache = (data.products || []).filter(p => p.product_name && p.nutriments);
        resBox.innerHTML = '';
        if (onlineSearchResultsCache.length === 0) {
            resBox.innerHTML = `<div class="text-xs text-slate-400 text-center py-4">Nessun prodotto trovato.</div>`;
            return;
        }
        onlineSearchResultsCache.forEach(prod => {
            const name = prod.product_name_it || prod.product_name;
            const brand = prod.brands ? ` (${prod.brands.split(',')[0]})` : '';
            const kcal100 = Math.round(prod.nutriments['energy-kcal_100g'] || (prod.nutriments['energy_100g'] / 4.184) || 0);
            const p100 = Math.round(prod.nutriments.proteins_100g || 0);
            const c100 = Math.round(prod.nutriments.carbohydrates_100g || 0);
            const f100 = Math.round(prod.nutriments.fat_100g || 0);
            const div = document.createElement('div');
            div.className = "p-2.5 hover:bg-slate-800/80 cursor-pointer flex justify-between items-center";
            div.innerHTML = `<div class="pr-2 truncate"><div class="text-xs font-bold text-slate-200 truncate">${escapeHtml(name + brand)}</div><div class="text-[10px] text-slate-400">Per 100g: P:${p100}g | C:${c100}g | G:${f100}g</div></div><span class="text-xs font-bold text-cyan-400 shrink-0">${kcal100} kcal</span>`;
            div.onclick = () => selectOnlineProduct({ name: name + brand, kcal100, p100, c100, f100 });
            resBox.appendChild(div);
        });
    } catch (err) {
        resBox.innerHTML = `<div class="text-xs text-rose-400 text-center py-4">Errore di connessione. Usa le altre schede offline.</div>`;
    }
}

function selectOnlineProduct(prodObj) {
    selectedOnlineFood = prodObj;
    document.getElementById('selected-online-food-name').innerText = prodObj.name;
    document.getElementById('online-food-grams').value = 100;
    document.getElementById('online-food-config').classList.remove('hidden');
    updateOnlineFoodPreview();
}

function updateOnlineFoodPreview() {
    if (!selectedOnlineFood) return;
    const g = parseFloat(document.getElementById('online-food-grams').value) || 0;
    const ratio = g / 100;
    document.getElementById('on-prev-kcal').innerText = Math.round(selectedOnlineFood.kcal100 * ratio);
    document.getElementById('on-prev-p').innerText = Math.round(selectedOnlineFood.p100 * ratio) + 'g';
    document.getElementById('on-prev-c').innerText = Math.round(selectedOnlineFood.c100 * ratio) + 'g';
    document.getElementById('on-prev-f').innerText = Math.round(selectedOnlineFood.f100 * ratio) + 'g';
}

function saveOnlineFoodMeal() {
    if (!selectedOnlineFood) return;
    const g = parseFloat(document.getElementById('online-food-grams').value) || 100;
    const ratio = g / 100;
    const mealType = document.getElementById('food-meal-type').value;
    const mealTime = document.getElementById('food-meal-time').value || getCurrentTimeStr();
    const newEntry = {
        mealType, time: mealTime, name: selectedOnlineFood.name, details: `${g}g pesati`,
        kcal: Math.round(selectedOnlineFood.kcal100 * ratio),
        p: Math.round(selectedOnlineFood.p100 * ratio),
        c: Math.round(selectedOnlineFood.c100 * ratio),
        f: Math.round(selectedOnlineFood.f100 * ratio),
        isCheat: false, isGym: false
    };
    const key = getDietDateKey();
    const logs = safeParseJSON(localStorage.getItem(key), []);
    logs.push(newEntry);
    localStorage.setItem(key, JSON.stringify(logs));
    closeFoodModal();
    renderNutritionDashboard();
}

function filterGymFoodList() {
    const cat = document.getElementById('gym-food-cat')?.value || 'Tutti';
    const q = (document.getElementById('gym-food-search')?.value || '').toLowerCase().trim();
    const listEl = document.getElementById('gym-food-list');
    if (!listEl || typeof gymFoodDB === 'undefined') return;
    listEl.innerHTML = '';
    const filtered = gymFoodDB.filter(item => (cat === 'Tutti' || item.cat === cat) && (!q || item.name.toLowerCase().includes(q)));
    if (filtered.length === 0) {
        listEl.innerHTML = `<div class="text-xs text-slate-500 text-center py-4">Nessun prodotto fitness trovato.</div>`;
        return;
    }
    filtered.forEach(item => {
        const div = document.createElement('div');
        div.className = "p-2.5 hover:bg-slate-800/80 cursor-pointer flex justify-between items-center transition-colors";
        div.innerHTML = `<div><div class="text-xs font-bold text-slate-200">${item.name}</div><div class="text-[10px] text-slate-400">${item.desc} • P:${item.p}g C:${item.c}g G:${item.f}g</div></div><span class="text-xs font-bold text-emerald-400 shrink-0 ml-2">${item.kcal} kcal</span>`;
        div.onclick = () => selectGymFoodItem(item);
        listEl.appendChild(div);
    });
}

function selectGymFoodItem(item) {
    selectedGymFood = item;
    document.getElementById('selected-gym-food-name').innerText = item.name;
    document.getElementById('selected-gym-food-desc').innerText = item.desc;
    document.getElementById('gym-food-config').classList.remove('hidden');
    setGymMultiplier(1);
}

function setGymMultiplier(mult) {
    currentGymMultiplier = mult;
    [0.5, 1, 1.5, 2].forEach(m => {
        const btn = document.getElementById(`gym-mult-${m}`);
        if (btn) btn.classList.toggle('active', m === mult);
    });
    updateGymFoodPreview();
}

function getCalculatedGymMacros() {
    if (!selectedGymFood) return { kcal: 0, p: 0, c: 0, f: 0 };
    return {
        kcal: Math.round(selectedGymFood.kcal * currentGymMultiplier),
        p: Math.round(selectedGymFood.p * currentGymMultiplier),
        c: Math.round(selectedGymFood.c * currentGymMultiplier),
        f: Math.round(selectedGymFood.f * currentGymMultiplier)
    };
}

function updateGymFoodPreview() {
    const res = getCalculatedGymMacros();
    document.getElementById('gym-prev-kcal').innerText = res.kcal;
    document.getElementById('gym-prev-p').innerText = res.p + 'g';
    document.getElementById('gym-prev-c').innerText = res.c + 'g';
    document.getElementById('gym-prev-f').innerText = res.f + 'g';
}

function saveGymFoodMeal() {
    if (!selectedGymFood) return;
    const res = getCalculatedGymMacros();
    const mealType = document.getElementById('food-meal-type').value;
    const mealTime = document.getElementById('food-meal-time').value || getCurrentTimeStr();
    const newEntry = {
        mealType, time: mealTime, name: selectedGymFood.name, details: `Dose ${currentGymMultiplier}x`,
        kcal: res.kcal, p: res.p, c: res.c, f: res.f, isCheat: false, isGym: true
    };
    const key = getDietDateKey();
    const logs = safeParseJSON(localStorage.getItem(key), []);
    logs.push(newEntry);
    localStorage.setItem(key, JSON.stringify(logs));
    closeFoodModal();
    renderNutritionDashboard();
}

function filterCheatFoodList() {
    const cat = document.getElementById('cheat-food-cat')?.value || 'Tutti';
    const q = (document.getElementById('cheat-food-search')?.value || '').toLowerCase().trim();
    const listEl = document.getElementById('cheat-food-list');
    if (!listEl || typeof cheatFoodDB === 'undefined') return;
    listEl.innerHTML = '';
    const filtered = cheatFoodDB.filter(item => (cat === 'Tutti' || item.cat === cat) && (!q || item.name.toLowerCase().includes(q)));
    if (filtered.length === 0) {
        listEl.innerHTML = `<div class="text-xs text-slate-500 text-center py-4">Nessuno sgarro o drink trovato.</div>`;
        return;
    }
    filtered.forEach(item => {
        const div = document.createElement('div');
        div.className = "p-2.5 hover:bg-slate-800/80 cursor-pointer flex justify-between items-center transition-colors";
        div.innerHTML = `<div><div class="text-xs font-bold text-slate-200">${item.name}</div><div class="text-[10px] text-slate-400">${item.cat} • P:${item.p}g C:${item.c}g G:${item.f}g</div></div><span class="text-xs font-bold text-orange-400 shrink-0 ml-2">${item.kcal} kcal</span>`;
        div.onclick = () => selectCheatFoodItem(item);
        listEl.appendChild(div);
    });
}

function selectCheatFoodItem(item) {
    selectedCheatFood = item;
    document.getElementById('selected-cheat-food-name').innerText = item.name;
    document.getElementById('selected-cheat-food-desc').innerText = item.desc;
    document.getElementById('cheat-food-config').classList.remove('hidden');
    if (item.isDrink) {
        document.getElementById('cheat-combo-label').innerHTML = `<i class="fas fa-glass-martini-alt text-orange-400 mr-1"></i>Quanti bicchieri / drink hai bevuto?`;
        document.getElementById('cheat-lbl-single').innerText = "1 Bicchiere";
        document.getElementById('cheat-sub-single').innerText = "Dose singola";
        document.getElementById('cheat-lbl-medium').innerText = "2 Bicchieri";
        document.getElementById('cheat-sub-medium').innerText = "Doppio giro";
        document.getElementById('cheat-lbl-large').innerText = "3 Bicchieri";
        document.getElementById('cheat-sub-large').innerText = "Triplo giro";
    } else {
        document.getElementById('cheat-combo-label').innerHTML = `<i class="fas fa-utensils text-orange-400 mr-1"></i>Hai preso solo il piatto o il Menù completo?`;
        document.getElementById('cheat-lbl-single').innerText = "Singolo";
        document.getElementById('cheat-sub-single').innerText = "Solo prodotto";
        document.getElementById('cheat-lbl-medium').innerText = "+ Menù Medio";
        document.getElementById('cheat-sub-medium').innerText = "Patatine + Salse";
        document.getElementById('cheat-lbl-large').innerText = "+ Menù Grande";
        document.getElementById('cheat-sub-large').innerText = "Pat. Grandi + Bibita";
    }
    setCheatCombo('single');
}

function setCheatCombo(comboType) {
    currentCheatCombo = comboType;
    ['single', 'medium', 'large'].forEach(c => {
        const btn = document.getElementById(`cheat-combo-${c}`);
        if (btn) btn.classList.toggle('active', c === comboType);
    });
    updateCheatFoodPreview();
}

function getCalculatedCheatMacros() {
    if (!selectedCheatFood) return { kcal: 0, p: 0, c: 0, f: 0 };
    let { kcal, p, c, f } = selectedCheatFood;
    if (selectedCheatFood.isDrink) {
        const mult = currentCheatCombo === 'single' ? 1 : (currentCheatCombo === 'medium' ? 2 : 3);
        return { kcal: kcal * mult, p: p * mult, c: c * mult, f: f * mult };
    }
    if (currentCheatCombo === 'medium') { kcal += 380; p += 4; c += 46; f += 19; }
    else if (currentCheatCombo === 'large') { kcal += 640; p += 6; c += 96; f += 25; }
    return { kcal, p, c, f };
}

function updateCheatFoodPreview() {
    const res = getCalculatedCheatMacros();
    document.getElementById('cheat-prev-kcal').innerText = res.kcal;
    document.getElementById('cheat-prev-p').innerText = res.p + 'g';
    document.getElementById('cheat-prev-c').innerText = res.c + 'g';
    document.getElementById('cheat-prev-f').innerText = res.f + 'g';
}

function saveCheatFoodMeal() {
    if (!selectedCheatFood) return;
    const res = getCalculatedCheatMacros();
    const mealType = document.getElementById('food-meal-type').value;
    const mealTime = document.getElementById('food-meal-time').value || getCurrentTimeStr();
    const detailsText = selectedCheatFood.isDrink
        ? ({ single: '1 Bicchiere', medium: '2 Bicchieri', large: '3 Bicchieri' }[currentCheatCombo])
        : ({ single: 'Singolo', medium: '+ Menù Medio', large: '+ Menù Grande' }[currentCheatCombo]);
    const newEntry = {
        mealType, time: mealTime, name: selectedCheatFood.name, details: detailsText,
        kcal: res.kcal, p: res.p, c: res.c, f: res.f, isCheat: true, isGym: false
    };
    const key = getDietDateKey();
    const logs = safeParseJSON(localStorage.getItem(key), []);
    logs.push(newEntry);
    localStorage.setItem(key, JSON.stringify(logs));
    closeFoodModal();
    renderNutritionDashboard();
}

// ==================== CHECK ENERGIA (PRE-WORKOUT ADVISOR) ====================
function getQuickEnergyStatus() {
    const logs = safeParseJSON(localStorage.getItem(getDietDateKey(getTodayStr())), []);
    const water = parseInt(localStorage.getItem(getWaterDateKey(getTodayStr())) || '0', 10);
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const mealsGrouped = {};
    logs.forEach(log => {
        if (!mealsGrouped[log.mealType]) mealsGrouped[log.mealType] = { time: log.time, f: 0, c: 0, kcal: 0, isCheat: false };
        if (log.time && (!mealsGrouped[log.mealType].time || log.time > mealsGrouped[log.mealType].time)) {
            mealsGrouped[log.mealType].time = log.time;
        }
        mealsGrouped[log.mealType].f += log.f;
        mealsGrouped[log.mealType].c += log.c;
        mealsGrouped[log.mealType].kcal += log.kcal;
        if (log.isCheat) mealsGrouped[log.mealType].isCheat = true;
    });

    let minTimeDiff = Infinity;
    let mealStats = null;
    for (const data of Object.values(mealsGrouped)) {
        if (!data.time) continue;
        const [h, m] = data.time.split(':').map(Number);
        let diff = currentMinutes - (h * 60 + m);
        if (diff < 0) diff = 0;
        if (diff >= 0 && diff < minTimeDiff) { minTimeDiff = diff; mealStats = data; }
    }

    if (!mealStats || minTimeDiff > 360) {
        return { btnClass: 'bg-rose-950/75 text-rose-400 border border-rose-500/55 shadow-[0_0_12px_rgba(244,63,94,0.45)]' };
    }
    const isHeavy = mealStats.isCheat || mealStats.f > 25 || mealStats.kcal > 800;
    if (minTimeDiff < 45 || (minTimeDiff < 90 && isHeavy)) {
        return { btnClass: 'bg-rose-950/75 text-rose-400 border border-rose-500/55 shadow-[0_0_12px_rgba(244,63,94,0.45)]' };
    }
    if (minTimeDiff >= 90 && minTimeDiff <= 180 && mealStats.c > 40 && !isHeavy && water >= 4) {
        return { btnClass: 'bg-emerald-950/75 text-emerald-300 border border-emerald-400 shadow-[0_0_14px_rgba(52,211,153,0.65)]' };
    }
    if (minTimeDiff >= 60 && minTimeDiff <= 240) {
        return { btnClass: 'bg-green-950/75 text-green-400 border border-green-500/55 shadow-[0_0_12px_rgba(74,222,128,0.45)]' };
    }
    return { btnClass: 'bg-amber-950/75 text-amber-400 border border-amber-500/55 shadow-[0_0_12px_rgba(251,191,36,0.45)]' };
}

function openPreWorkoutAdvisorModal() {
    const m = document.getElementById('preworkout-advisor-modal');
    if (m) { m.classList.remove('hidden'); m.classList.add('flex'); }
    renderAdvisorContent();
}

function closePreWorkoutAdvisorModal() {
    const m = document.getElementById('preworkout-advisor-modal');
    if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
}

function renderAdvisorContent() {
    const content = document.getElementById('preworkout-advisor-content');
    if (!content) return;

    const logs = safeParseJSON(localStorage.getItem(getDietDateKey(getTodayStr())), []);
    const water = parseInt(localStorage.getItem(getWaterDateKey(getTodayStr())) || '0', 10);
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const mealsGrouped = {};
    logs.forEach(log => {
        if (!mealsGrouped[log.mealType]) mealsGrouped[log.mealType] = { items: [], time: log.time };
        if (log.time && (!mealsGrouped[log.mealType].time || log.time > mealsGrouped[log.mealType].time)) {
            mealsGrouped[log.mealType].time = log.time;
        }
        mealsGrouped[log.mealType].items.push(log);
    });

    let mostRecentMeal = null;
    let minTimeDiff = Infinity;
    let mealStats = { kcal: 0, p: 0, c: 0, f: 0, isCheat: false, name: '', timeStr: '', items: [] };

    for (const [mealType, data] of Object.entries(mealsGrouped)) {
        if (!data.time) continue;
        const [h, m] = data.time.split(':').map(Number);
        let diff = currentMinutes - (h * 60 + m);
        if (diff < 0) diff = 0;
        if (diff >= 0 && diff < minTimeDiff) {
            minTimeDiff = diff;
            mostRecentMeal = mealType;
            mealStats = data.items.reduce((acc, item) => {
                acc.kcal += item.kcal; acc.p += item.p; acc.c += item.c; acc.f += item.f;
                if (item.isCheat) acc.isCheat = true;
                return acc;
            }, { kcal: 0, p: 0, c: 0, f: 0, isCheat: false });
            mealStats.name = mealType;
            mealStats.timeStr = data.time;
            mealStats.items = data.items;
        }
    }

    let title, message, adviceHtml, colorClass, bgClass, icon;
    if (!mostRecentMeal || minTimeDiff > 360) {
        title = 'Riserva Bassa 🔴';
        colorClass = 'text-rose-400';
        bgClass = 'bg-rose-950/35 border-rose-500/50';
        icon = 'fa-battery-empty';
        message = !mostRecentMeal ? "Non hai ancora registrato pasti oggi." : `Non mangi da oltre ${Math.floor(minTimeDiff / 60)} ore.`;
        adviceHtml = `<b class="text-rose-400">Consiglio:</b> Le scorte di glicogeno potrebbero essere basse. Assumi carboidrati rapidi (es. 1 banana o 2 gallette con miele) prima di spingere.`;
    } else {
        const isHeavy = mealStats.isCheat || mealStats.f > 25 || mealStats.kcal > 800;
        if (minTimeDiff < 45 || (minTimeDiff < 90 && isHeavy)) {
            title = 'Digestione in Corso 🔴';
            colorClass = 'text-rose-400';
            bgClass = 'bg-rose-950/35 border-rose-500/50';
            icon = 'fa-fire';
            message = `Hai mangiato <b>${mealStats.name}</b> da ${minTimeDiff} minuti.${isHeavy ? ' Il pasto era piuttosto sostanzioso.' : ''}`;
            adviceHtml = `<b class="text-rose-400">Consiglio:</b> Aspetta altri ${isHeavy ? '45-60' : '20-30'} minuti oppure inizia con mobilità leggera.`;
        } else if (minTimeDiff >= 90 && minTimeDiff <= 180 && mealStats.c > 40 && !isHeavy && water >= 4) {
            title = 'Energia Ottimale 🌟';
            colorClass = 'text-emerald-400';
            bgClass = 'bg-emerald-950/40 border-emerald-400 shadow-[0_0_16px_rgba(52,211,153,0.4)]';
            icon = 'fa-battery-full';
            message = `Condizioni perfette! <b>${mealStats.name}</b> digerito (${Math.floor(minTimeDiff / 60)}h ${minTimeDiff % 60}m fa) con buoni carbo e idratazione.`;
            adviceHtml = `<b class="text-emerald-400">Consiglio:</b> Sei al picco energetico. Spingi al massimo!`;
        } else if (minTimeDiff >= 60 && minTimeDiff <= 240) {
            title = "Pronto all'Azione 🟢";
            colorClass = 'text-green-400';
            bgClass = 'bg-green-950/35 border-green-500/50';
            icon = 'fa-check-circle';
            message = `Hai digerito <b>${mealStats.name}</b> (${Math.floor(minTimeDiff / 60)}h ${minTimeDiff % 60}m fa).`;
            adviceHtml = `<b class="text-green-400">Consiglio:</b> Buona energia per la seduta. Sorseggia acqua durante l'allenamento.`;
        } else {
            title = 'Energia in Calo 🟡';
            colorClass = 'text-amber-400';
            bgClass = 'bg-amber-950/35 border-amber-500/50';
            icon = 'fa-battery-half';
            message = `L'ultimo pasto (<b>${mealStats.name}</b>) risale a ${Math.floor(minTimeDiff / 60)} ore fa.`;
            adviceHtml = `<b class="text-amber-400">Consiglio:</b> Valuta uno snack leggero e naturale (es. un frutto o gallette) se ti senti scarico.`;
        }
    }

    let hydrationAdvice = '';
    if (water === 0) {
        hydrationAdvice = `<div class="mt-2 text-cyan-300 pt-2 border-t border-slate-800"><i class="fas fa-exclamation-triangle text-cyan-400 mr-1"></i><b>Idratazione:</b> 0 bicchieri registrati oggi. Bevi almeno 500ml prima di iniziare.</div>`;
    } else if (water < 4) {
        hydrationAdvice = `<div class="mt-2 text-cyan-200 pt-2 border-t border-slate-800"><i class="fas fa-tint text-cyan-400 mr-1"></i><b>Idratazione Bassa:</b> ${water} bicchier${water === 1 ? 'e' : 'i'}. Bevi durante il riscaldamento.</div>`;
    } else {
        hydrationAdvice = `<div class="mt-2 text-emerald-300 pt-2 border-t border-slate-800"><i class="fas fa-tint text-cyan-400 mr-1"></i><b>Idratazione Ottima:</b> ${water} bicchieri d'acqua oggi!</div>`;
    }

    let itemsHtml = '';
    if (mealStats.items && mealStats.items.length > 0) {
        itemsHtml = `<div class="mt-3 pt-3 border-t border-slate-800 space-y-1.5 w-full text-left"><div class="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Cosa hai mangiato:</div>`;
        mealStats.items.forEach(item => {
            itemsHtml += `<div class="flex justify-between items-center text-[10px] text-slate-300"><span class="truncate pr-2">• ${escapeHtml(item.name)}</span><span class="text-slate-500 shrink-0">${item.kcal} kcal</span></div>`;
        });
        itemsHtml += `</div>`;
    }

    content.innerHTML = `
        <div class="rounded-xl border ${bgClass} p-4 mb-4 text-center">
            <i class="fas ${icon} ${colorClass} text-4xl mb-2"></i>
            <h3 class="font-extrabold text-white text-lg">${title}</h3>
            <p class="text-xs text-slate-300 mt-1">${message}</p>
        </div>
        ${mostRecentMeal ? `
        <div class="plasma-inner-box p-3.5 rounded-xl mb-4 flex flex-col">
            <div class="flex justify-between items-start mb-1">
                <div>
                    <div class="text-xs font-bold text-slate-200">Ultimo Pasto: <span class="text-cyan-400">${mealStats.name}</span></div>
                    <div class="text-[10px] text-slate-400 mt-0.5">Ore ${mealStats.timeStr} • ${mealStats.kcal} kcal totali</div>
                </div>
                <div class="flex gap-1 text-[9px] font-bold">
                    <span class="bg-slate-950 text-cyan-400 px-1.5 py-0.5 rounded border border-slate-800">P:${mealStats.p}g</span>
                    <span class="bg-slate-950 text-amber-400 px-1.5 py-0.5 rounded border border-slate-800">C:${mealStats.c}g</span>
                    <span class="bg-slate-950 text-fuchsia-400 px-1.5 py-0.5 rounded border border-slate-800">G:${mealStats.f}g</span>
                </div>
            </div>
            ${itemsHtml}
        </div>` : ''}
        <div class="plasma-inner-box p-3.5 rounded-xl text-[11px] text-slate-300 leading-relaxed">
            ${adviceHtml}
            ${hydrationAdvice}
        </div>
    `;
}
// ============================================================================
// FITPROGRESS — APP.JS (PARTE 2 di 2)
// Pagina Nuova Scheda, Gestione Schede, Scheda Giorni/Esercizi, Filtro DOMS,
// Swap Macchinario, Progressi (+ Modalità Cedimento) & Grafici, Calendario & Mappa
// ============================================================================

// ==================== HELPER MUSCOLI & CATEGORIE ====================
function getExerciseMusclesResolved(ex) {
    if (ex && ex.muscles && Object.keys(ex.muscles).length > 0) return ex.muscles;
    if (typeof exerciseDB !== 'undefined' && ex && ex.name) {
        const dbEx = exerciseDB.find(e => e.name.toLowerCase() === ex.name.toLowerCase());
        if (dbEx && dbEx.muscles) return dbEx.muscles;
    }
    return {};
}

function getExerciseCategoryName(exName) {
    if (typeof exerciseDB !== 'undefined') {
        const found = exerciseDB.find(e => e.name.toLowerCase() === String(exName || '').toLowerCase());
        if (found && found.category) return found.category;
    }
    return "Personalizzato";
}

function getExerciseCategoryBadge(exName) {
    const cat = getExerciseCategoryName(exName);
    const colors = {
        "Petto": "text-cyan-300 bg-cyan-500/15 border-cyan-400/35",
        "Dorso e Lombari": "text-blue-300 bg-blue-500/15 border-blue-400/35",
        "Gambe": "text-fuchsia-300 bg-fuchsia-500/15 border-fuchsia-400/35",
        "Spalle": "text-amber-300 bg-amber-500/15 border-amber-400/35",
        "Braccia": "text-violet-300 bg-violet-500/15 border-violet-400/35",
        "Addome e Core": "text-emerald-300 bg-emerald-500/15 border-emerald-400/35",
        "Personalizzato": "text-slate-300 bg-slate-800/80 border-slate-600/50"
    };
    return `<span class="text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border ${colors[cat] || colors["Personalizzato"]}">${escapeHtml(cat)}</span>`;
}

const MUSCLE_READABLE_NAMES = {
    'front-chest-upper': 'Petto Alto',
    'front-chest-lower': 'Petto Basso',
    'front-shoulder': 'Spalle Ant/Lat',
    'back-shoulder': 'Spalle Post.',
    'back-traps': 'Trapezi',
    'back-lats': 'Dorsali',
    'back-lowerback': 'Lombari',
    'front-biceps': 'Bicipiti',
    'back-triceps': 'Tricipiti',
    'front-forearm': 'Avambracci',
    'front-abs': 'Addome Alto',
    'front-abs-lower': 'Addome Basso',
    'front-obliques': 'Obliqui',
    'front-quads': 'Quadricipiti',
    'back-hamstrings': 'Femorali',
    'back-glutes': 'Glutei',
    'front-adductors': 'Adduttori',
    'front-calves': 'Polpacci',
    'back-calves': 'Polpacci'
};

function getPrimaryMusclesText(ex) {
    const muscles = getExerciseMusclesResolved(ex);
    const entries = Object.entries(muscles)
        .filter(([, score]) => score >= 2)
        .sort((a, b) => b[1] - a[1]);
    if (entries.length === 0) return '';
    const uniqueNames = [...new Set(entries.map(([k]) => MUSCLE_READABLE_NAMES[k] || k))];
    return uniqueNames.slice(0, 3).join(' • ');
}

function toggleAccordion(id) {
    const c = document.getElementById(id);
    const i = document.getElementById(id + '-icon');
    if (!c) return;
    if (c.classList.contains('open')) {
        c.classList.remove('open');
        if (i) i.style.transform = 'rotate(0deg)';
    } else {
        c.classList.add('open');
        if (i) i.style.transform = 'rotate(180deg)';
    }
}

// ==================== PAGINA DEDICATA: NUOVA SCHEDA ====================
function openNewRoutinePage() {
    newRoutineDraft = {
        name: '',
        daysCount: 4,
        days: {
            giorno1: [],
            giorno2: [],
            giorno3: [],
            giorno4: []
        },
        activeSearchDayKey: null,
        selectedSearchEx: null
    };

    const nameInp = document.getElementById('nr-name');
    if (nameInp) nameInp.value = '';

    setNewRoutineDaysCount(4);
    openSubpage('subpage-new-routine');
}

function setNewRoutineDaysCount(count) {
    const n = Math.max(1, Math.min(7, parseInt(count, 10) || 1));
    newRoutineDraft.daysCount = n;

    for (let i = 1; i <= 7; i++) {
        const btn = document.getElementById(`nr-day-btn-${i}`);
        if (!btn) continue;
        if (i === n) {
            btn.className = "py-2.5 rounded-xl text-xs font-black plasma-btn-primary";
        } else {
            btn.className = "py-2.5 rounded-xl text-xs font-extrabold plasma-btn-ghost";
        }
    }

    for (let i = 1; i <= n; i++) {
        const dk = `giorno${i}`;
        if (!Array.isArray(newRoutineDraft.days[dk])) newRoutineDraft.days[dk] = [];
    }

    renderNewRoutineDaysBuilder();
}

function toggleNewRoutineDaySearch(dayKey) {
    if (newRoutineDraft.activeSearchDayKey === dayKey) {
        newRoutineDraft.activeSearchDayKey = null;
        newRoutineDraft.selectedSearchEx = null;
    } else {
        newRoutineDraft.activeSearchDayKey = dayKey;
        newRoutineDraft.selectedSearchEx = null;
    }
    renderNewRoutineDaysBuilder();

    if (newRoutineDraft.activeSearchDayKey === dayKey) {
        setTimeout(() => {
            const inp = document.getElementById(`nr-search-inp-${dayKey}`);
            if (inp) inp.focus();
        }, 60);
    }
}

function handleNewRoutineExerciseSearch(dayKey, query) {
    const resultsBox = document.getElementById(`nr-search-res-${dayKey}`);
    if (!resultsBox || typeof exerciseDB === 'undefined') return;

    const q = String(query || '').trim().toLowerCase();
    if (q.length < 1) {
        resultsBox.innerHTML = `<div class="text-[11px] text-slate-500 text-center py-3">Inizia a scrivere il nome di un esercizio (es. Panca, Squat, Lat...)</div>`;
        return;
    }

    const matches = exerciseDB.filter(ex =>
        ex.name.toLowerCase().includes(q) || (ex.category || '').toLowerCase().includes(q)
    ).slice(0, 10);

    let html = '';
    if (matches.length > 0) {
        matches.forEach(ex => {
            const safeName = ex.name.replace(/'/g, "\\'");
            html += `
                <button type="button" onclick="selectNewRoutineExercise('${dayKey}', '${safeName}')" class="w-full text-left px-3 py-2.5 hover:bg-violet-500/15 border-b border-slate-800/80 last:border-none flex justify-between items-center gap-2 transition-colors">
                    <div class="min-w-0">
                        <div class="text-xs font-extrabold text-white truncate">${escapeHtml(ex.name)}</div>
                        <div class="text-[10px] text-cyan-400 font-semibold">${escapeHtml(ex.category || 'Altro')}</div>
                    </div>
                    <i class="fas fa-plus-circle text-cyan-400 text-sm shrink-0"></i>
                </button>`;
        });
    } else {
        const cleanRaw = String(query || '').trim();
        const safeCustom = cleanRaw.replace(/'/g, "\\'");
        html = `
            <button type="button" onclick="selectNewRoutineExercise('${dayKey}', '${safeCustom}', true)" class="w-full text-left px-3 py-2.5 hover:bg-violet-500/15 flex justify-between items-center gap-2">
                <div>
                    <div class="text-xs font-bold text-slate-200">Usa esercizio personalizzato: <b class="text-cyan-300">"${escapeHtml(cleanRaw)}"</b></div>
                    <div class="text-[10px] text-slate-400">Non trovato nel database — aggiungi comunque</div>
                </div>
                <i class="fas fa-plus text-emerald-400"></i>
            </button>`;
    }
    resultsBox.innerHTML = html;
}

function selectNewRoutineExercise(dayKey, exName, isCustom = false) {
    let found = null;
    if (!isCustom && typeof exerciseDB !== 'undefined') {
        found = exerciseDB.find(e => e.name === exName) || null;
    }
    newRoutineDraft.selectedSearchEx = found
        ? { name: found.name, tech: found.tech, muscles: found.muscles, category: found.category }
        : { name: exName, tech: "Esercizio personalizzato.", muscles: {}, category: "Personalizzato" };

    renderNewRoutineDaysBuilder();

    setTimeout(() => {
        const repsEl = document.getElementById(`nr-add-reps-${dayKey}`);
        if (repsEl) repsEl.focus();
    }, 60);
}

function confirmAddExerciseToDraftDay(dayKey) {
    if (!newRoutineDraft.selectedSearchEx) return;
    const setsVal = (document.getElementById(`nr-add-sets-${dayKey}`)?.value || '3').trim() || '3';
    const repsVal = (document.getElementById(`nr-add-reps-${dayKey}`)?.value || '10').trim() || '10';
    const restVal = (document.getElementById(`nr-add-rest-${dayKey}`)?.value || '90').trim() || '90';

    const ex = newRoutineDraft.selectedSearchEx;
    if (!Array.isArray(newRoutineDraft.days[dayKey])) newRoutineDraft.days[dayKey] = [];

    newRoutineDraft.days[dayKey].push({
        id: 'ex-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        name: ex.name,
        defaultSets: setsVal,
        defaultReps: repsVal,
        defaultRest: restVal,
        tech: ex.tech || "Esercizio personalizzato.",
        muscles: ex.muscles || {}
    });

    newRoutineDraft.selectedSearchEx = null;
    renderNewRoutineDaysBuilder();
}

function removeExerciseFromDraftDay(dayKey, idx) {
    const list = newRoutineDraft.days[dayKey] || [];
    const target = list[idx];
    if (!target) return;
    showCustomConfirm(`Vuoi rimuovere "${target.name}" da questa giornata?`, () => {
        newRoutineDraft.days[dayKey].splice(idx, 1);
        renderNewRoutineDaysBuilder();
    });
}

function renderNewRoutineDaysBuilder() {
    const container = document.getElementById('nr-days-container');
    if (!container) return;

    let html = '';
    for (let i = 1; i <= newRoutineDraft.daysCount; i++) {
        const dk = `giorno${i}`;
        const exList = newRoutineDraft.days[dk] || [];
        const isSearching = newRoutineDraft.activeSearchDayKey === dk;
        const selectedEx = isSearching ? newRoutineDraft.selectedSearchEx : null;

        let exListHtml = '';
        if (exList.length === 0) {
            exListHtml = `<div class="text-[11px] text-slate-500 italic py-2 text-center">Nessun esercizio aggiunto. Premi <b>+</b> per cercare e inserire.</div>`;
        } else {
            exListHtml = exList.map((ex, idx) => `
                <div class="plasma-inner-box rounded-xl p-2.5 flex items-center justify-between gap-2">
                    <div class="min-w-0 flex-1">
                        <div class="flex items-center gap-1.5 mb-0.5">${getExerciseCategoryBadge(ex.name)}</div>
                        <div class="text-xs font-extrabold text-white truncate">${escapeHtml(ex.name)}</div>
                        <div class="text-[10px] text-cyan-300 font-semibold mt-0.5">${escapeHtml(ex.defaultSets)} serie × ${escapeHtml(ex.defaultReps)} reps • Rec ${escapeHtml(ex.defaultRest)}"</div>
                    </div>
                    <button type="button" onclick="removeExerciseFromDraftDay('${dk}', ${idx})" class="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 text-rose-400 hover:bg-rose-950/60 flex items-center justify-center shrink-0">
                        <i class="fas fa-times text-xs"></i>
                    </button>
                </div>
            `).join('');
        }

        let searchPanelHtml = '';
        if (isSearching) {
            if (selectedEx) {
                searchPanelHtml = `
                    <div class="mt-3 p-3.5 rounded-xl bg-slate-950/90 border border-cyan-500/45 space-y-3">
                        <div class="flex items-center justify-between gap-2">
                            <div>
                                <div class="text-[9px] font-extrabold text-cyan-400 uppercase tracking-wider">Esercizio Selezionato</div>
                                <div class="text-sm font-black text-white">${escapeHtml(selectedEx.name)}</div>
                            </div>
                            <button type="button" onclick="newRoutineDraft.selectedSearchEx=null; renderNewRoutineDaysBuilder();" class="text-xs text-slate-400 hover:text-white px-2 py-1">Cambia</button>
                        </div>

                        <div class="grid grid-cols-3 gap-2">
                            <div>
                                <label class="block text-[9px] font-bold text-cyan-400 uppercase mb-1">Serie</label>
                                <input type="number" id="nr-add-sets-${dk}" value="3" class="w-full plasma-input rounded-xl p-2 text-center font-extrabold text-sm">
                            </div>
                            <div>
                                <label class="block text-[9px] font-bold text-amber-400 uppercase mb-1">Ripetizioni</label>
                                <input type="text" id="nr-add-reps-${dk}" value="10" class="w-full plasma-input rounded-xl p-2 text-center font-extrabold text-sm">
                            </div>
                            <div>
                                <label class="block text-[9px] font-bold text-violet-400 uppercase mb-1">Recupero (s)</label>
                                <input type="number" id="nr-add-rest-${dk}" value="90" class="w-full plasma-input rounded-xl p-2 text-center font-extrabold text-sm">
                            </div>
                        </div>

                        <button type="button" onclick="confirmAddExerciseToDraftDay('${dk}')" class="w-full plasma-btn-cyan font-black py-2.5 rounded-xl text-xs uppercase tracking-wider">
                            <i class="fas fa-plus mr-1"></i> Aggiungi a Giorno ${i}
                        </button>
                    </div>
                `;
            } else {
                searchPanelHtml = `
                    <div class="mt-3 p-3 rounded-xl bg-slate-950/90 border border-violet-500/40 space-y-2">
                        <div class="relative">
                            <i class="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-cyan-400 text-xs"></i>
                            <input type="text" id="nr-search-inp-${dk}" oninput="handleNewRoutineExerciseSearch('${dk}', this.value)" placeholder="Cerca esercizio dal database..." autocomplete="off" class="w-full plasma-input rounded-xl pl-8 pr-3 py-2.5 text-xs font-semibold">
                        </div>
                        <div id="nr-search-res-${dk}" class="max-h-44 overflow-y-auto rounded-xl border border-slate-800 bg-[#070a18] divide-y divide-slate-800/80">
                            <div class="text-[11px] text-slate-500 text-center py-3">Inizia a scrivere il nome di un esercizio (es. Panca, Squat, Lat...)</div>
                        </div>
                    </div>
                `;
            }
        }

        html += `
            <div class="plasma-card rounded-2xl p-4">
                <div class="flex items-center justify-between gap-2 mb-3">
                    <div class="flex items-center gap-2">
                        <span class="w-7 h-7 rounded-lg plasma-icon-badge text-xs font-black flex items-center justify-center">${i}</span>
                        <div>
                            <div class="text-sm font-black text-white">Giorno ${i}</div>
                            <div class="text-[10px] text-slate-400">${exList.length} esercizi inseriti</div>
                        </div>
                    </div>
                    <button type="button" onclick="toggleNewRoutineDaySearch('${dk}')" class="w-9 h-9 rounded-xl ${isSearching ? 'bg-rose-600/80 text-white border border-rose-400/50' : 'plasma-btn-primary'} flex items-center justify-center shrink-0">
                        <i class="fas ${isSearching ? 'fa-times' : 'fa-plus'} text-xs"></i>
                    </button>
                </div>

                <div class="space-y-2">${exListHtml}</div>
                ${searchPanelHtml}
            </div>
        `;
    }

    container.innerHTML = html;
}

function confirmNewRoutinePage() {
    const rawName = (document.getElementById('nr-name')?.value || '').trim();
    const routineName = rawName || `Scheda ${Object.keys(allRoutines).length + 1}`;

    const newId = 'routine-' + Date.now();
    const daysObj = {};
    for (let i = 1; i <= newRoutineDraft.daysCount; i++) {
        const dk = `giorno${i}`;
        daysObj[dk] = {
            title: `Giorno ${i}`,
            desc: "Sessione di allenamento",
            exercises: (newRoutineDraft.days[dk] || []).map(ex => ({ ...ex }))
        };
    }

    allRoutines[newId] = { name: routineName, days: daysObj };
    activeRoutineId = newId;
    currentRoutine = allRoutines[newId];
    activeWorkoutDayKey = 'giorno1';

    saveAllRoutines();
    closeSubpage('subpage-new-routine');
    switchMainTab('workout');
    switchDayTab('giorno1');
}

// ==================== PAGINA DEDICATA: LE TUE SCHEDE ====================
function openRoutinesPage() {
    renderRoutinesList();
    openSubpage('subpage-routines');
}
function openRoutinesManager() { openRoutinesPage(); }
function closeRoutinesManager() { closeSubpage('subpage-routines'); }

function renderRoutinesList() {
    const lc = document.getElementById('routines-list-container');
    if (!lc) return;
    lc.innerHTML = '';

    for (const [rId, rData] of Object.entries(allRoutines)) {
        const isActive = rId === activeRoutineId;
        const dCount = Object.keys(rData.days || {}).length;
        const totalEx = Object.values(rData.days || {}).reduce((acc, d) => acc + (d.exercises || []).filter(e => !e.deletedFromRoutine && !e.isSwapSub).length, 0);

        lc.innerHTML += `
            <div onclick="switchActiveRoutine('${rId}')" class="${isActive ? 'plasma-card-cyan' : 'plasma-card'} cursor-pointer rounded-2xl p-4 flex items-center justify-between gap-3">
                <div class="min-w-0">
                    <div class="flex items-center gap-2 flex-wrap">
                        <h4 class="font-black text-white text-sm truncate">${escapeHtml(rData.name)}</h4>
                        ${isActive ? '<span class="text-[9px] font-black uppercase bg-cyan-400 text-slate-950 px-2 py-0.5 rounded-full">Attiva</span>' : ''}
                    </div>
                    <p class="text-[11px] text-slate-400 mt-1">${dCount} ${dCount === 1 ? 'giorno' : 'giorni'} • ${totalEx} esercizi</p>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                    ${Object.keys(allRoutines).length > 1 ? `<button onclick="event.stopPropagation(); deleteRoutine('${rId}')" class="w-9 h-9 rounded-xl bg-slate-950/90 border border-rose-500/35 text-rose-400 hover:bg-rose-950/60 flex items-center justify-center"><i class="fas fa-trash text-xs"></i></button>` : ''}
                </div>
            </div>`;
    }
}

function switchActiveRoutine(rId) {
    if (!allRoutines[rId]) return;
    activeRoutineId = rId;
    currentRoutine = allRoutines[rId];
    activeWorkoutDayKey = getSortedDayKeys()[0] || null;
    saveAllRoutines();
    closeSubpage('subpage-routines');

    const headerSub = document.getElementById('main-header-subtitle');
    if (headerSub) headerSub.innerText = currentRoutine.name;

    buildDaysNavigation();
    renderWorkouts();
    renderProgressioni();
    if (activeWorkoutDayKey) switchDayTab(activeWorkoutDayKey);
}

function deleteRoutine(rId) {
    const rName = allRoutines[rId]?.name || 'questa scheda';
    showCustomConfirm(`Vuoi eliminare definitivamente la scheda "${rName}"?`, () => {
        delete allRoutines[rId];
        activeRoutineId = Object.keys(allRoutines)[0];
        currentRoutine = allRoutines[activeRoutineId];
        activeWorkoutDayKey = getSortedDayKeys()[0] || null;
        saveAllRoutines();
        renderRoutinesList();
        const headerSub = document.getElementById('main-header-subtitle');
        if (headerSub) headerSub.innerText = currentRoutine.name;
        buildDaysNavigation();
        renderWorkouts();
        renderProgressioni();
        if (activeWorkoutDayKey) switchDayTab(activeWorkoutDayKey);
    });
}

// ==================== SCHEDA: BARRA GIORNI & GESTIONE ESERCIZI ====================
function buildDaysNavigation() {
    const navContainer = document.getElementById('dynamic-nav-container');
    if (!navContainer) return;
    navContainer.innerHTML = '';
    const dayKeys = getSortedDayKeys();
    if (!activeWorkoutDayKey || !dayKeys.includes(activeWorkoutDayKey)) {
        activeWorkoutDayKey = dayKeys[0] || null;
    }

    dayKeys.forEach((dKey) => {
        const isOnlyDay = dayKeys.length === 1;
        const isActive = dKey === activeWorkoutDayKey;
        navContainer.innerHTML += `
            <div class="flex items-center bg-transparent shrink-0">
                <button onclick="switchDayTab('${dKey}')" id="btn-${dKey}" class="nav-btn ${isActive ? 'active' : 'inactive'} pl-4 ${isOnlyDay ? 'pr-4' : 'pr-2'} py-1.5 rounded-xl text-xs flex items-center gap-1.5">
                    <span>${escapeHtml(currentRoutine.days[dKey].title)}</span>
                    ${!isOnlyDay ? `<span onclick="event.stopPropagation(); requestDeleteDay('${dKey}')" class="text-slate-300/75 hover:text-rose-400 p-1 rounded-full flex items-center justify-center"><i class="fas fa-times text-[10px]"></i></span>` : ''}
                </button>
            </div>`;
    });

    navContainer.innerHTML += `
        <button onclick="addNewDayToRoutine()" title="Aggiungi Giorno" class="nav-btn inactive w-8 h-8 rounded-xl text-xs shrink-0 flex items-center justify-center hover:border-cyan-400 hover:text-cyan-300">
            <i class="fas fa-plus"></i>
        </button>`;
}

function switchDayTab(dayKey) {
    activeWorkoutDayKey = dayKey;
    document.querySelectorAll('.nav-btn').forEach(btn => {
        if (btn.id && btn.id.startsWith('btn-giorno')) {
            btn.classList.remove('active');
            btn.classList.add('inactive');
        }
    });
    const activeBtn = document.getElementById(`btn-${dayKey}`);
    if (activeBtn) {
        activeBtn.classList.remove('inactive');
        activeBtn.classList.add('active');
    }
    document.querySelectorAll('.giorno-tab').forEach(g => {
        g.style.display = 'none';
        g.classList.remove('active');
    });
    const target = document.getElementById(`tab-${dayKey}`);
    if (target) {
        target.style.display = 'block';
        target.classList.add('active');
    }
}

function reopenCurrentTab() {
    const keys = getSortedDayKeys();
    if (activeWorkoutDayKey && keys.includes(activeWorkoutDayKey)) {
        switchDayTab(activeWorkoutDayKey);
    } else if (keys.length > 0) {
        switchDayTab(keys[0]);
    }
}

function addNewDayToRoutine() {
    let nextNum = 1;
    while (currentRoutine.days[`giorno${nextNum}`]) nextNum++;
    const newDayKey = `giorno${nextNum}`;
    currentRoutine.days[newDayKey] = { title: `Giorno ${nextNum}`, desc: "Sessione di allenamento", exercises: [] };
    activeWorkoutDayKey = newDayKey;
    saveAllRoutines();
    buildDaysNavigation();
    renderWorkouts();
    renderProgressioni();
    switchDayTab(newDayKey);
}

function requestDeleteDay(dk) {
    const title = currentRoutine.days[dk]?.title || 'questa giornata';
    showCustomConfirm(`Vuoi eliminare l'intera giornata "${title}" dalla scheda?`, () => {
        delete currentRoutine.days[dk];
        const newDays = {};
        let counter = 1;
        for (const oldKey of getSortedDayKeys(currentRoutine.days)) {
            const newKey = `giorno${counter}`;
            const dayData = currentRoutine.days[oldKey];
            if (dayData.title && dayData.title.startsWith("Giorno ")) dayData.title = `Giorno ${counter}`;
            newDays[newKey] = dayData;
            if (oldKey !== newKey) {
                const oldOrder = localStorage.getItem(`order-${activeRoutineId}-${oldKey}`);
                if (oldOrder) {
                    localStorage.setItem(`order-${activeRoutineId}-${newKey}`, oldOrder);
                    localStorage.removeItem(`order-${activeRoutineId}-${oldKey}`);
                }
            }
            counter++;
        }
        currentRoutine.days = newDays;
        activeWorkoutDayKey = getSortedDayKeys()[0] || null;
        saveAllRoutines();
        buildDaysNavigation();
        renderWorkouts();
        renderProgressioni();
        if (activeWorkoutDayKey) switchDayTab(activeWorkoutDayKey);
    });
}

// ==================== FILTRO DOMS (PRIORITA' INTENSITA' 1 -> INTENSITA' 2) ====================
function openDomsModal() {
    document.querySelectorAll('.doms-chk').forEach(cb => {
        cb.checked = currentDomsFilters.includes(cb.value);
    });
    const m = document.getElementById('doms-modal');
    if (m) { m.classList.remove('hidden'); m.classList.add('flex'); }
}

function closeDomsModal() {
    const m = document.getElementById('doms-modal');
    if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
}

function applyDomsFilter() {
    currentDomsFilters = Array.from(document.querySelectorAll('.doms-chk:checked')).map(cb => cb.value);
    closeDomsModal();
    renderWorkouts();
    renderProgressioni();
    reopenCurrentTab();
}

function removeDomsFilter() {
    currentDomsFilters = [];
    document.querySelectorAll('.doms-chk').forEach(cb => cb.checked = false);
    closeDomsModal();
    renderWorkouts();
    renderProgressioni();
    reopenCurrentTab();
}

function isHitByDoms(exMuscles) {
    if (!exMuscles || currentDomsFilters.length === 0) return false;
    for (const m of currentDomsFilters) {
        if ((exMuscles[m] || 0) >= 1) return true;
        if (m === 'front-calves' && (exMuscles['back-calves'] || 0) >= 1) return true;
    }
    return false;
}

function findDomsSubstitute(originalEx, dayExercises, usedNamesSet) {
    const int1Muscles = new Set();
    const int2Muscles = new Set();
    const int3Muscles = new Set();

    const injuredSet = new Set(currentDomsFilters);
    if (injuredSet.has('front-calves')) injuredSet.add('back-calves');

    dayExercises.forEach(e => {
        const mObj = getExerciseMusclesResolved(e);
        for (const [mKey, score] of Object.entries(mObj)) {
            if (injuredSet.has(mKey)) continue;
            if (score === 1) int1Muscles.add(mKey);
            else if (score === 2) int2Muscles.add(mKey);
            else if (score >= 3) int3Muscles.add(mKey);
        }
    });

    const pickFromTargetSet = (targetSet) => {
        if (targetSet.size === 0 || typeof exerciseDB === 'undefined') return null;
        const candidates = exerciseDB.filter(dbEx => {
            if (usedNamesSet.has(dbEx.name)) return false;
            if (isHitByDoms(dbEx.muscles)) return false;
            if (!dbEx.muscles) return false;
            for (const m of targetSet) {
                if ((dbEx.muscles[m] || 0) >= 1) return true;
            }
            return false;
        });

        if (candidates.length === 0) return null;
        candidates.sort((a, b) => {
            let sA = 0, sB = 0;
            targetSet.forEach(m => { sA += (a.muscles[m] || 0); sB += (b.muscles[m] || 0); });
            return sB - sA;
        });
        return candidates[0];
    };

    const subInt1 = pickFromTargetSet(int1Muscles);
    if (subInt1) return { ...subInt1, domsTier: 'Intensità 1' };

    const subInt2 = pickFromTargetSet(int2Muscles);
    if (subInt2) return { ...subInt2, domsTier: 'Intensità 2' };

    const subInt3 = pickFromTargetSet(int3Muscles);
    if (subInt3) return { ...subInt3, domsTier: 'Alternativa Sicura' };

    return {
        name: "Recupero Attivo / Mobilità",
        tech: "Tutti i distretti di oggi toccano zone affaticate: dedica questo slot a mobilità leggera o core sicuro.",
        muscles: {},
        domsTier: 'Recupero'
    };
}

// ==================== SWAP MACCHINARIO OCCUPATO ====================
function openSwapModal(dk, exId) {
    const ex = currentRoutine.days[dk]?.exercises.find(e => e.id === exId);
    if (!ex) return;
    const muscles = getExerciseMusclesResolved(ex);
    let primary = null;
    let max = 0;
    for (const [m, sc] of Object.entries(muscles)) {
        if (sc > max) { max = sc; primary = m; }
    }

    const listEl = document.getElementById('swap-list');
    if (!listEl) return;
    listEl.innerHTML = '';

    let alts = [];
    if (primary && typeof exerciseDB !== 'undefined') {
        alts = exerciseDB.filter(e => e.name !== ex.name && e.muscles && (e.muscles[primary] || 0) >= 2);
    }
    if (alts.length === 0 && typeof exerciseDB !== 'undefined') {
        const cat = getExerciseCategoryName(ex.name);
        alts = exerciseDB.filter(e => e.name !== ex.name && e.category === cat);
    }

    if (alts.length === 0) {
        listEl.innerHTML = '<p class="text-xs text-slate-400 text-center py-4">Nessuna alternativa trovata per questo esercizio personalizzato.</p>';
    } else {
        alts.forEach(alt => {
            const safeName = alt.name.replace(/'/g, "\\'");
            listEl.innerHTML += `
                <div class="plasma-inner-box p-3 rounded-xl mb-2 flex justify-between items-center gap-2">
                    <div class="min-w-0">
                        <div class="text-xs text-white font-extrabold truncate">${escapeHtml(alt.name)}</div>
                        <div class="text-[10px] text-cyan-400 font-semibold">${escapeHtml(alt.category || '')}</div>
                    </div>
                    <button onclick="confirmSwap('${dk}', '${exId}', '${safeName}')" class="plasma-btn-primary px-3 py-1.5 rounded-xl text-xs font-extrabold shrink-0">Scegli</button>
                </div>`;
        });
    }

    const m = document.getElementById('swap-modal');
    if (m) { m.classList.remove('hidden'); m.classList.add('flex'); }
}

function closeSwapModal() {
    const m = document.getElementById('swap-modal');
    if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
}

function confirmSwap(dk, exId, newName) {
    const dbEx = typeof exerciseDB !== 'undefined' ? exerciseDB.find(e => e.name === newName) : null;
    if (!dbEx) return;
    const targetDate = document.getElementById('prog-date')?.value || getTodayStr();
    const origEx = currentRoutine.days[dk].exercises.find(e => e.id === exId);
    const nEx = {
        id: 'swap-' + Date.now(),
        name: dbEx.name,
        defaultSets: origEx ? origEx.defaultSets : '3',
        defaultReps: origEx ? origEx.defaultReps : '10',
        defaultRest: origEx ? origEx.defaultRest : '90',
        tech: dbEx.tech,
        muscles: dbEx.muscles,
        isSwapSub: true,
        swapDate: targetDate
    };
    const idx = currentRoutine.days[dk].exercises.findIndex(e => e.id === exId);
    if (idx !== -1) currentRoutine.days[dk].exercises.splice(idx + 1, 0, nEx);
    else currentRoutine.days[dk].exercises.push(nEx);
    saveAllRoutines();
    renderWorkouts();
    renderProgressioni();
    switchDayTab(dk);
    closeSwapModal();
}

// ==================== AGGIUNTA / ELIMINAZIONE ESERCIZI NELLA SCHEDA ====================
function handleExerciseSearch(q) {
    const dp = document.getElementById('add-ex-dropdown');
    if (!dp) return;
    dp.innerHTML = '';
    selectedDbExercise = null;
    if (!q || q.trim().length < 2 || typeof exerciseDB === 'undefined') {
        dp.classList.add('hidden');
        return;
    }
    const res = exerciseDB.filter(ex =>
        ex.name.toLowerCase().includes(q.toLowerCase()) || (ex.category || '').toLowerCase().includes(q.toLowerCase())
    ).slice(0, 12);

    if (res.length > 0) {
        res.forEach(r => {
            const item = document.createElement('div');
            item.className = "px-3 py-2.5 border-b border-slate-800 hover:bg-violet-500/20 cursor-pointer flex justify-between items-center text-xs";
            item.innerHTML = `<span class="font-bold text-white">${escapeHtml(r.name)}</span><span class="text-[10px] text-cyan-400 font-semibold ml-2 shrink-0">${escapeHtml(r.category || '')}</span>`;
            item.onclick = () => selectExerciseFromDb(r);
            dp.appendChild(item);
        });
        dp.classList.remove('hidden');
    } else {
        dp.classList.add('hidden');
    }
}

function selectExerciseFromDb(obj) {
    const inp = document.getElementById('add-ex-name');
    if (inp) inp.value = obj.name;
    document.getElementById('add-ex-dropdown')?.classList.add('hidden');
    selectedDbExercise = obj;
}

function openAddModal(dk) {
    if (document.getElementById('add-ex-day')) document.getElementById('add-ex-day').value = dk;
    if (document.getElementById('add-ex-name')) document.getElementById('add-ex-name').value = '';
    document.getElementById('add-ex-dropdown')?.classList.add('hidden');
    if (document.getElementById('add-ex-sets')) document.getElementById('add-ex-sets').value = '3';
    if (document.getElementById('add-ex-reps')) document.getElementById('add-ex-reps').value = '10';
    if (document.getElementById('add-ex-rest')) document.getElementById('add-ex-rest').value = '90';
    selectedDbExercise = null;
    const m = document.getElementById('add-ex-modal');
    if (m) { m.classList.remove('hidden'); m.classList.add('flex'); }
}

function closeAddModal() {
    const m = document.getElementById('add-ex-modal');
    if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
}

function openLibraryModal() {
    renderLibrary();
    const m = document.getElementById('library-modal');
    if (m) { m.classList.remove('hidden'); m.classList.add('flex'); }
}

function closeLibraryModal() {
    const m = document.getElementById('library-modal');
    if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
}

function renderLibrary() {
    const container = document.getElementById('library-list-container');
    if (!container || typeof exerciseDB === 'undefined') return;
    container.innerHTML = '';
    const grouped = {};
    exerciseDB.forEach(ex => {
        const cat = ex.category || "Altri";
        if (!grouped[cat]) grouped[cat] = [];
        grouped[cat].push(ex);
    });
    for (const [cat, exList] of Object.entries(grouped)) {
        const safeCat = cat.replace(/\s+/g, '');
        let html = `<div class="plasma-card rounded-2xl overflow-hidden"><button onclick="toggleAccordion('cat-${safeCat}')" class="w-full flex justify-between items-center p-4 text-left font-extrabold text-white text-sm outline-none">${escapeHtml(cat)}<i class="fas fa-chevron-down text-cyan-400 transition-transform" id="cat-${safeCat}-icon"></i></button><div id="cat-${safeCat}" class="accordion-content bg-slate-950/60"><div class="flex flex-col">`;
        exList.forEach(ex => {
            const safeName = ex.name.replace(/'/g, "\\'");
            html += `<div onclick="selectFromLibrary('${safeName}')" class="p-3 border-t border-slate-800/80 text-xs font-semibold text-slate-200 hover:bg-violet-500/20 hover:text-white cursor-pointer pl-5">${escapeHtml(ex.name)}</div>`;
        });
        html += `</div></div></div>`;
        container.innerHTML += html;
    }
}

function selectFromLibrary(exName) {
    const ex = typeof exerciseDB !== 'undefined' ? exerciseDB.find(e => e.name === exName) : null;
    if (ex) {
        selectExerciseFromDb(ex);
        closeLibraryModal();
    }
}

function saveNewExercise() {
    const dk = document.getElementById('add-ex-day')?.value;
    const n = (document.getElementById('add-ex-name')?.value || '').trim();
    if (!dk || !n) return alert("Inserisci il nome dell'esercizio.");

    const existingIdx = currentRoutine.days[dk].exercises.findIndex(e => e.name.toLowerCase() === n.toLowerCase() && e.deletedFromRoutine);
    if (existingIdx !== -1) {
        currentRoutine.days[dk].exercises[existingIdx].deletedFromRoutine = false;
    } else {
        const dbMatch = selectedDbExercise && selectedDbExercise.name === n
            ? selectedDbExercise
            : (typeof exerciseDB !== 'undefined' ? exerciseDB.find(e => e.name.toLowerCase() === n.toLowerCase()) : null);
        const nEx = {
            id: 'custom-' + Date.now(),
            name: dbMatch ? dbMatch.name : n,
            defaultSets: document.getElementById('add-ex-sets')?.value || '3',
            defaultReps: document.getElementById('add-ex-reps')?.value || '10',
            defaultRest: document.getElementById('add-ex-rest')?.value || '90',
            tech: dbMatch ? dbMatch.tech : "Esercizio personalizzato.",
            muscles: dbMatch ? dbMatch.muscles : {}
        };
        currentRoutine.days[dk].exercises.push(nEx);
    }
    saveAllRoutines();
    closeAddModal();
    renderWorkouts();
    renderProgressioni();
    switchDayTab(dk);
}

function requestDeleteFromRoutine(dk, eId) {
    const ex = currentRoutine.days[dk]?.exercises.find(e => e.id === eId);
    const exName = ex ? ex.name : 'questo esercizio';
    showCustomConfirm(`Vuoi eliminare "${exName}" dalla scheda?`, () => {
        const i = currentRoutine.days[dk].exercises.findIndex(e => e.id === eId);
        if (i !== -1) {
            if (currentRoutine.days[dk].exercises[i].isSwapSub) currentRoutine.days[dk].exercises.splice(i, 1);
            else currentRoutine.days[dk].exercises[i].deletedFromRoutine = true;
            saveAllRoutines();
            renderWorkouts();
            renderProgressioni();
            switchDayTab(dk);
        }
    });
}

// ==================== RENDER SEZIONE SCHEDA ====================
function renderWorkouts() {
    const c = document.getElementById('workout-container');
    if (!c) return;
    c.innerHTML = '';

    const targetDate = document.getElementById('prog-date')?.value || getTodayStr();
    const headerSub = document.getElementById('main-header-subtitle');
    if (headerSub && currentRoutine) headerSub.innerText = currentRoutine.name;

    for (const key of getSortedDayKeys()) {
        const data = currentRoutine.days[key];
        const sOrder = safeParseJSON(localStorage.getItem(`order-${activeRoutineId}-${key}`), null);
        let eList = (data.exercises || []).filter(ex => {
            if (ex.deletedFromRoutine) return false;
            if (ex.isSwapSub && ex.swapDate !== targetDate) return false;
            return true;
        });

        if (Array.isArray(sOrder)) {
            eList.sort((a, b) => {
                const iA = sOrder.indexOf(a.id);
                const iB = sOrder.indexOf(b.id);
                return (iA === -1 ? 999 : iA) - (iB === -1 ? 999 : iB);
            });
        }

        const usedNames = new Set(eList.map(x => x.name));
        const displayList = [];
        eList.forEach(ex => {
            const exMuscles = getExerciseMusclesResolved(ex);
            if (currentDomsFilters.length > 0 && isHitByDoms(exMuscles)) {
                const sub = findDomsSubstitute(ex, eList, usedNames);
                usedNames.add(sub.name);
                displayList.push({
                    ...sub,
                    id: ex.id,
                    isDomsSub: true,
                    originalName: ex.name,
                    defaultSets: ex.defaultSets,
                    defaultReps: ex.defaultReps,
                    defaultRest: ex.defaultRest
                });
            } else {
                displayList.push(ex);
            }
        });

        const filterBtnClass = currentDomsFilters.length > 0
            ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-[0_0_14px_rgba(245,158,11,0.55)] font-black'
            : 'plasma-btn-ghost text-amber-400';
        const energyBtn = getQuickEnergyStatus();

        let html = `
            <div id="tab-${key}" class="giorno-tab tab-content">
                <div class="mb-4 plasma-card-cyan p-4 rounded-2xl space-y-3">
                    <div class="flex justify-between items-start gap-2">
                        <div class="min-w-0">
                            <div class="flex items-center gap-2 flex-wrap">
                                <h2 class="text-lg font-black text-white">${escapeHtml(data.title)}</h2>
                                <span class="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-400/35">${displayList.length} Esercizi</span>
                            </div>
                            ${currentDomsFilters.length > 0 ? `<p class="text-[10px] text-amber-300 font-bold mt-1"><i class="fas fa-filter mr-1"></i>Filtro DOMS attivo (${currentDomsFilters.length} zone protette)</p>` : `<p class="text-[11px] text-slate-400 mt-0.5">${escapeHtml(data.desc || 'Sessione di allenamento')}</p>`}
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0">
                            <button onclick="openPreWorkoutAdvisorModal()" title="Indicatore Energia" class="${energyBtn.btnClass} rounded-xl w-9 h-9 flex items-center justify-center transition-all hover:scale-105">
                                <i class="fas fa-bolt text-xs"></i>
                            </button>
                            <button onclick="openDomsModal()" title="Filtro Muscoli Affaticati" class="${filterBtnClass} rounded-xl w-9 h-9 flex items-center justify-center transition-all">
                                <i class="fas fa-filter text-xs"></i>
                            </button>
                            <button onclick="openAddModal('${key}')" title="Aggiungi Esercizio" class="plasma-btn-primary rounded-xl w-9 h-9 flex items-center justify-center">
                                <i class="fas fa-plus text-xs"></i>
                            </button>
                        </div>
                    </div>

                    <button onclick="openWarmupModal('${key}')" class="w-full bg-gradient-to-r from-orange-600/25 via-fuchsia-600/20 to-violet-600/25 hover:from-orange-600/35 hover:to-violet-600/35 text-orange-300 border border-orange-400/40 px-3.5 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all">
                        <i class="fas fa-fire-alt"></i> Smart Warm-up & Avvicinamento Carico
                    </button>
                </div>

                <div class="space-y-3.5" id="list-${key}">`;

        if (displayList.length === 0) {
            html += `<div class="text-center text-xs text-slate-400 py-10 plasma-card rounded-2xl border-dashed">Nessun esercizio in questa giornata. Premi il tasto <b class="text-cyan-400">+</b> nel riquadro qui sopra per cercarne e aggiungerne uno.</div>`;
        } else {
            displayList.forEach(ex => {
                let badge = getExerciseCategoryBadge(ex.name);
                if (ex.isDomsSub) {
                    badge += `<span class="bg-amber-500/20 border border-amber-400/50 text-amber-300 text-[9px] font-extrabold px-2 py-0.5 rounded-full">DOMS (${escapeHtml(ex.domsTier || 'Sost.')})</span>`;
                } else if (ex.isSwapSub) {
                    badge += `<span class="bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 text-[9px] font-extrabold px-2 py-0.5 rounded-full">SOSTITUTO OGGI</span>`;
                }

                const primaryMuscles = getPrimaryMusclesText(ex);
                const isSub = ex.isDomsSub || ex.isSwapSub;
                const cardClass = isSub ? 'plasma-card-magenta' : 'plasma-card';
                const curSets = localStorage.getItem(`${ex.id}-sets`) || ex.defaultSets || '3';
                const curReps = localStorage.getItem(`${ex.id}-reps`) || ex.defaultReps || '10';
                const curRest = localStorage.getItem(`${ex.id}-rest`) || ex.defaultRest || '90';

                html += `
                    <div class="${cardClass} rounded-2xl overflow-hidden flex flex-col draggable-item" data-id="${ex.id}">
                        <div class="flex items-stretch p-3.5 pb-2.5">
                            <div class="drag-handle pr-3 flex items-center justify-center cursor-grab text-slate-500 hover:text-cyan-400"><i class="fas fa-grip-vertical text-base"></i></div>
                            <div class="flex-1 cursor-pointer min-w-0" onclick="toggleAccordion('${ex.id}-acc')">
                                <div class="flex flex-wrap items-center gap-1.5 mb-1">${badge}</div>
                                <h3 class="font-black text-white text-sm leading-snug">${escapeHtml(ex.name)}</h3>
                                ${primaryMuscles ? `<div class="text-[10px] text-slate-400 mt-0.5 truncate"><i class="fas fa-bullseye text-violet-400 mr-1"></i>${escapeHtml(primaryMuscles)}</div>` : ''}
                            </div>
                            <div class="flex items-center gap-1.5 pl-2 shrink-0">
                                ${!isSub ? `<button onclick="event.stopPropagation(); openSwapModal('${key}', '${ex.id}')" title="Macchinario occupato — cambia esercizio" class="w-8 h-8 rounded-xl plasma-btn-ghost text-cyan-400 flex items-center justify-center"><i class="fas fa-exchange-alt text-xs"></i></button>` : ''}
                                <button onclick="event.stopPropagation(); requestDeleteFromRoutine('${key}', '${ex.id}')" title="Elimina esercizio" class="w-8 h-8 rounded-xl plasma-btn-ghost text-rose-400 flex items-center justify-center"><i class="fas fa-times text-xs"></i></button>
                                <button onclick="toggleAccordion('${ex.id}-acc')" class="w-8 h-8 flex items-center justify-center rounded-xl plasma-btn-ghost text-slate-300"><i class="fas fa-chevron-down text-xs transition-transform" id="${ex.id}-acc-icon"></i></button>
                            </div>
                        </div>

                        <div id="${ex.id}-acc" class="accordion-content px-3.5">
                            <div class="p-3 my-1 plasma-inner-box rounded-xl text-xs text-slate-300">
                                ${ex.isDomsSub ? `<span class="text-amber-400 font-bold block mb-1">Sostituisce oggi: ${escapeHtml(ex.originalName)}</span>` : ''}
                                <span class="text-emerald-400 font-extrabold uppercase text-[10px] tracking-wider block mb-0.5"><i class="fas fa-check-circle mr-1"></i>Tecnica & Focus:</span>${escapeHtml(ex.tech || 'Esecuzione controllata.')}
                            </div>
                        </div>

                        <div class="grid grid-cols-2 gap-2.5 px-3.5 pb-3.5 pt-1">
                            <div class="plasma-inner-box p-2.5 rounded-xl flex justify-between items-center">
                                <div>
                                    <div class="text-[9px] font-extrabold text-cyan-400 uppercase tracking-wider">Serie × Rip</div>
                                    <div class="flex items-center gap-1.5 mt-0.5">
                                        <span id="${ex.id}-sr-display" class="font-black text-white text-base">${escapeHtml(curSets)}×${escapeHtml(curReps)}</span>
                                        <input type="text" id="${ex.id}-sr-input" class="editable-input hidden text-sm" value="${escapeHtml(curSets)}x${escapeHtml(curReps)}" onblur="saveSR('${ex.id}')" onkeypress="handleEnter(event, this)">
                                    </div>
                                </div>
                                <button onclick="editSR('${ex.id}')" class="w-7 h-7 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-cyan-400 flex items-center justify-center"><i class="fas fa-pen text-[10px]"></i></button>
                            </div>

                            <div class="plasma-inner-box p-2.5 rounded-xl flex justify-between items-center">
                                <div>
                                    <div class="text-[9px] font-extrabold text-amber-400 uppercase tracking-wider">Recupero</div>
                                    <div class="flex items-center gap-1.5 mt-0.5">
                                        <span id="${ex.id}-rest-display" class="font-black text-white text-base">${escapeHtml(curRest)}"</span>
                                        <input type="text" id="${ex.id}-rest-input" class="editable-input hidden text-sm" value="${escapeHtml(curRest)}" onblur="saveRest('${ex.id}')" onkeypress="handleEnter(event, this)">
                                    </div>
                                </div>
                                <button onclick="editRest('${ex.id}')" class="w-7 h-7 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-amber-400 flex items-center justify-center"><i class="fas fa-pen text-[10px]"></i></button>
                            </div>
                        </div>
                    </div>`;
            });
        }
        html += `</div></div>`;
        c.innerHTML += html;
    }

    if (typeof Sortable !== 'undefined') {
        getSortedDayKeys().forEach(k => {
            const l = document.getElementById(`list-${k}`);
            if (l) {
                new Sortable(l, {
                    handle: '.drag-handle',
                    animation: 150,
                    ghostClass: 'sortable-ghost',
                    onEnd: function () {
                        const nO = Array.from(l.querySelectorAll('.draggable-item')).map(i => i.getAttribute('data-id'));
                        localStorage.setItem(`order-${activeRoutineId}-${k}`, JSON.stringify(nO));
                        renderProgressioni();
                    }
                });
            }
        });
    }
}

function editSR(id) {
    document.getElementById(`${id}-sr-display`)?.classList.add('hidden');
    const i = document.getElementById(`${id}-sr-input`);
    if (i) { i.classList.remove('hidden'); i.focus(); }
}

function saveSR(id) {
    const inp = document.getElementById(`${id}-sr-input`);
    if (!inp) return;
    const raw = inp.value.replace('×', 'x');
    const parts = raw.split('x');
    const s = (parts[0] || '3').trim();
    const r = (parts[1] || '10').trim();
    localStorage.setItem(`${id}-sets`, s);
    localStorage.setItem(`${id}-reps`, r);
    const disp = document.getElementById(`${id}-sr-display`);
    if (disp) { disp.innerText = `${s}×${r}`; disp.classList.remove('hidden'); }
    inp.classList.add('hidden');
    renderProgressioni();
}

function editRest(id) {
    document.getElementById(`${id}-rest-display`)?.classList.add('hidden');
    const i = document.getElementById(`${id}-rest-input`);
    if (i) { i.classList.remove('hidden'); i.focus(); }
}

function saveRest(id) {
    const inp = document.getElementById(`${id}-rest-input`);
    if (!inp) return;
    const v = inp.value.replace('"', '').trim() || '90';
    localStorage.setItem(`${id}-rest`, v);
    const disp = document.getElementById(`${id}-rest-display`);
    if (disp) { disp.innerText = v + '"'; disp.classList.remove('hidden'); }
    inp.classList.add('hidden');
}

function handleEnter(e, el) { if (e.key === 'Enter') el.blur(); }

// ==================== SEZIONE PROGRESSI (+ MODALITA' CEDIMENTO & GRAFICI) ====================
function filterProgressioniList() {
    const inp = document.getElementById('prog-search-input');
    const clearBtn = document.getElementById('prog-search-clear');
    progSearchQuery = (inp ? inp.value : '').trim().toLowerCase();
    if (clearBtn) {
        if (progSearchQuery.length > 0) clearBtn.classList.remove('hidden');
        else clearBtn.classList.add('hidden');
    }
    renderProgressioni();
}

function clearProgSearch() {
    const inp = document.getElementById('prog-search-input');
    if (inp) inp.value = '';
    progSearchQuery = '';
    document.getElementById('prog-search-clear')?.classList.add('hidden');
    renderProgressioni();
}

function scrollToProgDay(dayKey) {
    if (progSearchQuery) {
        clearProgSearch();
    }
    const targetEl = document.getElementById(`prog-section-${dayKey}`);
    if (!targetEl) return;
    document.querySelectorAll('.jump-pill').forEach(btn => {
        btn.className = "jump-pill px-3.5 py-1.5 rounded-xl text-xs font-bold plasma-btn-ghost flex items-center gap-1.5";
    });
    const activePill = document.getElementById(`jump-pill-${dayKey}`);
    if (activePill) {
        activePill.className = "jump-pill px-3.5 py-1.5 rounded-xl text-xs font-black plasma-btn-primary flex items-center gap-1.5";
    }
    const yOffset = -175;
    const y = targetEl.getBoundingClientRect().top + window.pageYOffset + yOffset;
    window.scrollTo({ top: y, behavior: 'smooth' });
}

function setEffort(exId, level) {
    const hiddenEl = document.getElementById(`inp-effort-${exId}`);
    if (hiddenEl) hiddenEl.value = level;

    const labelEl = document.getElementById(`effort-label-${exId}`);
    if (labelEl) {
        if (level === 'easy') {
            labelEl.innerText = 'LEGGERO';
            labelEl.className = 'text-[8px] font-black uppercase mb-0.5 tracking-wider text-emerald-400';
        } else if (level === 'hard') {
            labelEl.innerText = 'PESANTE';
            labelEl.className = 'text-[8px] font-black uppercase mb-0.5 tracking-wider text-rose-400';
        } else {
            labelEl.innerText = 'NORMALE';
            labelEl.className = 'text-[8px] font-black uppercase mb-0.5 tracking-wider text-amber-400';
        }
    }

    ['easy', 'normal', 'hard'].forEach(l => {
        const btn = document.getElementById(`eff-${l.substring(0, 4)}-${exId}`);
        if (!btn) return;
        if (l === level) {
            btn.classList.remove('opacity-40', 'scale-90');
            btn.classList.add('opacity-100', 'scale-110', 'bg-slate-800', 'shadow');
        } else {
            btn.classList.remove('opacity-100', 'scale-110', 'bg-slate-800', 'shadow');
            btn.classList.add('opacity-40', 'scale-90');
        }
    });
}

// --- GESTIONE MODALITA' CEDIMENTO (SERIE PER SERIE) ---
function setProgInputMode(exId, mode) {
    progInputModes[exId] = mode;

    const stdBox = document.getElementById(`prog-std-box-${exId}`);
    const failBox = document.getElementById(`prog-fail-box-${exId}`);
    const btnStd = document.getElementById(`pmode-std-${exId}`);
    const btnFail = document.getElementById(`pmode-fail-${exId}`);

    if (mode === 'failure') {
        if (stdBox) stdBox.classList.add('hidden');
        if (failBox) failBox.classList.remove('hidden');
        if (btnStd) btnStd.className = "py-1.5 rounded-lg text-[10px] font-bold text-slate-400 hover:text-white transition-all";
        if (btnFail) btnFail.className = "py-1.5 rounded-lg text-[10px] font-black bg-gradient-to-r from-orange-500 to-fuchsia-600 text-white shadow transition-all";

        // Se l'utente aveva già scritto un carico in modalità standard, lo porta nella Serie 1
        const stdWeight = (document.getElementById(`inp-weight-${exId}`)?.value || '').trim();
        const firstFailW = document.querySelector(`#failure-rows-${exId} .fail-weight-inp`);
        if (stdWeight && firstFailW && !firstFailW.value) {
            firstFailW.value = stdWeight;
            updateFailureWeightPlaceholders(exId);
        }
    } else {
        if (stdBox) stdBox.classList.remove('hidden');
        if (failBox) failBox.classList.add('hidden');
        if (btnStd) btnStd.className = "py-1.5 rounded-lg text-[10px] font-black plasma-btn-primary transition-all";
        if (btnFail) btnFail.className = "py-1.5 rounded-lg text-[10px] font-bold text-slate-400 hover:text-white transition-all";
    }
}

function buildFailureRowHtml(exId, setNum, defaultWeightPlaceholder = '') {
    const ph = setNum === 1 ? 'Kg' : (defaultWeightPlaceholder ? `= ${defaultWeightPlaceholder}` : '= S1');
    return `
        <div class="failure-set-row grid grid-cols-12 gap-2 items-center">
            <div class="col-span-2 text-center">
                <span class="fail-set-badge inline-flex items-center justify-center w-full py-2 rounded-lg bg-slate-950 border border-orange-500/35 text-[10px] font-black text-orange-300">S${setNum}</span>
            </div>
            <div class="col-span-4">
                <input type="number" min="1" placeholder="Reps" class="fail-reps-inp prog-empty-input w-full rounded-xl py-2 px-2 text-white font-black text-sm text-center outline-none">
            </div>
            <div class="col-span-4">
                <input type="number" step="0.5" placeholder="${escapeHtml(ph)}" oninput="updateFailureWeightPlaceholders('${exId}')" class="fail-weight-inp prog-empty-input w-full rounded-xl py-2 px-2 text-white font-black text-sm text-center outline-none">
            </div>
            <div class="col-span-2 flex justify-center">
                <button type="button" onclick="removeFailureSetRow('${exId}', this)" title="Rimuovi serie" class="w-8 h-8 rounded-lg bg-slate-950/90 border border-slate-800 text-slate-500 hover:text-rose-400 hover:border-rose-500/40 flex items-center justify-center transition-colors">
                    <i class="fas fa-times text-[10px]"></i>
                </button>
            </div>
        </div>
    `;
}

function addFailureSetRow(exId) {
    const container = document.getElementById(`failure-rows-${exId}`);
    if (!container) return;
    const rows = container.querySelectorAll('.failure-set-row');
    const nextNum = rows.length + 1;

    // Recupera l'ultimo peso inserito per mostrarlo nel placeholder
    let lastW = '';
    rows.forEach(r => {
        const val = (r.querySelector('.fail-weight-inp')?.value || '').trim();
        if (val !== '') lastW = val;
    });

    container.insertAdjacentHTML('beforeend', buildFailureRowHtml(exId, nextNum, lastW));
    const newRow = container.lastElementChild;
    const repsInp = newRow?.querySelector('.fail-reps-inp');
    if (repsInp) repsInp.focus();
}

function removeFailureSetRow(exId, btnEl) {
    const container = document.getElementById(`failure-rows-${exId}`);
    if (!container) return;
    const rows = container.querySelectorAll('.failure-set-row');
    if (rows.length <= 1) return;
    btnEl.closest('.failure-set-row')?.remove();
    renumberFailureRows(exId);
    updateFailureWeightPlaceholders(exId);
}

function renumberFailureRows(exId) {
    const container = document.getElementById(`failure-rows-${exId}`);
    if (!container) return;
    container.querySelectorAll('.failure-set-row').forEach((row, idx) => {
        const badge = row.querySelector('.fail-set-badge');
        if (badge) badge.innerText = `S${idx + 1}`;
    });
}

function updateFailureWeightPlaceholders(exId) {
    const container = document.getElementById(`failure-rows-${exId}`);
    if (!container) return;
    let lastW = '';
    container.querySelectorAll('.failure-set-row').forEach((row, idx) => {
        const inp = row.querySelector('.fail-weight-inp');
        if (!inp) return;
        const val = (inp.value || '').trim();
        if (val !== '') {
            lastW = val;
        }
        if (idx === 0) {
            inp.placeholder = 'Kg';
        } else {
            inp.placeholder = lastW !== '' ? `= ${lastW}` : '= S1';
        }
    });
}

function applySuggestedWeight(exId, suggestedW) {
    if (!suggestedW) return;
    const mode = progInputModes[exId] || 'standard';
    if (mode === 'failure') {
        const firstFailW = document.querySelector(`#failure-rows-${exId} .fail-weight-inp`);
        if (firstFailW) {
            firstFailW.value = suggestedW;
            updateFailureWeightPlaceholders(exId);
        }
    } else {
        const stdEl = document.getElementById(`inp-weight-${exId}`);
        if (stdEl) stdEl.value = suggestedW;
    }
}

function renderProgressioni() {
    const progEnergyBtn = document.getElementById('prog-energy-btn');
    if (progEnergyBtn) {
        progEnergyBtn.className = `${getQuickEnergyStatus().btnClass} rounded-xl w-10 h-10 flex items-center justify-center transition-all hover:scale-105 shrink-0`;
    }

    const c = document.getElementById('prog-list');
    if (!c) return;
    c.innerHTML = '';

    const jumpBar = document.getElementById('prog-days-jump-bar');
    if (jumpBar) jumpBar.innerHTML = '';

    const targetDate = document.getElementById('prog-date')?.value || getTodayStr();
    let firstRenderedDay = null;

    for (const dk of getSortedDayKeys()) {
        const data = currentRoutine.days[dk];
        const sO = safeParseJSON(localStorage.getItem(`order-${activeRoutineId}-${dk}`), null);
        let eList = (data.exercises || []).filter(ex => {
            if (ex.isSwapSub && ex.swapDate !== targetDate) return false;
            return true;
        });
        if (Array.isArray(sO)) {
            eList.sort((a, b) => {
                const iA = sO.indexOf(a.id);
                const iB = sO.indexOf(b.id);
                return (iA === -1 ? 999 : iA) - (iB === -1 ? 999 : iB);
            });
        }

        const usedNames = new Set(eList.map(x => x.name));
        const displayList = [];
        eList.forEach(ex => {
            const exMuscles = getExerciseMusclesResolved(ex);
            if (currentDomsFilters.length > 0 && isHitByDoms(exMuscles)) {
                const sub = findDomsSubstitute(ex, eList, usedNames);
                usedNames.add(sub.name);
                displayList.push({
                    ...sub,
                    id: ex.id,
                    isDomsSub: true,
                    originalName: ex.name,
                    deletedFromRoutine: ex.deletedFromRoutine,
                    defaultSets: ex.defaultSets,
                    defaultReps: ex.defaultReps
                });
            } else {
                displayList.push(ex);
            }
        });

        if (typeof exerciseDB !== 'undefined') {
            exerciseDB.forEach(dbEx => {
                const hk = getHistKey(dbEx.name);
                const hist = safeParseJSON(localStorage.getItem(hk), []);
                const logsForDate = hist.filter(h => h.date === targetDate && h.isSubstitute);
                if (logsForDate.length > 0 && !displayList.some(e => e.name === dbEx.name)) {
                    displayList.push({ ...dbEx, id: 'hist-sub-' + hk, isPastSub: true });
                }
            });
        }

        const activeNames = displayList.filter(e => !e.deletedFromRoutine && !e.isPastSub).map(e => e.name);
        let vE = displayList.filter(ex => {
            const h = safeParseJSON(localStorage.getItem(getHistKey(ex.name)), []);
            if (!ex.deletedFromRoutine || ex.isPastSub) return true;
            return h.length > 0 && !activeNames.includes(ex.name);
        });

        if (progSearchQuery) {
            vE = vE.filter(ex =>
                ex.name.toLowerCase().includes(progSearchQuery) ||
                getExerciseCategoryName(ex.name).toLowerCase().includes(progSearchQuery)
            );
        }

        if (vE.length === 0) continue;
        if (!firstRenderedDay) firstRenderedDay = dk;

        if (jumpBar) {
            const isFirst = (dk === firstRenderedDay);
            jumpBar.innerHTML += `
                <button id="jump-pill-${dk}" onclick="scrollToProgDay('${dk}')" class="jump-pill px-3.5 py-1.5 rounded-xl text-xs ${isFirst ? 'font-black plasma-btn-primary' : 'font-bold plasma-btn-ghost'} flex items-center gap-1.5">
                    <i class="fas fa-bolt text-[10px] ${isFirst ? 'text-amber-300' : 'text-cyan-400'}"></i> ${escapeHtml(data.title)}
                </button>`;
        }

        let dHtml = `
            <div id="prog-section-${dk}" class="mb-8 scroll-mt-44">
                <div class="flex items-center justify-between plasma-inner-box px-3.5 py-2.5 rounded-xl border-violet-500/30 mb-3.5">
                    <span class="text-xs font-black text-cyan-300 uppercase tracking-wider flex items-center gap-2"><i class="fas fa-layer-group text-violet-400"></i> ${escapeHtml(data.title)}</span>
                    <span class="text-[10px] font-bold text-slate-400">${vE.length} esercizi</span>
                </div>
                <div class="space-y-4">`;

        vE.forEach(ex => {
            const hk = getHistKey(ex.name);
            const h = safeParseJSON(localStorage.getItem(hk), []);
            let hH = '';
            let increaseBadgeHtml = '';

            if (h.length > 0) {
                const lastLog = h[0];
                if (lastLog.effort === 'easy') {
                    const oldW = getLogMaxWeight(lastLog);
                    let suggestedW = oldW;
                    if (oldW > 0) {
                        if (oldW <= 25) suggestedW += 1;
                        else if (oldW <= 50) suggestedW += 2;
                        else suggestedW += 2.5;
                    }
                    increaseBadgeHtml = `
                        <button type="button" onclick="applySuggestedWeight('${ex.id}', '${suggestedW || ''}')" class="w-full mb-2.5 py-1.5 px-3 rounded-xl plasma-increase-badge text-[10px] font-black uppercase tracking-wider flex items-center justify-between">
                            <span><i class="fas fa-arrow-up mr-1.5"></i>AUMENTA PESO — Sforzo leggero 🟢</span>
                            ${suggestedW > 0 ? `<span class="bg-slate-950/25 px-2 py-0.5 rounded-lg">Prova ${suggestedW} kg</span>` : ''}
                        </button>`;
                }

                h.forEach((l, i) => {
                    let effortDot = '🟡';
                    if (l.effort === 'easy') effortDot = '🟢';
                    else if (l.effort === 'hard') effortDot = '🔴';

                    let logSummaryHtml = '';
                    if (isFailureLog(l)) {
                        const varW = hasVariableSetWeights(l.setDetails);
                        if (varW) {
                            const chips = l.setDetails.map(sd =>
                                `<span class="bg-slate-900/90 border border-orange-500/30 px-1.5 py-0.5 rounded text-[10px] font-bold text-slate-200">${escapeHtml(sd.reps)}×<b class="text-cyan-300">${escapeHtml(sd.weight)}kg</b></span>`
                            ).join(' ');
                            logSummaryHtml = `
                                <div class="flex flex-col items-end gap-1">
                                    <div class="flex items-center gap-1">
                                        <span class="bg-orange-500/20 text-orange-300 border border-orange-400/40 px-1.5 py-0.5 rounded-md text-[9px] font-black uppercase">🔥 Cedimento (${l.setDetails.length}s)</span>
                                        <span class="text-[11px]">${effortDot}</span>
                                    </div>
                                    <div class="flex flex-wrap justify-end gap-1">${chips}</div>
                                </div>`;
                        } else {
                            const repsSeq = l.setDetails.map(sd => sd.reps).join(' • ');
                            const singleW = l.setDetails[0].weight;
                            logSummaryHtml = `
                                <div class="flex items-center flex-wrap justify-end gap-1">
                                    <span class="bg-orange-500/20 text-orange-300 border border-orange-400/40 px-1.5 py-0.5 rounded-md font-extrabold text-[10px]">🔥 ${escapeHtml(repsSeq)}</span>
                                    <span class="font-black text-cyan-300 text-sm">${escapeHtml(singleW)} kg</span>
                                    <span class="text-[11px]">${effortDot}</span>
                                </div>`;
                        }
                    } else {
                        logSummaryHtml = `
                            <div class="flex items-center">
                                <span class="bg-violet-500/15 text-violet-200 border border-violet-400/30 px-1.5 py-0.5 rounded-md font-bold mr-1.5">${escapeHtml(l.sets)}×${escapeHtml(l.reps)}</span>
                                <span class="font-black text-cyan-300 text-sm">${escapeHtml(l.weight)} kg</span>
                                <span class="text-[11px] ml-1.5">${effortDot}</span>
                            </div>`;
                    }

                    hH += `
                        <div class="flex justify-between items-center text-xs border-b border-slate-800/80 py-2 last:border-none last:pb-0 w-full">
                            <div class="flex-1 min-w-0">
                                <div class="flex justify-between items-center gap-2 pr-2">
                                    <span class="text-slate-400 font-semibold shrink-0">${formatDate(l.date)}</span>
                                    ${logSummaryHtml}
                                </div>
                                ${l.note ? `<div class="text-[11px] text-slate-400 italic mt-1"><i class="far fa-comment-dots text-cyan-400 mr-1"></i>${escapeHtml(l.note)}</div>` : ''}
                            </div>
                            <button onclick="deleteLog('${hk}', ${i})" title="Elimina serie" class="text-slate-500 hover:text-rose-400 p-1.5 ml-1 shrink-0"><i class="fas fa-times"></i></button>
                        </div>`;
                });
            } else {
                hH = `<div class="text-xs text-slate-500 text-center py-2">Nessuna serie registrata finora.</div>`;
            }

            let badgeHtml = (ex.isDomsSub || ex.isPastSub || ex.isSwapSub)
                ? `<span class="text-[9px] bg-amber-500 text-slate-950 font-black px-2 py-0.5 rounded-full">SOSTITUTIVO</span>`
                : '';
            if (ex.deletedFromRoutine && !ex.isPastSub && !ex.isDomsSub && !ex.isSwapSub) {
                badgeHtml = `<span class="text-[9px] bg-rose-950/70 text-rose-300 border border-rose-500/35 px-2 py-0.5 rounded-full font-bold">ARCHIVIATO</span>`;
            }

            const targetSets = localStorage.getItem(`${ex.id}-sets`) || ex.defaultSets || '';
            const targetReps = localStorage.getItem(`${ex.id}-reps`) || ex.defaultReps || '';
            const targetHint = (targetSets && targetReps)
                ? `<span class="text-[10px] font-bold text-cyan-300 bg-slate-950 px-2 py-0.5 rounded-md border border-cyan-500/30 shrink-0">Target: ${escapeHtml(targetSets)}×${escapeHtml(targetReps)}</span>`
                : '';

            const curMode = progInputModes[ex.id] || 'standard';
            const isFailureMode = curMode === 'failure';
            const initFailRowsCount = Math.max(2, Math.min(6, parseInt(targetSets, 10) || 3));
            let initFailRowsHtml = '';
            for (let rIdx = 1; rIdx <= initFailRowsCount; rIdx++) {
                initFailRowsHtml += buildFailureRowHtml(ex.id, rIdx);
            }

            dHtml += `
                <div class="${ex.isDomsSub || ex.isPastSub || ex.isSwapSub ? 'plasma-card-magenta' : 'plasma-card'} rounded-2xl p-3.5 ${ex.deletedFromRoutine && !ex.isPastSub ? 'opacity-80' : ''}">
                    ${increaseBadgeHtml}

                    <div class="plasma-inner-box rounded-xl p-3.5 border-violet-500/25 mb-3">
                        <div class="flex justify-between items-start gap-2 mb-3 border-b border-slate-800 pb-2.5">
                            <div class="min-w-0">
                                <div class="flex flex-wrap items-center gap-1.5 mb-1">${getExerciseCategoryBadge(ex.name)}${badgeHtml}</div>
                                <h4 class="font-black text-white text-sm leading-snug">${escapeHtml(ex.name)}</h4>
                            </div>
                            ${targetHint}
                        </div>

                        <!-- SELETTORE MODALITA': STANDARD vs CEDIMENTO -->
                        <div class="grid grid-cols-2 gap-1 bg-slate-950/90 p-1 rounded-xl border border-slate-800/90 mb-3">
                            <button type="button" id="pmode-std-${ex.id}" onclick="setProgInputMode('${ex.id}', 'standard')" class="${!isFailureMode ? 'py-1.5 rounded-lg text-[10px] font-black plasma-btn-primary transition-all' : 'py-1.5 rounded-lg text-[10px] font-bold text-slate-400 hover:text-white transition-all'}">
                                <i class="fas fa-sliders-h mr-1"></i>Standard
                            </button>
                            <button type="button" id="pmode-fail-${ex.id}" onclick="setProgInputMode('${ex.id}', 'failure')" class="${isFailureMode ? 'py-1.5 rounded-lg text-[10px] font-black bg-gradient-to-r from-orange-500 to-fuchsia-600 text-white shadow transition-all' : 'py-1.5 rounded-lg text-[10px] font-bold text-slate-400 hover:text-white transition-all'}">
                                <i class="fas fa-fire mr-1"></i>A Cedimento
                            </button>
                        </div>

                        <!-- INPUT MODALITA' STANDARD -->
                        <div id="prog-std-box-${ex.id}" class="${isFailureMode ? 'hidden' : ''} grid grid-cols-3 gap-2.5 mb-3">
                            <div class="text-center">
                                <label class="text-[9px] font-extrabold text-cyan-400 uppercase mb-1 block">Serie</label>
                                <input type="number" id="inp-sets-${ex.id}" class="prog-empty-input w-full rounded-xl p-2 text-white font-black text-base text-center outline-none">
                            </div>
                            <div class="text-center">
                                <label class="text-[9px] font-extrabold text-amber-400 uppercase mb-1 block">Reps</label>
                                <input type="number" id="inp-reps-${ex.id}" class="prog-empty-input w-full rounded-xl p-2 text-white font-black text-base text-center outline-none">
                            </div>
                            <div class="text-center">
                                <label class="text-[9px] font-extrabold text-emerald-400 uppercase mb-1 block">Carico (Kg)</label>
                                <input type="number" step="0.5" id="inp-weight-${ex.id}" class="prog-empty-input w-full rounded-xl p-2 text-white font-black text-base text-center outline-none">
                            </div>
                        </div>

                        <!-- INPUT MODALITA' A CEDIMENTO (SERIE PER SERIE) -->
                        <div id="prog-fail-box-${ex.id}" class="${isFailureMode ? '' : 'hidden'} mb-3 space-y-2">
                            <div class="grid grid-cols-12 gap-2 text-center text-[9px] font-extrabold uppercase tracking-wider px-0.5">
                                <div class="col-span-2 text-orange-400">Serie</div>
                                <div class="col-span-4 text-amber-400">Reps fatte</div>
                                <div class="col-span-4 text-emerald-400">Carico (Kg)</div>
                                <div class="col-span-2 text-slate-500"></div>
                            </div>
                            <div id="failure-rows-${ex.id}" class="space-y-2">
                                ${initFailRowsHtml}
                            </div>
                            <div class="flex items-center justify-between gap-2 pt-1">
                                <span class="text-[9px] text-slate-400 italic">Carico vuoto = uguale alla serie prec.</span>
                                <button type="button" onclick="addFailureSetRow('${ex.id}')" class="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-orange-500/40 text-orange-300 text-[10px] font-extrabold flex items-center gap-1 shrink-0">
                                    <i class="fas fa-plus text-[9px]"></i> Serie
                                </button>
                            </div>
                        </div>

                        <div class="flex items-end gap-1.5">
                            <button onclick="toggleNote('note-${ex.id}')" title="Aggiungi Nota" class="plasma-btn-ghost rounded-xl w-10 h-10 flex items-center justify-center shrink-0"><i class="fas fa-comment-medical text-cyan-400"></i></button>

                            <div class="flex flex-col items-center shrink-0">
                                <div id="effort-label-${ex.id}" class="text-[8px] font-black text-amber-400 uppercase mb-0.5 tracking-wider">NORMALE</div>
                                <div class="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 h-10">
                                    <button type="button" onclick="setEffort('${ex.id}', 'easy')" id="eff-easy-${ex.id}" title="Leggero" class="w-8 h-8 rounded-lg text-sm opacity-40 hover:opacity-100 transition-all scale-90">🟢</button>
                                    <button type="button" onclick="setEffort('${ex.id}', 'normal')" id="eff-norm-${ex.id}" title="Normale" class="w-8 h-8 rounded-lg text-sm opacity-100 bg-slate-800 shadow transition-all scale-110">🟡</button>
                                    <button type="button" onclick="setEffort('${ex.id}', 'hard')" id="eff-hard-${ex.id}" title="Pesante" class="w-8 h-8 rounded-lg text-sm opacity-40 hover:opacity-100 transition-all scale-90">🔴</button>
                                    <input type="hidden" id="inp-effort-${ex.id}" value="normal">
                                </div>
                            </div>

                            <button onclick="saveProgression('${ex.id}', '${hk}', ${ex.isDomsSub || ex.isPastSub || ex.isSwapSub || false})" id="btn-save-${ex.id}" class="flex-1 plasma-btn-primary font-black rounded-xl h-10 text-xs flex items-center justify-center gap-1.5">
                                <i class="fas fa-plus-circle"></i> Salva
                            </button>
                        </div>

                        <input type="text" id="note-${ex.id}" placeholder="Aggiungi una nota tecnica sulla serie..." class="w-full plasma-input rounded-xl p-2.5 text-xs hidden mt-2.5">
                    </div>

                    <div class="px-0.5 mt-3">
                        <div class="flex justify-between items-center mb-1.5">
                            <span class="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider"><i class="fas fa-history mr-1 text-violet-400"></i>Storico Registrazioni</span>
                            <button onclick="requestDeleteHistory('${hk}', '${ex.id}')" class="text-[10px] text-slate-500 hover:text-rose-400 flex items-center gap-1"><i class="fas fa-trash-alt"></i> Svuota</button>
                        </div>
                        <div class="plasma-inner-box rounded-xl p-2.5 mb-2.5 max-h-40 overflow-y-auto no-scrollbar">${hH}</div>

                        <button onclick="toggleChart('${ex.id}', '${hk}')" class="w-full py-2.5 rounded-xl plasma-btn-ghost text-center text-xs font-extrabold text-cyan-300 flex items-center justify-center gap-1.5">
                            <i class="fas fa-chart-area text-fuchsia-400"></i> Analisi Grafica 1RM & Volume
                        </button>
                        <div id="chart-container-${ex.id}" class="hidden mt-3 plasma-chart-box space-y-2.5">
                            <div class="flex items-center justify-between gap-2">
                                <div class="flex gap-1" id="chart-modes-${ex.id}">
                                    <button type="button" onclick="switchChartMode('${ex.id}', '${hk}', '1rm')" id="cmode-1rm-${ex.id}" class="chart-mode-btn active px-2.5 py-1 rounded-lg text-[10px] font-extrabold border border-slate-700 text-slate-300">1RM</button>
                                    <button type="button" onclick="switchChartMode('${ex.id}', '${hk}', 'vol')" id="cmode-vol-${ex.id}" class="chart-mode-btn px-2.5 py-1 rounded-lg text-[10px] font-extrabold border border-slate-700 text-slate-400">Volume</button>
                                    <button type="button" onclick="switchChartMode('${ex.id}', '${hk}', 'both')" id="cmode-both-${ex.id}" class="chart-mode-btn px-2.5 py-1 rounded-lg text-[10px] font-extrabold border border-slate-700 text-slate-400">Entrambi</button>
                                </div>
                                <span id="chart-trend-${ex.id}" class="text-[10px] font-black text-emerald-400"></span>
                            </div>
                            <div id="chart-kpis-${ex.id}" class="grid grid-cols-3 gap-1.5 text-center"></div>
                            <div class="h-48 relative"><canvas id="chart-${ex.id}"></canvas></div>
                        </div>
                    </div>
                </div>`;
        });

        dHtml += `</div></div>`;
        c.innerHTML += dHtml;
    }

    if (c.innerHTML === '') {
        c.innerHTML = progSearchQuery
            ? `<div class="text-center text-xs text-slate-400 py-10 plasma-card rounded-2xl border-dashed">Nessun esercizio trovato per "<b class="text-cyan-300">${escapeHtml(progSearchQuery)}</b>".</div>`
            : `<div class="text-center text-xs text-slate-400 py-10 plasma-card rounded-2xl border-dashed">Aggiungi prima degli esercizi nella sezione <b>Scheda</b> per registrare i tuoi progressi.</div>`;
    }
}

function toggleNote(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle('hidden');
    if (!el.classList.contains('hidden')) el.focus();
}

function saveProgression(exId, hk, isSubstitute) {
    const d = document.getElementById('prog-date')?.value;
    const n = document.getElementById(`note-${exId}`)?.value || '';
    const effort = document.getElementById(`inp-effort-${exId}`)?.value || 'normal';
    const b = document.getElementById(`btn-save-${exId}`);
    const mode = progInputModes[exId] || 'standard';

    const flashError = () => {
        if (b) {
            b.style.background = 'linear-gradient(135deg, #e11d48, #be123c)';
            setTimeout(() => { b.style.background = ''; }, 1200);
        }
    };

    if (!d) return flashError();

    let newEntry = null;

    if (mode === 'failure') {
        const container = document.getElementById(`failure-rows-${exId}`);
        if (!container) return flashError();

        const rows = Array.from(container.querySelectorAll('.failure-set-row'));
        const setDetails = [];
        let lastValidWeight = null;

        for (let idx = 0; idx < rows.length; idx++) {
            const rawReps = (rows[idx].querySelector('.fail-reps-inp')?.value || '').trim();
            const rawWeight = (rows[idx].querySelector('.fail-weight-inp')?.value || '').trim();

            if (rawWeight !== '') {
                const parsedW = parseFloat(rawWeight);
                if (!isNaN(parsedW) && parsedW >= 0) lastValidWeight = parsedW;
            }

            if (rawReps === '') continue;
            const parsedReps = parseInt(rawReps, 10);
            if (isNaN(parsedReps) || parsedReps <= 0) continue;

            if (lastValidWeight === null) return flashError();

            setDetails.push({
                set: setDetails.length + 1,
                reps: parsedReps,
                weight: lastValidWeight
            });
        }

        if (setDetails.length === 0) return flashError();

        const maxWeight = Math.max(...setDetails.map(x => x.weight));
        const repsLabel = setDetails.map(x => x.reps).join('-');

        newEntry = {
            date: d,
            mode: 'failure',
            sets: String(setDetails.length),
            reps: repsLabel,
            weight: String(maxWeight),
            setDetails,
            note: n,
            isSubstitute: !!isSubstitute,
            effort
        };
    } else {
        const s = document.getElementById(`inp-sets-${exId}`)?.value;
        const r = document.getElementById(`inp-reps-${exId}`)?.value;
        const w = document.getElementById(`inp-weight-${exId}`)?.value;
        if (!s || !r || !w) return flashError();

        newEntry = {
            date: d,
            mode: 'standard',
            sets: s,
            reps: r,
            weight: w,
            note: n,
            isSubstitute: !!isSubstitute,
            effort
        };
    }

    const h = safeParseJSON(localStorage.getItem(hk), []);
    h.unshift(newEntry);
    h.sort((a, b) => new Date(b.date) - new Date(a.date));
    localStorage.setItem(hk, JSON.stringify(h));

    setEffort(exId, 'normal');
    renderProgressioni();
    renderMonthlyCalendar();
    renderNutritionDashboard();
}

function deleteLog(hk, i) {
    showCustomConfirm("Vuoi eliminare questa serie registrata dallo storico?", () => {
        const h = safeParseJSON(localStorage.getItem(hk), []);
        h.splice(i, 1);
        localStorage.setItem(hk, JSON.stringify(h));
        renderProgressioni();
        renderMonthlyCalendar();
        renderNutritionDashboard();
    });
}

function requestDeleteHistory(hk, eId) {
    showCustomConfirm("Vuoi cancellare definitivamente tutto lo storico di questo esercizio?", () => {
        localStorage.removeItem(hk);
        renderProgressioni();
        renderMonthlyCalendar();
        renderNutritionDashboard();
        const cc = document.getElementById(`chart-container-${eId}`);
        if (cc && !cc.classList.contains('hidden')) toggleChart(eId, hk);
    });
}

// ==================== GRAFICO MODERNO PLASMA GLOW (PROGRESSI) ====================
function toggleChart(eId, hk) {
    const c = document.getElementById(`chart-container-${eId}`);
    if (!c) return;
    if (c.classList.contains('hidden')) {
        c.classList.remove('hidden');
        if (!chartViewModes[eId]) chartViewModes[eId] = '1rm';
        renderChart(eId, hk);
    } else {
        c.classList.add('hidden');
        if (chartInstances[eId]) {
            chartInstances[eId].destroy();
            delete chartInstances[eId];
        }
    }
}

function switchChartMode(eId, hk, mode) {
    chartViewModes[eId] = mode;
    ['1rm', 'vol', 'both'].forEach(m => {
        const btn = document.getElementById(`cmode-${m}-${eId}`);
        if (btn) btn.classList.toggle('active', m === mode);
    });
    renderChart(eId, hk);
}

function renderChart(eId, hk) {
    const h = safeParseJSON(localStorage.getItem(hk), []);
    const kpiBox = document.getElementById(`chart-kpis-${eId}`);
    const trendEl = document.getElementById(`chart-trend-${eId}`);
    const canvas = document.getElementById(`chart-${eId}`);
    if (!canvas || typeof Chart === 'undefined') return;

    if (h.length === 0) {
        if (kpiBox) kpiBox.innerHTML = `<div class="col-span-3 text-[11px] text-slate-500 py-2">Registra almeno una serie per visualizzare il grafico.</div>`;
        return;
    }

    const cD = [...h].sort((a, b) => new Date(a.date) - new Date(b.date));
    const labels = [];
    const data1RM = [];
    const dataVol = [];
    let maxWeight = 0;
    let best1RM = 0;
    let bestVol = 0;

    cD.forEach(x => {
        labels.push(formatDate(x.date));
        const p = getLogMaxWeight(x);
        const oneRM = getLogBest1RM(x);
        const vol = Math.round(getLogVolume(x));
        data1RM.push(oneRM);
        dataVol.push(vol);
        if (p > maxWeight) maxWeight = p;
        if (oneRM > best1RM) best1RM = oneRM;
        if (vol > bestVol) bestVol = vol;
    });

    const firstVal = data1RM[0] || 0;
    const lastVal = data1RM[data1RM.length - 1] || 0;
    const deltaPct = firstVal > 0 ? +(((lastVal - firstVal) / firstVal) * 100).toFixed(1) : 0;

    if (trendEl) {
        if (cD.length < 2) {
            trendEl.innerText = '1 seduta';
            trendEl.className = 'text-[10px] font-bold text-slate-400';
        } else {
            const sign = deltaPct > 0 ? '+' : '';
            trendEl.innerText = `${sign}${deltaPct}% 1RM`;
            trendEl.className = `text-[10px] font-black ${deltaPct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`;
        }
    }

    if (kpiBox) {
        kpiBox.innerHTML = `
            <div class="bg-slate-950/90 border border-cyan-500/25 rounded-lg p-1.5">
                <div class="text-[8px] font-bold text-cyan-400 uppercase">Best 1RM</div>
                <div class="text-xs font-black text-white">${best1RM} kg</div>
            </div>
            <div class="bg-slate-950/90 border border-violet-500/25 rounded-lg p-1.5">
                <div class="text-[8px] font-bold text-violet-400 uppercase">Max Carico</div>
                <div class="text-xs font-black text-white">${maxWeight} kg</div>
            </div>
            <div class="bg-slate-950/90 border border-fuchsia-500/25 rounded-lg p-1.5">
                <div class="text-[8px] font-bold text-fuchsia-400 uppercase">Top Volume</div>
                <div class="text-xs font-black text-white">${bestVol.toLocaleString('it-IT')} kg</div>
            </div>`;
    }

    const ctx = canvas.getContext('2d');
    if (chartInstances[eId]) chartInstances[eId].destroy();

    const gradCyan = ctx.createLinearGradient(0, 0, 0, 190);
    gradCyan.addColorStop(0, 'rgba(34, 211, 238, 0.42)');
    gradCyan.addColorStop(1, 'rgba(34, 211, 238, 0.0)');

    const gradViolet = ctx.createLinearGradient(0, 0, 0, 190);
    gradViolet.addColorStop(0, 'rgba(192, 132, 252, 0.38)');
    gradViolet.addColorStop(1, 'rgba(192, 132, 252, 0.0)');

    const mode = chartViewModes[eId] || '1rm';
    const datasets = [];

    if (mode === '1rm' || mode === 'both') {
        datasets.push({
            label: '1RM Stimato (Kg)',
            data: data1RM,
            borderColor: '#22d3ee',
            backgroundColor: gradCyan,
            borderWidth: 2.5,
            fill: true,
            tension: 0.38,
            pointBackgroundColor: '#05050c',
            pointBorderColor: '#22d3ee',
            pointBorderWidth: 2.5,
            pointRadius: 4,
            pointHoverRadius: 6,
            yAxisID: 'y'
        });
    }

    if (mode === 'vol' || mode === 'both') {
        datasets.push({
            label: 'Volume (Kg)',
            data: dataVol,
            borderColor: '#c084fc',
            backgroundColor: gradViolet,
            borderWidth: 2.5,
            fill: true,
            tension: 0.38,
            pointBackgroundColor: '#05050c',
            pointBorderColor: '#e879f9',
            pointBorderWidth: 2.5,
            pointRadius: 4,
            pointHoverRadius: 6,
            yAxisID: mode === 'both' ? 'y1' : 'y'
        });
    }

    const scales = {
        x: {
            grid: { color: 'rgba(148, 163, 184, 0.08)', drawBorder: false },
            ticks: { color: '#94a3b8', font: { size: 10, weight: 'bold' } }
        },
        y: {
            type: 'linear',
            position: 'left',
            grid: { color: 'rgba(148, 163, 184, 0.1)', drawBorder: false },
            ticks: { color: mode === 'vol' ? '#c084fc' : '#22d3ee', font: { size: 10, weight: 'bold' } }
        }
    };

    if (mode === 'both') {
        scales.y1 = {
            type: 'linear',
            position: 'right',
            grid: { drawOnChartArea: false },
            ticks: { color: '#c084fc', font: { size: 10, weight: 'bold' } }
        };
    }

    chartInstances[eId] = new Chart(ctx, {
        type: 'line',
        data: { labels, datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: {
                    display: mode === 'both',
                    labels: { color: '#e2e8f0', boxWidth: 10, font: { size: 10, weight: 'bold' } }
                },
                tooltip: {
                    backgroundColor: 'rgba(7, 9, 22, 0.96)',
                    titleColor: '#22d3ee',
                    bodyColor: '#f8fafc',
                    borderColor: 'rgba(168, 85, 247, 0.6)',
                    borderWidth: 1,
                    padding: 10,
                    cornerRadius: 10
                }
            },
            scales
        }
    });
}

// ==================== CALENDARIO PALESTRA (PROFILO) ====================
function initCalendarDropdowns() {
    const yearSelect = document.getElementById('cal-year-select');
    if (!yearSelect) return;
    yearSelect.innerHTML = '';
    const currentYear = new Date().getFullYear();
    for (let y = currentYear - 5; y <= currentYear + 5; y++) {
        const opt = document.createElement('option');
        opt.value = y;
        opt.innerText = y;
        opt.className = "bg-slate-900 text-white";
        yearSelect.appendChild(opt);
    }
}

function getWorkoutDates() {
    const dates = new Set();
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('hist_')) {
            const history = safeParseJSON(localStorage.getItem(key), []);
            history.forEach(log => { if (log && log.date) dates.add(log.date); });
        }
    }
    return dates;
}

function jumpToDate() {
    const m = parseInt(document.getElementById('cal-month-select')?.value, 10);
    const y = parseInt(document.getElementById('cal-year-select')?.value, 10);
    if (!isNaN(m)) calCurrentDate.setMonth(m);
    if (!isNaN(y)) calCurrentDate.setFullYear(y);
    document.getElementById('cal-selected-info')?.classList.add('hidden');
    document.getElementById('cal-selected-info')?.classList.remove('flex');
    renderMonthlyCalendar();
}

function changeCalendarMonth(direction) {
    calCurrentDate.setMonth(calCurrentDate.getMonth() + direction);
    document.getElementById('cal-selected-info')?.classList.add('hidden');
    document.getElementById('cal-selected-info')?.classList.remove('flex');
    renderMonthlyCalendar();
}

function renderMonthlyCalendar() {
    const y = calCurrentDate.getFullYear();
    const m = calCurrentDate.getMonth();
    const monthSelect = document.getElementById('cal-month-select');
    const yearSelect = document.getElementById('cal-year-select');
    if (monthSelect) monthSelect.value = m;
    if (yearSelect && yearSelect.querySelector(`option[value="${y}"]`)) yearSelect.value = y;

    const firstDay = new Date(y, m, 1).getDay();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const startDay = firstDay === 0 ? 6 : firstDay - 1;
    const grid = document.getElementById('monthly-calendar-grid');
    if (!grid) return;
    grid.innerHTML = '';

    const workedOutDates = getWorkoutDates();
    for (let i = 0; i < startDay; i++) grid.innerHTML += `<div></div>`;
    for (let d = 1; d <= daysInMonth; d++) {
        const dateStr = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const isActive = workedOutDates.has(dateStr);
        const classes = isActive
            ? 'bg-gradient-to-br from-emerald-400 to-cyan-400 text-slate-950 font-black hover:scale-105 shadow-[0_0_14px_rgba(34,211,238,0.55)]'
            : 'text-slate-400 bg-slate-950/75 border border-slate-800/80 hover:border-violet-500/40';
        grid.innerHTML += `<div class="aspect-square flex items-center justify-center rounded-xl cursor-pointer transition-all ${classes}" onclick="selectCalendarDate('${dateStr}', ${isActive})">${d}</div>`;
    }
}

function selectCalendarDate(dateStr, isActive) {
    const infoBox = document.getElementById('cal-selected-info');
    if (!infoBox) return;
    if (isActive) {
        document.getElementById('cal-selected-date').innerText = "Allenamento del " + formatDate(dateStr);
        document.getElementById('cal-view-workout-btn').onclick = () => openMuscleMap(dateStr);
        infoBox.classList.remove('hidden');
        infoBox.classList.add('flex');
    } else {
        infoBox.classList.add('hidden');
        infoBox.classList.remove('flex');
    }
}

// ==================== MAPPA MUSCOLARE (PAGINA DEDICATA #subpage-muscle-map) ====================
function openMuscleMap(specificDate = null) {
    currentMapBaseDate = specificDate || document.getElementById('prog-date')?.value || getTodayStr();
    if (!currentMapBaseDate) return;
    setMapRange(1);
    openSubpage('subpage-muscle-map');
}

function closeMuscleMap() {
    closeSubpage('subpage-muscle-map');
}

function setMapRange(range) {
    currentMapRange = range;
    [1, 3, 7].forEach(r => {
        const btn = document.getElementById(`btn-range-${r}`);
        if (!btn) return;
        btn.className = (r === range)
            ? "px-4 py-2 rounded-xl text-xs font-extrabold plasma-btn-primary"
            : "px-4 py-2 rounded-xl text-xs font-bold plasma-btn-ghost";
    });
    renderMapWithRange();
}

function renderMapWithRange() {
    const s = {};
    let exerciseListHtml = '';
    const targetDates = [];
    const parts = currentMapBaseDate.split('-');
    const baseD = new Date(parts[0], parts[1] - 1, parts[2]);
    for (let i = 0; i < currentMapRange; i++) {
        const d = new Date(baseD);
        d.setDate(d.getDate() - i);
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        targetDates.push(`${y}-${m}-${day}`);
    }

    const dispEl = document.getElementById('map-date-display');
    if (dispEl) {
        dispEl.innerText = currentMapRange === 1
            ? formatDate(targetDates[0])
            : `${formatDate(targetDates[targetDates.length - 1])} ➔ ${formatDate(targetDates[0])}`;
    }

    const exercisesByDate = {};
    targetDates.forEach(td => { exercisesByDate[td] = []; });
    const processedKeys = new Set();

    const exLookup = {};
    if (typeof exerciseDB !== 'undefined') {
        exerciseDB.forEach(e => { exLookup[getHistKey(e.name)] = { name: e.name, muscles: e.muscles || {} }; });
    }
    for (const rData of Object.values(allRoutines)) {
        for (const d of Object.values(rData.days || {})) {
            (d.exercises || []).forEach(ex => {
                const hk = getHistKey(ex.name);
                if (!exLookup[hk]) exLookup[hk] = { name: ex.name, muscles: ex.muscles || {} };
            });
        }
    }

    for (let i = 0; i < localStorage.length; i++) {
        const hk = localStorage.key(i);
        if (!hk || !hk.startsWith('hist_') || processedKeys.has(hk)) continue;
        processedKeys.add(hk);
        const logs = safeParseJSON(localStorage.getItem(hk), []);
        const meta = exLookup[hk] || { name: hk.replace('hist_', '').toUpperCase(), muscles: {} };

        targetDates.forEach(td => {
            const todaysLogs = logs.filter(h => h.date === td);
            if (todaysLogs.length > 0) {
                exercisesByDate[td].push({ name: meta.name, logs: todaysLogs });
                todaysLogs.forEach(log => {
                    const st = getLogTotalSets(log);
                    if (st > 0 && meta.muscles) {
                        for (const [m, sc] of Object.entries(meta.muscles)) {
                            s[m] = (s[m] || 0) + (sc * st);
                        }
                    }
                });
            }
        });
    }

    targetDates.forEach(td => {
        if (exercisesByDate[td].length > 0) {
            exerciseListHtml += `<div class="mt-3 mb-2 font-black text-cyan-400 text-xs border-b border-slate-800 pb-1 uppercase tracking-wider">${formatDate(td)}</div>`;
            exercisesByDate[td].forEach(item => {
                exerciseListHtml += `<div class="plasma-inner-box p-3 rounded-xl mb-2"><div class="font-extrabold text-white text-xs border-b border-slate-800 pb-1 mb-2">${escapeHtml(item.name)}</div>`;
                item.logs.forEach(log => {
                    const effDot = log.effort === 'easy' ? '🟢' : (log.effort === 'hard' ? '🔴' : '🟡');
                    if (isFailureLog(log)) {
                        const varW = hasVariableSetWeights(log.setDetails);
                        if (varW) {
                            const detailStr = log.setDetails.map(sd => `${sd.reps}×${sd.weight}kg`).join(' • ');
                            exerciseListHtml += `<div class="flex justify-between items-center gap-2 text-xs text-slate-400 mt-1"><span class="bg-orange-500/15 border border-orange-500/35 px-2 py-0.5 rounded text-orange-300 font-bold text-[10px]">🔥 Cedimento</span><span class="font-bold text-emerald-400 text-right">${escapeHtml(detailStr)} ${effDot}</span></div>`;
                        } else {
                            const repsSeq = log.setDetails.map(sd => sd.reps).join(' • ');
                            exerciseListHtml += `<div class="flex justify-between items-center gap-2 text-xs text-slate-400 mt-1"><span class="bg-orange-500/15 border border-orange-500/35 px-2 py-0.5 rounded text-orange-300 font-bold">🔥 ${escapeHtml(repsSeq)}</span><span class="font-black text-emerald-400">${escapeHtml(log.setDetails[0].weight)} Kg ${effDot}</span></div>`;
                        }
                    } else {
                        exerciseListHtml += `<div class="flex justify-between items-center text-xs text-slate-400 mt-1"><span class="bg-slate-900 border border-slate-700 px-2 py-0.5 rounded text-violet-300 font-bold">${escapeHtml(log.sets)} × ${escapeHtml(log.reps)}</span><span class="font-black text-emerald-400">${escapeHtml(log.weight)} Kg ${effDot}</span></div>`;
                    }
                });
                exerciseListHtml += `</div>`;
            });
        }
    });

    const listContainer = document.getElementById('map-exercise-list');
    if (listContainer) {
        listContainer.innerHTML = exerciseListHtml || '<div class="text-xs text-slate-500 text-center italic py-4">Nessun allenamento registrato in questo periodo.</div>';
    }

    const updateMaskGlow = (id, score) => {
        const layer = document.getElementById(id);
        if (!layer) return;
        const img = layer.querySelector('img');
        if (!img) return;
        if (!score || score <= 0) {
            layer.style.opacity = '0';
            layer.style.visibility = 'hidden';
            img.style.filter = 'none';
        } else {
            const color = score <= 4 ? '#facc15' : (score <= 9 ? '#f97316' : '#ef4444');
            layer.style.visibility = 'visible';
            img.style.filter = `drop-shadow(1000px 0 0 ${color})`;
            layer.style.opacity = score <= 4 ? '0.62' : (score <= 9 ? '0.82' : '0.95');
        }
    };

    updateMaskGlow('layer-chest-upper', s['front-chest-upper'] || 0);
    updateMaskGlow('layer-chest-lower', s['front-chest-lower'] || 0);
    updateMaskGlow('layer-shoulders-front', s['front-shoulder'] || 0);
    updateMaskGlow('layer-biceps', s['front-biceps'] || 0);
    updateMaskGlow('layer-forearms', s['front-forearm'] || 0);
    updateMaskGlow('layer-abs-upper', s['front-abs'] || 0);
    updateMaskGlow('layer-abs-lower', s['front-abs-lower'] || 0);
    updateMaskGlow('layer-obliques', s['front-obliques'] || 0);
    updateMaskGlow('layer-quads', s['front-quads'] || 0);
    updateMaskGlow('layer-adductors', s['front-adductors'] || 0);
    updateMaskGlow('layer-traps', s['back-traps'] || 0);
    updateMaskGlow('layer-lats', s['back-lats'] || 0);
    updateMaskGlow('layer-lowerback', s['back-lowerback'] || 0);
    updateMaskGlow('layer-shoulders-rear', s['back-shoulder'] || 0);
    updateMaskGlow('layer-triceps', s['back-triceps'] || 0);
    updateMaskGlow('layer-glutes', s['back-glutes'] || 0);
    updateMaskGlow('layer-hamstrings', s['back-hamstrings'] || 0);
    updateMaskGlow('layer-calves', Math.max(s['front-calves'] || 0, s['back-calves'] || 0));
}