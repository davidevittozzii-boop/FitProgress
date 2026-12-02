// ==================== DATABASE MOBILITA' A CORPO LIBERO ====================
// Protocolli di riscaldamento articolare e muscolare suddivisi per zona
const mobilityDB = {
    lower: [
        { name: "90/90 Hip Rotation (Mobilità Anche)", reps: "10 per lato", zone: "Gambe & Anche" },
        { name: "Glute Bridge a Corpo Libero", reps: "15 reps (fermo 1s in alto)", zone: "Glutei & Femorali" },
        { name: "Cossack Squat / Affondi Laterali", reps: "8 per lato (profondi)", zone: "Adduttori & Quadricipiti" },
        { name: "Ankle Mobility (Caviglia al muro)", reps: "12 flessioni per caviglia", zone: "Caviglie & Polpacci" },
        { name: "World's Greatest Stretch", reps: "6 per lato lenti", zone: "Anche & Femorali" },
        { name: "Bodyweight Squat con Pausa in Basso", reps: "12 reps controllate", zone: "Quadricipiti & Anche" },
        { name: "Slanci Gamba Avanti/Indietro e Laterali", reps: "12 per gamba", zone: "Femorali & Flessori" }
    ],
    upper_push: [
        { name: "Circonduzioni Ampie Braccia & Spalle", reps: "15 avanti + 15 indietro", zone: "Spalle & Petto" },
        { name: "Push-up Lenti (o Inclinati su Panca)", reps: "10 reps controllate", zone: "Petto & Tricipiti" },
        { name: "Apertura Toracica a Libro (Open Book)", reps: "8 per lato", zone: "Petto & Toracica" },
        { name: "Wall Slides (Scivolamento Braccia al Muro)", reps: "12 reps lente", zone: "Spalle & Scapole" },
        { name: "Scapular Push-up (Protrazione/Retrazione)", reps: "12 reps a braccia tese", zone: "Spalle & Petto" },
        { name: "Estensioni Tricipiti e Polsi a Corpo Libero", reps: "15 reps fluide", zone: "Tricipiti & Gomiti" }
    ],
    upper_pull: [
        { name: "Cat-Cow (Mobilità Colonna)", reps: "12 reps fluide", zone: "Dorso & Lombari" },
        { name: "Scapular Pull-up / Retrazioni Scapolari", reps: "10 reps (fermo 2s)", zone: "Dorsali & Trapezi" },
        { name: "Y-T-W a Corpo Libero (Busto Flesso)", reps: "10 reps per lettera", zone: "Deltoidi Post. & Trapezi" },
        { name: "Allungamento Dorsale Dinamico (Child's Pose)", reps: "35 secondi con respiro", zone: "Dorsali & Spalle" },
        { name: "Thread the Needle (Rotazione Toracica)", reps: "8 per lato", zone: "Dorso & Spalle Post." },
        { name: "Prone Swimmers (Nuotata a Terra)", reps: "10 reps lente", zone: "Schiena & Cuffia" }
    ],
    core: [
        { name: "Bird-Dog (Stabilità Core)", reps: "10 per lato controllati", zone: "Core & Lombari" },
        { name: "Plank con Tocco Spalle (Shoulder Taps)", reps: "20 tocchi lenti", zone: "Addome & Spalle" },
        { name: "Dead Bug", reps: "10 per lato lenti", zone: "Addome Profondo" },
        { name: "Hollow Body Hold Dinamico", reps: "30 secondi controllati", zone: "Addome & Obliqui" },
        { name: "Side Plank con Rotazione", reps: "8 per lato", zone: "Obliqui & Core" }
    ]
};

const WARMUP_AREA_LABELS = {
    lower: "Gambe & Glutei",
    upper_push: "Spinta (Petto/Spalle/Tricipiti)",
    upper_pull: "Tirata (Dorso/Bicipiti/Spalle Post.)",
    core: "Addome & Core"
};

let currentWarmupDayKey = null;

// ==================== HELPER ORDINAMENTO & PROGRESSI ====================
function getOrderedActiveDayExercises(dayKey) {
    if (!currentRoutine || !currentRoutine.days || !currentRoutine.days[dayKey]) return [];
    const dayData = currentRoutine.days[dayKey];
    let list = (dayData.exercises || []).filter(ex => !ex.deletedFromRoutine && !ex.isSwapSub);

    const savedOrder = JSON.parse(localStorage.getItem(`order-${activeRoutineId}-${dayKey}`) || 'null');
    if (Array.isArray(savedOrder) && savedOrder.length > 0) {
        list.sort((a, b) => {
            const idxA = savedOrder.indexOf(a.id);
            const idxB = savedOrder.indexOf(b.id);
            return (idxA === -1 ? 999 : idxA) - (idxB === -1 ? 999 : idxB);
        });
    }
    return list;
}

function resolveExerciseMuscles(ex) {
    if (ex && ex.muscles && Object.keys(ex.muscles).length > 0) return ex.muscles;
    if (typeof exerciseDB !== 'undefined' && ex && ex.name) {
        const dbMatch = exerciseDB.find(e => e.name.toLowerCase() === ex.name.toLowerCase());
        if (dbMatch && dbMatch.muscles) return dbMatch.muscles;
    }
    return {};
}

// Recupera l'ULTIMA registrazione reale dalla sezione Progressi
function getPreviousProgressForExercise(exName) {
    if (!exName) return null;
    const hk = typeof getHistKey === 'function'
        ? getHistKey(exName)
        : ('hist_' + exName.toLowerCase().replace(/[^a-z0-9]/g, ''));
    const logs = JSON.parse(localStorage.getItem(hk) || '[]');
    if (!Array.isArray(logs) || logs.length === 0) return null;

    const sorted = [...logs].sort((a, b) => new Date(b.date) - new Date(a.date));
    const latest = sorted[0];
    if (!latest) return null;

    const weight = parseFloat(latest.weight);
    return {
        date: latest.date || '',
        sets: latest.sets || '',
        reps: latest.reps || '',
        weight: isNaN(weight) ? '' : weight,
        effort: latest.effort || 'normal'
    };
}

// ==================== APERTURA / CHIUSURA PAGINA SMART WARM-UP ====================
function openWarmupModal(dayKey) {
    if (!currentRoutine || !currentRoutine.days || !currentRoutine.days[dayKey]) return;
    currentWarmupDayKey = dayKey;
    const dayData = currentRoutine.days[dayKey];

    const subEl = document.getElementById('warmup-day-subtitle');
    if (subEl) subEl.innerText = `Protocollo per: ${dayData.title}`;

    const activeEx = getOrderedActiveDayExercises(dayKey);
    const firstEx = activeEx.length > 0 ? activeEx[0] : null;
    const prevLog = firstEx ? getPreviousProgressForExercise(firstEx.name) : null;

    if (!dayData.warmup || !Array.isArray(dayData.warmup.mobility) || dayData.warmup.mobility.length === 0) {
        generateDayWarmup(dayKey);
    } else if (firstEx) {
        // Sincronizza automaticamente il primo esercizio e il peso precedente dai Progressi
        const exerciseChanged = dayData.warmup.rampingExerciseName !== firstEx.name;
        dayData.warmup.rampingExerciseName = firstEx.name;
        dayData.warmup.lastProgress = prevLog;
        if (exerciseChanged || !dayData.warmup.manualWeightOverride) {
            dayData.warmup.targetWeight = prevLog && prevLog.weight ? prevLog.weight : (dayData.warmup.targetWeight || '');
        }
        saveAllRoutines();
    }

    renderWarmupModalBody();

    if (typeof openSubpage === 'function') {
        openSubpage('subpage-warmup');
    } else {
        const page = document.getElementById('subpage-warmup');
        if (page) page.classList.add('open');
    }
}

function closeWarmupModal() {
    if (typeof closeSubpage === 'function') {
        closeSubpage('subpage-warmup');
    } else {
        const page = document.getElementById('subpage-warmup');
        if (page) page.classList.remove('open');
    }
    currentWarmupDayKey = null;
}

function regenerateDayWarmup() {
    if (!currentWarmupDayKey) return;
    const doRegen = () => {
        generateDayWarmup(currentWarmupDayKey);
        renderWarmupModalBody();
    };
    if (typeof showCustomConfirm === 'function') {
        showCustomConfirm("Vuoi ricalcolare il riscaldamento analizzando tutti gli esercizi e i progressi attuali di questa giornata?", doRegen, "Ricalcola");
    } else {
        doRegen();
    }
}

// ==================== LOGICA GENERAZIONE WARM-UP ====================
function generateDayWarmup(dayKey) {
    const dayExercises = getOrderedActiveDayExercises(dayKey);

    // 1. Primo esercizio in scheda + verifica ultima volta nei Progressi
    let rampingEx = null;
    let lastProgress = null;
    let targetW = "";
    if (dayExercises.length > 0) {
        rampingEx = dayExercises[0];
        lastProgress = getPreviousProgressForExercise(rampingEx.name);
        if (lastProgress && lastProgress.weight > 0) {
            targetW = lastProgress.weight;
        }
    }

    // 2. Analisi di TUTTI i gruppi muscolari allenati nella giornata
    const scores = { lower: 0, upper_push: 0, upper_pull: 0, core: 0 };

    dayExercises.forEach(ex => {
        const muscles = resolveExerciseMuscles(ex);
        for (const [m, sc] of Object.entries(muscles)) {
            if (m.includes('quads') || m.includes('glutes') || m.includes('hamstrings') || m.includes('calves') || m.includes('adductors')) scores.lower += sc;
            if (m.includes('chest') || m.includes('front-shoulder') || m.includes('triceps')) scores.upper_push += sc;
            if (m.includes('lats') || m.includes('traps') || m.includes('back-shoulder') || m.includes('biceps') || m.includes('forearm')) scores.upper_pull += sc;
            if (m.includes('abs') || m.includes('obliques') || m.includes('lowerback')) scores.core += sc;
        }
    });

    // Seleziona tutte le aree attive ordinate per rilevanza (coprendo tutti i distretti della giornata)
    const activeAreas = Object.entries(scores)
        .filter(([, score]) => score > 0)
        .sort((a, b) => b[1] - a[1])
        .map(([area]) => area);

    const selectedMobility = [];
    if (activeAreas.length === 0) {
        mobilityDB.core.slice(0, 3).forEach(item => selectedMobility.push({ ...item, area: 'core' }));
    } else if (activeAreas.length === 1) {
        const area = activeAreas[0];
        mobilityDB[area].slice(0, 4).forEach(item => selectedMobility.push({ ...item, area }));
    } else if (activeAreas.length === 2) {
        mobilityDB[activeAreas[0]].slice(0, 2).forEach(item => selectedMobility.push({ ...item, area: activeAreas[0] }));
        mobilityDB[activeAreas[1]].slice(0, 2).forEach(item => selectedMobility.push({ ...item, area: activeAreas[1] }));
    } else {
        // 3 o 4 aree coinvolte: 2 esercizi per l'area primaria + 1 esercizio per ciascuna altra area toccata
        mobilityDB[activeAreas[0]].slice(0, 2).forEach(item => selectedMobility.push({ ...item, area: activeAreas[0] }));
        activeAreas.slice(1).forEach(area => {
            selectedMobility.push({ ...mobilityDB[area][0], area });
        });
    }

    currentRoutine.days[dayKey].warmup = {
        mobility: selectedMobility,
        activeAreas: activeAreas.length > 0 ? activeAreas : ['core'],
        rampingExerciseName: rampingEx ? rampingEx.name : null,
        lastProgress: lastProgress,
        targetWeight: targetW,
        manualWeightOverride: false
    };

    saveAllRoutines();
}

// ==================== RENDERIZZAZIONE PAGINA SMART WARM-UP ====================
function renderWarmupModalBody() {
    if (!currentWarmupDayKey || !currentRoutine.days[currentWarmupDayKey]) return;
    const data = currentRoutine.days[currentWarmupDayKey].warmup;
    const body = document.getElementById('warmup-modal-body');
    if (!body) return;

    if (!data || !Array.isArray(data.mobility) || data.mobility.length === 0) {
        body.innerHTML = `
            <div class="plasma-card rounded-2xl p-6 text-center space-y-2">
                <i class="fas fa-dumbbell text-3xl text-violet-400"></i>
                <div class="text-sm font-bold text-slate-200">Nessun esercizio in questa giornata</div>
                <p class="text-xs text-slate-400">Aggiungi almeno un esercizio alla scheda per generare il tuo Smart Warm-up personalizzato.</p>
            </div>`;
        return;
    }

    const areasBadges = (data.activeAreas || []).map(a =>
        `<span class="text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300 border border-violet-400/35">${WARMUP_AREA_LABELS[a] || a}</span>`
    ).join('');

    // SEZIONE 1: MOBILITA' A CORPO LIBERO (con tasto ricarica per singolo esercizio)
    let mobHtml = `
        <div class="plasma-card rounded-2xl p-4 space-y-3">
            <div>
                <div class="flex items-center justify-between gap-2 mb-1.5">
                    <h3 class="text-xs font-black text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                        <i class="fas fa-child"></i> Mobilità a Corpo Libero
                    </h3>
                    <span class="text-[10px] text-slate-400 font-semibold">${data.mobility.length} esercizi</span>
                </div>
                <div class="flex flex-wrap gap-1.5">${areasBadges}</div>
            </div>

            <div class="space-y-2.5">
    `;

    data.mobility.forEach((m, idx) => {
        const zoneLabel = m.zone || (m.area ? WARMUP_AREA_LABELS[m.area] : 'Mobilità');
        mobHtml += `
            <div onclick="toggleWarmupCheckRow(this)" class="warmup-check-row plasma-inner-box p-3 rounded-xl flex justify-between items-center gap-2 cursor-pointer transition-all hover:border-cyan-500/40">
                <div class="flex-1 min-w-0">
                    <div class="text-[9px] font-extrabold uppercase tracking-wider text-violet-300 mb-0.5">${zoneLabel}</div>
                    <div class="text-sm font-extrabold text-white leading-snug">${m.name}</div>
                    <div class="text-[11px] text-cyan-300/90 font-semibold mt-0.5">${m.reps}</div>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                    <button type="button" onclick="event.stopPropagation(); swapMobilityExercise(${idx})" title="Cambia esercizio per questa zona" class="w-8 h-8 rounded-xl plasma-btn-ghost text-cyan-300 flex items-center justify-center">
                        <i class="fas fa-sync-alt text-xs"></i>
                    </button>
                    <div class="w-6 h-6 rounded-full border-2 border-slate-600 flex items-center justify-center check-circle transition-colors">
                        <i class="fas fa-check text-emerald-400 text-[10px] opacity-0 transition-opacity"></i>
                    </div>
                </div>
            </div>
        `;
    });

    mobHtml += `
            </div>
            <p class="text-[10px] text-slate-400 text-center">
                <i class="fas fa-sync-alt text-cyan-400 mr-1"></i>Premi l'icona di ricarica su un esercizio per sostituirlo con un altro della stessa zona.
            </p>
        </div>
    `;

    // SEZIONE 2: AVVICINAMENTO AL CARICO (basato sul 1° esercizio in scheda & Progressi precedenti)
    let rampHtml = '';
    if (data.rampingExerciseName) {
        const prev = getPreviousProgressForExercise(data.rampingExerciseName);
        let prevBadgeHtml = '';

        if (prev && prev.weight > 0) {
            const dateLbl = typeof formatDate === 'function' ? formatDate(prev.date) : prev.date;
            const effEmoji = prev.effort === 'easy' ? '🟢' : (prev.effort === 'hard' ? '🔴' : '🟡');
            prevBadgeHtml = `
                <div class="bg-cyan-950/45 border border-cyan-500/35 rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-[11px]">
                    <span class="text-cyan-200 font-semibold"><i class="fas fa-history text-cyan-400 mr-1.5"></i>Ultima volta (${dateLbl}):</span>
                    <span class="font-black text-white">${prev.sets}×${prev.reps} @ <span class="text-emerald-300">${prev.weight} kg</span> ${effEmoji}</span>
                </div>
            `;
        } else {
            prevBadgeHtml = `
                <div class="bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 text-[11px] text-slate-400">
                    <i class="fas fa-info-circle text-violet-400 mr-1.5"></i>Nessun carico registrato nei Progressi per questo esercizio: inserisci qui sotto il carico che userai oggi.
                </div>
            `;
        }

        rampHtml = `
            <div class="plasma-card-magenta rounded-2xl p-4 space-y-3.5">
                <div>
                    <h3 class="text-xs font-black text-orange-300 uppercase tracking-wider flex items-center gap-1.5">
                        <i class="fas fa-sort-amount-up"></i> Avvicinamento al Carico
                    </h3>
                    <p class="text-[10px] text-slate-400 mt-0.5">Calcolato sul 1° esercizio della giornata per preparare articolazioni e SNC senza affaticarti.</p>
                </div>

                <div class="plasma-inner-box p-3.5 rounded-xl border-orange-500/30 space-y-3">
                    <div>
                        <div class="text-[10px] font-bold text-slate-400 uppercase">Primo Esercizio in Scheda</div>
                        <div class="font-black text-white text-base mt-0.5 plasma-text-gradient">${data.rampingExerciseName}</div>
                    </div>

                    ${prevBadgeHtml}

                    <div class="flex justify-between items-center gap-3 pt-1">
                        <label for="warmup-target-weight" class="text-xs font-bold text-slate-200">Carico Target Oggi (Kg):</label>
                        <input type="number" id="warmup-target-weight" value="${data.targetWeight || ''}" step="0.5" oninput="updateRampingTable(true)" placeholder="Es. 80" class="w-24 plasma-input rounded-xl p-2 text-white font-black text-center text-sm">
                    </div>
                </div>

                <div id="ramping-table-container"></div>
            </div>
        `;
    }

    body.innerHTML = mobHtml + rampHtml;

    if (data.rampingExerciseName) updateRampingTable(false);
}

function toggleWarmupCheckRow(rowEl) {
    if (!rowEl) return;
    rowEl.classList.toggle('checked');
    const icon = rowEl.querySelector('.fa-check');
    const circle = rowEl.querySelector('.check-circle');
    if (rowEl.classList.contains('checked')) {
        if (icon) icon.classList.remove('opacity-0');
        if (circle) {
            circle.classList.add('border-emerald-400', 'bg-emerald-500/15');
            circle.classList.remove('border-slate-600');
        }
    } else {
        if (icon) icon.classList.add('opacity-0');
        if (circle) {
            circle.classList.remove('border-emerald-400', 'bg-emerald-500/15');
            circle.classList.add('border-slate-600');
        }
    }
}

function updateRampingTable(isManualEdit = false) {
    const inp = document.getElementById('warmup-target-weight');
    const container = document.getElementById('ramping-table-container');
    if (!inp || !container) return;

    const val = parseFloat(inp.value);

    if (currentWarmupDayKey && currentRoutine.days[currentWarmupDayKey] && currentRoutine.days[currentWarmupDayKey].warmup) {
        if (!isNaN(val) && val > 0) {
            currentRoutine.days[currentWarmupDayKey].warmup.targetWeight = val;
            if (isManualEdit) currentRoutine.days[currentWarmupDayKey].warmup.manualWeightOverride = true;
            saveAllRoutines();
        }
    }

    if (isNaN(val) || val <= 0) {
        container.innerHTML = `<div class="text-[11px] text-slate-400 text-center py-3 plasma-inner-box rounded-xl italic">Inserisci il carico target in alto per calcolare le serie di avvicinamento.</div>`;
        return;
    }

    let sets = [];
    if (val < 20) {
        sets = [
            { desc: "Set 1 (Avvicinamento)", reps: "10-12", pct: 0.5, note: "Movimento lento e pulito per scaldare i tendini" },
            { desc: "Set 2 (Attivazione)", reps: "5", pct: 0.75, note: "Controllo tecnico prima delle serie allenanti" }
        ];
    } else if (val < 40) {
        sets = [
            { desc: "Set 1 (Lubrificazione)", reps: "12", pct: 0.45, note: "Carico leggero, massima escursione articolare" },
            { desc: "Set 2 (Attivazione)", reps: "5", pct: 0.75, note: "Poche ripetizioni per non stancare il muscolo" }
        ];
    } else if (val <= 75) {
        sets = [
            { desc: "Set 1 (Riscaldamento)", reps: "10", pct: 0.4, note: "Fluido e controllato, zero fatica" },
            { desc: "Set 2 (Transizione)", reps: "5", pct: 0.65, note: "Imposta traiettoria e respirazione" },
            { desc: "Set 3 (Attivazione SNC)", reps: "2-3", pct: 0.85, note: "Prepara il sistema nervoso al carico target" }
        ];
    } else {
        sets = [
            { desc: "Set 1 (Lubrificazione)", reps: "10-12", pct: 0.3, minWeight: 20, note: "Bilanciere o carico molto leggero" },
            { desc: "Set 2 (Riscaldamento)", reps: "5", pct: 0.5, note: "Metà del carico target, tecnica impeccabile" },
            { desc: "Set 3 (Ramping)", reps: "3", pct: 0.72, note: "Avvicinamento progressivo senza accumulare acido lattico" },
            { desc: "Set 4 (Potenziamento SNC)", reps: "1-2", pct: 0.88, note: "Attiva le fibre veloci lasciandoti fresco per il target" }
        ];
    }

    const roundStep = val < 25 ? 1 : 2.5;
    let html = `<div class="plasma-inner-box rounded-xl overflow-hidden divide-y divide-slate-800/90">`;

    sets.forEach((s, idx) => {
        let calcW = Math.round((val * s.pct) / roundStep) * roundStep;
        if (s.minWeight && calcW < s.minWeight) calcW = s.minWeight;
        if (calcW >= val) calcW = Math.max(roundStep, val - roundStep);

        html += `
            <div class="p-3 flex items-center justify-between gap-2">
                <div class="min-w-0">
                    <div class="text-xs font-extrabold text-white flex items-center gap-1.5">
                        <span class="w-5 h-5 rounded-md bg-orange-500/20 text-orange-300 border border-orange-500/35 text-[10px] font-black flex items-center justify-center shrink-0">${idx + 1}</span>
                        <span class="truncate">${s.desc}</span>
                    </div>
                    <div class="text-[10px] text-slate-400 mt-0.5 pl-6">${s.note}</div>
                </div>
                <div class="text-right shrink-0">
                    <div class="font-black text-cyan-300 text-base">${calcW} <span class="text-[11px] text-slate-400 font-semibold">kg</span></div>
                    <div class="text-[11px] text-orange-400 font-extrabold">× ${s.reps} reps</div>
                </div>
            </div>
        `;
    });

    html += `
        <div class="p-2.5 bg-emerald-950/30 text-center text-[11px] text-emerald-300 font-bold">
            <i class="fas fa-check-circle mr-1"></i>Pronto per le serie allenanti a <b>${val} kg</b>!
        </div>
    </div>`;

    container.innerHTML = html;
}

// ==================== CAMBIO SINGOLO ESERCIZIO DI MOBILITA' ====================
function swapMobilityExercise(idx) {
    if (!currentWarmupDayKey || !currentRoutine.days[currentWarmupDayKey] || !currentRoutine.days[currentWarmupDayKey].warmup) return;

    const data = currentRoutine.days[currentWarmupDayKey].warmup;
    const currentEx = data.mobility[idx];
    if (!currentEx) return;

    // 1. Individua la zona / categoria dell'esercizio
    let exCategory = currentEx.area || null;
    if (!exCategory || !mobilityDB[exCategory]) {
        for (const [cat, exercises] of Object.entries(mobilityDB)) {
            if (exercises.some(e => e.name === currentEx.name)) {
                exCategory = cat;
                break;
            }
        }
    }

    if (!exCategory || !mobilityDB[exCategory]) return;

    const categoryExercises = mobilityDB[exCategory];
    const currentNames = data.mobility.map(m => m.name);

    // 2. Proponi un'alternativa diversa per la stessa zona evitando doppioni
    let alternatives = categoryExercises.filter(e => !currentNames.includes(e.name));
    if (alternatives.length === 0) {
        alternatives = categoryExercises.filter(e => e.name !== currentEx.name);
    }

    if (alternatives.length > 0) {
        const picked = alternatives[Math.floor(Math.random() * alternatives.length)];
        data.mobility[idx] = { ...picked, area: exCategory };
        saveAllRoutines();
        renderWarmupModalBody();
    }
}