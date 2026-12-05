// ============================================================================
// FITPROGRESS — GUIDES.JS (PARTE 1 di 2)
// Database Scientifico Verificato (ACSM, NSCA, ISSN, AND/DC/ACSM, EFSA,
// SINU-LARN, WHO, Schoenfeld/Helms), Calcolatori Dinamici & Pagina Guida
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

let scienceGuideState = {
    category: 'Tutti',
    query: '',
    openBoxes: {}
};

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

function formatSetCount(val) {
    const rounded = Math.round((Number(val) || 0) * 10) / 10;
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1).replace('.', ',');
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

// ==================== ANALISI VOLUME FRAZIONALE & MULTIARTICOLARI ====================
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

function createEmptyVolumeBuckets() {
    return {
        groups: {
            Petto: 0,
            Dorso: 0,
            Spalle: 0,
            Bicipiti: 0,
            Tricipiti: 0,
            Quadricipiti: 0,
            'Femorali & Glutei': 0,
            Polpacci: 0,
            Addome: 0
        },
        extras: {
            Adduttori: 0,
            Avambracci: 0
        },
        pushSets: 0,
        pullSets: 0
    };
}

function accumulateMuscleSets(buckets, musclesObj, categoryName, sets) {
    const s = parseFloat(sets) || 0;
    if (s <= 0) return;

    const m = musclesObj || {};
    const hasM = Object.keys(m).length > 0;

    if (hasM) {
        const chestScore = Math.max(m['front-chest-upper'] || 0, m['front-chest-lower'] || 0);
        const backScore = Math.max(m['back-lats'] || 0, m['back-traps'] || 0, m['back-lowerback'] || 0);
        const shScore = Math.max(m['front-shoulder'] || 0, m['back-shoulder'] || 0);
        const bicepsScore = m['front-biceps'] || 0;
        const tricepsScore = m['back-triceps'] || 0;
        const quadsScore = m['front-quads'] || 0;
        const postLegScore = Math.max(m['back-hamstrings'] || 0, m['back-glutes'] || 0);
        const calvesScore = Math.max(m['front-calves'] || 0, m['back-calves'] || 0);
        const absScore = Math.max(m['front-abs'] || 0, m['front-abs-lower'] || 0, m['front-obliques'] || 0);
        const adductorsScore = m['front-adductors'] || 0;
        const forearmsScore = m['front-forearm'] || 0;

        buckets.groups.Petto += s * getFractionalSetFactor(chestScore);
        buckets.groups.Dorso += s * getFractionalSetFactor(backScore);
        buckets.groups.Spalle += s * getFractionalSetFactor(shScore);
        buckets.groups.Bicipiti += s * getFractionalSetFactor(bicepsScore);
        buckets.groups.Tricipiti += s * getFractionalSetFactor(tricepsScore);
        buckets.groups.Quadricipiti += s * getFractionalSetFactor(quadsScore);
        buckets.groups['Femorali & Glutei'] += s * getFractionalSetFactor(postLegScore);
        buckets.groups.Polpacci += s * getFractionalSetFactor(calvesScore);
        buckets.groups.Addome += s * getFractionalSetFactor(absScore);

        buckets.extras.Adduttori += s * getFractionalSetFactor(adductorsScore);
        buckets.extras.Avambracci += s * getFractionalSetFactor(forearmsScore);

        if (chestScore >= 2 || (m['front-shoulder'] || 0) >= 2) buckets.pushSets += s;
        if (backScore >= 2 || (m['back-shoulder'] || 0) >= 2) buckets.pullSets += s;
    } else {
        if (categoryName === 'Petto') { buckets.groups.Petto += s; buckets.pushSets += s; }
        else if (categoryName === 'Dorso e Lombari') { buckets.groups.Dorso += s; buckets.pullSets += s; }
        else if (categoryName === 'Spalle') { buckets.groups.Spalle += s; buckets.pushSets += s; }
        else if (categoryName === 'Gambe') {
            buckets.groups.Quadricipiti += s * 0.5;
            buckets.groups['Femorali & Glutei'] += s * 0.5;
        } else if (categoryName === 'Braccia') {
            buckets.groups.Bicipiti += s * 0.5;
            buckets.groups.Tricipiti += s * 0.5;
        } else if (categoryName === 'Addome e Core') {
            buckets.groups.Addome += s;
        }
    }
}

function computeRoutineWeeklyVolume() {
    const buckets = createEmptyVolumeBuckets();
    let totalExercises = 0;

    if (typeof currentRoutine === 'undefined' || !currentRoutine || !currentRoutine.days) {
        return { ...buckets, totalExercises };
    }

    Object.values(currentRoutine.days).forEach(day => {
        (day.exercises || []).forEach(ex => {
            if (ex.deletedFromRoutine || ex.isSwapSub) return;
            totalExercises++;
            const sets = parseInt(localStorage.getItem(`${ex.id}-sets`) || ex.defaultSets || '3', 10) || 0;
            if (sets <= 0) return;

            const m = typeof getExerciseMusclesResolved === 'function' ? getExerciseMusclesResolved(ex) : (ex.muscles || {});
            const cat = typeof getExerciseCategoryName === 'function' ? getExerciseCategoryName(ex.name) : 'Personalizzato';
            accumulateMuscleSets(buckets, m, cat, sets);
        });
    });

    Object.keys(buckets.groups).forEach(k => { buckets.groups[k] = Math.round(buckets.groups[k] * 10) / 10; });
    Object.keys(buckets.extras).forEach(k => { buckets.extras[k] = Math.round(buckets.extras[k] * 10) / 10; });
    return { ...buckets, totalExercises };
}

function computePeriodWeeklyVolumeAndBalance(periodLogs, bounds) {
    const buckets = createEmptyVolumeBuckets();

    (periodLogs || []).forEach(l => {
        accumulateMuscleSets(buckets, l.muscles || {}, l.category || 'Personalizzato', l.sets);
    });

    let spanDays = 7;
    if (bounds && bounds.startStr && bounds.endStr && typeof parseLocalYMD === 'function' && bounds.endStr >= bounds.startStr) {
        spanDays = Math.max(7, Math.round((parseLocalYMD(bounds.endStr) - parseLocalYMD(bounds.startStr)) / (1000 * 60 * 60 * 24)) + 1);
    }
    const weeks = spanDays / 7;

    const weeklyGroups = {};
    Object.entries(buckets.groups).forEach(([k, v]) => {
        weeklyGroups[k] = +(v / weeks).toFixed(1);
    });

    const weeklyExtras = {};
    Object.entries(buckets.extras).forEach(([k, v]) => {
        weeklyExtras[k] = +(v / weeks).toFixed(1);
    });

    const pushPullRatio = buckets.pullSets > 0
        ? +(buckets.pushSets / buckets.pullSets).toFixed(2)
        : (buckets.pushSets > 0 ? 9.9 : 1.0);

    return {
        weeklyGroups,
        weeklyExtras,
        weeks: +weeks.toFixed(1),
        pushSets: buckets.pushSets,
        pullSets: buckets.pullSets,
        pushPullRatio
    };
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
// Aggancio Contestuale & Smart Tips su tutte le 8 Sezioni dell'App:
// Profilo, Dati Personali, Scheda, Warm-up, DOMS, Progressi, Dieta & Report
// ============================================================================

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

// ==================== 3. SCHEDA: VOLUME SETTIMANALE FRAZIONALE & RECUPERI ====================
function enhanceWorkoutSectionWithGuides() {
    const workoutContainer = document.getElementById('workout-container');
    if (!workoutContainer) return;

    // A) Box Check Volume Settimanale Scheda (ACSM / Schoenfeld — conteggio frazionale)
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
        const badges = Object.entries(volData.groups).map(([name, sets]) => {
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
                <div class="rounded-lg border ${statusCls} p-2 text-center">
                    <div class="text-[8.5px] font-bold uppercase tracking-wide opacity-90 truncate">${gSafeEsc(name)}</div>
                    <div class="text-xs font-black mt-0.5">${formatSetCount(sets)} <span class="text-[8.5px] font-semibold">serie</span></div>
                    <div class="text-[8px] font-extrabold uppercase mt-0.5 opacity-80">${tag}</div>
                </div>`;
        }).join('');

        const extraEntries = Object.entries(volData.extras || {}).filter(([, s]) => s > 0);
        const extrasHtml = extraEntries.length > 0
            ? `<div class="flex flex-wrap gap-1.5 pt-0.5">${extraEntries.map(([name, s]) =>
                `<span class="text-[9px] font-bold px-2.5 py-1 rounded-lg bg-slate-950/85 border border-slate-800 text-slate-300">${gSafeEsc(name)}: <b class="text-cyan-300">${formatSetCount(s)}</b> serie</span>`
            ).join('')}</div>`
            : '';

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
        Object.entries(volData.groups).forEach(([g, s]) => {
            if (s > 22) warnings.push(`${g} oltre 22 serie (rischio junk volume)`);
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
                            <div class="text-[9px] text-slate-400 truncate">${warnings.length ? gSafeEsc(warnings[0]) : 'Target ipertrofia: 10–20 serie/sett. per gruppo'}</div>
                        </div>
                    </div>
                    <i id="${boxId}-chev" class="fas fa-chevron-down text-cyan-400 text-xs transition-transform shrink-0" style="transform:${isOpen ? 'rotate(180deg)' : 'rotate(0deg)'}"></i>
                </button>

                <div id="${boxId}" class="${isOpen ? '' : 'hidden'} mt-3 pt-3 border-t border-slate-800 space-y-2.5">
                    <div class="grid grid-cols-3 gap-1.5">${badges}</div>
                    ${extrasHtml}
                    <div class="bg-slate-950/85 border border-slate-800 rounded-xl p-2.5 text-[10px] text-slate-300 leading-snug">
                        <i class="fas fa-scale-balanced text-cyan-400 mr-1"></i>${balanceMsg}
                    </div>
                    <div class="text-[9px] text-slate-400 leading-snug">
                        <b>Conteggio frazionale (ACSM / Schoenfeld):</b> primario = 1 serie, sinergista medio = 0,5, lieve = 0,25. 6–9 serie = Base; 10–20 = Ottimale; oltre 22 = rischio junk volume.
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

    // Smart Tip dinamico: controlla se su multiarticolari pesanti ci sono 3+ sedute recenti tutte a cedimento/🔴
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

    // A) Aggiorna target acqua dinamico (EFSA + ACSM) mantenendo gli ID esistenti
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

    // B) Pannello Evidenze Proteine & Grassi (ISSN / SINU-LARN) sotto #bal-tech-comment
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

// ==================== 8. REPORT -> ANALISI ALLENAMENTO: VOLUME SETT. & SPINTA/TIRATA ====================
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

    const groupCells = Object.entries(analysis.weeklyGroups).map(([name, avgSets]) => {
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
            <div class="rounded-lg border ${cls} p-2 text-center">
                <div class="text-[8.5px] font-bold uppercase opacity-90 truncate">${gSafeEsc(name)}</div>
                <div class="text-xs font-black mt-0.5">${formatSetCount(avgSets)}<span class="text-[8px] font-normal">/sett</span></div>
                <div class="text-[8px] font-extrabold uppercase mt-0.5 opacity-80">${label}</div>
            </div>`;
    }).join('');

    const extraEntries = Object.entries(analysis.weeklyExtras || {}).filter(([, s]) => s > 0);
    const extrasHtml = extraEntries.length > 0
        ? `<div class="flex flex-wrap gap-1.5 pt-0.5">${extraEntries.map(([name, s]) =>
            `<span class="text-[9px] font-bold px-2.5 py-1 rounded-lg bg-slate-950/85 border border-slate-800 text-slate-300">${gSafeEsc(name)}: <b class="text-cyan-300">${formatSetCount(s)}</b>/sett</span>`
        ).join('')}</div>`
        : '';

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
            ${extrasHtml}
            <div class="text-[9px] text-slate-400 leading-snug">
                Conteggio frazionale per gruppo muscolare: primario = 1 serie, sinergista = 0,5 / 0,25.
            </div>
            <div class="pt-2 border-t border-slate-800/90 space-y-1.5">
                <div class="flex items-center justify-between gap-2 text-[10px]">
                    <span class="font-extrabold text-slate-200"><i class="fas fa-scale-balanced text-violet-400 mr-1"></i>Spinta vs Tirata (NSCA)</span>
                    <span class="px-2 py-0.5 rounded-full border font-black text-[9px] ${ratioBadgeCls}">${formatSetCount(analysis.pushSets)} vs ${formatSetCount(analysis.pullSets)} (${ratioDisplay})</span>
                </div>
                <div class="text-[10px] text-slate-300 leading-snug">${ratioComment}</div>
            </div>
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