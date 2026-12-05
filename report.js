// ============================================================================
// FITPROGRESS — REPORT.JS (PLASMA GLOW EDITION)
// Hub Report (Fuochi + 4 Pagine Dedicate: Grado, Analisi Giornate, Ranked,
// Analisi Allenamento con Radar + Crescita % + Stallo Personalizzabile) & Card Wrapped
// Supporto completo Modalità Standard, Modalità A Cedimento & Soglia Stallo
// ============================================================================

const STALL_THRESHOLD_STORAGE_KEY = 'report_stall_threshold';
const STALL_THRESHOLD_MIN = 2;
const STALL_THRESHOLD_MAX = 12;

// Preset basati su linee guida ACSM (Progression Models) e NSCA (Regola 2-for-2)
const STALL_LEVEL_PRESETS = [
    {
        id: 'beginner',
        label: 'Principiante',
        exp: '0–12 mesi',
        range: '2–3 sedute',
        value: 3,
        color: 'text-emerald-300',
        advice: 'Adattamenti neuromuscolari rapidi (ACSM/NSCA): dopo 2–3 sedute identiche conviene verificare tecnica, buffer o provare un incremento del 2,5–5%.'
    },
    {
        id: 'intermediate',
        label: 'Intermedio',
        exp: '1–3 anni',
        range: '4–5 sedute',
        value: 5,
        color: 'text-cyan-300',
        advice: 'Progressione più graduale (doppia progressione): mantenere lo stesso peso per 3–4 sedute mentre aumenti le ripetizioni o consolidi la tecnica è fisiologico.'
    },
    {
        id: 'advanced',
        label: 'Avanzato',
        exp: '3+ anni',
        range: '6–8 sedute',
        value: 7,
        color: 'text-fuchsia-300',
        advice: 'Programmazione a blocchi/mesocicli (ACSM/NSCA): restare sullo stesso carico per 4–6 sedute è normale prima di uno scarico (deload) o di un nuovo picco.'
    }
];

function loadSavedStallThreshold() {
    const raw = parseInt(localStorage.getItem(STALL_THRESHOLD_STORAGE_KEY) || '3', 10);
    if (isNaN(raw)) return 3;
    return Math.max(STALL_THRESHOLD_MIN, Math.min(STALL_THRESHOLD_MAX, raw));
}

const reportState = {
    range: '30', // '7' | '30' | '90' | 'all' | 'custom'
    customStart: '',
    customEnd: '',
    selectedWorkoutDate: null,
    stallThreshold: loadSavedStallThreshold(),
    showStallGuide: false
};

let reportRadarChart = null;
let lastComputedReport = null;

function getStallThreshold() {
    const val = parseInt(reportState.stallThreshold, 10);
    if (isNaN(val)) return 3;
    return Math.max(STALL_THRESHOLD_MIN, Math.min(STALL_THRESHOLD_MAX, val));
}

function setStallThreshold(newVal) {
    const clamped = Math.max(STALL_THRESHOLD_MIN, Math.min(STALL_THRESHOLD_MAX, parseInt(newVal, 10) || 3));
    reportState.stallThreshold = clamped;
    localStorage.setItem(STALL_THRESHOLD_STORAGE_KEY, String(clamped));
    renderReportDashboard();
}

function adjustStallThreshold(delta) {
    setStallThreshold(getStallThreshold() + delta);
}

function toggleStallGuide() {
    reportState.showStallGuide = !reportState.showStallGuide;
    if (document.getElementById('subpage-report-allenamento')?.classList.contains('open')) {
        renderTrainingAnalysisSubpage();
    }
}

function getStallLevelInfoForThreshold(n) {
    if (n <= 3) return STALL_LEVEL_PRESETS[0];
    if (n <= 5) return STALL_LEVEL_PRESETS[1];
    return STALL_LEVEL_PRESETS[2];
}

// Scala Badge Volume Storico Generale (~8-9 mesi per arrivare a Stellare)
const VOLUME_BADGES = [
    { id: 'legno', name: 'Legno', minKg: 0, icon: '🪵', color: '#a8a29e', bg: 'from-stone-800/85 to-slate-950', border: 'border-stone-500/50', desc: 'Le fondamenta: ogni grande fisico parte dalla prima serie.' },
    { id: 'bronzo', name: 'Bronzo', minKg: 25000, icon: '🥉', color: '#d97706', bg: 'from-amber-900/75 to-slate-950', border: 'border-amber-500/50', desc: '~1 mese di spinta costante. Hai rotto il ghiaccio!' },
    { id: 'argento', name: 'Argento', minKg: 100000, icon: '🥈', color: '#cbd5e1', bg: 'from-slate-700/75 to-slate-950', border: 'border-slate-400/55', desc: '~2 mesi: 100 tonnellate sollevate, la disciplina è reale.' },
    { id: 'oro', name: 'Oro', minKg: 250000, icon: '🥇', color: '#facc15', bg: 'from-yellow-700/55 to-amber-950/90', border: 'border-yellow-400/60', desc: '~3-4 mesi: quarto di milione di chili, risultati visibili.' },
    { id: 'platino', name: 'Platino', minKg: 500000, icon: '🛡️', color: '#38bdf8', bg: 'from-sky-800/60 to-slate-950', border: 'border-sky-400/60', desc: '~5-6 mesi: mezzo milione di kg mossi con ghisa vera.' },
    { id: 'diamante', name: 'Diamante', minKg: 800000, icon: '💎', color: '#22d3ee', bg: 'from-cyan-700/60 to-blue-950', border: 'border-cyan-300/70', desc: '~7-8 mesi: resistenza d’élite, pochi arrivano fin qui.' },
    { id: 'stellare', name: 'Stellare', minKg: 1150000, icon: '🌟', color: '#c084fc', bg: 'from-purple-700/70 via-fuchsia-900/60 to-slate-950', border: 'border-purple-400/80', desc: '8-9+ mesi di dominio totale: grado massimo leggendario!' }
];

// Scala Badge Ranked per Singolo Gruppo Muscolare (~8-9 mesi per Stellare = 125.000 kg ponderati)
const MUSCLE_TIER_BADGES = [
    { id: 'legno', name: 'Legno', minKg: 0, icon: '🪵', color: '#6b4c3b', textClass: 'text-amber-500', glow: 'none' },
    { id: 'bronzo', name: 'Bronzo', minKg: 5000, icon: '🥉', color: '#d97706', textClass: 'text-amber-400', glow: '0 0 8px rgba(217,119,6,0.6)' },
    { id: 'argento', name: 'Argento', minKg: 18000, icon: '🥈', color: '#94a3b8', textClass: 'text-slate-200', glow: '0 0 8px rgba(148,163,184,0.6)' },
    { id: 'oro', name: 'Oro', minKg: 40000, icon: '🥇', color: '#facc15', textClass: 'text-yellow-300', glow: '0 0 10px rgba(250,204,21,0.7)' },
    { id: 'platino', name: 'Platino', minKg: 68000, icon: '🛡️', color: '#f8fafc', textClass: 'text-white', glow: '0 0 14px rgba(255,255,255,0.95)' },
    { id: 'diamante', name: 'Diamante', minKg: 95000, icon: '💎', color: '#22d3ee', textClass: 'text-cyan-300', glow: '0 0 12px rgba(34,211,238,0.85)' },
    { id: 'stellare', name: 'Stellare', minKg: 125000, icon: '🌟', color: '#c084fc', textClass: 'text-purple-300', glow: '0 0 14px rgba(192,132,252,0.95)' }
];

// Oggetti reali per il paragone del volume sollevato
const VOLUME_OBJECTS = [
    { max: 400, name: 'uno Scooter 125cc', weight: 130, icon: '🛵' },
    { max: 1100, name: 'un Pianoforte a coda', weight: 350, icon: '🎹' },
    { max: 2500, name: 'una Fiat 500', weight: 980, icon: '🚗' },
    { max: 5500, name: 'un SUV di lusso', weight: 2200, icon: '🚙' },
    { max: 10000, name: 'un Elefante Africano', weight: 5000, icon: '🐘' },
    { max: 16000, name: 'un T-Rex adulto', weight: 8000, icon: '🦖' },
    { max: 26000, name: 'un Autobus urbano', weight: 12500, icon: '🚌' },
    { max: 45000, name: 'un TIR a pieno carico', weight: 35000, icon: '🚛' },
    { max: Infinity, name: 'un Aereo Boeing 737', weight: 42000, icon: '✈️' }
];

// ==================== HELPER DATE & FORMATTAZIONE ====================
function parseLocalYMD(dateStr) {
    if (!dateStr) return new Date();
    const [y, m, d] = String(dateStr).split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
}

function toLocalYMD(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function formatKg(val) {
    return Math.round(val || 0).toLocaleString('it-IT');
}

function safeReportParse(raw, fallback) {
    if (typeof safeParseJSON === 'function') return safeParseJSON(raw, fallback);
    try { return raw ? JSON.parse(raw) : fallback; } catch (e) { return fallback; }
}

function getVolumeComparison(kg) {
    if (!kg || kg <= 0) {
        return { text: 'Registra almeno una serie per scoprire a cosa equivale la tua ghisa!', icon: '🏋️', short: '0 kg' };
    }
    const match = VOLUME_OBJECTS.find(o => kg <= o.max) || VOLUME_OBJECTS[VOLUME_OBJECTS.length - 1];
    const ratio = kg / match.weight;
    const ratioStr = ratio >= 10 ? Math.round(ratio) : ratio.toFixed(1).replace('.', ',');
    const carCount = (kg / 1300).toFixed(1).replace('.', ',');

    let phrase = '';
    if (ratio < 0.85) {
        phrase = `Quasi quanto <b>${match.name}</b> (${formatKg(match.weight)} kg)!`;
    } else if (ratio <= 1.25) {
        phrase = `Equivale praticamente a sollevare <b>${match.name}</b> intero!`;
    } else {
        phrase = `Hai mosso l'equivalente di <b>${ratioStr}× ${match.name}</b> (circa ${carCount} automobili)!`;
    }

    return {
        text: phrase,
        icon: match.icon,
        short: `${ratioStr}× ${match.name.replace(/^(un'|un |una |uno )/, '')}`
    };
}

// ==================== RACCOLTA DATI COMPLETA DA LOCALSTORAGE ====================
function buildExerciseLookupMap() {
    const map = {};
    if (typeof exerciseDB !== 'undefined') {
        exerciseDB.forEach(ex => {
            map[getHistKey(ex.name)] = { name: ex.name, category: ex.category || 'Personalizzato', muscles: ex.muscles || {} };
        });
    }
    if (typeof allRoutines !== 'undefined' && allRoutines) {
        Object.values(allRoutines).forEach(r => {
            Object.values((r && r.days) || {}).forEach(d => {
                (d.exercises || []).forEach(ex => {
                    const hk = getHistKey(ex.name);
                    if (!map[hk]) {
                        map[hk] = { name: ex.name, category: 'Personalizzato', muscles: ex.muscles || {} };
                    }
                });
            });
        });
    }
    return map;
}

function gatherAllWorkoutLogs() {
    const lookup = buildExerciseLookupMap();
    const allLogs = [];

    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key || !key.startsWith('hist_')) continue;
        const arr = safeReportParse(localStorage.getItem(key), []);
        if (!Array.isArray(arr)) continue;

        const meta = lookup[key] || {
            name: key.replace('hist_', '').toUpperCase(),
            category: 'Personalizzato',
            muscles: {}
        };

        arr.forEach(l => {
            if (!l || !l.date) return;

            const isFail = !!(l.mode === 'failure' && Array.isArray(l.setDetails) && l.setDetails.length > 0);
            let sets = 0;
            let reps = 0;
            let totalReps = 0;
            let weight = 0;
            let volume = 0;
            let oneRM = 0;

            if (isFail) {
                sets = l.setDetails.length;
                totalReps = l.setDetails.reduce((acc, s) => acc + (parseFloat(s.reps) || 0), 0);
                reps = sets > 0 ? +(totalReps / sets).toFixed(1) : 0;
                weight = Math.max(0, ...l.setDetails.map(s => parseFloat(s.weight) || 0));
                volume = l.setDetails.reduce((acc, s) => acc + ((parseFloat(s.reps) || 0) * (parseFloat(s.weight) || 0)), 0);
                l.setDetails.forEach(s => {
                    const sw = parseFloat(s.weight) || 0;
                    const sr = parseFloat(s.reps) || 0;
                    if (sw > 0) {
                        const est = +(sw * (1 + sr / 30)).toFixed(1);
                        if (est > oneRM) oneRM = est;
                    }
                });
            } else {
                sets = parseFloat(l.sets) || 0;
                reps = parseFloat(l.reps) || 0;
                totalReps = sets * reps;
                weight = parseFloat(l.weight) || 0;
                volume = sets * reps * weight;
                oneRM = weight > 0 ? +(weight * (1 + reps / 30)).toFixed(1) : 0;
            }

            if (sets <= 0) return;

            allLogs.push({
                histKey: key,
                name: meta.name,
                category: meta.category,
                muscles: meta.muscles,
                date: l.date,
                mode: isFail ? 'failure' : 'standard',
                setDetails: isFail ? l.setDetails : null,
                sets,
                reps,
                repsLabel: isFail ? l.setDetails.map(s => s.reps).join('-') : String(l.reps || 0),
                totalReps,
                weight,
                volume,
                oneRM,
                effort: l.effort || 'normal',
                note: l.note || ''
            });
        });
    }
    return allLogs;
}

// ==================== CALCOLO FUOCHI, STREAK & GRADO GENERALE ====================
function computeConsistencyMetrics(allLogs, periodLogs, bounds) {
    const totalAllTimeKg = allLogs.reduce((acc, l) => acc + l.volume, 0);
    const periodTotalKg = periodLogs.reduce((acc, l) => acc + l.volume, 0);

    const allDates = Array.from(new Set(allLogs.map(l => l.date))).sort();
    const periodDates = Array.from(new Set(periodLogs.map(l => l.date))).sort();

    let longestSessionStreak = 0;
    let currentStreak = 0;
    let activeStreak = 0;
    let activeFires = 0;

    for (let i = 0; i < allDates.length; i++) {
        if (i === 0) {
            currentStreak = 1;
            activeFires = 1;
        } else {
            const diffDays = Math.round((parseLocalYMD(allDates[i]) - parseLocalYMD(allDates[i - 1])) / (1000 * 60 * 60 * 24));
            if (diffDays === 1) currentStreak++;
            else currentStreak = 1;

            if (diffDays - 1 >= 7) activeFires = 1;
            else activeFires++;
        }
        if (currentStreak > longestSessionStreak) longestSessionStreak = currentStreak;
    }

    if (allDates.length > 0) {
        const daysSinceLast = Math.round((parseLocalYMD(getTodayStr()) - parseLocalYMD(allDates[allDates.length - 1])) / (1000 * 60 * 60 * 24));
        if (daysSinceLast <= 1) activeStreak = currentStreak;
        if (daysSinceLast - 1 >= 7) activeFires = 0;
    }

    let rawSpanDays = 7;
    if (allDates.length > 0 && bounds.endStr >= bounds.startStr) {
        rawSpanDays = Math.round((parseLocalYMD(bounds.endStr) - parseLocalYMD(bounds.startStr)) / (1000 * 60 * 60 * 24)) + 1;
    }
    const spanDaysForAvg = Math.max(7, rawSpanDays);
    const avgPerWeek = periodDates.length > 0 ? +((periodDates.length / spanDaysForAvg) * 7).toFixed(1) : 0;

    let currentBadgeIdx = 0;
    for (let i = VOLUME_BADGES.length - 1; i >= 0; i--) {
        if (totalAllTimeKg >= VOLUME_BADGES[i].minKg) {
            currentBadgeIdx = i;
            break;
        }
    }
    const curBadge = VOLUME_BADGES[currentBadgeIdx];
    const nextBadge = VOLUME_BADGES[currentBadgeIdx + 1] || null;

    let pctToNext = 100;
    let remainingKg = 0;
    if (nextBadge) {
        const rangeSpan = nextBadge.minKg - curBadge.minKg;
        const progress = Math.max(0, totalAllTimeKg - curBadge.minKg);
        pctToNext = Math.min(100, Math.round((progress / rangeSpan) * 100));
        remainingKg = Math.max(0, Math.round(nextBadge.minKg - totalAllTimeKg));
    }

    let flameTierLabel = activeFires === 0 ? 'Fuoco Spento (7+ gg di stop)' : 'Scintilla Iniziale';
    if (activeFires >= 100) flameTierLabel = 'Fiamma Leggendaria';
    else if (activeFires >= 50) flameTierLabel = 'Fuoco Inarrestabile';
    else if (activeFires >= 20) flameTierLabel = 'Motore a Regime';
    else if (activeFires >= 5) flameTierLabel = 'Fiamma Accesa';

    return {
        totalAllTimeKg,
        periodTotalKg,
        totalAllTimeWorkouts: allDates.length,
        activeFires,
        periodWorkouts: periodDates.length,
        rawSpanDays,
        avgPerWeek,
        longestSessionStreak,
        activeStreak,
        currentBadgeIdx,
        curBadge,
        nextBadge,
        pctToNext,
        remainingKg,
        flameTierLabel
    };
}

// ==================== FINESTRA TEMPORALE (PER ANALISI ALLENAMENTO) ====================
function getReportDateBounds(allLogs) {
    const today = new Date();
    const endStr = reportState.range === 'custom' && reportState.customEnd ? reportState.customEnd : toLocalYMD(today);
    let startStr = '2000-01-01';
    let label = 'Tutto lo Storico';

    if (reportState.range === '7') {
        const d = new Date(today);
        d.setDate(d.getDate() - 6);
        startStr = toLocalYMD(d);
        label = 'Ultimi 7 giorni';
    } else if (reportState.range === '30') {
        const d = new Date(today);
        d.setDate(d.getDate() - 29);
        startStr = toLocalYMD(d);
        label = 'Ultimi 30 giorni';
    } else if (reportState.range === '90') {
        const d = new Date(today);
        d.setDate(d.getDate() - 89);
        startStr = toLocalYMD(d);
        label = 'Ultimi 3 mesi';
    } else if (reportState.range === 'custom') {
        startStr = reportState.customStart || toLocalYMD(new Date(today.getFullYear(), today.getMonth(), 1));
        label = `${formatDate(startStr)} ➔ ${formatDate(endStr)}`;
    }

    const allDatesSorted = Array.from(new Set(allLogs.map(l => l.date))).sort();
    const firstWorkoutDate = allDatesSorted.length > 0 ? allDatesSorted[0] : null;

    let effectiveStartStr = startStr;
    let displayLabel = label;
    if (firstWorkoutDate && effectiveStartStr < firstWorkoutDate && endStr >= firstWorkoutDate) {
        effectiveStartStr = firstWorkoutDate;
        if (reportState.range === 'all') {
            displayLabel = `Tutto (dal ${formatDate(firstWorkoutDate)})`;
        } else {
            displayLabel = `${label} (dal ${formatDate(firstWorkoutDate)})`;
        }
    }

    return { startStr: effectiveStartStr, endStr, label: displayLabel, firstWorkoutDate };
}

function setReportRange(range) {
    reportState.range = range;
    const customBox = document.getElementById('report-custom-dates-box');

    ['7', '30', '90', 'all', 'custom'].forEach(r => {
        const btn = document.getElementById(`rep-range-${r}`);
        if (!btn) return;
        btn.className = (r === range)
            ? "px-3 py-2 rounded-xl text-[11px] font-extrabold plasma-btn-primary"
            : "px-3 py-2 rounded-xl text-[11px] font-bold plasma-btn-ghost";
    });

    if (customBox) {
        if (range === 'custom') {
            customBox.classList.remove('hidden');
            const endInput = document.getElementById('report-date-end');
            const startInput = document.getElementById('report-date-start');
            if (endInput && !endInput.value) endInput.value = getTodayStr();
            if (startInput && !startInput.value) {
                const d = new Date();
                d.setDate(d.getDate() - 30);
                startInput.value = toLocalYMD(d);
            }
            reportState.customStart = startInput ? startInput.value : '';
            reportState.customEnd = endInput ? endInput.value : '';
        } else {
            customBox.classList.add('hidden');
        }
    }

    renderReportDashboard();
}

function applyCustomReportDates() {
    reportState.customStart = document.getElementById('report-date-start')?.value || '';
    reportState.customEnd = document.getElementById('report-date-end')?.value || '';
    renderReportDashboard();
}

// ==================== RENDER HUB REPORT (SCHERMATA PRINCIPALE REPORT) ====================
function renderReportDashboard() {
    const allLogs = gatherAllWorkoutLogs();
    const bounds = getReportDateBounds(allLogs);
    const periodLogs = allLogs.filter(l => l.date >= bounds.startStr && l.date <= bounds.endStr);

    const costanzaData = computeConsistencyMetrics(allLogs, periodLogs, bounds);
    const overloadSummary = computeOverloadAndStallData(allLogs, periodLogs, bounds);
    const nutritionSummary = computeNutritionSummary(bounds);
    const measuresSummary = computeMeasuresSummary(bounds);

    renderReportFiresHero(costanzaData);

    const gradoIcon = document.getElementById('rep-hub-grado-icon');
    const gradoVal = document.getElementById('rep-hub-grado-val');
    const volVal = document.getElementById('rep-hub-vol-val');
    const rankedVal = document.getElementById('rep-hub-ranked-val');
    const stallVal = document.getElementById('rep-hub-stall-val');

    if (gradoIcon) gradoIcon.innerText = costanzaData.curBadge.icon;
    if (gradoVal) {
        gradoVal.innerText = costanzaData.curBadge.name;
        gradoVal.style.color = costanzaData.curBadge.color;
    }
    if (volVal) volVal.innerText = `${formatKg(costanzaData.totalAllTimeKg)} kg`;

    const rankedTotals = computeMuscleRankedVolumes(allLogs);
    const activeZonesCount = rankedTotals.displayMuscles.filter(x => x.vol > 0).length;
    if (rankedVal) rankedVal.innerText = activeZonesCount > 0 ? `${activeZonesCount}/18 attivi` : '18 zone';

    if (stallVal) {
        if (overloadSummary.stalled.length > 0) {
            stallVal.innerText = `${overloadSummary.stalled.length} stallo`;
            stallVal.className = "text-[11px] font-black px-2.5 py-1 rounded-full bg-rose-950/80 border border-rose-500/45 text-rose-300";
        } else if (overloadSummary.progressing.length > 0) {
            stallVal.innerText = `+${overloadSummary.progressing.length} in crescita`;
            stallVal.className = "text-[11px] font-black px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/45 text-emerald-300";
        } else {
            stallVal.innerText = "Analizza";
            stallVal.className = "text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-slate-950/90 border border-emerald-400/40 text-emerald-300";
        }
    }

    lastComputedReport = {
        allLogs,
        periodLogs,
        bounds,
        costanzaData,
        overloadData: overloadSummary,
        nutritionData: nutritionSummary,
        measuresData: measuresSummary,
        rankedTotals
    };

    if (document.getElementById('subpage-report-grado')?.classList.contains('open')) renderGradoSubpage();
    if (document.getElementById('subpage-report-giornate')?.classList.contains('open')) renderGiornateSubpage();
    if (document.getElementById('subpage-report-ranked')?.classList.contains('open')) renderRankedSubpage();
    if (document.getElementById('subpage-report-allenamento')?.classList.contains('open')) renderTrainingAnalysisSubpage();
}

function renderReportFiresHero(c) {
    const hero = document.getElementById('report-fires-hero');
    if (!hero) return;

    const fireGlow = c.activeFires > 0
        ? 'bg-gradient-to-br from-orange-500/30 via-fuchsia-600/25 to-violet-600/30 border-orange-400/60 shadow-[0_0_26px_rgba(249,115,22,0.45)]'
        : 'bg-slate-900/80 border-slate-700 opacity-65';

    hero.innerHTML = `
        <div class="plasma-card-magenta rounded-2xl p-4 space-y-3.5">
            <div class="flex items-center gap-3.5">
                <div class="w-16 h-16 rounded-2xl ${fireGlow} border flex flex-col items-center justify-center shrink-0">
                    <span class="text-2xl leading-none">${c.activeFires > 0 ? '🔥' : '💨'}</span>
                    <span class="text-sm font-black ${c.activeFires > 0 ? 'text-orange-200' : 'text-slate-400'} mt-0.5">${c.activeFires}</span>
                </div>
                <div class="min-w-0 flex-1">
                    <div class="text-[10px] font-extrabold text-orange-400 uppercase tracking-wider">I Tuoi Fuochi Attivi</div>
                    <div class="text-lg font-black text-white leading-tight">${c.activeFires} ${c.activeFires === 1 ? 'Fuoco' : 'Fuochi'}</div>
                    <div class="text-[11px] text-orange-200/85 font-semibold mt-0.5">${c.flameTierLabel} • ${c.totalAllTimeWorkouts} allenamenti totali</div>
                </div>
            </div>

            <div class="grid grid-cols-3 gap-2 text-center">
                <div class="plasma-inner-box p-2.5 rounded-xl">
                    <div class="text-[9px] font-bold text-slate-400 uppercase">Serie Attiva</div>
                    <div class="text-base font-black text-cyan-300 mt-0.5">${c.activeStreak}g</div>
                    <div class="text-[9px] text-slate-500">di fila</div>
                </div>
                <div class="plasma-inner-box p-2.5 rounded-xl">
                    <div class="text-[9px] font-bold text-slate-400 uppercase">Record Streak</div>
                    <div class="text-base font-black text-amber-300 mt-0.5">${c.longestSessionStreak}g</div>
                    <div class="text-[9px] text-slate-500">massimo</div>
                </div>
                <div class="plasma-inner-box p-2.5 rounded-xl">
                    <div class="text-[9px] font-bold text-slate-400 uppercase">Media / Sett.</div>
                    <div class="text-base font-black text-emerald-300 mt-0.5">${c.avgPerWeek}</div>
                    <div class="text-[9px] text-slate-500">sedute</div>
                </div>
            </div>

            <div class="text-[10px] text-slate-400 text-center bg-slate-950/60 py-1.5 px-3 rounded-xl border border-slate-800/80">
                Ogni allenamento aggiunge <b class="text-orange-300">+1 fuoco</b> • Se resti fermo 7 giorni interi di fila si azzerano.
            </div>
        </div>
    `;
}

// ==================== APERTURA DELLE 4 PAGINE DEDICATE REPORT ====================
function openReportSubpage(section) {
    if (!lastComputedReport) renderReportDashboard();

    if (section === 'grado') {
        renderGradoSubpage();
        openSubpage('subpage-report-grado');
    } else if (section === 'giornate') {
        renderGiornateSubpage();
        openSubpage('subpage-report-giornate');
    } else if (section === 'ranked') {
        renderRankedSubpage();
        openSubpage('subpage-report-ranked');
    } else if (section === 'allenamento') {
        renderTrainingAnalysisSubpage();
        openSubpage('subpage-report-allenamento');
    }
}

// ==================== PAGINA 1: GRADO GENERALE ====================
function renderGradoSubpage() {
    const body = document.getElementById('report-grado-page-body');
    if (!body || !lastComputedReport) return;

    const c = lastComputedReport.costanzaData;
    const compAll = getVolumeComparison(c.totalAllTimeKg);

    const roadmapCards = VOLUME_BADGES.map((b, idx) => {
        const unlocked = idx <= c.currentBadgeIdx;
        const isCurrent = idx === c.currentBadgeIdx;
        return `
            <div class="plasma-inner-box rounded-2xl p-3 flex items-center justify-between gap-3 ${isCurrent ? 'border-cyan-400/60 shadow-[0_0_16px_rgba(34,211,238,0.2)]' : (unlocked ? b.border : 'opacity-45')}">
                <div class="flex items-center gap-3 min-w-0">
                    <div class="w-11 h-11 rounded-xl bg-slate-950 border ${unlocked ? b.border : 'border-slate-800'} flex items-center justify-center text-xl shrink-0">
                        ${b.icon}
                    </div>
                    <div class="min-w-0">
                        <div class="flex items-center gap-1.5">
                            <span class="text-sm font-black text-white">${b.name}</span>
                            ${isCurrent ? '<span class="text-[8px] font-black uppercase bg-cyan-400 text-slate-950 px-1.5 py-0.5 rounded-full">Attuale</span>' : ''}
                            ${unlocked && !isCurrent ? '<i class="fas fa-check-circle text-emerald-400 text-xs"></i>' : ''}
                        </div>
                        <div class="text-[10px] text-slate-400 mt-0.5 leading-snug">${b.desc}</div>
                    </div>
                </div>
                <div class="text-right shrink-0">
                    <div class="text-xs font-black" style="color:${b.color}">${b.minKg === 0 ? '0 kg' : (b.minKg / 1000) + 't'}</div>
                    <div class="text-[9px] text-slate-500">${formatKg(b.minKg)} kg</div>
                </div>
            </div>
        `;
    }).join('');

    body.innerHTML = `
        <div class="bg-gradient-to-br ${c.curBadge.bg} rounded-2xl p-5 border ${c.curBadge.border} shadow-2xl space-y-4">
            <div class="flex items-center gap-4">
                <div class="w-16 h-16 rounded-2xl bg-slate-950/80 border ${c.curBadge.border} flex items-center justify-center text-4xl shrink-0 shadow-inner">
                    ${c.curBadge.icon}
                </div>
                <div class="min-w-0">
                    <div class="text-[10px] font-extrabold uppercase tracking-wider" style="color:${c.curBadge.color}">Il Tuo Grado Attuale</div>
                    <div class="text-2xl font-black text-white leading-tight">Grado ${c.curBadge.name}</div>
                    <div class="text-xs text-slate-300 mt-1">${c.curBadge.desc}</div>
                </div>
            </div>

            <div class="plasma-inner-box rounded-2xl p-3.5 space-y-2">
                <div class="flex justify-between items-baseline text-xs">
                    <span class="font-bold text-slate-300">Volume Totale Sollevato</span>
                    <span class="font-black text-white text-base">${formatKg(c.totalAllTimeKg)} kg</span>
                </div>
                <div class="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                    <div class="h-full rounded-full transition-all duration-500" style="width:${c.pctToNext}%; background:${c.curBadge.color}; box-shadow:0 0 12px ${c.curBadge.color};"></div>
                </div>
                <div class="flex justify-between items-center text-[10px] text-slate-400">
                    <span>${c.nextBadge ? `Mancano <b class="text-white">${formatKg(c.remainingKg)} kg</b> per ${c.nextBadge.icon} <b>${c.nextBadge.name}</b>` : 'Hai raggiunto il Grado Massimo Stellare! 🏆'}</span>
                    <span class="font-black" style="color:${c.curBadge.color}">${c.pctToNext}%</span>
                </div>
            </div>

            <div class="bg-slate-950/75 rounded-xl p-3 border border-violet-500/30 flex items-center gap-3">
                <span class="text-2xl shrink-0">${compAll.icon}</span>
                <div class="text-[11px] text-slate-200 leading-snug">${compAll.text}</div>
            </div>
        </div>

        <div class="plasma-card rounded-2xl p-4 space-y-2.5">
            <div class="text-[10px] font-extrabold text-cyan-400 uppercase tracking-wider mb-1">Scala Completa dei Gradi</div>
            ${roadmapCards}
        </div>
    `;
}

// ==================== PAGINA 2: ANALISI GIORNATE ====================
function renderGiornateSubpage() {
    const body = document.getElementById('report-giornate-page-body');
    if (!body || !lastComputedReport) return;

    const allLogs = lastComputedReport.allLogs || [];
    const byDate = {};
    allLogs.forEach(l => {
        if (!byDate[l.date]) byDate[l.date] = [];
        byDate[l.date].push(l);
    });

    const datesDesc = Object.keys(byDate).sort((a, b) => b.localeCompare(a));
    const totalAllKg = allLogs.reduce((acc, l) => acc + l.volume, 0);
    const totalComp = getVolumeComparison(totalAllKg);

    if (datesDesc.length === 0) {
        body.innerHTML = `<div class="plasma-card rounded-2xl p-8 text-center text-xs text-slate-400 border-dashed">Nessuna giornata di allenamento registrata finora. Registra i tuoi carichi nella sezione <b>Progressi</b>!</div>`;
        return;
    }

    if (!reportState.selectedWorkoutDate || !byDate[reportState.selectedWorkoutDate]) {
        reportState.selectedWorkoutDate = datesDesc[0];
    }

    const selDate = reportState.selectedWorkoutDate;
    const dayLogs = byDate[selDate];
    const dayVol = dayLogs.reduce((s, x) => s + x.volume, 0);
    const daySets = dayLogs.reduce((s, x) => s + x.sets, 0);
    const dayReps = dayLogs.reduce((s, x) => s + (x.totalReps || (x.sets * x.reps)), 0);
    const burn = typeof calculateWorkoutCaloriesForDate === 'function' ? calculateWorkoutCaloriesForDate(selDate) : { kcal: 0 };
    const dayComp = getVolumeComparison(dayVol);

    const exGroups = {};
    const musclesSet = new Set();
    dayLogs.forEach(l => {
        if (!exGroups[l.name]) exGroups[l.name] = { name: l.name, category: l.category, sets: 0, vol: 0, items: [] };
        exGroups[l.name].sets += l.sets;
        exGroups[l.name].vol += l.volume;
        exGroups[l.name].items.push(l);
        if (l.category && l.category !== 'Personalizzato') musclesSet.add(l.category);
    });

    const exDetailHtml = Object.values(exGroups).map(g => {
        const setsLine = g.items.map(it => {
            const dot = it.effort === 'easy' ? '🟢' : (it.effort === 'hard' ? '🔴' : '🟡');
            if (it.mode === 'failure' && Array.isArray(it.setDetails) && it.setDetails.length > 0) {
                const firstW = parseFloat(it.setDetails[0].weight) || 0;
                const varW = it.setDetails.some(sd => (parseFloat(sd.weight) || 0) !== firstW);
                if (varW) {
                    const detailTxt = it.setDetails.map(sd => `${sd.reps}×${sd.weight}kg`).join(' • ');
                    return `<span class="bg-orange-950/50 px-2 py-0.5 rounded-md border border-orange-500/40 text-[10px] font-semibold text-orange-200">🔥 ${escapeHtml(detailTxt)} ${dot}</span>`;
                }
                const repsSeq = it.setDetails.map(sd => sd.reps).join('•');
                return `<span class="bg-orange-950/50 px-2 py-0.5 rounded-md border border-orange-500/40 text-[10px] font-semibold text-orange-200">🔥 ${escapeHtml(repsSeq)} @ <b class="text-emerald-400">${escapeHtml(firstW)}kg</b> ${dot}</span>`;
            }
            return `<span class="bg-slate-950 px-2 py-0.5 rounded-md border border-slate-800 text-[10px] font-semibold text-slate-200">${it.sets}×${it.reps} @ <b class="text-emerald-400">${it.weight}kg</b> ${dot}</span>`;
        }).join(' ');
        return `
            <div class="plasma-inner-box p-3 rounded-xl">
                <div class="flex justify-between items-center gap-2 mb-1.5">
                    <span class="text-xs font-black text-white truncate">${escapeHtml(g.name)}</span>
                    <span class="text-[11px] font-black text-cyan-400 shrink-0">${formatKg(g.vol)} kg</span>
                </div>
                <div class="flex flex-wrap gap-1">${setsLine}</div>
            </div>`;
    }).join('');

    const allDaysListHtml = datesDesc.map(d => {
        const list = byDate[d];
        const v = list.reduce((s, x) => s + x.volume, 0);
        const sCount = list.reduce((s, x) => s + x.sets, 0);
        const cats = [...new Set(list.map(x => x.category).filter(c => c && c !== 'Personalizzato'))];
        const isSel = d === selDate;
        return `
            <button type="button" onclick="selectReportWorkoutDate('${d}')" class="w-full text-left p-3 rounded-xl flex items-center justify-between gap-2 transition-all ${isSel ? 'plasma-card-cyan border-cyan-400/60' : 'plasma-inner-box hover:border-violet-500/40'}">
                <div class="min-w-0">
                    <div class="text-xs font-black ${isSel ? 'text-cyan-300' : 'text-white'}">${formatDate(d)} <span class="text-[10px] font-semibold text-slate-400 ml-1">(${sCount} serie)</span></div>
                    <div class="text-[10px] text-slate-400 truncate mt-0.5">${cats.length ? cats.join(' • ') : 'Allenamento'}</div>
                </div>
                <span class="text-xs font-black text-emerald-400 shrink-0">${formatKg(v)} kg</span>
            </button>`;
    }).join('');

    body.innerHTML = `
        <div class="plasma-card-cyan rounded-2xl p-4 space-y-2">
            <div class="flex justify-between items-start gap-2">
                <div>
                    <div class="text-[10px] font-extrabold text-cyan-400 uppercase tracking-wider">Volume Totale Sollevato</div>
                    <div class="text-2xl font-black text-white mt-0.5">${formatKg(totalAllKg)} kg</div>
                </div>
                <span class="text-[10px] font-extrabold bg-slate-950/90 border border-cyan-500/40 text-cyan-300 px-2.5 py-1 rounded-full">${datesDesc.length} giornate</span>
            </div>
            <div class="text-[11px] text-slate-200">${totalComp.icon} ${totalComp.text}</div>
        </div>

        <div class="plasma-card rounded-2xl p-4 space-y-3">
            <div class="flex justify-between items-center border-b border-slate-800 pb-2.5">
                <div>
                    <div class="text-sm font-black text-white"><i class="far fa-calendar-check text-emerald-400 mr-1.5"></i>Sessione del ${formatDate(selDate)}</div>
                    <div class="text-[10px] text-slate-400 mt-0.5">${musclesSet.size ? Array.from(musclesSet).join(' • ') : 'Allenamento Personalizzato'}</div>
                </div>
                <span class="text-xs font-black text-emerald-300 bg-emerald-950/60 border border-emerald-500/40 px-2.5 py-1 rounded-xl">${formatKg(dayVol)} kg</span>
            </div>

            <div class="bg-gradient-to-r from-violet-950/70 to-slate-950 p-3 rounded-xl border border-violet-500/40 flex items-center gap-3">
                <div class="text-3xl shrink-0">${dayComp.icon}</div>
                <div class="text-[11px] text-violet-100 leading-snug">
                    <div class="text-[9px] font-extrabold uppercase text-cyan-400 tracking-wider mb-0.5">Paragone Potenza Sessione</div>
                    ${dayComp.text}
                </div>
            </div>

            <div class="grid grid-cols-3 gap-2 text-center">
                <div class="plasma-inner-box p-2 rounded-xl">
                    <div class="text-[9px] font-bold text-cyan-400 uppercase">Serie</div>
                    <div class="text-sm font-black text-white">${daySets}</div>
                </div>
                <div class="plasma-inner-box p-2 rounded-xl">
                    <div class="text-[9px] font-bold text-amber-400 uppercase">Ripetizioni</div>
                    <div class="text-sm font-black text-white">${dayReps}</div>
                </div>
                <div class="plasma-inner-box p-2 rounded-xl">
                    <div class="text-[9px] font-bold text-orange-400 uppercase">Stima Kcal</div>
                    <div class="text-sm font-black text-orange-300">~${burn.kcal}</div>
                </div>
            </div>

            <div class="space-y-2">${exDetailHtml}</div>
        </div>

        <div class="plasma-card rounded-2xl p-4 space-y-2.5">
            <div class="text-[10px] font-extrabold text-violet-300 uppercase tracking-wider">Tutte le Giornate Registrate</div>
            <div class="space-y-2">${allDaysListHtml}</div>
        </div>
    `;
}

function selectReportWorkoutDate(dateStr) {
    reportState.selectedWorkoutDate = dateStr;
    renderGiornateSubpage();
    const bodyScroll = document.querySelector('#subpage-report-giornate .app-subpage-body');
    if (bodyScroll) bodyScroll.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==================== PAGINA 3: RANKED MUSCOLARE (MANICHINO + GRADI) ====================
function getIntensityVolumeMultiplier(score) {
    const num = Number(score) || 0;
    if (num >= 3) return 1.0;
    if (num === 2) return 0.6;
    if (num === 1) return 0.3;
    return 0;
}

function getMuscleBadgeByVolume(volKg) {
    let current = MUSCLE_TIER_BADGES[0];
    let next = null;
    for (let i = 0; i < MUSCLE_TIER_BADGES.length; i++) {
        if (volKg >= MUSCLE_TIER_BADGES[i].minKg) {
            current = MUSCLE_TIER_BADGES[i];
            next = MUSCLE_TIER_BADGES[i + 1] || null;
        }
    }
    const missingKg = next ? Math.max(0, Math.ceil(next.minKg - volKg)) : 0;
    let pctToNext = 100;
    if (next) {
        const span = Math.max(1, next.minKg - current.minKg);
        pctToNext = Math.min(100, Math.max(0, Math.round(((volKg - current.minKg) / span) * 100)));
    }
    return { current, next, missingKg, pctToNext };
}

function computeMuscleRankedVolumes(logs) {
    const muscleKeys = [
        'front-chest-upper', 'front-chest-lower', 'front-shoulder', 'front-biceps',
        'front-forearm', 'front-abs', 'front-abs-lower', 'front-obliques',
        'front-quads', 'front-adductors', 'back-traps', 'back-lats',
        'back-lowerback', 'back-shoulder', 'back-triceps', 'back-glutes',
        'back-hamstrings', 'front-calves', 'back-calves'
    ];
    const totals = {};
    muscleKeys.forEach(k => { totals[k] = 0; });

    (logs || []).forEach(l => {
        const m = l.muscles || {};
        Object.entries(m).forEach(([mKey, score]) => {
            if (!Object.prototype.hasOwnProperty.call(totals, mKey)) return;
            totals[mKey] += (l.volume || 0) * getIntensityVolumeMultiplier(score);
        });
    });

    const displayMuscles = [
        { layerId: 'rep-layer-chest-upper', label: 'Petto Alto', vol: totals['front-chest-upper'] || 0 },
        { layerId: 'rep-layer-chest-lower', label: 'Petto Basso', vol: totals['front-chest-lower'] || 0 },
        { layerId: 'rep-layer-shoulders-front', label: 'Spalle Ant/Lat', vol: totals['front-shoulder'] || 0 },
        { layerId: 'rep-layer-biceps', label: 'Bicipiti', vol: totals['front-biceps'] || 0 },
        { layerId: 'rep-layer-forearms', label: 'Avambracci', vol: totals['front-forearm'] || 0 },
        { layerId: 'rep-layer-abs-upper', label: 'Addome Alto', vol: totals['front-abs'] || 0 },
        { layerId: 'rep-layer-abs-lower', label: 'Addome Basso', vol: totals['front-abs-lower'] || 0 },
        { layerId: 'rep-layer-obliques', label: 'Obliqui', vol: totals['front-obliques'] || 0 },
        { layerId: 'rep-layer-quads', label: 'Quadricipiti', vol: totals['front-quads'] || 0 },
        { layerId: 'rep-layer-adductors', label: 'Adduttori', vol: totals['front-adductors'] || 0 },
        { layerId: 'rep-layer-traps', label: 'Trapezi', vol: totals['back-traps'] || 0 },
        { layerId: 'rep-layer-lats', label: 'Dorsali', vol: totals['back-lats'] || 0 },
        { layerId: 'rep-layer-lowerback', label: 'Lombari', vol: totals['back-lowerback'] || 0 },
        { layerId: 'rep-layer-shoulders-rear', label: 'Spalle Post.', vol: totals['back-shoulder'] || 0 },
        { layerId: 'rep-layer-triceps', label: 'Tricipiti', vol: totals['back-triceps'] || 0 },
        { layerId: 'rep-layer-glutes', label: 'Glutei', vol: totals['back-glutes'] || 0 },
        { layerId: 'rep-layer-hamstrings', label: 'Femorali', vol: totals['back-hamstrings'] || 0 },
        { layerId: 'rep-layer-calves', label: 'Polpacci', vol: Math.max(totals['front-calves'] || 0, totals['back-calves'] || 0) }
    ];

    return { totals, displayMuscles };
}

function renderRankedSubpage() {
    if (!lastComputedReport) return;
    const { displayMuscles } = lastComputedReport.rankedTotals || computeMuscleRankedVolumes(lastComputedReport.allLogs);

    const legendEl = document.getElementById('report-muscle-badge-legend');
    if (legendEl) {
        legendEl.innerHTML = MUSCLE_TIER_BADGES.map(b => `
            <div class="plasma-inner-box rounded-xl p-2 flex items-center gap-2">
                <span class="w-3.5 h-3.5 rounded-full shrink-0 border border-white/25" style="background:${b.color}; box-shadow:${b.glow};"></span>
                <div class="min-w-0">
                    <div class="text-[10px] font-extrabold text-white truncate">${b.icon} ${b.name}</div>
                    <div class="text-[9px] text-slate-400 font-mono">${b.minKg === 0 ? '0 kg' : formatKg(b.minKg) + '+ kg'}</div>
                </div>
            </div>`).join('');
    }

    displayMuscles.forEach(item => {
        const layer = document.getElementById(item.layerId);
        if (!layer) return;
        const img = layer.querySelector('img');
        if (!img) return;
        if (item.vol <= 0) {
            layer.style.opacity = '0';
            layer.style.visibility = 'hidden';
            img.style.filter = 'none';
        } else {
            const { current } = getMuscleBadgeByVolume(item.vol);
            layer.style.visibility = 'visible';
            layer.style.opacity = '0.92';
            img.style.filter = `drop-shadow(1000px 0 0 ${current.color}) ${current.glow !== 'none' ? 'drop-shadow(' + current.glow + ')' : ''}`;
        }
    });

    const listEl = document.getElementById('report-muscle-mannequin-list');
    if (!listEl) return;

    const sorted = [...displayMuscles].sort((a, b) => b.vol - a.vol);
    listEl.innerHTML = sorted.map(item => {
        const { current, next, missingKg, pctToNext } = getMuscleBadgeByVolume(item.vol);
        const isZero = item.vol <= 0;
        const progressHtml = isZero
            ? `<div class="mt-1 text-[10px] text-slate-500">Nessun volume registrato ancora per questo gruppo.</div>`
            : (next
                ? `<div class="mt-1.5">
                        <div class="flex justify-between items-center text-[10px] mb-1">
                            <span class="text-slate-300">Mancano <b class="text-white">${formatKg(missingKg)} kg</b> per ${next.icon} <b>${next.name}</b></span>
                            <span class="font-bold text-cyan-300">${pctToNext}%</span>
                        </div>
                        <div class="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                            <div class="h-full rounded-full transition-all duration-300" style="width:${pctToNext}%; background:${current.color};"></div>
                        </div>
                   </div>`
                : `<div class="mt-1 text-[10px] font-extrabold text-purple-300">🌟 Grado Massimo Stellare Raggiunto!</div>`);

        return `
            <div class="plasma-inner-box p-3 rounded-xl ${isZero ? 'opacity-55' : ''}">
                <div class="flex justify-between items-center gap-2">
                    <div class="text-xs font-extrabold text-white flex items-center gap-2">
                        <span class="w-3 h-3 rounded-full inline-block shrink-0" style="background:${isZero ? '#334155' : current.color}; box-shadow:${isZero ? 'none' : current.glow};"></span>
                        <span>${item.label}</span>
                    </div>
                    <div class="text-right shrink-0">
                        <span class="text-xs font-black ${isZero ? 'text-slate-500' : current.textClass}">${isZero ? 'Non attivo' : current.icon + ' ' + current.name}</span>
                        <span class="text-[11px] font-bold text-slate-300 ml-1.5">(${formatKg(item.vol)} kg)</span>
                    </div>
                </div>
                ${progressHtml}
            </div>`;
    }).join('');
}

// ==================== PAGINA 4: ANALISI ALLENAMENTO (RADAR + CRESCITA % + STALLO) ====================
function computeOverloadAndStallData(allLogs, periodLogs, bounds) {
    const stallThreshold = getStallThreshold();
    const activeRoutineExNames = new Set();
    if (typeof currentRoutine !== 'undefined' && currentRoutine && currentRoutine.days) {
        Object.values(currentRoutine.days).forEach(d => {
            (d.exercises || []).forEach(ex => {
                if (!ex.deletedFromRoutine && !ex.isSwapSub) activeRoutineExNames.add(ex.name);
            });
        });
    }

    const byEx = {};
    allLogs.forEach(l => {
        if (!byEx[l.name]) byEx[l.name] = [];
        byEx[l.name].push(l);
    });

    const progressing = [];
    const stalled = [];
    const allEvaluated = [];
    const prs = [];

    Object.entries(byEx).forEach(([exName, logs]) => {
        const sorted = [...logs]
            .filter(l => l.date <= bounds.endStr)
            .sort((a, b) => a.date.localeCompare(b.date));
        if (sorted.length === 0) return;

        const inRoutine = activeRoutineExNames.has(exName);
        const periodOnly = sorted.filter(l => l.date >= bounds.startStr && l.date <= bounds.endStr);
        const beforePeriod = sorted.filter(l => l.date < bounds.startStr);

        // PR nel periodo
        if (periodOnly.length > 0) {
            const maxPeriod1RM = Math.max(...periodOnly.map(x => x.oneRM));
            const maxPeriodW = Math.max(...periodOnly.map(x => x.weight));
            const prevBest1RM = beforePeriod.length > 0 ? Math.max(...beforePeriod.map(x => x.oneRM)) : 0;
            if (maxPeriod1RM > 0 && (beforePeriod.length === 0 || maxPeriod1RM > prevBest1RM)) {
                prs.push({
                    name: exName,
                    oneRM: maxPeriod1RM,
                    maxWeight: maxPeriodW,
                    gain: prevBest1RM > 0 ? +(maxPeriod1RM - prevBest1RM).toFixed(1) : null
                });
            }
        }

        // Aggrega per data seduta (carico max, 1RM migliore, volume e rep totali della seduta)
        const seenDays = {};
        sorted.forEach(l => {
            const sc = l.oneRM || l.volume;
            const tReps = l.totalReps || (l.sets * l.reps);
            if (!seenDays[l.date]) {
                seenDays[l.date] = { date: l.date, sc, w: l.weight, vol: l.volume, totalReps: tReps };
            } else {
                if (l.weight > seenDays[l.date].w) seenDays[l.date].w = l.weight;
                if (sc > seenDays[l.date].sc) seenDays[l.date].sc = sc;
                seenDays[l.date].vol += l.volume;
                seenDays[l.date].totalReps += tReps;
            }
        });
        const dayArr = Object.values(seenDays).sort((a, b) => a.date.localeCompare(b.date));
        if (dayArr.length === 0) return;

        const periodDays = dayArr.filter(d => d.date >= bounds.startStr && d.date <= bounds.endStr);
        const beforePeriodDays = dayArr.filter(d => d.date < bounds.startStr);

        // 1. Conta sedute consecutive sullo stesso livello senza migliorare né carico né rep/1RM
        let refW = dayArr[0].w;
        let refSc = dayArr[0].sc;
        let refReps = dayArr[0].totalReps;
        let stagnantSessions = 1;
        let lastProgressDate = dayArr[0].date;

        for (let i = 1; i < dayArr.length; i++) {
            const cur = dayArr[i];
            const prev = dayArr[i - 1];
            const weightImproved = cur.w > refW;
            const repsOr1RMImproved = (cur.w >= refW) && (cur.sc > refSc + 0.1 || cur.totalReps > refReps);
            const recoveryAfterDrop = (cur.w > prev.w && prev.w < refW * 0.92);

            if (weightImproved || recoveryAfterDrop) {
                refW = cur.w;
                refSc = cur.sc;
                refReps = cur.totalReps;
                stagnantSessions = 1;
                lastProgressDate = cur.date;
            } else if (repsOr1RMImproved) {
                refSc = Math.max(refSc, cur.sc);
                refReps = Math.max(refReps, cur.totalReps);
                stagnantSessions = 1;
                lastProgressDate = cur.date;
            } else {
                stagnantSessions++;
            }
        }

        // 2. Calcola % di crescita / variazione nel periodo selezionato
        let baseline = null;
        let latest = null;
        let basisText = '';

        if (periodDays.length >= 2) {
            baseline = periodDays[0];
            latest = periodDays[periodDays.length - 1];
            basisText = `${formatDate(baseline.date)} ➔ ${formatDate(latest.date)}`;
        } else if (periodDays.length === 1 && beforePeriodDays.length > 0) {
            baseline = beforePeriodDays[beforePeriodDays.length - 1];
            latest = periodDays[0];
            basisText = `vs ${formatDate(baseline.date)}`;
        } else if (periodDays.length === 1) {
            baseline = periodDays[0];
            latest = periodDays[0];
            basisText = `1 seduta (${formatDate(latest.date)})`;
        }

        let pctDiff = 0;
        let weightDiff = 0;
        if (baseline && latest && baseline.sc > 0) {
            pctDiff = +(((latest.sc - baseline.sc) / baseline.sc) * 100).toFixed(1);
            weightDiff = +(latest.w - baseline.w).toFixed(1);
        }

        // Regola Stallo personalizzabile:
        // fermo per almeno `stallThreshold` sedute consecutive senza progredire (né peso né rep/1RM),
        // oppure calo reale di rendimento (1RM in discesa significativa).
        const latestDayAll = dayArr[dayArr.length - 1];
        const prevDayAll = dayArr.length >= 2 ? dayArr[dayArr.length - 2] : null;
        const isDecliningRecent = !!(prevDayAll && latestDayAll.sc < prevDayAll.sc * 0.97 && latestDayAll.w <= prevDayAll.w);
        const isDecliningPeriod = !!(baseline && latest && baseline !== latest && pctDiff < -2.0);
        const isStagnantStall = (refW > 0 && stagnantSessions >= stallThreshold);

        const isStalled = (inRoutine || periodOnly.length > 0) && dayArr.length >= 2 && (isStagnantStall || isDecliningPeriod || isDecliningRecent);

        let stallReason = '';
        if (isStagnantStall) {
            stallReason = `Fermo a ${latestDayAll.w} kg da ${stagnantSessions} sedute (soglia: ${stallThreshold})`;
        } else if (isDecliningPeriod || isDecliningRecent) {
            stallReason = weightDiff < 0
                ? `In calo (${weightDiff} kg, ${pctDiff}%)`
                : `Rendimento in calo (${pctDiff}%)`;
        }

        if (isStalled) {
            stalled.push({
                name: exName,
                curW: latestDayAll.w,
                prevW: baseline ? baseline.w : (prevDayAll ? prevDayAll.w : latestDayAll.w),
                refW,
                pctDiff,
                weightDiff,
                stagnantSessions,
                lastProgressDate,
                reason: stallReason,
                isDeclining: !isStagnantStall && (isDecliningPeriod || isDecliningRecent),
                inRoutine
            });
        }

        if (periodDays.length > 0 && baseline && latest) {
            const entry = {
                name: exName,
                pctDiff,
                curW: latest.w,
                prevW: baseline.w,
                weightDiff,
                basisText,
                sessionsCount: periodDays.length,
                stagnantSessions,
                isStalled,
                stallReason,
                inRoutine
            };
            allEvaluated.push(entry);
            if (!isStalled && (pctDiff > 0 || weightDiff > 0)) {
                progressing.push(entry);
            }
        }
    });

    progressing.sort((a, b) => (b.pctDiff - a.pctDiff) || (b.weightDiff - a.weightDiff));
    stalled.sort((a, b) => (b.isDeclining ? 1 : 0) - (a.isDeclining ? 1 : 0) || b.stagnantSessions - a.stagnantSessions);
    allEvaluated.sort((a, b) => b.pctDiff - a.pctDiff);
    prs.sort((a, b) => (b.gain || 0) - (a.gain || 0));

    const totalCompare = progressing.length + stalled.length;
    const overloadIndex = totalCompare > 0 ? Math.round((progressing.length / totalCompare) * 100) : 0;

    return { stallThreshold, overloadIndex, progressing, stalled, allEvaluated, prs };
}

function renderTrainingAnalysisSubpage() {
    if (!lastComputedReport) renderReportDashboard();
    const { periodLogs, bounds, overloadData } = lastComputedReport;

    const periodBadge = document.getElementById('report-active-period-badge');
    if (periodBadge) periodBadge.innerText = bounds.label;

    // 1. RADAR GRUPPI MUSCOLARI ALLENATI NEL PERIODO
    const groups = { Petto: 0, Dorso: 0, Gambe: 0, Spalle: 0, Braccia: 0, Addome: 0 };
    let rearDeltSets = 0;
    let frontDeltSets = 0;

    periodLogs.forEach(l => {
        const m = l.muscles || {};
        const hasDetailed = Object.keys(m).length > 0;
        if (hasDetailed) {
            if ((m['front-chest-upper'] || 0) + (m['front-chest-lower'] || 0) > 0) groups.Petto += l.sets;
            if ((m['back-lats'] || 0) + (m['back-traps'] || 0) + (m['back-lowerback'] || 0) > 0) groups.Dorso += l.sets;
            if ((m['front-quads'] || 0) + (m['back-hamstrings'] || 0) + (m['back-glutes'] || 0) + (m['front-adductors'] || 0) + (m['front-calves'] || 0) + (m['back-calves'] || 0) > 0) groups.Gambe += l.sets;
            if ((m['front-shoulder'] || 0) + (m['back-shoulder'] || 0) > 0) groups.Spalle += l.sets;
            if ((m['front-biceps'] || 0) + (m['back-triceps'] || 0) + (m['front-forearm'] || 0) > 0) groups.Braccia += l.sets;
            if ((m['front-abs'] || 0) + (m['front-abs-lower'] || 0) + (m['front-obliques'] || 0) > 0) groups.Addome += l.sets;
            if ((m['back-shoulder'] || 0) >= 1) rearDeltSets += l.sets;
            if ((m['front-shoulder'] || 0) >= 1) frontDeltSets += l.sets;
        } else {
            if (l.category === 'Petto') groups.Petto += l.sets;
            else if (l.category === 'Dorso e Lombari') groups.Dorso += l.sets;
            else if (l.category === 'Gambe') groups.Gambe += l.sets;
            else if (l.category === 'Spalle') groups.Spalle += l.sets;
            else if (l.category === 'Braccia') groups.Braccia += l.sets;
            else if (l.category === 'Addome e Core') groups.Addome += l.sets;
        }
    });

    const canvas = document.getElementById('report-radar-chart');
    if (canvas && typeof Chart !== 'undefined') {
        if (reportRadarChart) reportRadarChart.destroy();
        reportRadarChart = new Chart(canvas.getContext('2d'), {
            type: 'radar',
            data: {
                labels: Object.keys(groups),
                datasets: [{
                    label: 'Serie Allenanti',
                    data: Object.values(groups),
                    backgroundColor: 'rgba(168, 85, 247, 0.28)',
                    borderColor: '#22d3ee',
                    borderWidth: 2.5,
                    pointBackgroundColor: '#e879f9',
                    pointBorderColor: '#05050c',
                    pointBorderWidth: 2,
                    pointRadius: 4.5
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } },
                scales: {
                    r: {
                        beginAtZero: true,
                        grid: { color: 'rgba(168, 85, 247, 0.22)' },
                        angleLines: { color: 'rgba(34, 211, 238, 0.2)' },
                        pointLabels: { color: '#f8fafc', font: { size: 11, weight: 'bold' } },
                        ticks: { display: false }
                    }
                }
            }
        });
    }

    const diagnosisEl = document.getElementById('report-radar-diagnosis');
    if (diagnosisEl) {
        const entries = Object.entries(groups);
        const totalSets = entries.reduce((s, [, v]) => s + v, 0);
        if (totalSets === 0) {
            diagnosisEl.innerHTML = `<span class="text-slate-400">Nessuna serie registrata in questo periodo (${bounds.label}).</span>`;
        } else {
            entries.sort((a, b) => b[1] - a[1]);
            const top = entries[0];
            const low = entries[entries.length - 1];
            let rearWarning = '';
            if (frontDeltSets >= 6 && rearDeltSets < frontDeltSets * 0.35) {
                rearWarning = `<div class="mt-2 text-amber-300 text-[11px]"><i class="fas fa-exclamation-triangle mr-1"></i><b>Deltoidi Posteriori:</b> ${frontDeltSets} serie anteriori/laterali vs solo ${rearDeltSets} posteriori.</div>`;
            }
            diagnosisEl.innerHTML = `
                <div class="grid grid-cols-2 gap-2 mb-2">
                    <div class="bg-slate-950/80 p-2 rounded-xl border border-emerald-500/35 text-center">
                        <div class="text-[9px] font-bold text-emerald-400 uppercase">Più Allenato</div>
                        <div class="text-xs font-black text-white">${top[0]} (${top[1]} serie)</div>
                    </div>
                    <div class="bg-slate-950/80 p-2 rounded-xl border border-rose-500/35 text-center">
                        <div class="text-[9px] font-bold text-rose-400 uppercase">Più Trascurato</div>
                        <div class="text-xs font-black text-white">${low[0]} (${low[1]} serie)</div>
                    </div>
                </div>
                <div class="text-[11px] text-slate-300">
                    ${low[1] === 0 ? `⚠️ Nessuna serie registrata per <b>${low[0]}</b> in questo periodo.` : `Distribuzione su <b>${totalSets} serie</b> nel periodo. Dai più attenzione a <b>${low[0]}</b> per massimizzare la simmetria.`}
                    ${rearWarning}
                </div>`;
        }
    }

    // 2. RADAR STALLO CONFIGURABILE + CRESCITA ESERCIZI
    const container = document.getElementById('report-overload-body');
    if (!container) return;

    const { stallThreshold, overloadIndex, progressing, stalled, allEvaluated, prs } = overloadData;
    const activePreset = getStallLevelInfoForThreshold(stallThreshold);

    const presetButtonsHtml = STALL_LEVEL_PRESETS.map(p => {
        const isSelected = stallThreshold === p.value;
        const btnCls = isSelected
            ? 'plasma-btn-primary font-black'
            : 'bg-slate-950/85 border border-slate-800 text-slate-300 hover:border-cyan-400/50 font-bold';
        return `
            <button type="button" onclick="setStallThreshold(${p.value})" class="p-2 rounded-xl text-center transition-all ${btnCls}">
                <div class="text-[10px] leading-tight">${p.label}</div>
                <div class="text-[9px] ${isSelected ? 'text-cyan-100' : 'text-slate-400'} mt-0.5">${p.range}</div>
            </button>`;
    }).join('');

    const guideItemsHtml = STALL_LEVEL_PRESETS.map(p => `
        <div class="bg-slate-950/85 border border-slate-800/90 rounded-xl p-2.5">
            <div class="flex items-center justify-between gap-2 mb-1">
                <span class="text-[11px] font-black ${p.color}">${p.label} <span class="text-slate-500 font-semibold">(${p.exp})</span></span>
                <span class="text-[10px] font-extrabold text-white bg-slate-900 px-2 py-0.5 rounded-md border border-slate-700">${p.range}</span>
            </div>
            <p class="text-[10px] text-slate-300 leading-snug">${p.advice}</p>
        </div>`).join('');

    const stallConfigHtml = `
        <div class="plasma-inner-box p-3 rounded-xl border-violet-500/35 mb-4 space-y-3">
            <div class="flex items-center justify-between gap-2">
                <div class="min-w-0">
                    <div class="text-[10px] font-extrabold text-cyan-400 uppercase tracking-wider"><i class="fas fa-sliders-h mr-1"></i>Soglia Segnalazione Stallo</div>
                    <div class="text-[10px] text-slate-400 mt-0.5">Segnala dopo <b class="text-white">${stallThreshold} sedute</b> senza migliorare peso o rep</div>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                    <button type="button" onclick="adjustStallThreshold(-1)" ${stallThreshold <= STALL_THRESHOLD_MIN ? 'disabled' : ''} class="w-8 h-8 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 hover:border-cyan-400 disabled:opacity-35 font-black flex items-center justify-center">
                        <i class="fas fa-minus text-[10px]"></i>
                    </button>
                    <span class="min-w-[2.4rem] text-center text-sm font-black text-cyan-300 bg-slate-950 border border-cyan-500/40 rounded-lg py-1 px-1.5">${stallThreshold}</span>
                    <button type="button" onclick="adjustStallThreshold(1)" ${stallThreshold >= STALL_THRESHOLD_MAX ? 'disabled' : ''} class="w-8 h-8 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 hover:border-cyan-400 disabled:opacity-35 font-black flex items-center justify-center">
                        <i class="fas fa-plus text-[10px]"></i>
                    </button>
                </div>
            </div>

            <div class="grid grid-cols-3 gap-1.5">
                ${presetButtonsHtml}
            </div>

            <div class="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
                <span class="text-[10px] text-slate-400">Fascia attiva: <b class="${activePreset.color}">${activePreset.label}</b></span>
                <button type="button" onclick="toggleStallGuide()" class="text-[10px] font-extrabold text-cyan-400 hover:underline flex items-center gap-1">
                    <i class="fas fa-book-medical"></i> ${reportState.showStallGuide ? 'Nascondi consigli' : 'Consigli ACSM / NSCA'}
                </button>
            </div>

            ${reportState.showStallGuide ? `
            <div class="space-y-2 pt-1">
                ${guideItemsHtml}
                <div class="bg-cyan-950/35 border border-cyan-500/35 rounded-xl p-2.5 text-[10px] text-cyan-100 leading-relaxed">
                    <b class="text-cyan-300"><i class="fas fa-wrench mr-1"></i>Cosa modificare se scatta lo stallo:</b><br>
                    • <b>Micro-progressione:</b> aggiungi 1–2 rep prima di alzare il carico (regola NSCA <i>2-for-2</i>) oppure usa microcarichi (+1 / +1,25 kg).<br>
                    • <b>Scarico (Deload):</b> riduci volume o carico del 15–25% per 1 settimana se sei bloccato su più esercizi insieme.<br>
                    • <b>Variante / Ordine:</b> cambia presa, macchinario o sposta l'esercizio all'inizio della seduta.
                </div>
            </div>` : ''}
        </div>
    `;

    const stallHtml = stalled.length > 0
        ? stalled.map(s => `
            <div class="flex justify-between items-center gap-2 bg-rose-950/40 border border-rose-500/45 p-3 rounded-xl">
                <div class="min-w-0">
                    <div class="text-xs font-black text-rose-200 flex items-center gap-1.5 flex-wrap">
                        <span>${escapeHtml(s.name)}</span>
                        <span class="text-[8px] font-black uppercase bg-rose-500 text-white px-1.5 py-0.5 rounded">STALLO</span>
                    </div>
                    <div class="text-[10px] text-slate-300 mt-0.5">${escapeHtml(s.reason)}</div>
                </div>
                <span class="text-xs font-black text-rose-400 shrink-0">${s.isDeclining ? (s.pctDiff + '%') : (s.stagnantSessions + ' sed.')}</span>
            </div>`).join('')
        : `<div class="text-xs text-emerald-300 bg-emerald-950/35 border border-emerald-500/35 p-3 rounded-xl text-center font-bold"><i class="fas fa-check-circle mr-1"></i>Nessun esercizio in stallo (soglia: ${stallThreshold} sedute) o in calo!</div>`;

    const allExHtml = allEvaluated.length > 0
        ? allEvaluated.map(e => {
            const isPos = e.pctDiff > 0;
            const isNeg = e.pctDiff < 0;
            const pctColor = e.isStalled ? 'text-rose-400' : (isPos ? 'text-emerald-400' : (isNeg ? 'text-rose-400' : 'text-slate-300'));
            const sign = isPos ? '+' : '';
            const borderCls = e.isStalled ? 'border-rose-500/40' : (isPos ? 'border-emerald-500/35' : 'border-slate-800');
            return `
                <div class="plasma-inner-box ${borderCls} p-3 rounded-xl flex justify-between items-center gap-2">
                    <div class="min-w-0">
                        <div class="text-xs font-extrabold text-white flex items-center gap-1.5 flex-wrap">
                            <span class="truncate">${escapeHtml(e.name)}</span>
                            ${e.isStalled ? '<span class="text-[8px] font-black bg-rose-500/25 text-rose-300 border border-rose-500/40 px-1.5 py-0.5 rounded">STALLO</span>' : ''}
                        </div>
                        <div class="text-[10px] text-slate-400 mt-0.5">${e.prevW} kg ➔ <b class="text-cyan-300">${e.curW} kg</b> • ${e.basisText}</div>
                    </div>
                    <div class="text-right shrink-0">
                        <div class="text-xs font-black ${pctColor}">${sign}${e.pctDiff}%</div>
                        <div class="text-[9px] text-slate-500">${e.weightDiff > 0 ? '+' : ''}${e.weightDiff} kg</div>
                    </div>
                </div>`;
        }).join('')
        : `<div class="text-xs text-slate-500 text-center py-4 plasma-inner-box rounded-xl">Nessun esercizio registrato nelle date selezionate (${bounds.label}).</div>`;

    const prsHtml = prs.length > 0
        ? prs.slice(0, 5).map(pr => `
            <div class="plasma-inner-box p-2.5 rounded-xl border-amber-500/35 flex justify-between items-center gap-2">
                <div class="min-w-0">
                    <div class="text-xs font-black text-white truncate"><span class="text-[9px] bg-amber-400 text-slate-950 font-black px-1.5 py-0.5 rounded mr-1.5">PR</span>${escapeHtml(pr.name)}</div>
                    <div class="text-[10px] text-slate-400 mt-0.5">Max: <b>${pr.maxWeight} kg</b> • 1RM: <b class="text-amber-300">${pr.oneRM} kg</b></div>
                </div>
                ${pr.gain ? `<span class="text-xs font-black text-amber-400 shrink-0">+${pr.gain} kg</span>` : `<span class="text-[10px] font-bold text-cyan-400 shrink-0">Record</span>`}
            </div>`).join('')
        : '';

    container.innerHTML = `
        <div class="plasma-inner-box p-3 rounded-xl flex justify-between items-center gap-2 mb-3">
            <div>
                <div class="text-[10px] font-bold text-slate-400 uppercase">Indice Sovraccarico</div>
                <div class="text-xs text-white mt-0.5"><b class="text-emerald-400">${progressing.length}</b> in crescita • <b class="text-rose-400">${stalled.length}</b> in stallo</div>
            </div>
            <span class="text-xs font-black px-2.5 py-1 rounded-full ${overloadIndex >= 60 ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40' : 'bg-amber-950/80 text-amber-300 border border-amber-500/40'}">${overloadIndex}%</span>
        </div>

        ${stallConfigHtml}

        <div class="mb-4 space-y-2">
            <div class="text-[10px] font-black text-rose-400 uppercase tracking-wider"><i class="fas fa-exclamation-triangle mr-1"></i>Segnalazione Stallo (Fermo ≥${stallThreshold} sedute o in calo)</div>
            ${stallHtml}
            ${stalled.length > 0 ? `
            <div class="bg-slate-950/75 border border-amber-500/30 rounded-xl p-2.5 text-[10px] text-amber-200/90 leading-snug">
                <i class="fas fa-lightbulb text-amber-400 mr-1"></i><b>Suggerimento:</b> prova ad aggiungere 1–2 rep prima di salire di peso, usa microcarichi (+1/1,25 kg) oppure valuta una settimana di scarico (-20% volume).
            </div>` : ''}
        </div>

        <div class="mb-4 space-y-2">
            <div class="text-[10px] font-black text-cyan-400 uppercase tracking-wider"><i class="fas fa-percent mr-1"></i>Crescita Esercizi nel Periodo (${bounds.label})</div>
            ${allExHtml}
        </div>

        ${prsHtml ? `
        <div class="space-y-2">
            <div class="text-[10px] font-black text-amber-400 uppercase tracking-wider"><i class="fas fa-trophy mr-1"></i>Record Personali (PR) del Periodo</div>
            ${prsHtml}
        </div>` : ''}
    `;
}

// ==================== DATI AUX PER CARD WRAPPED (NUTRIZIONE & MISURE) ====================
function computeNutritionSummary(bounds) {
    const profile = safeReportParse(localStorage.getItem('user_profile'), {});
    const peso = parseFloat(profile.peso) || 0;
    const dietDates = [];
    let sumKcal = 0, sumP = 0, sumC = 0, sumF = 0;

    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key || !key.startsWith('diet_log_')) continue;
        const dStr = key.replace('diet_log_', '');
        if (dStr < bounds.startStr || dStr > bounds.endStr) continue;
        const items = safeReportParse(localStorage.getItem(key), []);
        if (!items.length) continue;
        dietDates.push(dStr);
        items.forEach(it => { sumKcal += (it.kcal || 0); sumP += (it.p || 0); sumC += (it.c || 0); sumF += (it.f || 0); });
    }

    let waterDays = 0, sumWater = 0;
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key || !key.startsWith('water_log_')) continue;
        const dStr = key.replace('water_log_', '');
        if (dStr < bounds.startStr || dStr > bounds.endStr) continue;
        const g = parseInt(localStorage.getItem(key) || '0', 10);
        if (g > 0) { waterDays++; sumWater += g; }
    }

    const avgLiters = waterDays > 0 ? +((sumWater / waterDays) * 0.25).toFixed(2) : 0;
    if (dietDates.length === 0) return { hasData: false, avgLiters };

    const n = dietDates.length;
    const avgKcal = Math.round(sumKcal / n);
    const avgP = Math.round(sumP / n);
    const avgC = Math.round(sumC / n);
    const avgF = Math.round(sumF / n);
    const protPerKg = peso > 0 ? (avgP / peso).toFixed(2) : null;
    return { hasData: true, avgKcal, avgP, avgC, avgF, protPerKg, avgLiters };
}

function computeMeasuresSummary(bounds) {
    const hist = safeReportParse(localStorage.getItem('measurements_history'), [])
        .filter(m => m && m.date)
        .sort((a, b) => a.date.localeCompare(b.date));
    let inRange = hist.filter(m => m.date >= bounds.startStr && m.date <= bounds.endStr);
    if (inRange.length < 2 && hist.length >= 2) inRange = [hist[0], hist[hist.length - 1]];
    if (inRange.length < 2) return { hasData: false, deltas: [] };

    const first = inRange[0];
    const last = inRange[inRange.length - 1];
    const keys = [
        { k: 'spalle', l: 'Spalle' }, { k: 'petto', l: 'Petto' }, { k: 'braccia', l: 'Braccia' },
        { k: 'vita', l: 'Vita' }, { k: 'fianchi', l: 'Fianchi' }, { k: 'cosce', l: 'Cosce' }, { k: 'polpacci', l: 'Polpacci' }
    ];
    const deltas = [];
    keys.forEach(({ k, l }) => {
        const v1 = parseFloat(first[k]), v2 = parseFloat(last[k]);
        if (v1 > 0 && v2 > 0) deltas.push({ label: l, v1, v2, diff: +(v2 - v1).toFixed(1) });
    });
    return { hasData: deltas.length > 0, deltas };
}

// ==================== CARD REPORT CONDIVISIBILE (WRAPPED PLASMA GLOW) ====================
function drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

function openShareableReportModal() {
    if (!lastComputedReport) renderReportDashboard();
    const modal = document.getElementById('report-share-modal');
    if (modal) { modal.classList.remove('hidden'); modal.classList.add('flex'); }
    renderShareableCanvasCard();
}

function closeShareableReportModal() {
    const modal = document.getElementById('report-share-modal');
    if (modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); }
}

function renderShareableCanvasCard() {
    const canvas = document.getElementById('report-share-canvas');
    if (!canvas || !lastComputedReport) return;
    const ctx = canvas.getContext('2d');
    const W = 1080, H = 1350;
    canvas.width = W;
    canvas.height = H;

    const r = lastComputedReport;
    const prof = safeReportParse(localStorage.getItem('user_profile'), {});
    const userName = [prof.nome, prof.cognome].filter(Boolean).join(' ') || 'Atleta FitProgress';

    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#05050c');
    grad.addColorStop(0.5, '#120c28');
    grad.addColorStop(1, '#081b2c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    const glow1 = ctx.createRadialGradient(880, 190, 20, 880, 190, 440);
    glow1.addColorStop(0, 'rgba(168, 85, 247, 0.42)');
    glow1.addColorStop(1, 'rgba(168, 85, 247, 0)');
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, W, H);

    const glow2 = ctx.createRadialGradient(180, 1140, 20, 180, 1140, 460);
    glow2.addColorStop(0, 'rgba(6, 182, 212, 0.34)');
    glow2.addColorStop(1, 'rgba(6, 182, 212, 0)');
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#22d3ee';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('FITPROGRESS • PLASMA WRAPPED', 70, 95);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 58px sans-serif';
    ctx.fillText(userName.toUpperCase(), 70, 165);

    ctx.fillStyle = '#c084fc';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(`PERIODO: ${r.bounds.label.toUpperCase()}`, 70, 215);

    drawRoundRect(ctx, W - 340, 70, 270, 96, 28);
    ctx.fillStyle = 'rgba(10, 12, 28, 0.9)';
    ctx.fill();
    ctx.strokeStyle = r.costanzaData.curBadge.color;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('GRADO STORICO', W - 310, 108);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 32px sans-serif';
    ctx.fillText(`${r.costanzaData.curBadge.icon} ${r.costanzaData.curBadge.name.toUpperCase()}`, W - 310, 148);

    drawRoundRect(ctx, 70, 265, W - 140, 235, 34);
    ctx.fillStyle = 'rgba(18, 22, 46, 0.85)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#22d3ee';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('GHISA SOLLEVATA TOTALE', 110, 325);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 84px sans-serif';
    ctx.fillText(`${formatKg(r.costanzaData.totalAllTimeKg)} KG`, 110, 415);

    const comp = getVolumeComparison(r.costanzaData.totalAllTimeKg);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(`${comp.icon} Equivalente a: ${comp.short}`, 110, 468);

    const boxW = (W - 170) / 2;
    const boxH = 190;
    const startY = 535;
    const cards = [
        { title: '🔥 FUOCHI ATTIVI', val: `${r.costanzaData.activeFires} FUOCHI`, sub: `${r.costanzaData.totalAllTimeWorkouts} totali • ${r.costanzaData.avgPerWeek}/sett.`, accent: '#f97316' },
        { title: '📈 SOVRACCARICO', val: `${r.overloadData.overloadIndex || 0}% CRESCITA`, sub: `${r.overloadData.prs.length} PR • ${r.overloadData.stalled.length} in stallo`, accent: '#10b981' },
        { title: '🍽️ NUTRIZIONE MEDIA', val: r.nutritionData.hasData ? `${r.nutritionData.avgKcal} KCAL/G` : 'N/D', sub: r.nutritionData.hasData ? `Pro: ${r.nutritionData.avgP}g • 💧 ${r.nutritionData.avgLiters}L` : 'Registra i pasti nella Dieta', accent: '#22d3ee' },
        { title: '📏 MISURE CORPOREE', val: r.measuresData.hasData ? `${r.measuresData.deltas.length} ZONE` : 'N/D', sub: r.measuresData.hasData ? r.measuresData.deltas.slice(0, 2).map(d => `${d.label} ${d.diff > 0 ? '+' : ''}${d.diff}cm`).join(' • ') : 'Salva 2 misure nel Profilo', accent: '#c084fc' }
    ];

    cards.forEach((c, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const x = 70 + col * (boxW + 30);
        const y = startY + row * (boxH + 30);
        drawRoundRect(ctx, x, y, boxW, boxH, 28);
        ctx.fillStyle = 'rgba(12, 14, 30, 0.9)';
        ctx.fill();
        ctx.strokeStyle = c.accent;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.fillStyle = c.accent;
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText(c.title, x + 32, y + 52);

        ctx.fillStyle = '#ffffff';
        ctx.font = '900 42px sans-serif';
        ctx.fillText(c.val, x + 32, y + 115);

        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 22px sans-serif';
        ctx.fillText(c.sub, x + 32, y + 158);
    });

    drawRoundRect(ctx, 70, 985, W - 140, 210, 30);
    ctx.fillStyle = 'rgba(18, 22, 46, 0.85)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(236, 72, 153, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#f472b6';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('🏆 HIGHLIGHT & RECORD DEL PERIODO', 110, 1042);

    if (r.overloadData.prs.length > 0) {
        const topPr = r.overloadData.prs[0];
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 44px sans-serif';
        ctx.fillText(topPr.name.slice(0, 26), 110, 1108);
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 28px sans-serif';
        ctx.fillText(`Carico Max: ${topPr.maxWeight} kg  •  1RM Stimato: ${topPr.oneRM} kg`, 110, 1158);
    } else {
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 38px sans-serif';
        ctx.fillText(`Record Streak: ${r.costanzaData.longestSessionStreak} giorni consecutivi 🔥`, 110, 1110);
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 26px sans-serif';
        ctx.fillText(`Allenamenti nel periodo: ${r.costanzaData.periodWorkouts}`, 110, 1158);
    }

    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('Generato con FitProgress • Plasma Glow', 70, 1285);
}

function downloadShareableCardPNG() {
    const canvas = document.getElementById('report-share-canvas');
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `FitProgress-Report-${getTodayStr()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
}

function buildShareableTextSummary() {
    if (!lastComputedReport) return '';
    const r = lastComputedReport;
    const comp = getVolumeComparison(r.costanzaData.totalAllTimeKg);
    let txt = `🏋️‍♂️ *FITPROGRESS REPORT (${r.bounds.label})*\n`;
    txt += `🏅 Grado Generale: ${r.costanzaData.curBadge.icon} *${r.costanzaData.curBadge.name}* (${formatKg(r.costanzaData.totalAllTimeKg)} kg • ${comp.icon} ${comp.short})\n`;
    txt += `🔥 Fuochi Attivi: *${r.costanzaData.activeFires}* (${r.costanzaData.totalAllTimeWorkouts} allenamenti totali • ${r.costanzaData.avgPerWeek}/sett.)\n`;
    if (r.overloadData.prs.length > 0) {
        const pr = r.overloadData.prs[0];
        txt += `🏆 Top PR: *${pr.name}* — ${pr.maxWeight} kg (1RM: ${pr.oneRM} kg)\n`;
    }
    if (r.overloadData.stalled.length > 0) {
        txt += `⚠️ In stallo (soglia ${r.overloadData.stallThreshold} sed.): ${r.overloadData.stalled.slice(0, 3).map(s => s.name).join(', ')}\n`;
    }
    return txt;
}

async function nativeShareReportCard() {
    const text = buildShareableTextSummary();
    const canvas = document.getElementById('report-share-canvas');
    if (navigator.share && canvas) {
        try {
            const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
            const file = new File([blob], `FitProgress-Report-${getTodayStr()}.png`, { type: 'image/png' });
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({ title: 'Il mio Report FitProgress', text, files: [file] });
                return;
            }
            await navigator.share({ title: 'Il mio Report FitProgress', text });
            return;
        } catch (err) {
            console.log('Share annullata o non supportata:', err);
        }
    }
    copyShareableReportText();
}

function copyShareableReportText() {
    const text = buildShareableTextSummary();
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text)
            .then(() => alert("Report testuale copiato!"))
            .catch(() => prompt("Copia il testo del report:", text));
    } else {
        prompt("Copia il testo del report:", text);
    }
}