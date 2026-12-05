// ============================================================================
// FITPROGRESS — GUIDES.JS (PARTE 1 di 2)
// Database Scientifico Verificato (ACSM, NSCA, ISSN, AND/DC/ACSM, EFSA,
// SINU-LARN, WHO, Schoenfeld/Helms), Calcolatori Frazionali Dettagliati
// (Sotto-muscoli & Spinta/Tirata) e Pagina Guida
// ============================================================================

const SCIENCE_GUIDES_DB = [
    // ==================== ALLENAMENTO ====================
    {
        id: 'volume-settimanale',
        cat: 'Allenamento',
        icon: 'fa-layer-group',
        accent: 'cyan',
        title: 'Volume Settimanale per Ipertrofia',
        source: 'ACSM • Schoenfeld et al.',
        summary: 'La fascia più efficace per stimolare la crescita muscolare è di 10–20 serie allenanti a settimana per singolo gruppo muscolare.',
        points: [
            '6–9 serie/settimana: zona base efficace per principianti, mantenimento o gruppi secondari.',
            '10–20 serie/settimana: zona ottimale per la maggior parte degli atleti intermedi e avanzati.',
            'Conteggio frazionale: gli esercizi primari valgono 1 serie piena; i muscoli sinergisti (es. tricipiti nelle spinte o bicipiti nelle tirate) valgono 0,5 o 0,25 serie.'
        ]
    },
    {
        id: 'rir-cedimento',
        cat: 'Allenamento',
        icon: 'fa-fire',
        accent: 'orange',
        title: 'Scala RIR / RPE e Uso del Cedimento',
        source: 'Helms • Zourdos • ACSM',
        summary: 'Allenarsi vicino al cedimento (1–3 ripetizioni in riserva, RIR) genera quasi tutto lo stimolo ipertrofico con molta meno fatica.',
        points: [
            'Sforzo 🟢 (RIR 4+): margine ampio, utile per tecnica, riscaldamento o scarico; se capita spesso, alza il carico.',
            'Sforzo 🟡 (RIR 1–3): zona ideale per la maggior parte delle serie allenanti.',
            'Sforzo 🔴 (RIR 0 / Cedimento): efficace e sicuro su macchinari e isolamento; usalo con parsimonia su multiarticolari pesanti (squat, stacchi, panca).'
        ]
    },
    {
        id: 'recuperi-serie',
        cat: 'Allenamento',
        icon: 'fa-stopwatch',
        accent: 'violet',
        title: 'Tempi di Recupero tra le Serie',
        source: 'NSCA • ACSM',
        summary: 'Recuperi troppo brevi riducono le ripetizioni e il volume meccanico totale, limitando forza e ipertrofia.',
        points: [
            'Multiarticolari pesanti (Squat, Stacchi, Panca, Rematori, Trazioni): 2–3+ minuti per ripristinare fosfocreatina e SNC.',
            'Esercizi di isolamento e macchinari monoarticolari (Curl, Leg Extension, Alzate Laterali): 60–90 secondi sono di norma sufficienti.',
            'Se il fiato o il bruciore ti fanno crollare le rep nella serie successiva, aggiungi 30–60 secondi di recupero.'
        ]
    },
    {
        id: 'progressione-stallo',
        cat: 'Allenamento',
        icon: 'fa-chart-line',
        accent: 'emerald',
        title: 'Sovraccarico Progressivo & Gestione Stallo',
        source: 'ACSM • NSCA (Regola 2-for-2)',
        summary: 'Il muscolo cresce quando lo stimolo nel tempo aumenta per carico, ripetizioni o qualità tecnica, con ritmi diversi per esperienza.',
        points: [
            'Regola NSCA 2-for-2: se superi di 2 rep il target nell’ultima serie per 2 allenamenti di fila, aumenta il carico del 2,5–5% (parte alta) o 5–10% (gambe).',
            'Soglie stallo consigliate: Principiante 2–3 sedute, Intermedio 4–5 sedute, Avanzato 6–8 sedute.',
            'In caso di stallo prolungato su più esercizi: riduci volume o carico del 15–25% per 1 settimana (deload).'
        ]
    },
    {
        id: 'spinta-tirata',
        cat: 'Allenamento',
        icon: 'fa-balance-scale',
        accent: 'cyan',
        title: 'Bilanciamento Spinta vs Tirata',
        source: 'NSCA • ACSM',
        summary: 'Equilibrare il volume tra esercizi di spinta e tirata protegge la cuffia dei rotatori e migliora postura e simmetria.',
        points: [
            'Rapporto ideale Spinta (Petto + Deltoidi ant.) : Tirata (Dorso + Deltoidi post.) vicino a 1:1.',
            'Eccesso di spinta (rapporto sopra 1,35:1) aumenta lo stress sul deltoide anteriore e sui tendini pettorali.',
            'Inserisci regolarmente tirate orizzontali (Pulley, Rematori) e lavoro mirato ai deltoidi posteriori (Face Pull, Rear Delt).'
        ]
    },

    // ==================== RECUPERO & MOBILITA' ====================
    {
        id: 'warmup-ramp',
        cat: 'Recupero',
        icon: 'fa-fire-alt',
        accent: 'orange',
        title: 'Riscaldamento Protocollo RAMP',
        source: 'NSCA',
        summary: 'Un buon warm-up alza temperatura, mobilità attiva e attivazione nervosa senza stancare il muscolo prima delle serie allenanti.',
        points: [
            'R.A.M.P.: Raise (alza battito/temperatura), Activate (attiva muscoli target), Mobilise (mobilità dinamica), Potentiate (avvicinamento carico).',
            'Evita stretching statico prolungato (oltre 45–60 s) sui muscoli target subito prima di spingere pesante: può ridurre temporaneamente la forza.',
            'Nelle serie di avvicinamento al carico tieni poche ripetizioni (5 → 3 → 1–2) per attivare il sistema nervoso senza accumulare lattato.'
        ]
    },
    {
        id: 'doms-recupero',
        cat: 'Recupero',
        icon: 'fa-bed',
        accent: 'amber',
        title: 'Recupero Muscolare, DOMS e Sonno',
        source: 'ACSM • NSCA • NSF',
        summary: 'Il muscolo si ricostruisce durante il riposo, non durante l’allenamento. I DOMS non sono un requisito per crescere.',
        points: [
            'Finestra di recupero muscolare media: 48–72 ore prima di riallenare intensamente lo stesso distretto.',
            'DOMS leggero (indolenzimento diffuso del ventre muscolare) è normale; un dolore acuto, localizzato su tendini o articolazioni, richiede stop o sostituzione.',
            'Sonno: 7–9 ore a notte supportano recupero neuromuscolare, gestione della fame e sintesi proteica.'
        ]
    },

    // ==================== NUTRIZIONE ====================
    {
        id: 'proteine-fabbisogno',
        cat: 'Nutrizione',
        icon: 'fa-drumstick-bite',
        accent: 'cyan',
        title: 'Proteine per Ipertrofia e Definizione',
        source: 'ISSN Position Stand',
        summary: 'Un apporto proteico adeguato e distribuito nei pasti massimizza la sintesi proteica muscolare (MPS) e preserva la massa magra.',
        points: [
            'Mantenimento / Massa (Bulk): 1,6 – 2,2 g di proteine per kg di peso corporeo al giorno.',
            'Definizione (Cut): 2,0 – 2,4 g/kg (o su massa magra) aiutano a proteggere il muscolo in deficit calorico e aumentano la sazietà.',
            'Distribuzione pratica: circa 0,25–0,40 g/kg per pasto (25–40 g a pasto) copre bene la soglia di leucina.'
        ]
    },
    {
        id: 'grassi-ormoni',
        cat: 'Nutrizione',
        icon: 'fa-droplet',
        accent: 'fuchsia',
        title: 'Grassi Essenziali e Salute Ormonale',
        source: 'SINU (LARN) • ISSN',
        summary: 'Ridurre eccessivamente i grassi per tagliare calorie può compromettere assetto ormonale, energia e assorbimento vitaminico.',
        points: [
            'Quota consigliata: circa il 20–35% delle calorie giornaliere, evitando di scendere stabilmente sotto 0,6–0,7 g/kg.',
            'Privilegia grassi insaturi (olio EVO, frutta secca, pesce azzurro/salmone, avocado) limitando i grassi saturi sotto il 10% delle kcal.',
            'Riduci i grassi solo nei 60–90 minuti subito prima dell’allenamento per velocizzare lo svuotamento gastrico.'
        ]
    },
    {
        id: 'timing-preworkout',
        cat: 'Nutrizione',
        icon: 'fa-bolt',
        accent: 'emerald',
        title: 'Timing dei Pasti e Pre-Workout',
        source: 'AND / DC / ACSM • ISSN',
        summary: 'Il totale giornaliero conta più di tutto, ma curare cosa e quando mangi prima della palestra migliora nettamente la resa.',
        points: [
            'Pasto completo (carboidrati + proteine + grassi/fibre): ideale 2–3 ore prima della sessione.',
            'Spuntino rapido pre-workout (30–60 min prima): privilegia carboidrati facili da digerire (banana, gallette, miele, riso soffiato) con pochi grassi.',
            'Post-workout: se ti sei allenato a digiuno o dopo 4+ ore dall’ultimo pasto, assumi proteine + carboidrati entro 1–2 ore.'
        ]
    },
    {
        id: 'idratazione-sport',
        cat: 'Nutrizione',
        icon: 'fa-tint',
        accent: 'cyan',
        title: 'Idratazione Quotidiana e Sportiva',
        source: 'EFSA • ACSM',
        summary: 'Anche una disidratazione lieve (circa il 2% del peso corporeo) può ridurre forza, resistenza e concentrazione.',
        points: [
            'Base quotidiana (EFSA): circa 30–35 ml per kg di peso corporeo (in media 2,0 L donna / 2,5 L uomo da liquidi totali).',
            'Bonus allenamento (ACSM): aggiungi circa 400–600 ml per ora di attività fisica e sorseggia 300–500 ml nelle 2 ore pre-seduta.',
            'Indicatore pratico immediato: urine giallo paglierino chiaro segnalano una buona idratazione.'
        ]
    },
    {
        id: 'obiettivi-composizione',
        cat: 'Nutrizione',
        icon: 'fa-ruler-combined',
        accent: 'violet',
        title: 'Ritmi di Cut/Bulk & Stima Massa Grassa',
        source: 'ISSN • Helms et al.',
        summary: 'Variazioni di peso graduali proteggono la massa muscolare in definizione e limitano l’accumulo di grasso in massa.',
        points: [
            'Definizione sostenibile (Cut): -0,5% / -1% del peso corporeo a settimana (deficit moderato del 15–20%).',
            'Aumento massa (Bulk): +0,25% / +0,5% del peso a settimana (surplus controllato del 10–15%).',
            'Formula US Navy (circonferenze): ottima per seguire il trend nel tempo, ma ha un margine di errore stimato di ±3–4% sul valore assoluto.'
        ]
    },

    // ==================== INTEGRATORI & STILE DI VITA ====================
    {
        id: 'creatina-issn',
        cat: 'Integratori',
        icon: 'fa-flask',
        accent: 'emerald',
        title: 'Creatina Monoidrato',
        source: 'ISSN Position Stand • EFSA',
        summary: 'L’integratore sportivo con le prove più solide su forza, potenza ripetuta e recupero tra serie intense.',
        points: [
            'Dosaggio standard: 3–5 g al giorno tutti i giorni (anche nei giorni di riposo); la fase di carico non è obbligatoria.',
            'Funziona per saturazione muscolare (in ~3–4 settimane): l’orario di assunzione conta pochissimo, conta la costanza.',
            'Può causare un aumento di 0,5–1,5 kg di acqua intracellulare nel muscolo: è un effetto fisiologico positivo, non grasso.'
        ]
    },
    {
        id: 'caffeina-efsa',
        cat: 'Integratori',
        icon: 'fa-mug-hot',
        accent: 'amber',
        title: 'Caffeina & Pre-Workout',
        source: 'EFSA • ISSN',
        summary: 'Migliora vigilanza e percezione dello sforzo, ma va dosata nel rispetto dei limiti di sicurezza e del sonno.',
        points: [
            'Dose ergogenica (ISSN): 3–6 mg/kg circa 45–60 minuti prima dell’allenamento.',
            'Limiti di sicurezza EFSA per adulti sani: massimo 400 mg/giorno totali e massimo 200 mg in singola assunzione.',
            'Evitala nelle 6–8 ore prima di dormire: un sonno peggiore annulla i benefici del pre-workout.'
        ]
    },
    {
        id: 'alcol-recupero',
        cat: 'Integratori',
        icon: 'fa-wine-glass',
        accent: 'rose',
        title: 'Alcol, Recupero & Sintesi Proteica',
        source: 'ISSN • WHO',
        summary: 'L’alcol apporta 7 kcal/g senza micronutrienti e interferisce con sonno, idratazione e sintesi proteica post-allenamento.',
        points: [
            'Dosi elevate nel post-workout possono ridurre la sintesi proteica muscolare (MPS) anche con un pasto proteico.',
            'L’alcol frammenta la fase REM del sonno e aumenta la diuresi, peggiorando il recupero del giorno seguente.',
            'Strategia pratica nelle serate sgarro: alterna ogni drink con 1 bicchiere d’acqua e assicurati di coprire il target proteico nei pasti precedenti.'
        ]
    }
];

// Definizione completa dei 9 gruppi principali + 2 gruppi minori con i rispettivi sotto-muscoli
const VOLUME_GROUP_DEFS = [
    {
        id: 'petto',
        label: 'Petto',
        isMinor: false,
        fallbackCat: 'Petto',
        subMuscles: [
            { keys: ['front-chest-upper'], label: 'Petto Alto' },
            { keys: ['front-chest-lower'], label: 'Petto Basso' }
        ]
    },
    {
        id: 'dorso',
        label: 'Dorso',
        isMinor: false,
        fallbackCat: 'Dorso e Lombari',
        subMuscles: [
            { keys: ['back-lats'], label: 'Dorsali' },
            { keys: ['back-traps'], label: 'Trapezi' },
            { keys: ['back-lowerback'], label: 'Lombari' }
        ]
    },
    {
        id: 'spalle',
        label: 'Spalle',
        isMinor: false,
        fallbackCat: 'Spalle',
        subMuscles: [
            { keys: ['front-shoulder'], label: 'Spalle Ant/Lat' },
            { keys: ['back-shoulder'], label: 'Spalle Post.' }
        ]
    },
    {
        id: 'bicipiti',
        label: 'Bicipiti',
        isMinor: false,
        fallbackCat: null,
        subMuscles: [
            { keys: ['front-biceps'], label: 'Bicipiti' }
        ]
    },
    {
        id: 'tricipiti',
        label: 'Tricipiti',
        isMinor: false,
        fallbackCat: null,
        subMuscles: [
            { keys: ['back-triceps'], label: 'Tricipiti' }
        ]
    },
    {
        id: 'quadricipiti',
        label: 'Quadricipiti',
        isMinor: false,
        fallbackCat: null,
        subMuscles: [
            { keys: ['front-quads'], label: 'Quadricipiti' }
        ]
    },
    {
        id: 'femorali_glutei',
        label: 'Femorali & Glutei',
        isMinor: false,
        fallbackCat: null,
        subMuscles: [
            { keys: ['back-hamstrings'], label: 'Femorali' },
            { keys: ['back-glutes'], label: 'Glutei' }
        ]
    },
    {
        id: 'polpacci',
        label: 'Polpacci',
        isMinor: false,
        fallbackCat: null,
        subMuscles: [
            { keys: ['front-calves', 'back-calves'], label: 'Polpacci' }
        ]
    },
    {
        id: 'addome',
        label: 'Addome',
        isMinor: false,
        fallbackCat: 'Addome e Core',
        subMuscles: [
            { keys: ['front-abs'], label: 'Addome Alto' },
            { keys: ['front-abs-lower'], label: 'Addome Basso' },
            { keys: ['front-obliques'], label: 'Obliqui' }
        ]
    },
    {
        id: 'adduttori',
        label: 'Adduttori',
        isMinor: true,
        fallbackCat: null,
        subMuscles: [
            { keys: ['front-adductors'], label: 'Adduttori' }
        ]
    },
    {
        id: 'avambracci',
        label: 'Avambracci',
        isMinor: true,
        fallbackCat: null,
        subMuscles: [
            { keys: ['front-forearm'], label: 'Avambracci' }
        ]
    }
];

const PUSH_SUBMUSCLES = [
    { keys: ['front-chest-upper'], label: 'Petto Alto' },
    { keys: ['front-chest-lower'], label: 'Petto Basso' },
    { keys: ['front-shoulder'], label: 'Spalle Ant/Lat' }
];

const PULL_SUBMUSCLES = [
    { keys: ['back-lats'], label: 'Dorsali' },
    { keys: ['back-traps'], label: 'Trapezi' },
    { keys: ['back-lowerback'], label: 'Lombari' },
    { keys: ['back-shoulder'], label: 'Spalle Post.' }
];

let scienceGuideState = {
    category: 'Tutti',
    query: '',
    openBoxes: {}
};

// Cache ultimo calcolo per aprire istantaneamente le sottoschede dettaglio
let lastRoutineVolumeData = null;
let lastReportVolumeData = null;

// ==================== HELPER SICURI ====================
function gSafeEsc(str) {
    if (typeof escapeHtml === 'function') return escapeHtml(str);
    const d = document.createElement('div');
    d.textContent = String(str || '');
    return d.innerHTML;
}

function gParseJSON(raw, fallback) {
    if (typeof safeParseJSON === 'function') return safeParseJSON(raw, fallback);
    try { return raw ? JSON.parse(raw) : fallback; } catch (e) { return fallback; }
}

function gGetProfile() {
    return gParseJSON(localStorage.getItem('user_profile'), {});
}

function getVolumeGroupById(groupId) {
    return VOLUME_GROUP_DEFS.find(g => g.id === groupId) || null;
}

function formatSetCount(val) {
    const rounded = Math.round((Number(val) || 0) * 100) / 100;
    if (Math.abs(rounded - Math.round(rounded)) < 0.01) return String(Math.round(rounded));
    const oneDec = Math.round(rounded * 10) / 10;
    if (Math.abs(rounded - oneDec) < 0.01) return oneDec.toFixed(1).replace('.', ',');
    return rounded.toFixed(2).replace('.', ',');
}

function toggleGuideInlineBox(boxId) {
    const el = document.getElementById(boxId);
    if (!el) return;
    const willOpen = el.classList.contains('hidden');
    el.classList.toggle('hidden', !willOpen);
    scienceGuideState.openBoxes[boxId] = willOpen;

    const chevron = document.getElementById(boxId + '-chev');
    if (chevron) chevron.style.transform = willOpen ? 'rotate(180deg)' : 'rotate(0deg)';
}

// ==================== CALCOLATORE IDRATAZIONE DINAMICA (EFSA + ACSM) ====================
function getDynamicHydrationTarget(dateStr = null) {
    const p = gGetProfile();
    const peso = parseFloat(p.peso) || 0;
    const sesso = p.sesso || 'M';
    const dStr = dateStr || document.getElementById('diet-date')?.value || (typeof getTodayStr === 'function' ? getTodayStr() : '');

    let baseLiters = peso > 0 ? (peso * 0.033) : (sesso === 'F' ? 2.0 : 2.5);
    baseLiters = Math.max(1.75, Math.min(3.75, baseLiters));

    const burn = (typeof calculateWorkoutCaloriesForDate === 'function' && dStr)
        ? calculateWorkoutCaloriesForDate(dStr)
        : { kcal: 0, sets: 0 };
    const hasWorkout = (burn.sets || 0) > 0;
    const workoutBonusLiters = hasWorkout ? 0.5 : 0;

    const totalLiters = Math.round((baseLiters + workoutBonusLiters) * 4) / 4;
    const glasses = Math.max(6, Math.round(totalLiters / 0.25));

    return {
        liters: totalLiters,
        litersLabel: totalLiters.toFixed(2).replace(/\.00$/, '.0').replace(/(\.\d)0$/, '$1'),
        glasses,
        baseLiters: Math.round(baseLiters * 4) / 4,
        workoutBonusLiters,
        peso,
        hasWorkout
    };
}

// ==================== ANALISI VOLUME FRAZIONALE, SOTTO-MUSCOLI & SPINTA/TIRATA ====================
function isHeavyCompoundExercise(exName) {
    const n = String(exName || '').toLowerCase();
    const keywords = [
        'squat', 'stacchi', 'stacco', 'deadlift', 'panca piana', 'panca inclinata',
        'panca declinata', 'rematore', 't-bar', 'trazioni', 'chin-up', 'lento avanti',
        'military', 'dip alle parallele', 'affondi', 'leg press', 'good morning', 'hip thrust'
    ];
    return keywords.some(kw => n.includes(kw));
}

function getRecoveryAdviceForExercise(exName) {
    if (isHeavyCompoundExercise(exName)) {
        return 'Multiarticolare pesante (NSCA/ACSM): recupero consigliato 2–3+ min (120–180") per preservare forza e tecnica.';
    }
    return 'Isolamento / Macchinario (NSCA/ACSM): recupero consigliato 60–90" (o 90–120" se porti la serie a cedimento).';
}

// Conteggio frazionale (Schoenfeld / ACSM):
// 3 = muscolo primario (100%) | 2 = sinergista medio (50%) | 1 = lieve (25%)
function getFractionalSetFactor(score) {
    const s = Number(score) || 0;
    if (s >= 3) return 1.0;
    if (s === 2) return 0.5;
    if (s === 1) return 0.25;
    return 0;
}

function getSubMuscleScore(musclesObj, keys) {
    let best = 0;
    (keys || []).forEach(k => {
        const sc = Number(musclesObj[k]) || 0;
        if (sc > best) best = sc;
    });
    return best;
}

function createEmptyVolumeBuckets() {
    const totals = {};
    const details = {};
    const subTotals = {};

    VOLUME_GROUP_DEFS.forEach(def => {
        totals[def.id] = 0;
        details[def.id] = [];
        subTotals[def.id] = {};
        def.subMuscles.forEach(sm => {
            subTotals[def.id][sm.label] = 0;
        });
    });

    return {
        totals,
        details,
        subTotals,
        pushSets: 0,
        pullSets: 0,
        pushItems: [],
        pullItems: []
    };
}

function accumulateMuscleSets(buckets, musclesObj, categoryName, sets, exName, contextLabel) {
    const s = parseFloat(sets) || 0;
    if (s <= 0) return;

    const m = musclesObj || {};
    const hasM = Object.keys(m).length > 0;
    const cleanName = exName || 'Esercizio';
    const ctxLbl = contextLabel || '';

    if (hasM) {
        VOLUME_GROUP_DEFS.forEach(def => {
            let maxScore = 0;
            const subHits = [];

            def.subMuscles.forEach(sm => {
                const sc = getSubMuscleScore(m, sm.keys);
                if (sc > 0) {
                    if (sc > maxScore) maxScore = sc;
                    subHits.push({ label: sm.label, intensity: sc });
                    buckets.subTotals[def.id][sm.label] = (buckets.subTotals[def.id][sm.label] || 0) + (s * getFractionalSetFactor(sc));
                }
            });

            if (maxScore > 0) {
                const factor = getFractionalSetFactor(maxScore);
                const effSets = s * factor;
                buckets.totals[def.id] += effSets;
                buckets.details[def.id].push({
                    exName: cleanName,
                    contextLabel: ctxLbl,
                    rawSets: s,
                    effectiveSets: effSets,
                    maxIntensity: maxScore,
                    factor,
                    subHits
                });
            }
        });

        // Calcolo Spinta (Push)
        const pushHits = [];
        let maxPush = 0;
        PUSH_SUBMUSCLES.forEach(sm => {
            const sc = getSubMuscleScore(m, sm.keys);
            if (sc > 0) {
                if (sc > maxPush) maxPush = sc;
                pushHits.push({ label: sm.label, intensity: sc });
            }
        });
        if (maxPush >= 2) {
            buckets.pushSets += s;
            buckets.pushItems.push({
                exName: cleanName,
                contextLabel: ctxLbl,
                sets: s,
                maxIntensity: maxPush,
                hits: pushHits
            });
        }

        // Calcolo Tirata (Pull)
        const pullHits = [];
        let maxPull = 0;
        PULL_SUBMUSCLES.forEach(sm => {
            const sc = getSubMuscleScore(m, sm.keys);
            if (sc > 0) {
                if (sc > maxPull) maxPull = sc;
                pullHits.push({ label: sm.label, intensity: sc });
            }
        });
        if (maxPull >= 2) {
            buckets.pullSets += s;
            buckets.pullItems.push({
                exName: cleanName,
                contextLabel: ctxLbl,
                sets: s,
                maxIntensity: maxPull,
                hits: pullHits
            });
        }
    } else {
        // Fallback per esercizi personalizzati senza mappa muscoli
        const pushFallback = (groupId, factor, intensity, hitLabel) => {
            const eff = s * factor;
            buckets.totals[groupId] += eff;
            buckets.details[groupId].push({
                exName: cleanName,
                contextLabel: ctxLbl,
                rawSets: s,
                effectiveSets: eff,
                maxIntensity: intensity,
                factor,
                subHits: [{ label: hitLabel, intensity }]
            });
        };

        if (categoryName === 'Petto') {
            pushFallback('petto', 1, 3, 'Petto (generico)');
            buckets.pushSets += s;
            buckets.pushItems.push({ exName: cleanName, contextLabel: ctxLbl, sets: s, maxIntensity: 3, hits: [{ label: 'Petto', intensity: 3 }] });
        } else if (categoryName === 'Dorso e Lombari') {
            pushFallback('dorso', 1, 3, 'Dorso (generico)');
            buckets.pullSets += s;
            buckets.pullItems.push({ exName: cleanName, contextLabel: ctxLbl, sets: s, maxIntensity: 3, hits: [{ label: 'Dorso', intensity: 3 }] });
        } else if (categoryName === 'Spalle') {
            pushFallback('spalle', 1, 3, 'Spalle (generico)');
            buckets.pushSets += s;
            buckets.pushItems.push({ exName: cleanName, contextLabel: ctxLbl, sets: s, maxIntensity: 3, hits: [{ label: 'Spalle', intensity: 3 }] });
        } else if (categoryName === 'Gambe') {
            pushFallback('quadricipiti', 0.5, 2, 'Gambe (generico)');
            pushFallback('femorali_glutei', 0.5, 2, 'Gambe (generico)');
        } else if (categoryName === 'Braccia') {
            pushFallback('bicipiti', 0.5, 2, 'Braccia (generico)');
            pushFallback('tricipiti', 0.5, 2, 'Braccia (generico)');
        } else if (categoryName === 'Addome e Core') {
            pushFallback('addome', 1, 3, 'Addome (generico)');
        }
    }
}

function finalizeVolumeBuckets(buckets) {
    Object.keys(buckets.totals).forEach(k => {
        buckets.totals[k] = Math.round(buckets.totals[k] * 100) / 100;
    });
    Object.keys(buckets.subTotals).forEach(gId => {
        Object.keys(buckets.subTotals[gId]).forEach(smLbl => {
            buckets.subTotals[gId][smLbl] = Math.round(buckets.subTotals[gId][smLbl] * 100) / 100;
        });
    });
    return buckets;
}

function computeRoutineWeeklyVolume() {
    const buckets = createEmptyVolumeBuckets();
    let totalExercises = 0;

    if (typeof currentRoutine === 'undefined' || !currentRoutine || !currentRoutine.days) {
        return { ...buckets, totalExercises, sourceLabel: 'Scheda Attiva' };
    }

    const dayKeys = typeof getSortedDayKeys === 'function'
        ? getSortedDayKeys(currentRoutine.days)
        : Object.keys(currentRoutine.days);

    dayKeys.forEach(dk => {
        const day = currentRoutine.days[dk];
        if (!day) return;
        const dayTitle = day.title || dk;
        (day.exercises || []).forEach(ex => {
            if (ex.deletedFromRoutine || ex.isSwapSub) return;
            totalExercises++;
            const sets = parseInt(localStorage.getItem(`${ex.id}-sets`) || ex.defaultSets || '3', 10) || 0;
            if (sets <= 0) return;

            const m = typeof getExerciseMusclesResolved === 'function' ? getExerciseMusclesResolved(ex) : (ex.muscles || {});
            const cat = typeof getExerciseCategoryName === 'function' ? getExerciseCategoryName(ex.name) : 'Personalizzato';
            accumulateMuscleSets(buckets, m, cat, sets, ex.name, dayTitle);
        });
    });

    finalizeVolumeBuckets(buckets);
    const result = {
        ...buckets,
        totalExercises,
        sourceLabel: currentRoutine.name ? `Scheda: ${currentRoutine.name}` : 'Scheda Attiva'
    };
    lastRoutineVolumeData = result;
    return result;
}

function computePeriodWeeklyVolumeAndBalance(periodLogs, bounds) {
    const buckets = createEmptyVolumeBuckets();

    // Aggrega per esercizio nel periodo così la sottoscheda dettaglio resta ordinata e pulita
    const byExercise = {};
    (periodLogs || []).forEach(l => {
        const key = l.name || 'Esercizio';
        if (!byExercise[key]) {
            byExercise[key] = {
                name: key,
                muscles: l.muscles || {},
                category: l.category || 'Personalizzato',
                sets: 0,
                dates: new Set()
            };
        }
        byExercise[key].sets += parseFloat(l.sets) || 0;
        if (l.date) byExercise[key].dates.add(l.date);
    });

    Object.values(byExercise).forEach(item => {
        const sedCount = item.dates.size;
        const ctx = `${sedCount} ${sedCount === 1 ? 'seduta' : 'sedute'}`;
        accumulateMuscleSets(buckets, item.muscles, item.category, item.sets, item.name, ctx);
    });

    finalizeVolumeBuckets(buckets);

    let spanDays = 7;
    if (bounds && bounds.startStr && bounds.endStr && typeof parseLocalYMD === 'function' && bounds.endStr >= bounds.startStr) {
        spanDays = Math.max(7, Math.round((parseLocalYMD(bounds.endStr) - parseLocalYMD(bounds.startStr)) / (1000 * 60 * 60 * 24)) + 1);
    }
    const weeks = spanDays / 7;

    const weeklyTotals = {};
    Object.entries(buckets.totals).forEach(([k, v]) => {
        weeklyTotals[k] = +(v / weeks).toFixed(1);
    });

    const pushPullRatio = buckets.pullSets > 0
        ? +(buckets.pushSets / buckets.pullSets).toFixed(2)
        : (buckets.pushSets > 0 ? 9.9 : 1.0);

    const result = {
        ...buckets,
        weeklyTotals,
        weeks: +weeks.toFixed(1),
        pushPullRatio,
        sourceLabel: bounds && bounds.label ? `Periodo: ${bounds.label}` : 'Analisi Periodo'
    };
    lastReportVolumeData = result;
    return result;
}

// ==================== SCHEDE VERIFICATE INTEGRATORI & ALCOL ====================
function getGymSupplementScienceTip(item) {
    if (!item) return null;
    const n = String(item.name || '').toLowerCase();
    const cat = String(item.cat || '').toLowerCase();

    if (n.includes('creatina')) {
        return {
            badge: 'ISSN • EFSA',
            title: 'Creatina Monoidrato: come usarla bene',
            text: '3–5 g al giorno tutti i giorni (anche a riposo). Non serve fase di carico né sospensione; agisce per saturazione muscolare in 3–4 settimane.'
        };
    }
    if (n.includes('pre-workout') || n.includes('energy drink')) {
        return {
            badge: 'EFSA • ISSN',
            title: 'Caffeina & Sicurezza',
            text: 'Dose efficace: 3–6 mg/kg a 45–60 min pre-seduta. Limiti EFSA per adulti sani: max 400 mg/giorno e 200 mg per singola dose. Evitala 6–8 h prima di dormire.'
        };
    }
    if (n.includes('eaa') || n.includes('bcaa')) {
        return {
            badge: 'ISSN Position Stand',
            title: 'EAA / BCAA vs Proteine Complete',
            text: 'Gli EAA (aminoacidi essenziali completi) supportano meglio la sintesi proteica rispetto ai soli BCAA. Se raggiungi già il target proteico giornaliero, sono opzionali.'
        };
    }
    if (n.includes('whey') || n.includes('casein') || n.includes('vegetal') || n.includes('gainer') || cat.includes('proteine')) {
        return {
            badge: 'ISSN Position Stand',
            title: 'Proteine in Polvere',
            text: 'Strumento pratico per completare il fabbisogno proteico (1,6–2,2 g/kg/die). 1 misurino (20–30 g proteine) stimola bene la MPS; le caseine sono utili a lento rilascio la sera.'
        };
    }
    if (n.includes('ciclodestrine') || n.includes('maltodestrine')) {
        return {
            badge: 'AND / ACSM / ISSN',
            title: 'Carboidrati Intra-Workout',
            text: 'Utili soprattutto in sedute lunghe (oltre 60–75 min) o molto intense per mantenere stabile la glicemia e ritardare il calo di prestazione.'
        };
    }
    return {
        badge: 'ISSN • SINU-LARN',
        title: 'Alimenti & Snack Fitness',
        text: 'Ottimi per aumentare la densità proteica o l’energia pre-allenamento; verifica che il totale giornaliero resti coerente con il tuo obiettivo calorico.'
    };
}

function getAlcoholScienceTip(item) {
    if (!item || !item.isDrink) return null;
    return {
        badge: 'ISSN • WHO',
        title: 'Impatto dell’Alcol su Recupero & Muscolo',
        text: 'L’alcol apporta 7 kcal/g, rallenta la sintesi proteica muscolare (MPS) nel post-workout e frammenta il sonno REM. Strategia: alterna ogni bicchiere con acqua e copri le proteine prima di uscire.'
    };
}

// ==================== PAGINA DEDICATA: GUIDA FITNESS & DIETA (PROFILO) ====================
function ensureScienceGuideSubpage() {
    if (document.getElementById('subpage-science-guide')) return;

    const subpage = document.createElement('div');
    subpage.id = 'subpage-science-guide';
    subpage.className = 'app-subpage';
    subpage.innerHTML = `
        <div class="app-subpage-header">
            <div class="flex items-center gap-3 min-w-0">
                <button onclick="closeSubpage('subpage-science-guide')" class="w-9 h-9 rounded-xl plasma-btn-ghost flex items-center justify-center shrink-0">
                    <i class="fas fa-arrow-left text-sm"></i>
                </button>
                <div class="min-w-0">
                    <h2 class="text-base font-black plasma-text-gradient truncate">Guida Fitness & Dieta</h2>
                    <p class="text-[10px] text-slate-400 truncate">Evidenze ACSM, NSCA, ISSN, EFSA, LARN & WHO</p>
                </div>
            </div>
        </div>

        <div class="app-subpage-body">
            <div class="max-w-md mx-auto space-y-4">
                <div class="plasma-card-cyan rounded-2xl p-3.5 space-y-3">
                    <div class="relative">
                        <i class="fas fa-search absolute left-3.5 top-1/2 -translate-y-1/2 text-cyan-400 text-xs"></i>
                        <input type="text" id="sg-search-input" oninput="filterScienceGuide(null, this.value)" placeholder="Cerca: proteine, creatina, RIR, recupero, acqua..." class="w-full plasma-input rounded-xl pl-9 pr-3 py-2.5 text-xs font-semibold">
                    </div>
                    <div class="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5" id="sg-cat-pills">
                        <button type="button" onclick="filterScienceGuide('Tutti')" id="sg-cat-Tutti" class="px-3 py-1.5 rounded-xl text-[11px] font-black plasma-btn-primary shrink-0">Tutti</button>
                        <button type="button" onclick="filterScienceGuide('Allenamento')" id="sg-cat-Allenamento" class="px-3 py-1.5 rounded-xl text-[11px] font-bold plasma-btn-ghost shrink-0">Allenamento</button>
                        <button type="button" onclick="filterScienceGuide('Nutrizione')" id="sg-cat-Nutrizione" class="px-3 py-1.5 rounded-xl text-[11px] font-bold plasma-btn-ghost shrink-0">Nutrizione</button>
                        <button type="button" onclick="filterScienceGuide('Integratori')" id="sg-cat-Integratori" class="px-3 py-1.5 rounded-xl text-[11px] font-bold plasma-btn-ghost shrink-0">Integratori</button>
                        <button type="button" onclick="filterScienceGuide('Recupero')" id="sg-cat-Recupero" class="px-3 py-1.5 rounded-xl text-[11px] font-bold plasma-btn-ghost shrink-0">Recupero</button>
                    </div>
                </div>

                <div id="sg-cards-container" class="space-y-3"></div>

                <div class="plasma-inner-box rounded-xl p-3 text-[10px] text-slate-400 leading-relaxed text-center">
                    <i class="fas fa-info-circle text-cyan-400 mr-1"></i>
                    Indicazioni informative basate su Position Stand internazionali (ACSM, NSCA, ISSN, EFSA, SINU-LARN, WHO) per adulti sani. Non sostituiscono il parere di medici o nutrizionisti clinici.
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(subpage);
}

function openScienceGuideSubpage(initialCategory = 'Tutti') {
    ensureScienceGuideSubpage();
    scienceGuideState.category = initialCategory || 'Tutti';
    scienceGuideState.query = '';
    const inp = document.getElementById('sg-search-input');
    if (inp) inp.value = '';
    filterScienceGuide(scienceGuideState.category, '');
    if (typeof openSubpage === 'function') openSubpage('subpage-science-guide');
}

function filterScienceGuide(cat = null, query = null) {
    if (cat !== null) scienceGuideState.category = cat;
    if (query !== null) scienceGuideState.query = String(query || '').trim().toLowerCase();

    ['Tutti', 'Allenamento', 'Nutrizione', 'Integratori', 'Recupero'].forEach(c => {
        const btn = document.getElementById(`sg-cat-${c}`);
        if (!btn) return;
        btn.className = (c === scienceGuideState.category)
            ? 'px-3 py-1.5 rounded-xl text-[11px] font-black plasma-btn-primary shrink-0'
            : 'px-3 py-1.5 rounded-xl text-[11px] font-bold plasma-btn-ghost shrink-0';
    });

    renderScienceGuideCards();
}

function renderScienceGuideCards() {
    const box = document.getElementById('sg-cards-container');
    if (!box) return;

    const q = scienceGuideState.query;
    const cat = scienceGuideState.category;

    const filtered = SCIENCE_GUIDES_DB.filter(g => {
        const matchCat = cat === 'Tutti' || g.cat === cat;
        const matchQ = !q ||
            g.title.toLowerCase().includes(q) ||
            g.summary.toLowerCase().includes(q) ||
            g.source.toLowerCase().includes(q) ||
            g.points.some(pt => pt.toLowerCase().includes(q));
        return matchCat && matchQ;
    });

    if (filtered.length === 0) {
        box.innerHTML = `<div class="plasma-card rounded-2xl p-6 text-center text-xs text-slate-400 border-dashed">Nessuna scheda trovata per questa ricerca.</div>`;
        return;
    }

    const accentMap = {
        cyan: 'text-cyan-300 border-cyan-400/35 bg-cyan-500/15',
        emerald: 'text-emerald-300 border-emerald-400/35 bg-emerald-500/15',
        orange: 'text-orange-300 border-orange-400/35 bg-orange-500/15',
        violet: 'text-violet-300 border-violet-400/35 bg-violet-500/15',
        amber: 'text-amber-300 border-amber-400/35 bg-amber-500/15',
        fuchsia: 'text-fuchsia-300 border-fuchsia-400/35 bg-fuchsia-500/15',
        rose: 'text-rose-300 border-rose-400/35 bg-rose-500/15'
    };

    box.innerHTML = filtered.map(g => {
        const pillCls = accentMap[g.accent] || accentMap.cyan;
        const ptsHtml = g.points.map(p => `<li class="text-[11px] text-slate-300 leading-snug pl-1">${gSafeEsc(p)}</li>`).join('');
        return `
            <div class="plasma-card rounded-2xl p-4 space-y-2.5">
                <div class="flex items-start justify-between gap-2">
                    <div class="flex items-center gap-2.5 min-w-0">
                        <div class="w-9 h-9 rounded-xl border ${pillCls} flex items-center justify-center shrink-0">
                            <i class="fas ${g.icon} text-sm"></i>
                        </div>
                        <div class="min-w-0">
                            <h3 class="text-sm font-black text-white leading-snug">${gSafeEsc(g.title)}</h3>
                            <span class="text-[10px] font-extrabold text-cyan-400">${gSafeEsc(g.source)}</span>
                        </div>
                    </div>
                    <span class="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-slate-950 border border-slate-700 text-slate-300 shrink-0">${gSafeEsc(g.cat)}</span>
                </div>
                <p class="text-xs text-slate-200 font-semibold leading-relaxed">${gSafeEsc(g.summary)}</p>
                <ul class="list-disc pl-4 space-y-1.5 plasma-inner-box rounded-xl p-3">${ptsHtml}</ul>
            </div>
        `;
    }).join('');
}
// ============================================================================
// FITPROGRESS — GUIDES.JS (PARTE 2 di 2)
// Sottoschede Interattive (Dettaglio Singolo Muscolo & Spinta vs Tirata) +
// Aggancio Contestuale su Profilo, Dati, Scheda, Warm-up, DOMS, Progressi, Dieta & Report
// ============================================================================

// ==================== SOTTOSCHEDA DETTAGLIO MUSCOLO & SPINTA/TIRATA ====================
function ensureVolumeDetailSubpage() {
    if (document.getElementById('subpage-volume-detail')) return;

    const subpage = document.createElement('div');
    subpage.id = 'subpage-volume-detail';
    subpage.className = 'app-subpage';
    subpage.style.zIndex = '120';
    subpage.innerHTML = `
        <div class="app-subpage-header">
            <div class="flex items-center gap-3 min-w-0">
                <button onclick="closeSubpage('subpage-volume-detail')" class="w-9 h-9 rounded-xl plasma-btn-ghost flex items-center justify-center shrink-0">
                    <i class="fas fa-arrow-left text-sm"></i>
                </button>
                <div class="min-w-0">
                    <h2 id="vd-header-title" class="text-base font-black plasma-text-gradient truncate">Dettaglio Volume</h2>
                    <p id="vd-header-subtitle" class="text-[10px] text-slate-400 truncate">Analisi serie e intensità</p>
                </div>
            </div>
        </div>
        <div class="app-subpage-body">
            <div id="vd-page-body" class="max-w-md mx-auto space-y-4"></div>
        </div>
    `;
    document.body.appendChild(subpage);
}

function getIntensityPillHtml(label, intensity) {
    const sc = Number(intensity) || 1;
    let cls = 'bg-yellow-500/15 text-yellow-200 border-yellow-400/35';
    if (sc >= 3) cls = 'bg-rose-500/20 text-rose-200 border-rose-400/45';
    else if (sc === 2) cls = 'bg-amber-500/20 text-amber-200 border-amber-400/45';
    return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[9px] font-extrabold ${cls}">${gSafeEsc(label)} <span class="opacity-85">• Int. ${sc}</span></span>`;
}

function getVolumeStatusMeta(sets) {
    const s = Number(sets) || 0;
    if (s <= 0) return { tag: 'Non attivo', cls: 'border-slate-700 text-slate-400 bg-slate-900/90' };
    if (s < 6) return { tag: 'Basso', cls: 'border-amber-500/45 text-amber-300 bg-amber-950/50' };
    if (s < 10) return { tag: 'Base', cls: 'border-cyan-500/45 text-cyan-300 bg-cyan-950/50' };
    if (s <= 20) return { tag: 'Ottimale', cls: 'border-emerald-500/45 text-emerald-300 bg-emerald-950/50' };
    return { tag: 'Alto', cls: 'border-rose-500/45 text-rose-300 bg-rose-950/50' };
}

function openVolumeMuscleDetail(source, groupId) {
    ensureVolumeDetailSubpage();

    let data = null;
    if (source === 'report') {
        data = lastReportVolumeData;
    } else {
        data = lastRoutineVolumeData || computeRoutineWeeklyVolume();
    }

    const def = getVolumeGroupById(groupId);
    if (!data || !def) return;

    const isReport = source === 'report';
    const totalEffective = data.totals[groupId] || 0;
    const weeklyAvg = isReport ? ((data.weeklyTotals && data.weeklyTotals[groupId]) || 0) : totalEffective;
    const status = getVolumeStatusMeta(weeklyAvg);
    const items = (data.details && data.details[groupId]) ? [...data.details[groupId]] : [];
    items.sort((a, b) => (b.maxIntensity - a.maxIntensity) || (b.effectiveSets - a.effectiveSets));

    const titleEl = document.getElementById('vd-header-title');
    const subEl = document.getElementById('vd-header-subtitle');
    const bodyEl = document.getElementById('vd-page-body');
    if (titleEl) titleEl.innerText = def.label;
    if (subEl) subEl.innerText = data.sourceLabel || 'Dettaglio serie';
    if (!bodyEl) return;

    // Pillole di navigazione rapida tra tutti i gruppi muscolari
    const quickPillsHtml = VOLUME_GROUP_DEFS.map(g => {
        const active = g.id === groupId;
        const val = isReport ? ((data.weeklyTotals && data.weeklyTotals[g.id]) || 0) : (data.totals[g.id] || 0);
        return `
            <button type="button" onclick="openVolumeMuscleDetail('${source}', '${g.id}')" class="px-2.5 py-1.5 rounded-xl text-[10px] shrink-0 transition-all ${active ? 'plasma-btn-primary font-black' : 'plasma-btn-ghost font-bold'}">
                ${gSafeEsc(g.label)} <span class="opacity-80">(${formatSetCount(val)})</span>
            </button>`;
    }).join('');

    // Sotto-muscoli (es. Petto Alto vs Petto Basso, Dorsali / Trapezi / Lombari, Femorali vs Glutei)
    const subMap = (data.subTotals && data.subTotals[groupId]) || {};
    const subRows = def.subMuscles.map(sm => {
        const rawVal = subMap[sm.label] || 0;
        const dispVal = isReport && data.weeks > 0 ? +(rawVal / data.weeks).toFixed(1) : rawVal;
        return { label: sm.label, rawVal, dispVal };
    });
    const maxSubVal = Math.max(1, ...subRows.map(r => r.dispVal));

    const subMusclesHtml = subRows.map(r => {
        const pct = Math.min(100, Math.round((r.dispVal / maxSubVal) * 100));
        return `
            <div class="space-y-1">
                <div class="flex justify-between items-center text-[11px]">
                    <span class="font-bold text-slate-200">${gSafeEsc(r.label)}</span>
                    <span class="font-black text-cyan-300">${formatSetCount(r.dispVal)} ${isReport ? 'serie/sett' : 'serie'}${isReport ? ` <span class="text-[9px] text-slate-400 font-normal">(${formatSetCount(r.rawVal)} tot.)</span>` : ''}</span>
                </div>
                <div class="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div class="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400" style="width:${r.dispVal > 0 ? Math.max(8, pct) : 0}%"></div>
                </div>
            </div>`;
    }).join('');

    // Lista esercizi che attivano il gruppo muscolare
    let exListHtml = '';
    if (items.length === 0) {
        exListHtml = `<div class="plasma-inner-box rounded-xl p-5 text-center text-xs text-slate-400">Nessun esercizio attiva <b>${gSafeEsc(def.label)}</b> ${isReport ? 'in questo periodo' : 'nella scheda attuale'}.</div>`;
    } else {
        exListHtml = items.map(it => {
            const pctFactor = Math.round((it.factor || 0) * 100);
            const subBadges = (it.subHits || []).map(h => getIntensityPillHtml(h.label, h.intensity)).join(' ');
            const roleText = it.maxIntensity >= 3 ? 'Primario (100%)' : (it.maxIntensity === 2 ? 'Sinergista (50%)' : 'Lieve (25%)');
            return `
                <div class="plasma-inner-box rounded-xl p-3 space-y-2">
                    <div class="flex justify-between items-start gap-2">
                        <div class="min-w-0">
                            <div class="text-xs font-black text-white leading-snug">${gSafeEsc(it.exName)}</div>
                            <div class="text-[10px] text-slate-400 mt-0.5">${gSafeEsc(it.contextLabel)} • <span class="text-slate-300 font-semibold">${roleText}</span></div>
                        </div>
                        <div class="text-right shrink-0">
                            <div class="text-xs font-black text-cyan-300">+${formatSetCount(it.effectiveSets)} serie</div>
                            <div class="text-[9px] text-slate-400">${formatSetCount(it.rawSets)} × ${pctFactor}%</div>
                        </div>
                    </div>
                    <div class="flex flex-wrap gap-1.5 pt-1 border-t border-slate-800/80">${subBadges}</div>
                </div>`;
        }).join('');
    }

    bodyEl.innerHTML = `
        <div class="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">${quickPillsHtml}</div>

        <div class="plasma-card-cyan rounded-2xl p-4 space-y-3">
            <div class="flex items-start justify-between gap-2">
                <div>
                    <div class="text-[10px] font-extrabold text-cyan-400 uppercase tracking-wider">${def.isMinor ? 'Gruppo Secondario' : 'Gruppo Muscolare'}</div>
                    <div class="text-2xl font-black text-white mt-0.5">${formatSetCount(weeklyAvg)} <span class="text-xs font-bold text-slate-300">${isReport ? 'serie / settimana' : 'serie effettive'}</span></div>
                    ${isReport ? `<div class="text-[10px] text-slate-400 mt-0.5">Totale nel periodo: <b class="text-white">${formatSetCount(totalEffective)} serie</b> su ${data.weeks} sett.</div>` : ''}
                </div>
                <span class="text-[10px] font-black uppercase px-2.5 py-1 rounded-full border ${status.cls} shrink-0">${status.tag}</span>
            </div>

            <div class="plasma-inner-box rounded-xl p-3 space-y-2.5">
                <div class="text-[10px] font-extrabold text-violet-300 uppercase tracking-wider">Ripartizione Sotto-Muscoli</div>
                ${subMusclesHtml}
            </div>
        </div>

        <div class="plasma-card rounded-2xl p-4 space-y-2.5">
            <div class="flex items-center justify-between gap-2">
                <span class="text-[10px] font-extrabold text-cyan-400 uppercase tracking-wider">
                    <i class="fas fa-dumbbell mr-1"></i>Esercizi che attivano ${gSafeEsc(def.label)}
                </span>
                <span class="text-[10px] text-slate-400 font-bold">${items.length} ${items.length === 1 ? 'voce' : 'voci'}</span>
            </div>
            <div class="space-y-2">${exListHtml}</div>
            <div class="bg-slate-950/80 border border-slate-800 rounded-xl p-2.5 text-[9.5px] text-slate-400 leading-snug">
                <b>Legenda intensità:</b> <span class="text-rose-300 font-bold">Int. 3</span> = primario (100% serie) • <span class="text-amber-300 font-bold">Int. 2</span> = sinergista medio (50%) • <span class="text-yellow-200 font-bold">Int. 1</span> = coinvolgimento lieve (25%).
            </div>
        </div>
    `;

    if (typeof openSubpage === 'function') openSubpage('subpage-volume-detail');
}

function openPushPullDetail(source) {
    ensureVolumeDetailSubpage();

    let data = null;
    if (source === 'report') {
        data = lastReportVolumeData;
    } else {
        data = lastRoutineVolumeData || computeRoutineWeeklyVolume();
    }
    if (!data) return;

    const titleEl = document.getElementById('vd-header-title');
    const subEl = document.getElementById('vd-header-subtitle');
    const bodyEl = document.getElementById('vd-page-body');
    if (titleEl) titleEl.innerText = 'Spinta vs Tirata';
    if (subEl) subEl.innerText = data.sourceLabel || 'Confronto esercizi';
    if (!bodyEl) return;

    const pushSets = data.pushSets || 0;
    const pullSets = data.pullSets || 0;
    const totalPP = pushSets + pullSets;
    const pushPct = totalPP > 0 ? Math.round((pushSets / totalPP) * 100) : 50;
    const pullPct = totalPP > 0 ? (100 - pushPct) : 50;
    const ratio = pullSets > 0 ? +(pushSets / pullSets).toFixed(2) : (pushSets > 0 ? 9.9 : 1.0);
    const ratioDisplay = pullSets > 0 ? `${ratio}:1` : (pushSets > 0 ? 'Solo Spinta' : 'N/D');

    let verdictCls = 'border-emerald-500/40 bg-emerald-950/35 text-emerald-200';
    let verdictText = 'Equilibrio Spinta/Tirata ideale (vicino a 1:1): ottimo supporto per salute della spalla e postura (NSCA).';
    if (totalPP === 0) {
        verdictCls = 'border-slate-700 bg-slate-900/70 text-slate-300';
        verdictText = 'Nessuna serie di Spinta o Tirata trovata.';
    } else if (ratio > 1.35) {
        verdictCls = 'border-amber-500/45 bg-amber-950/35 text-amber-200';
        verdictText = 'Prevalenza di Spinta: per proteggere la cuffia dei rotatori aggiungi rematori, pulley, lat machine o deltoidi posteriori (Face Pull / Rear Delt).';
    } else if (ratio < 0.7 && pushSets > 0) {
        verdictCls = 'border-cyan-500/45 bg-cyan-950/35 text-cyan-200';
        verdictText = 'Prevalenza di Tirata: molto protettivo per spalle e postura; se desideri più focus su petto/spalle anteriori puoi aggiungere serie di spinta.';
    }

    const renderColItems = (list, accentColor) => {
        if (!list || list.length === 0) {
            return `<div class="plasma-inner-box rounded-xl p-3 text-center text-[10px] text-slate-500 italic">Nessun esercizio</div>`;
        }
        return list.map(it => {
            const hitTags = (it.hits || []).map(h => {
                const sc = Number(h.intensity) || 1;
                const dotCls = sc >= 3 ? 'text-rose-300' : (sc === 2 ? 'text-amber-300' : 'text-yellow-200');
                return `<div class="text-[9px] text-slate-300 leading-tight">• ${gSafeEsc(h.label)} <span class="font-black ${dotCls}">(Int. ${sc})</span></div>`;
            }).join('');

            return `
                <div class="plasma-inner-box rounded-xl p-2.5 space-y-1.5">
                    <div class="text-[11px] font-black text-white leading-snug break-words">${gSafeEsc(it.exName)}</div>
                    <div class="flex items-center justify-between gap-1 text-[9.5px]">
                        <span class="text-slate-400 truncate">${gSafeEsc(it.contextLabel)}</span>
                        <span class="font-black ${accentColor} shrink-0">${formatSetCount(it.sets)} serie</span>
                    </div>
                    <div class="pt-1 border-t border-slate-800/80 space-y-0.5">${hitTags}</div>
                </div>`;
        }).join('');
    };

    bodyEl.innerHTML = `
        <div class="plasma-card-cyan rounded-2xl p-4 space-y-3">
            <div class="flex items-center justify-between gap-2">
                <div>
                    <div class="text-[10px] font-extrabold text-cyan-400 uppercase tracking-wider">Bilanciamento Spinta / Tirata</div>
                    <div class="text-xl font-black text-white mt-0.5">${formatSetCount(pushSets)} <span class="text-xs font-normal text-slate-400">vs</span> ${formatSetCount(pullSets)} <span class="text-xs font-bold text-slate-300">serie</span></div>
                </div>
                <span class="text-xs font-black px-3 py-1 rounded-full bg-slate-950/90 border border-cyan-400/45 text-cyan-300">${ratioDisplay}</span>
            </div>

            <div class="space-y-1">
                <div class="flex justify-between text-[10px] font-extrabold">
                    <span class="text-orange-300">Spinta ${pushPct}%</span>
                    <span class="text-emerald-300">Tirata ${pullPct}%</span>
                </div>
                <div class="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800 flex">
                    <div class="h-full bg-gradient-to-r from-orange-500 to-fuchsia-500" style="width:${pushPct}%"></div>
                    <div class="h-full bg-gradient-to-r from-cyan-400 to-emerald-400" style="width:${pullPct}%"></div>
                </div>
            </div>

            <div class="rounded-xl border p-2.5 text-[10.5px] leading-snug ${verdictCls}">
                <i class="fas fa-scale-balanced mr-1"></i>${verdictText}
            </div>
        </div>

        <!-- DUE COLONNE AFFIANCATE: SINISTRA SPINTA | DESTRA TIRATA -->
        <div class="grid grid-cols-2 gap-2.5 items-start">
            <div class="plasma-card rounded-2xl p-2.5 space-y-2 border-orange-500/30">
                <div class="flex items-center justify-between gap-1 border-b border-slate-800 pb-2">
                    <span class="text-[10px] font-black text-orange-300 uppercase tracking-wider"><i class="fas fa-arrow-up mr-1"></i>Spinta</span>
                    <span class="text-[10px] font-black px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-300 border border-orange-400/35">${formatSetCount(pushSets)}</span>
                </div>
                <div class="space-y-2">${renderColItems(data.pushItems, 'text-orange-300')}</div>
            </div>

            <div class="plasma-card rounded-2xl p-2.5 space-y-2 border-emerald-500/30">
                <div class="flex items-center justify-between gap-1 border-b border-slate-800 pb-2">
                    <span class="text-[10px] font-black text-emerald-300 uppercase tracking-wider"><i class="fas fa-arrow-down mr-1"></i>Tirata</span>
                    <span class="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/35">${formatSetCount(pullSets)}</span>
                </div>
                <div class="space-y-2">${renderColItems(data.pullItems, 'text-emerald-300')}</div>
            </div>
        </div>

        <div class="plasma-inner-box rounded-xl p-3 text-[9.5px] text-slate-400 leading-relaxed">
            <i class="fas fa-info-circle text-cyan-400 mr-1"></i>
            <b>Criterio di inclusione:</b> a sinistra compaiono gli esercizi con intensità 2 o 3 su <i>Petto</i> o <i>Spalle Ant/Lat</i>; a destra quelli con intensità 2 o 3 su <i>Dorso</i> o <i>Spalle Post.</i> (esercizi misti come le Alzate Laterali compaiono in entrambe le colonne con la rispettiva intensità).
        </div>
    `;

    if (typeof openSubpage === 'function') openSubpage('subpage-volume-detail');
}

// ==================== 1. PROFILO: VOCE MENU "GUIDA FITNESS & DIETA" ====================
function injectProfileGuideMenuRow() {
    const profiloTab = document.getElementById('main-tab-profilo-content');
    if (!profiloTab || document.getElementById('profile-guide-menu-row')) return;

    const datiRow = profiloTab.querySelector('[onclick*="subpage-profile-dati"]');
    const row = document.createElement('div');
    row.id = 'profile-guide-menu-row';
    row.className = 'plasma-menu-row rounded-2xl p-4 flex items-center justify-between gap-3 cursor-pointer';
    row.onclick = () => openScienceGuideSubpage('Tutti');
    row.innerHTML = `
        <div class="flex items-center gap-3.5 min-w-0">
            <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500/25 to-violet-600/25 border border-emerald-400/40 flex items-center justify-center text-emerald-300 shadow-[0_0_16px_rgba(16,185,129,0.28)] shrink-0">
                <i class="fas fa-book-medical text-lg"></i>
            </div>
            <div class="min-w-0">
                <div class="text-sm font-black text-white tracking-tight">Guida Fitness & Dieta</div>
                <div class="text-[11px] text-slate-400 truncate mt-0.5">Manuale verificato ACSM, NSCA, ISSN, EFSA & LARN</div>
            </div>
        </div>
        <div class="flex items-center gap-2 shrink-0">
            <span class="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-400/40">${SCIENCE_GUIDES_DB.length} schede</span>
            <i class="fas fa-chevron-right text-cyan-400 text-xs"></i>
        </div>
    `;

    if (datiRow && datiRow.parentNode) {
        datiRow.insertAdjacentElement('afterend', row);
    } else {
        profiloTab.prepend(row);
    }
}

// ==================== 2. PROFILO -> DATI PERSONALI (CUT/BULK & US NAVY) ====================
function injectProfileDatiScienceBox() {
    const datiPage = document.getElementById('subpage-profile-dati');
    if (!datiPage) return;

    const msgEl = document.getElementById('prof-msg');
    if (!msgEl || !msgEl.parentNode) return;

    const p = gGetProfile();
    const peso = parseFloat(p.peso) || 0;
    const goal = p.obiettivo || 'maint';

    const cutMin = peso > 0 ? (peso * 0.005).toFixed(2) : null;
    const cutMax = peso > 0 ? (peso * 0.01).toFixed(2) : null;
    const bulkMin = peso > 0 ? (peso * 0.0025).toFixed(2) : null;
    const bulkMax = peso > 0 ? (peso * 0.005).toFixed(2) : null;

    let personalRateText = 'Inserisci il tuo peso per calcolare la velocità settimanale sostenibile (ISSN / Helms).';
    if (peso > 0) {
        if (goal === 'cut') {
            personalRateText = `Con <b>${peso} kg</b> in definizione (Cut): obiettivo ideale tra <b>-${cutMin} e -${cutMax} kg/settimana</b> (-0,5% / -1% peso) per proteggere la massa muscolare.`;
        } else if (goal === 'bulk') {
            personalRateText = `Con <b>${peso} kg</b> in massa (Bulk): obiettivo ideale tra <b>+${bulkMin} e +${bulkMax} kg/settimana</b> (+0,25% / +0,5% peso) per limitare l'accumulo di grasso.`;
        } else {
            personalRateText = `Con <b>${peso} kg</b> in mantenimento/ricomposizione: peso stabile (±0,2 kg/sett.) puntando a migliorare carichi e circonferenza vita.`;
        }
    }

    const boxId = 'guide-profile-dati-box';
    const isOpen = !!scienceGuideState.openBoxes[boxId];

    let wrap = document.getElementById('guide-profile-dati-wrap');
    if (!wrap) {
        wrap = document.createElement('div');
        wrap.id = 'guide-profile-dati-wrap';
        wrap.className = 'pt-1';
        msgEl.insertAdjacentElement('afterend', wrap);
    }

    wrap.innerHTML = `
        <button type="button" onclick="toggleGuideInlineBox('${boxId}')" class="w-full plasma-inner-box hover:border-cyan-400/45 rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-left transition-colors">
            <span class="text-[10px] font-extrabold text-cyan-300 flex items-center gap-1.5">
                <i class="fas fa-graduation-cap text-emerald-400"></i> Ritmi Cut/Bulk & Formula US Navy (ISSN / Helms)
            </span>
            <i id="${boxId}-chev" class="fas fa-chevron-down text-cyan-400 text-[10px] transition-transform" style="transform:${isOpen ? 'rotate(180deg)' : 'rotate(0deg)'}"></i>
        </button>
        <div id="${boxId}" class="${isOpen ? '' : 'hidden'} mt-2 bg-slate-950/90 border border-cyan-500/30 rounded-xl p-3 space-y-2 text-[11px] text-slate-300 leading-snug">
            <div><i class="fas fa-gauge-high text-emerald-400 mr-1"></i>${personalRateText}</div>
            <div class="pt-1.5 border-t border-slate-800/90 text-[10px] text-slate-400">
                <b class="text-cyan-300">Nota formula US Navy (BF%):</b> molto affidabile per monitorare il <i>trend nel tempo</i> (sempre a digiuno la mattina), ma ha un margine fisiologico di ±3–4% sul valore assoluto.
            </div>
        </div>
    `;
}

// ==================== 3. SCHEDA: CHECK VOLUME INTERATTIVO & RECUPERI ====================
function enhanceWorkoutSectionWithGuides() {
    const workoutContainer = document.getElementById('workout-container');
    if (!workoutContainer) return;

    const volData = computeRoutineWeeklyVolume();
    const boxId = 'guide-routine-vol-box';
    const isOpen = !!scienceGuideState.openBoxes[boxId];

    let volWrap = document.getElementById('guide-routine-vol-wrap');
    if (!volWrap) {
        volWrap = document.createElement('div');
        volWrap.id = 'guide-routine-vol-wrap';
        volWrap.className = 'mb-3';
        workoutContainer.insertAdjacentElement('beforebegin', volWrap);
    }

    if (volData.totalExercises === 0) {
        volWrap.innerHTML = '';
    } else {
        const mainDefs = VOLUME_GROUP_DEFS.filter(d => !d.isMinor);
        const minorDefs = VOLUME_GROUP_DEFS.filter(d => d.isMinor);

        const badges = mainDefs.map(def => {
            const sets = volData.totals[def.id] || 0;
            let statusCls = 'border-slate-700 text-slate-300 bg-slate-950/80';
            let tag = '';
            if (sets <= 0) {
                statusCls = 'border-slate-800 text-slate-500 bg-slate-950/60';
                tag = '0';
            } else if (sets < 6) {
                statusCls = 'border-amber-500/40 text-amber-300 bg-amber-950/35';
                tag = 'Basso';
            } else if (sets < 10) {
                statusCls = 'border-cyan-500/40 text-cyan-300 bg-cyan-950/35';
                tag = 'Base';
            } else if (sets <= 20) {
                statusCls = 'border-emerald-500/40 text-emerald-300 bg-emerald-950/35';
                tag = 'Ottimale';
            } else {
                statusCls = 'border-rose-500/45 text-rose-300 bg-rose-950/40';
                tag = 'Alto';
            }
            return `
                <button type="button" onclick="openVolumeMuscleDetail('routine', '${def.id}')" class="rounded-lg border ${statusCls} p-2 text-center transition-all hover:brightness-125 active:scale-95 cursor-pointer">
                    <div class="text-[8.5px] font-bold uppercase tracking-wide opacity-90 truncate">${gSafeEsc(def.label)}</div>
                    <div class="text-xs font-black mt-0.5">${formatSetCount(sets)} <span class="text-[8.5px] font-semibold">serie</span></div>
                    <div class="text-[8px] font-extrabold uppercase mt-0.5 opacity-80 flex items-center justify-center gap-0.5">${tag} <i class="fas fa-chevron-right text-[7px] opacity-70"></i></div>
                </button>`;
        }).join('');

        const minorButtonsHtml = `
            <div class="grid grid-cols-2 gap-1.5 pt-0.5">
                ${minorDefs.map(def => {
                    const sets = volData.totals[def.id] || 0;
                    const cls = sets > 0
                        ? 'bg-slate-950/90 border-violet-500/35 text-slate-200 hover:border-cyan-400/50'
                        : 'bg-slate-950/55 border-slate-800 text-slate-500 hover:border-slate-700';
                    return `
                        <button type="button" onclick="openVolumeMuscleDetail('routine', '${def.id}')" class="flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-lg border text-[10px] font-bold transition-all active:scale-95 cursor-pointer ${cls}">
                            <span class="truncate">${gSafeEsc(def.label)}</span>
                            <span class="flex items-center gap-1 shrink-0"><b class="${sets > 0 ? 'text-cyan-300' : 'text-slate-500'}">${formatSetCount(sets)}</b> <i class="fas fa-chevron-right text-[8px] text-cyan-400/80"></i></span>
                        </button>`;
                }).join('')}
            </div>`;

        const ratio = volData.pullSets > 0 ? +(volData.pushSets / volData.pullSets).toFixed(2) : (volData.pushSets > 0 ? 9.9 : 1.0);
        let balanceMsg = `<span class="text-emerald-300 font-bold">Spinta/Tirata equilibrato</span> (${formatSetCount(volData.pushSets)} vs ${formatSetCount(volData.pullSets)} serie).`;
        if (volData.pushSets > 0 && volData.pullSets === 0) {
            balanceMsg = `<span class="text-amber-300 font-bold">Attenzione:</span> hai ${formatSetCount(volData.pushSets)} serie di spinta e 0 di tirata nella scheda.`;
        } else if (ratio > 1.35) {
            balanceMsg = `<span class="text-amber-300 font-bold">Sbilanciata in Spinta</span> (${formatSetCount(volData.pushSets)} spinta vs ${formatSetCount(volData.pullSets)} tirata, rapporto ${ratio}:1). Aggiungi dorso/deltoidi posteriori (NSCA).`;
        } else if (ratio < 0.7 && volData.pushSets > 0) {
            balanceMsg = `<span class="text-cyan-300 font-bold">Prevalenza Tirata</span> (${formatSetCount(volData.pushSets)} spinta vs ${formatSetCount(volData.pullSets)} tirata) — ottima per postura e spalle.`;
        }

        const warnings = [];
        mainDefs.forEach(def => {
            if ((volData.totals[def.id] || 0) > 22) warnings.push(`${def.label} oltre 22 serie (rischio junk volume)`);
        });

        volWrap.innerHTML = `
            <div class="plasma-card rounded-2xl p-3">
                <button type="button" onclick="toggleGuideInlineBox('${boxId}')" class="w-full flex items-center justify-between gap-2 text-left">
                    <div class="flex items-center gap-2 min-w-0">
                        <span class="w-7 h-7 rounded-lg bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 flex items-center justify-center shrink-0">
                            <i class="fas fa-microscope text-xs"></i>
                        </span>
                        <div class="min-w-0">
                            <div class="text-[11px] font-black text-white truncate">Check Volume Scheda (ACSM / Schoenfeld)</div>
                            <div class="text-[9px] text-slate-400 truncate">${warnings.length ? gSafeEsc(warnings[0]) : 'Tocca un muscolo o Spinta/Tirata per il dettaglio'}</div>
                        </div>
                    </div>
                    <i id="${boxId}-chev" class="fas fa-chevron-down text-cyan-400 text-xs transition-transform shrink-0" style="transform:${isOpen ? 'rotate(180deg)' : 'rotate(0deg)'}"></i>
                </button>

                <div id="${boxId}" class="${isOpen ? '' : 'hidden'} mt-3 pt-3 border-t border-slate-800 space-y-2.5">
                    <div class="grid grid-cols-3 gap-1.5">${badges}</div>
                    ${minorButtonsHtml}
                    <button type="button" onclick="openPushPullDetail('routine')" class="w-full bg-slate-950/90 hover:border-cyan-400/50 border border-violet-500/30 rounded-xl p-2.5 text-[10px] text-slate-300 leading-snug flex items-center justify-between gap-2 text-left transition-all active:scale-[0.985] cursor-pointer">
                        <div>
                            <i class="fas fa-scale-balanced text-cyan-400 mr-1"></i>${balanceMsg}
                            <div class="text-[9px] text-cyan-300 font-bold mt-0.5">Tocca per vedere Spinta a sinistra e Tirata a destra</div>
                        </div>
                        <i class="fas fa-chevron-right text-cyan-400 text-xs shrink-0"></i>
                    </button>
                    <div class="text-[9px] text-slate-400 leading-snug">
                        <b>Conteggio frazionale (ACSM / Schoenfeld):</b> primario = 1 serie, sinergista medio = 0,5, lieve = 0,25. Premi su ogni gruppo per vedere i sotto-muscoli.
                    </div>
                </div>
            </div>
        `;
    }

    // B) Consiglio recupero NSCA/ACSM dentro l'accordion di ogni esercizio
    if (typeof currentRoutine !== 'undefined' && currentRoutine && currentRoutine.days) {
        Object.values(currentRoutine.days).forEach(day => {
            (day.exercises || []).forEach(ex => {
                const acc = document.getElementById(`${ex.id}-acc`);
                if (!acc || acc.querySelector('.guide-rest-tip')) return;
                const inner = acc.querySelector('.plasma-inner-box');
                if (!inner) return;
                const tipDiv = document.createElement('div');
                tipDiv.className = 'guide-rest-tip mt-2 pt-2 border-t border-slate-800/90 text-[10px] text-cyan-200/90';
                tipDiv.innerHTML = `<i class="fas fa-stopwatch text-amber-400 mr-1"></i>${gSafeEsc(getRecoveryAdviceForExercise(ex.name))}`;
                inner.appendChild(tipDiv);
            });
        });
    }
}

// ==================== 4. SMART WARM-UP: PROTOCOLLO RAMP (NSCA) ====================
function enhanceWarmupWithGuides() {
    const body = document.getElementById('warmup-modal-body');
    if (!body || document.getElementById('guide-warmup-ramp-wrap')) return;

    const boxId = 'guide-warmup-ramp-box';
    const isOpen = !!scienceGuideState.openBoxes[boxId];

    const wrap = document.createElement('div');
    wrap.id = 'guide-warmup-ramp-wrap';
    wrap.className = 'plasma-card rounded-2xl p-3.5';
    wrap.innerHTML = `
        <button type="button" onclick="toggleGuideInlineBox('${boxId}')" class="w-full flex items-center justify-between gap-2 text-left">
            <span class="text-[11px] font-extrabold text-orange-300 flex items-center gap-1.5">
                <i class="fas fa-book-open"></i> Perché questo protocollo? (Metodo RAMP • NSCA)
            </span>
            <i id="${boxId}-chev" class="fas fa-chevron-down text-orange-300 text-xs transition-transform" style="transform:${isOpen ? 'rotate(180deg)' : 'rotate(0deg)'}"></i>
        </button>
        <div id="${boxId}" class="${isOpen ? '' : 'hidden'} mt-2.5 pt-2.5 border-t border-slate-800 space-y-1.5 text-[11px] text-slate-300 leading-snug">
            <div><b class="text-cyan-300">1. Mobilità dinamica vs Stretching statico:</b> prima dei pesi prepara le articolazioni con movimenti attivi; evita stretching statico prolungato (oltre 45–60s) sui muscoli target perché riduce temporaneamente la forza massimale.</div>
            <div><b class="text-amber-300">2. Avvicinamento a basse rep (Potentiate):</b> serie brevi (5 → 3 → 1–2 rep) attivano il sistema nervoso centrale senza accumulare acido lattico prima del carico allenante.</div>
        </div>
    `;
    body.appendChild(wrap);
}

// ==================== 5. FILTRO DOMS: RECUPERO 48-72H & DOLORE ====================
function injectDomsScienceBox() {
    const checkboxes = document.getElementById('doms-checkboxes');
    if (!checkboxes || !checkboxes.parentNode || document.getElementById('guide-doms-wrap')) return;

    const boxId = 'guide-doms-box';
    const wrap = document.createElement('div');
    wrap.id = 'guide-doms-wrap';
    wrap.className = 'mt-3';
    wrap.innerHTML = `
        <button type="button" onclick="toggleGuideInlineBox('${boxId}')" class="w-full plasma-inner-box hover:border-amber-400/45 rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-left">
            <span class="text-[10px] font-extrabold text-amber-300 flex items-center gap-1.5">
                <i class="fas fa-notes-medical"></i> DOMS vs Dolore Articolare (ACSM / NSCA)
            </span>
            <i id="${boxId}-chev" class="fas fa-chevron-down text-amber-400 text-[10px] transition-transform"></i>
        </button>
        <div id="${boxId}" class="hidden mt-2 bg-slate-950/90 border border-amber-500/30 rounded-xl p-2.5 space-y-1.5 text-[10px] text-slate-300 leading-snug">
            <div>• <b>Recupero medio (ACSM):</b> 48–72 ore prima di riallenare intensamente lo stesso gruppo muscolare.</div>
            <div>• <b>DOMS leggero:</b> indolenzimento diffuso nel ventre muscolare; spesso migliora dopo un buon warm-up.</div>
            <div>• <b>Stop / Filtra subito:</b> dolore acuto, pungente o localizzato su tendini/articolazioni (spalla, gomito, ginocchio, zona lombare).</div>
        </div>
    `;
    checkboxes.parentNode.appendChild(wrap);
}

// ==================== 6. PROGRESSI: GUIDA RIR / CEDIMENTO & SMART TIP ====================
function enhanceProgressioniWithGuides() {
    const progList = document.getElementById('prog-list');
    if (!progList) return;

    const boxId = 'guide-prog-rir-box';
    const isOpen = !!scienceGuideState.openBoxes[boxId];

    const heavyFailureAlerts = [];
    if (typeof currentRoutine !== 'undefined' && currentRoutine && currentRoutine.days) {
        const checked = new Set();
        Object.values(currentRoutine.days).forEach(d => {
            (d.exercises || []).forEach(ex => {
                if (ex.deletedFromRoutine || checked.has(ex.name)) return;
                checked.add(ex.name);
                if (!isHeavyCompoundExercise(ex.name)) return;
                const hk = typeof getHistKey === 'function' ? getHistKey(ex.name) : '';
                const hist = gParseJSON(localStorage.getItem(hk), []);
                if (hist.length >= 3) {
                    const last3 = hist.slice(0, 3);
                    const allMaxOut = last3.every(l => l.effort === 'hard' || l.mode === 'failure');
                    if (allMaxOut) heavyFailureAlerts.push(ex.name);
                }
            });
        });
    }

    let wrap = document.getElementById('guide-prog-rir-wrap');
    if (!wrap) {
        wrap = document.createElement('div');
        wrap.id = 'guide-prog-rir-wrap';
        wrap.className = 'mb-4 space-y-2.5';
        progList.insertAdjacentElement('beforebegin', wrap);
    }

    const smartAlertHtml = heavyFailureAlerts.length > 0 ? `
        <div class="bg-amber-950/40 border border-amber-500/45 rounded-xl p-3 text-[11px] text-amber-100 leading-snug">
            <div class="font-extrabold text-amber-300 text-[10px] uppercase tracking-wider mb-0.5">
                <i class="fas fa-lightbulb mr-1"></i>Smart Tip Fatica SNC (Helms / ACSM)
            </div>
            Hai registrato 3+ sedute consecutive molto tirate (🔴 o Cedimento) su <b>${gSafeEsc(heavyFailureAlerts.slice(0, 2).join(', '))}</b>. Sui multiarticolari pesanti lasciare 1–2 rep in riserva (🟡) mantiene lo stimolo ipertrofico riducendo la fatica nervosa.
        </div>` : '';

    wrap.innerHTML = `
        <div class="plasma-card rounded-2xl p-3">
            <button type="button" onclick="toggleGuideInlineBox('${boxId}')" class="w-full flex items-center justify-between gap-2 text-left">
                <span class="text-[11px] font-extrabold text-cyan-300 flex items-center gap-1.5">
                    <i class="fas fa-bullseye text-fuchsia-400"></i> Guida Sforzo (RIR) & Modalità Cedimento (Helms / ACSM)
                </span>
                <i id="${boxId}-chev" class="fas fa-chevron-down text-cyan-400 text-xs transition-transform" style="transform:${isOpen ? 'rotate(180deg)' : 'rotate(0deg)'}"></i>
            </button>
            <div id="${boxId}" class="${isOpen ? '' : 'hidden'} mt-2.5 pt-2.5 border-t border-slate-800 space-y-2 text-[11px] text-slate-300 leading-snug">
                <div class="grid grid-cols-3 gap-1.5 text-center text-[10px]">
                    <div class="bg-emerald-950/35 border border-emerald-500/35 rounded-lg p-2">
                        <div class="font-black text-emerald-300">🟢 Leggero</div>
                        <div class="text-slate-300 font-bold">RIR 4+</div>
                        <div class="text-[9px] text-slate-400">Aumenta carico</div>
                    </div>
                    <div class="bg-amber-950/35 border border-amber-500/35 rounded-lg p-2">
                        <div class="font-black text-amber-300">🟡 Normale</div>
                        <div class="text-slate-300 font-bold">RIR 1–3</div>
                        <div class="text-[9px] text-slate-400">Zona ipertrofia</div>
                    </div>
                    <div class="bg-rose-950/35 border border-rose-500/35 rounded-lg p-2">
                        <div class="font-black text-rose-300">🔴 Pesante</div>
                        <div class="text-slate-300 font-bold">RIR 0</div>
                        <div class="text-[9px] text-slate-400">Cedimento</div>
                    </div>
                </div>
                <div class="text-[10px] text-slate-400">
                    <b class="text-orange-300">Uso del Cedimento:</b> ideale e sicuro su macchinari, cavi e isolamento (dove la tecnica resta stabile); sui grandi multiarticolari liberi meglio tenerlo solo sull'ultima serie o lavorare a RIR 1–2.
                </div>
            </div>
        </div>
        ${smartAlertHtml}
    `;
}

// ==================== 7. DIETA: IDRATAZIONE DINAMICA, MACRO, TIMING, GYM & ALCOL ====================
function enhanceNutritionDashboardWithGuides() {
    const dStr = document.getElementById('diet-date')?.value || (typeof getTodayStr === 'function' ? getTodayStr() : '');
    const dyn = getDynamicHydrationTarget(dStr);
    const wKey = typeof getWaterDateKey === 'function' ? getWaterDateKey(dStr) : ('water_log_' + dStr);
    const glasses = parseInt(localStorage.getItem(wKey) || '0', 10);
    const liters = (glasses * 0.25).toFixed(2).replace(/\.00$/, '.0').replace(/(\.\d)0$/, '$1');

    const glassesSpan = document.getElementById('water-glasses-count');
    if (glassesSpan && glassesSpan.parentElement) {
        const bonusTag = dyn.hasWorkout ? ' <span class="text-[10px] text-orange-300 font-bold">(+0.5L gym)</span>' : '';
        glassesSpan.parentElement.innerHTML = `<span id="water-glasses-count" class="text-cyan-400 font-bold">${glasses}</span> / ${dyn.glasses} bicchieri (<span id="water-liters-count" class="text-white font-bold">${liters}</span> / ${dyn.litersLabel} L)${bonusTag}`;
    }

    const waterBar = document.getElementById('water-progress-bar');
    if (waterBar) {
        waterBar.style.width = `${Math.min(100, Math.round((glasses / dyn.glasses) * 100))}%`;

        const waterCard = waterBar.closest('.plasma-card-cyan');
        if (waterCard) {
            let waterNote = document.getElementById('guide-water-dynamic-note');
            if (!waterNote) {
                waterNote = document.createElement('div');
                waterNote.id = 'guide-water-dynamic-note';
                waterNote.className = 'mt-2 text-[10px] leading-snug';
                waterCard.appendChild(waterNote);
            }
            if (dyn.hasWorkout && glasses < dyn.glasses) {
                const missingMl = (dyn.glasses - glasses) * 250;
                waterNote.className = 'mt-2 text-[10px] text-cyan-200/90 bg-slate-950/60 border border-cyan-500/25 rounded-lg px-2.5 py-1.5 leading-snug';
                waterNote.innerHTML = `<i class="fas fa-droplet text-cyan-400 mr-1"></i><b>Target EFSA / ACSM:</b> oggi hai allenamento registrato (+500 ml). Mancano circa <b>${missingMl} ml</b> per coprire il fabbisogno stimato.`;
            } else if (glasses >= dyn.glasses) {
                waterNote.className = 'mt-2 text-[10px] text-emerald-300 font-semibold';
                waterNote.innerHTML = `<i class="fas fa-check-circle mr-1"></i>Target idrico EFSA/ACSM raggiunto (${dyn.litersLabel} L)!`;
            } else {
                waterNote.className = 'mt-2 text-[10px] text-slate-400';
                waterNote.innerHTML = `Target calcolato ${dyn.peso > 0 ? `sul tuo peso (${dyn.peso} kg • ~33 ml/kg)` : 'su riferimento medio'} secondo EFSA / ACSM.`;
            }
        }
    }

    const techComment = document.getElementById('bal-tech-comment');
    if (techComment && techComment.parentNode) {
        const p = gGetProfile();
        const peso = parseFloat(p.peso) || 0;
        const targets = typeof calculateMacroTargets === 'function' ? calculateMacroTargets() : { p: 130, f: 65, goal: 'maint' };
        const protPerKg = peso > 0 ? (targets.p / peso).toFixed(2) : null;
        const fatPerKg = peso > 0 ? (targets.f / peso).toFixed(2) : null;
        const boxId = 'guide-diet-macro-box';
        const isOpen = !!scienceGuideState.openBoxes[boxId];

        let macroWrap = document.getElementById('guide-diet-macro-wrap');
        if (!macroWrap) {
            macroWrap = document.createElement('div');
            macroWrap.id = 'guide-diet-macro-wrap';
            macroWrap.className = 'mt-2.5';
            techComment.insertAdjacentElement('afterend', macroWrap);
        }

        macroWrap.innerHTML = `
            <button type="button" onclick="toggleGuideInlineBox('${boxId}')" class="w-full bg-slate-950/80 hover:border-cyan-400/45 border border-slate-800 rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-left transition-colors">
                <span class="text-[10px] font-extrabold text-cyan-300 flex items-center gap-1.5">
                    <i class="fas fa-book-medical text-emerald-400"></i> Perché questi Macro? (ISSN • SINU-LARN)
                </span>
                <i id="${boxId}-chev" class="fas fa-chevron-down text-cyan-400 text-[10px] transition-transform" style="transform:${isOpen ? 'rotate(180deg)' : 'rotate(0deg)'}"></i>
            </button>
            <div id="${boxId}" class="${isOpen ? '' : 'hidden'} mt-2 bg-slate-950/90 border border-cyan-500/30 rounded-xl p-3 space-y-1.5 text-[10px] text-slate-300 leading-snug">
                <div><b class="text-cyan-400">Proteine (ISSN):</b> ${protPerKg ? `il tuo target è <b>${protPerKg} g/kg</b> (${targets.p}g).` : `target attuale <b>${targets.p}g</b>.`} In massa/mantenimento la fascia ideale è 1,6–2,2 g/kg; in cut sale a 2,0–2,4 g/kg per preservare la massa magra.</div>
                <div><b class="text-fuchsia-400">Grassi essenziali (SINU-LARN):</b> ${fatPerKg ? `target <b>${fatPerKg} g/kg</b> (${targets.f}g).` : `target attuale <b>${targets.f}g</b>.`} Evita di scendere stabilmente sotto 0,6–0,7 g/kg per supportare ormoni e vitamine liposolubili.</div>
                <button type="button" onclick="openScienceGuideSubpage('Nutrizione')" class="text-[10px] font-extrabold text-emerald-300 hover:underline pt-1 inline-flex items-center gap-1">
                    Apri guida completa Nutrizione <i class="fas fa-arrow-right text-[9px]"></i>
                </button>
            </div>
        `;
    }
}

function enhancePreWorkoutAdvisorWithGuides() {
    const content = document.getElementById('preworkout-advisor-content');
    if (!content || document.getElementById('guide-preworkout-timing-wrap')) return;

    const boxId = 'guide-preworkout-timing-box';
    const wrap = document.createElement('div');
    wrap.id = 'guide-preworkout-timing-wrap';
    wrap.className = 'mt-3';
    wrap.innerHTML = `
        <button type="button" onclick="toggleGuideInlineBox('${boxId}')" class="w-full plasma-inner-box hover:border-emerald-400/45 rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-left">
            <span class="text-[10px] font-extrabold text-emerald-300 flex items-center gap-1.5">
                <i class="fas fa-clock"></i> Timing Pre-Workout (AND / ACSM / ISSN)
            </span>
            <i id="${boxId}-chev" class="fas fa-chevron-down text-emerald-400 text-[10px] transition-transform"></i>
        </button>
        <div id="${boxId}" class="hidden mt-2 bg-slate-950/90 border border-emerald-500/30 rounded-xl p-2.5 space-y-1.5 text-[10px] text-slate-300 leading-snug">
            <div>• <b>2–3 ore prima:</b> pasto completo (carboidrati complessi + proteine + grassi moderati).</div>
            <div>• <b>30–60 min prima:</b> snack rapido ad alto indice glicemico e povero di grassi/fibre (es. banana, gallette con miele).</div>
            <div>• <b>Idratazione pre-seduta (ACSM):</b> 300–500 ml nelle 2 ore precedenti all'allenamento.</div>
        </div>
    `;
    content.appendChild(wrap);
}

function enhanceGymFoodConfigWithGuides(item) {
    const cfg = document.getElementById('gym-food-config');
    if (!cfg) return;
    const tip = getGymSupplementScienceTip(item);

    let box = document.getElementById('gym-science-tip-box');
    if (!tip) {
        if (box) box.remove();
        return;
    }
    if (!box) {
        box = document.createElement('div');
        box.id = 'gym-science-tip-box';
        box.className = 'bg-emerald-950/35 border border-emerald-500/35 rounded-xl p-2.5 text-[10px] text-emerald-100 leading-snug';
        const saveBtn = cfg.querySelector('button[onclick="saveGymFoodMeal()"]');
        if (saveBtn) saveBtn.insertAdjacentElement('beforebegin', box);
        else cfg.appendChild(box);
    }

    box.innerHTML = `
        <div class="flex items-center justify-between gap-2 mb-1">
            <span class="font-extrabold text-emerald-300"><i class="fas fa-flask mr-1"></i>${gSafeEsc(tip.title)}</span>
            <span class="text-[8px] font-black uppercase bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 px-1.5 py-0.5 rounded shrink-0">${gSafeEsc(tip.badge)}</span>
        </div>
        <div class="text-slate-200">${gSafeEsc(tip.text)}</div>
    `;
}

function enhanceCheatFoodConfigWithGuides(item) {
    const cfg = document.getElementById('cheat-food-config');
    if (!cfg) return;
    const tip = getAlcoholScienceTip(item);

    let box = document.getElementById('cheat-alcohol-tip-box');
    if (!tip) {
        if (box) box.remove();
        return;
    }
    if (!box) {
        box = document.createElement('div');
        box.id = 'cheat-alcohol-tip-box';
        box.className = 'bg-rose-950/35 border border-rose-500/40 rounded-xl p-2.5 text-[10px] text-rose-100 leading-snug';
        const saveBtn = cfg.querySelector('button[onclick="saveCheatFoodMeal()"]');
        if (saveBtn) saveBtn.insertAdjacentElement('beforebegin', box);
        else cfg.appendChild(box);
    }

    box.innerHTML = `
        <div class="flex items-center justify-between gap-2 mb-1">
            <span class="font-extrabold text-rose-300"><i class="fas fa-wine-glass mr-1"></i>${gSafeEsc(tip.title)}</span>
            <span class="text-[8px] font-black uppercase bg-rose-500/20 border border-rose-400/40 text-rose-200 px-1.5 py-0.5 rounded shrink-0">${gSafeEsc(tip.badge)}</span>
        </div>
        <div class="text-slate-200">${gSafeEsc(tip.text)}</div>
    `;
}

// ==================== 8. REPORT -> ANALISI ALLENAMENTO: VOLUME INTERATTIVO & SPINTA/TIRATA ====================
function enhanceReportAnalysisWithGuides() {
    const diagEl = document.getElementById('report-radar-diagnosis');
    if (!diagEl || typeof lastComputedReport === 'undefined' || !lastComputedReport) return;

    const { periodLogs, bounds } = lastComputedReport;
    const analysis = computePeriodWeeklyVolumeAndBalance(periodLogs, bounds);

    let wrap = document.getElementById('report-volume-balance-box');
    if (!wrap) {
        wrap = document.createElement('div');
        wrap.id = 'report-volume-balance-box';
        wrap.className = 'mt-3 space-y-2.5';
        diagEl.insertAdjacentElement('afterend', wrap);
    }

    if (!periodLogs || periodLogs.length === 0) {
        wrap.innerHTML = '';
        return;
    }

    const mainDefs = VOLUME_GROUP_DEFS.filter(d => !d.isMinor);
    const minorDefs = VOLUME_GROUP_DEFS.filter(d => d.isMinor);

    const groupCells = mainDefs.map(def => {
        const avgSets = (analysis.weeklyTotals && analysis.weeklyTotals[def.id]) || 0;
        let cls = 'border-slate-800 text-slate-400 bg-slate-950/75';
        let label = '0';
        if (avgSets > 0 && avgSets < 6) {
            cls = 'border-amber-500/35 text-amber-300 bg-amber-950/30';
            label = 'Basso';
        } else if (avgSets >= 6 && avgSets < 10) {
            cls = 'border-cyan-500/35 text-cyan-300 bg-cyan-950/30';
            label = 'Base';
        } else if (avgSets >= 10 && avgSets <= 20) {
            cls = 'border-emerald-500/40 text-emerald-300 bg-emerald-950/30';
            label = 'Ottimale';
        } else if (avgSets > 20) {
            cls = 'border-rose-500/45 text-rose-300 bg-rose-950/35';
            label = 'Alto';
        }
        return `
            <button type="button" onclick="openVolumeMuscleDetail('report', '${def.id}')" class="rounded-lg border ${cls} p-2 text-center transition-all hover:brightness-125 active:scale-95 cursor-pointer">
                <div class="text-[8.5px] font-bold uppercase opacity-90 truncate">${gSafeEsc(def.label)}</div>
                <div class="text-xs font-black mt-0.5">${formatSetCount(avgSets)}<span class="text-[8px] font-normal">/sett</span></div>
                <div class="text-[8px] font-extrabold uppercase mt-0.5 opacity-80 flex items-center justify-center gap-0.5">${label} <i class="fas fa-chevron-right text-[7px] opacity-70"></i></div>
            </button>`;
    }).join('');

    const minorButtonsHtml = `
        <div class="grid grid-cols-2 gap-1.5 pt-0.5">
            ${minorDefs.map(def => {
                const avgSets = (analysis.weeklyTotals && analysis.weeklyTotals[def.id]) || 0;
                const cls = avgSets > 0
                    ? 'bg-slate-950/90 border-violet-500/35 text-slate-200 hover:border-cyan-400/50'
                    : 'bg-slate-950/55 border-slate-800 text-slate-500 hover:border-slate-700';
                return `
                    <button type="button" onclick="openVolumeMuscleDetail('report', '${def.id}')" class="flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-lg border text-[10px] font-bold transition-all active:scale-95 cursor-pointer ${cls}">
                        <span class="truncate">${gSafeEsc(def.label)}</span>
                        <span class="flex items-center gap-1 shrink-0"><b class="${avgSets > 0 ? 'text-cyan-300' : 'text-slate-500'}">${formatSetCount(avgSets)}</b>/sett <i class="fas fa-chevron-right text-[8px] text-cyan-400/80"></i></span>
                    </button>`;
            }).join('')}
        </div>`;

    let ratioBadgeCls = 'bg-emerald-950/75 text-emerald-300 border-emerald-500/40';
    let ratioComment = 'Equilibrio Spinta/Tirata ideale (vicino a 1:1): protegge spalle e postura.';
    if (analysis.pushSets === 0 && analysis.pullSets === 0) {
        ratioBadgeCls = 'bg-slate-900 text-slate-400 border-slate-700';
        ratioComment = 'Registra serie di Petto/Spalle e Dorso per valutare il bilanciamento Spinta/Tirata.';
    } else if (analysis.pushPullRatio > 1.35) {
        ratioBadgeCls = 'bg-amber-950/75 text-amber-300 border-amber-500/45';
        ratioComment = 'Eccesso di Spinta rispetto alla Tirata (NSCA/ACSM): aumenta il volume di rematori, pulley e deltoidi posteriori per proteggere la cuffia dei rotatori.';
    } else if (analysis.pushPullRatio < 0.7 && analysis.pushSets > 0) {
        ratioBadgeCls = 'bg-cyan-950/75 text-cyan-300 border-cyan-500/45';
        ratioComment = 'Prevalenza Tirata: ottimo supporto posturale; se punti a sviluppare petto/spalle anteriori puoi aggiungere qualche serie di spinta.';
    }

    const ratioDisplay = (analysis.pullSets > 0) ? `${analysis.pushPullRatio}:1` : (analysis.pushSets > 0 ? 'Solo Spinta' : 'N/D');

    wrap.innerHTML = `
        <div class="plasma-inner-box rounded-xl p-3 space-y-2.5 border-cyan-500/25">
            <div class="flex items-center justify-between gap-2">
                <span class="text-[10px] font-extrabold text-cyan-400 uppercase tracking-wider">
                    <i class="fas fa-chart-bar mr-1"></i>Volume Medio / Settimana (Schoenfeld)
                </span>
                <span class="text-[9px] text-slate-400 font-semibold">su ${analysis.weeks} sett.</span>
            </div>
            <div class="grid grid-cols-3 gap-1.5">${groupCells}</div>
            ${minorButtonsHtml}
            <div class="text-[9px] text-slate-400 leading-snug">
                Tocca un gruppo muscolare per vedere sotto-muscoli, esercizi e intensità.
            </div>
            <button type="button" onclick="openPushPullDetail('report')" class="w-full pt-2.5 border-t border-slate-800/90 space-y-1.5 text-left transition-all active:scale-[0.985] cursor-pointer">
                <div class="flex items-center justify-between gap-2 text-[10px]">
                    <span class="font-extrabold text-slate-200"><i class="fas fa-scale-balanced text-violet-400 mr-1"></i>Spinta vs Tirata (NSCA)</span>
                    <span class="px-2 py-0.5 rounded-full border font-black text-[9px] ${ratioBadgeCls}">${formatSetCount(analysis.pushSets)} vs ${formatSetCount(analysis.pullSets)} (${ratioDisplay}) <i class="fas fa-chevron-right ml-0.5 text-[8px]"></i></span>
                </div>
                <div class="text-[10px] text-slate-300 leading-snug">${ratioComment}</div>
            </button>
        </div>
    `;
}

// ==================== WRAPPER AUTOMATICI (NON MODIFICANO I FILE ESISTENTI) ====================
(function initScienceGuidesIntegration() {
    const wrapFn = (fnName, afterHook) => {
        if (typeof window[fnName] === 'function' && !window[fnName]._scienceGuideWrapped) {
            const orig = window[fnName];
            const wrapped = function (...args) {
                const res = orig.apply(this, args);
                try { afterHook.apply(this, args); } catch (e) { console.warn('Guide hook error (' + fnName + '):', e); }
                return res;
            };
            wrapped._scienceGuideWrapped = true;
            window[fnName] = wrapped;
        }
    };

    wrapFn('renderWorkouts', enhanceWorkoutSectionWithGuides);
    wrapFn('renderProgressioni', enhanceProgressioniWithGuides);
    wrapFn('renderNutritionDashboard', enhanceNutritionDashboardWithGuides);
    wrapFn('renderAdvisorContent', enhancePreWorkoutAdvisorWithGuides);
    wrapFn('selectGymFoodItem', enhanceGymFoodConfigWithGuides);
    wrapFn('selectCheatFoodItem', enhanceCheatFoodConfigWithGuides);
    wrapFn('renderWarmupModalBody', enhanceWarmupWithGuides);
    wrapFn('renderTrainingAnalysisSubpage', enhanceReportAnalysisWithGuides);
    wrapFn('updateProfileMetabolicSummary', injectProfileDatiScienceBox);
    wrapFn('openSubpage', (pageId) => {
        if (pageId === 'subpage-profile-dati') injectProfileDatiScienceBox();
    });

    const onReady = () => {
        ensureScienceGuideSubpage();
        ensureVolumeDetailSubpage();
        injectProfileGuideMenuRow();
        injectDomsScienceBox();
        injectProfileDatiScienceBox();
        enhanceWorkoutSectionWithGuides();
        enhanceProgressioniWithGuides();
        enhanceNutritionDashboardWithGuides();
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', onReady);
    } else {
        onReady();
    }
})();