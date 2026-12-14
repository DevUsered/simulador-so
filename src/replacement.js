export const EJEMPLOS_SUSTITUCION = {
    '5.5.1': {
        nombre: 'Ej. 5.5.1',
        subtitulo: 'Tabla · 3 marcos',
        modo: 'tabla',
        marcos: 3,
        tablaTiempos: [
            { pagina: 0, cargaInicial: 120, ultimaRef: 250, bitR: 1, bitM: 0 },
            { pagina: 1, cargaInicial: 155, ultimaRef: 210, bitR: 0, bitM: 0 },
            { pagina: 2, cargaInicial: 140, ultimaRef: 260, bitR: 1, bitM: 1 },
            { pagina: 3, cargaInicial: 185, ultimaRef: 190, bitR: 0, bitM: 1 }
        ]
    },
    '5.5.2': {
        nombre: 'Ej. 5.5.2',
        subtitulo: '5 marcos · 13 ref.',
        modo: 'secuencia',
        marcos: 5,
        secuenciaTexto: '1, 2, 3, 4, 1, 2, 5, 6, 1, 3, 1, 2, 5'
    },
    '5.5.3': {
        nombre: 'Ej. 5.5.3',
        subtitulo: '3 marcos · 23 ref.',
        modo: 'secuencia',
        marcos: 3,
        secuenciaTexto: '1, 2, 3, 4, 5, 3, 4, 1, 6, 7, 8, 9, 7, 8, 9, 6, 1, 2, 3, 5, 4, 3, 7'
    },
    'NUR': {
        nombre: 'Ej. NUR',
        subtitulo: '3 marcos · R/M + /',
        modo: 'secuencia',
        marcos: 3,
        secuenciaTexto: '1, 2, 3*, /, 4, 5, 1*, 5, 2*, /, 4, 5, 4*, 1, /, 3, 5, 4, 1'
    },
    'RELOJ': {
        nombre: 'Ej. Reloj',
        subtitulo: '3 marcos · 28 ref.',
        modo: 'secuencia',
        marcos: 3,
        secuenciaTexto: '1, 2, 3, 4, 5, 3, 2, 1, 2, 5, 6, 7, 1, 2, 3, 1, 2, 6, 5, 4, 3, 4, 1, 3, 4, 2, 1, 2'
    }
};

/**
 * Parsea la secuencia soportando:
 *  - Modificación (M = 1): "3*" o "3 *"
 *  - Interrupción de reloj manual (Reset R -> 0): "/", "|", "RESET", "RST"
 * Devuelve la lista completa de eventos (referencias + resets) y la secuencia limpia de páginas.
 */
export function parsearEventosSustitucion(texto) {
    // Unir asteriscos sueltos con el token anterior (ej: "3 *" -> "3*")
    const normalizado = String(texto || '')
        .replace(/([A-Za-z0-9_-])\s+\*/g, '$1*')
        .replace(/\//g, ' / ')
        .replace(/\|/g, ' / ');

    const rawTokens = normalizado
        .trim()
        .split(/[\s,;\t\r\n]+/)
        .map(t => t.trim())
        .filter(Boolean);

    const eventos = [];
    const secuenciaLimpia = [];

    rawTokens.forEach(tok => {
        const upper = tok.toUpperCase();
        if (tok === '/' || upper === 'RESET' || upper === 'RST' || upper === 'INT' || upper === 'R0') {
            eventos.push({
                tipo: 'reset',
                label: 'R→0'
            });
            return;
        }

        // Ignorar asterisco aislado sin página previa
        if (tok === '*') return;

        const modificado = tok.endsWith('*');
        const base = modificado ? tok.slice(0, -1).trim() : tok;
        if (!base) return;

        const pagina = /^-?\d+$/.test(base) ? parseInt(base, 10) : base;
        eventos.push({
            tipo: 'ref',
            pagina,
            modificado,
            label: modificado ? `${pagina}*` : String(pagina)
        });
        secuenciaLimpia.push(pagina);
    });

    return {
        eventos,
        secuencia: secuenciaLimpia,
        totalResets: eventos.filter(e => e.tipo === 'reset').length
    };
}

/**
 * Conserva compatibilidad devolviendo solo la secuencia limpia de páginas.
 */
export function parsearSecuenciaReferencias(texto) {
    return parsearEventosSustitucion(texto).secuencia;
}

/**
 * A partir de la tabla de tiempos (Ej. 5.5.1), genera la secuencia cronológica
 * y la lista de eventos (conservando Bit M en la última referencia para NUR).
 */
export function construirSecuenciaDesdeTabla(tablaTiempos) {
    const crudos = [];
    tablaTiempos.forEach(row => {
        const tieneCarga = !isNaN(row.cargaInicial);
        const tieneUltima = !isNaN(row.ultimaRef);
        const esMod = Number(row.bitM) === 1;

        if (tieneCarga) {
            const mismaQueUltima = !tieneUltima || row.ultimaRef === row.cargaInicial;
            crudos.push({
                tiempo: row.cargaInicial,
                pagina: row.pagina,
                tipoEvento: 'carga',
                modificado: mismaQueUltima && esMod
            });
        }
        if (tieneUltima && row.ultimaRef !== row.cargaInicial) {
            crudos.push({
                tiempo: row.ultimaRef,
                pagina: row.pagina,
                tipoEvento: 'ref',
                modificado: esMod
            });
        }
    });

    crudos.sort((a, b) => a.tiempo - b.tiempo || (a.tipoEvento === 'carga' ? -1 : 1));

    const secuencia = crudos.map(e => e.pagina);
    const eventos = crudos.map(e => ({
        tipo: 'ref',
        pagina: e.pagina,
        modificado: e.modificado,
        label: e.modificado ? `${e.pagina}*` : String(e.pagina)
    }));

    return { secuencia, eventos, crudos };
}

function construirResumen(codigo, nombre, secuencia, numMarcos, pasos, extra = {}) {
    const pasosRef = pasos.filter(p => !p.esReset);
    const fallos = pasosRef.filter(p => p.esFallo).length;
    const aciertos = pasosRef.length - fallos;
    const tasaFallos = pasosRef.length > 0 ? (fallos / pasosRef.length) * 100 : 0;
    const tasaAciertos = pasosRef.length > 0 ? (aciertos / pasosRef.length) * 100 : 0;
    const ultimo = pasos.length > 0 ? pasos[pasos.length - 1] : null;

    return {
        codigo,
        nombre,
        numMarcos,
        secuencia,
        pasos,
        fallos,
        aciertos,
        totalRefs: pasosRef.length,
        tasaFallos,
        tasaAciertos,
        candidatoFinal: ultimo ? ultimo.siguienteCandidato : null,
        ...extra
    };
}

// ============================================================================
// 1. FIFO (First-In, First-Out)
// ============================================================================
export function simularFIFO(secuencia, numMarcos) {
    const marcos = Array(numMarcos).fill(null);
    let puntero = 0;
    const pasos = [];

    secuencia.forEach((pagina, idx) => {
        const posHit = marcos.indexOf(pagina);
        let esFallo = false;
        let slotModificado = posHit;
        let victima = null;
        let razon = '';

        if (posHit !== -1) {
            razon = `Acierto (Hit): página ${pagina} ya está en el marco M${posHit + 1}.`;
        } else {
            esFallo = true;
            const libre = marcos.indexOf(null);
            if (libre !== -1) {
                marcos[libre] = pagina;
                slotModificado = libre;
                razon = `Fallo: página ${pagina} entra en el marco libre M${libre + 1}.`;
            } else {
                victima = marcos[puntero];
                marcos[puntero] = pagina;
                slotModificado = puntero;
                razon = `Fallo: sale página ${victima} (más antigua en M${puntero + 1}), entra ${pagina}.`;
                puntero = (puntero + 1) % numMarcos;
            }
        }

        const estaLleno = marcos.every(m => m !== null);
        const siguienteCandidato = estaLleno ? marcos[puntero] : null;
        const candidatoSlot = estaLleno ? puntero : -1;

        pasos.push({
            paso: idx + 1,
            refIndex: idx + 1,
            headerLabel: String(pagina),
            pagina,
            esReset: false,
            esFallo,
            slotModificado,
            victima,
            puntero: estaLleno ? puntero : null,
            candidatoSlot,
            siguienteCandidato,
            celdas: marcos.map(val => (val !== null ? { pagina: val } : null)),
            razon
        });
    });

    return construirResumen('FIFO', 'FIFO', secuencia, numMarcos, pasos);
}

// ============================================================================
// 2. ÓPTIMO (Algoritmo de Belady)
// ============================================================================
export function simularOptimo(secuencia, numMarcos) {
    const marcos = Array(numMarcos).fill(null);
    const ordenCarga = Array(numMarcos).fill(-1);
    const pasos = [];

    const encontrarCandidatoOptimo = (desdeIdx) => {
        let mejorSlot = 0;
        let mayorDistancia = -1;
        let menorCarga = Infinity;

        for (let i = 0; i < numMarcos; i++) {
            const p = marcos[i];
            let nextUse = Infinity;
            for (let j = desdeIdx; j < secuencia.length; j++) {
                if (secuencia[j] === p) {
                    nextUse = j;
                    break;
                }
            }
            if (nextUse > mayorDistancia || (nextUse === mayorDistancia && ordenCarga[i] < menorCarga)) {
                mayorDistancia = nextUse;
                menorCarga = ordenCarga[i];
                mejorSlot = i;
            }
        }
        return { slot: mejorSlot, distancia: mayorDistancia };
    };

    secuencia.forEach((pagina, idx) => {
        const posHit = marcos.indexOf(pagina);
        let esFallo = false;
        let slotModificado = posHit;
        let victima = null;
        let razon = '';

        if (posHit !== -1) {
            razon = `Acierto (Hit): página ${pagina} ya reside en M${posHit + 1}.`;
        } else {
            esFallo = true;
            const libre = marcos.indexOf(null);
            if (libre !== -1) {
                marcos[libre] = pagina;
                ordenCarga[libre] = idx;
                slotModificado = libre;
                razon = `Fallo: página ${pagina} se carga en el marco vacío M${libre + 1}.`;
            } else {
                const { slot, distancia } = encontrarCandidatoOptimo(idx + 1);
                victima = marcos[slot];
                marcos[slot] = pagina;
                ordenCarga[slot] = idx;
                slotModificado = slot;
                const motivoDist = distancia === Infinity
                    ? 'no vuelve a referenciarse'
                    : `próximo uso más lejano (paso ${distancia + 1})`;
                razon = `Fallo: sale página ${victima} (${motivoDist}), entra ${pagina} en M${slot + 1}.`;
            }
        }

        const estaLleno = marcos.every(m => m !== null);
        const prox = estaLleno ? encontrarCandidatoOptimo(idx + 1) : { slot: -1 };
        const siguienteCandidato = estaLleno ? marcos[prox.slot] : null;

        pasos.push({
            paso: idx + 1,
            refIndex: idx + 1,
            headerLabel: String(pagina),
            pagina,
            esReset: false,
            esFallo,
            slotModificado,
            victima,
            puntero: null,
            candidatoSlot: prox.slot,
            siguienteCandidato,
            celdas: marcos.map(val => (val !== null ? { pagina: val } : null)),
            razon
        });
    });

    return construirResumen('OPT', 'Óptimo', secuencia, numMarcos, pasos);
}

// ============================================================================
// 3. LRU (Último Recientemente Usado — Formato Pila)
// ============================================================================
export function simularLRU(secuencia, numMarcos) {
    let pila = [];
    const pasos = [];

    secuencia.forEach((pagina, idx) => {
        const posHit = pila.indexOf(pagina);
        let esFallo = false;
        let victima = null;
        let razon = '';

        if (posHit !== -1) {
            pila.splice(posHit, 1);
            pila.unshift(pagina);
            razon = `Acierto (Hit): página ${pagina} sube a la cima como más reciente.`;
        } else {
            esFallo = true;
            if (pila.length < numMarcos) {
                pila.unshift(pagina);
                razon = `Fallo: página ${pagina} ingresa en memoria (${pila.length}/${numMarcos} marcos ocupados).`;
            } else {
                victima = pila.pop();
                pila.unshift(pagina);
                razon = `Fallo: sale página ${victima} (menos reciente), entra ${pagina} en la cima.`;
            }
        }

        const estaLleno = pila.length === numMarcos;
        const siguienteCandidato = estaLleno ? pila[numMarcos - 1] : null;
        const candidatoSlot = estaLleno ? numMarcos - 1 : -1;

        const celdas = [];
        for (let i = 0; i < numMarcos; i++) {
            celdas.push(i < pila.length ? { pagina: pila[i] } : null);
        }

        pasos.push({
            paso: idx + 1,
            refIndex: idx + 1,
            headerLabel: String(pagina),
            pagina,
            esReset: false,
            esFallo,
            slotModificado: 0,
            victima,
            puntero: null,
            candidatoSlot,
            siguienteCandidato,
            celdas,
            razon
        });
    });

    return construirResumen('LRU', 'LRU', secuencia, numMarcos, pasos, { esPila: true });
}

// ============================================================================
// 4. LFU (Menos Frecuentemente Usado — frecuencia y desempate FIFO)
// ============================================================================
export function simularLFU(secuencia, numMarcos) {
    const marcos = Array(numMarcos).fill(null);
    const pasos = [];

    const elegirVictimaLFU = () => {
        let mejorIdx = 0;
        for (let i = 1; i < numMarcos; i++) {
            const a = marcos[i];
            const b = marcos[mejorIdx];
            if (a.freq < b.freq || (a.freq === b.freq && a.carga < b.carga)) {
                mejorIdx = i;
            }
        }
        return mejorIdx;
    };

    secuencia.forEach((pagina, idx) => {
        const posHit = marcos.findIndex(m => m !== null && m.pagina === pagina);
        let esFallo = false;
        let slotModificado = posHit;
        let victima = null;
        let razon = '';

        if (posHit !== -1) {
            marcos[posHit].freq += 1;
            razon = `Acierto (Hit): página ${pagina} en M${posHit + 1} aumenta su frecuencia a ${marcos[posHit].freq}.`;
        } else {
            esFallo = true;
            const libre = marcos.findIndex(m => m === null);
            if (libre !== -1) {
                marcos[libre] = { pagina, freq: 1, carga: idx };
                slotModificado = libre;
                razon = `Fallo: página ${pagina} entra en M${libre + 1} con frecuencia 1.`;
            } else {
                const vicIdx = elegirVictimaLFU();
                victima = marcos[vicIdx].pagina;
                const vicFreq = marcos[vicIdx].freq;
                marcos[vicIdx] = { pagina, freq: 1, carga: idx };
                slotModificado = vicIdx;
                razon = `Fallo: sale página ${victima} (frec. ${vicFreq}, más antigua en empate), entra ${pagina} en M${vicIdx + 1}.`;
            }
        }

        const estaLleno = marcos.every(m => m !== null);
        const candidatoSlot = estaLleno ? elegirVictimaLFU() : -1;
        const siguienteCandidato = estaLleno ? marcos[candidatoSlot].pagina : null;

        pasos.push({
            paso: idx + 1,
            refIndex: idx + 1,
            headerLabel: String(pagina),
            pagina,
            esReset: false,
            esFallo,
            slotModificado,
            victima,
            puntero: null,
            candidatoSlot,
            siguienteCandidato,
            celdas: marcos.map(m => (m !== null ? { pagina: m.pagina, sub: m.freq } : null)),
            razon
        });
    });

    return construirResumen('LFU', 'LFU', secuencia, numMarcos, pasos, { subTipo: 'Frec.' });
}

// ============================================================================
// 5. RELOJ (Clock / Segunda Oportunidad — Barrido circular puro, sin saltos)
//    - Marco vacío parte en R = 0; al cargar una página nueva entra con R = 1
//      y la manecilla se queda señalando ese marco recién cargado.
//    - Acierto (Hit) en marco k: asegura R = 1 en M(k+1) y la manecilla queda
//      en M(k+1) sin alterar el bit R del marco al que apuntaba antes.
//    - Fallo (haya o no marcos vacíos):
//        1) Si es la primera carga (puntero = -1), entra directo en M1 (vacío, R=0 → 1).
//        2) En cualquier otro fallo, la manecilla sale del último cambio y gira al siguiente marco.
//        3) Mientras el marco apuntado esté ocupado con R = 1:
//           - bajar_bit: solo cambia R: 1 → 0 (sin mover la manecilla).
//           - girar_busqueda: solo gira la manecilla al siguiente marco.
//        4) Al encontrar un marco con R = 0 (esté vacío u ocupado), carga/reemplaza con R = 1
//           y la manecilla SE QUEDA señalando ese último cambio.
// ============================================================================
export function simularReloj(secuencia, numMarcos) {
    const marcos = Array(numMarcos).fill(null);
    let puntero = -1; // Sin posición hasta la primera carga
    const pasos = [];
    const timelineDetallada = [];

    const clonarCeldas = () => marcos.map(m => (m !== null ? { pagina: m.pagina, sub: m.bitR } : null));

    // El próximo candidato a salir se calcula empezando en (puntero + 1) % N
    const siguienteVictimaReloj = () => {
        if (!marcos.every(m => m !== null) || puntero < 0) return { slot: -1, pagina: null };
        const copia = marcos.map(m => ({ ...m }));
        let ptr = (puntero + 1) % numMarcos;
        while (true) {
            if (copia[ptr].bitR === 0) {
                return { slot: ptr, pagina: copia[ptr].pagina };
            }
            copia[ptr].bitR = 0;
            ptr = (ptr + 1) % numMarcos;
        }
    };

    secuencia.forEach((pagina, idx) => {
        const posHit = marcos.findIndex(m => m !== null && m.pagina === pagina);
        let esFallo = false;
        let slotModificado = posHit;
        let victima = null;
        const segundasOportunidades = [];
        const microPasos = [];
        let razon = '';

        if (posHit !== -1) {
            const bitAnterior = marcos[posHit].bitR;
            const punteroAnterior = puntero;

            marcos[posHit].bitR = 1;
            puntero = posHit;

            const cambioBit = bitAnterior === 0 ? 'R sube 0 → 1' : 'R se mantiene en 1';
            const notaManecilla = punteroAnterior !== -1 && punteroAnterior !== posHit
                ? ` Manecilla pasa a M${posHit + 1} (sin alterar M${punteroAnterior + 1}).`
                : ` Manecilla se queda en M${posHit + 1}.`;
            razon = `Acierto (Hit): página ${pagina} en M${posHit + 1} (${cambioBit}).${notaManecilla}`;

            const prox = siguienteVictimaReloj();
            microPasos.push({
                refIndex: idx + 1,
                colIndex: idx,
                pagina,
                esFallo: false,
                accion: 'hit',
                slotEnfocado: posHit,
                punteroAnterior,
                puntero,
                victima: null,
                candidatoSlot: prox.slot,
                siguienteCandidato: prox.pagina,
                esFinalDeRef: true,
                celdas: clonarCeldas(),
                mensaje: razon
            });
        } else {
            esFallo = true;

            // 1. Posicionar manecilla para iniciar búsqueda:
            //    - Primera referencia: arranca directo en M1 (sin giro previo).
            //    - Resto de fallos: gira un paso horario desde el último cambio (sin saltar marcos).
            if (puntero === -1) {
                puntero = 0;
            } else {
                const origenFallo = puntero;
                puntero = (puntero + 1) % numMarcos;
                const destInfo = marcos[puntero]
                    ? `Pág. ${marcos[puntero].pagina} (R = ${marcos[puntero].bitR})`
                    : 'marco vacío (R = 0)';

                microPasos.push({
                    refIndex: idx + 1,
                    colIndex: idx,
                    pagina,
                    esFallo: true,
                    accion: 'girar_busqueda',
                    slotEnfocado: puntero,
                    punteroAnterior: origenFallo,
                    puntero,
                    victima: null,
                    candidatoSlot: -1,
                    siguienteCandidato: null,
                    esFinalDeRef: false,
                    celdas: clonarCeldas(),
                    mensaje: `Inicia búsqueda: la manecilla gira M${origenFallo + 1} → M${puntero + 1} para revisar ${destInfo}.`
                });
            }

            // 2. Barrido circular puro: mientras esté ocupado con R = 1,
            //    (a) solo baja R: 1 → 0 y (b) solo gira al siguiente marco.
            //    Un marco vacío cuenta como R = 0, por lo que detiene el barrido naturalmente.
            while (marcos[puntero] !== null && marcos[puntero].bitR === 1) {
                const slotRevisado = puntero;
                const pagRevisada = marcos[slotRevisado].pagina;
                segundasOportunidades.push(`M${slotRevisado + 1}:${pagRevisada}`);

                marcos[slotRevisado].bitR = 0;
                microPasos.push({
                    refIndex: idx + 1,
                    colIndex: idx,
                    pagina,
                    esFallo: true,
                    accion: 'bajar_bit',
                    slotEnfocado: slotRevisado,
                    punteroAnterior: slotRevisado,
                    puntero: slotRevisado,
                    victima: null,
                    candidatoSlot: -1,
                    siguienteCandidato: null,
                    esFinalDeRef: false,
                    celdas: clonarCeldas(),
                    mensaje: `Segunda oportunidad en M${slotRevisado + 1} (Pág. ${pagRevisada}): tenía R = 1 → solo cambia a R = 0.`
                });

                const siguienteSlot = (slotRevisado + 1) % numMarcos;
                puntero = siguienteSlot;
                const sigInfo = marcos[siguienteSlot]
                    ? `Pág. ${marcos[siguienteSlot].pagina} (R = ${marcos[siguienteSlot].bitR})`
                    : 'marco vacío (R = 0)';

                microPasos.push({
                    refIndex: idx + 1,
                    colIndex: idx,
                    pagina,
                    esFallo: true,
                    accion: 'girar_busqueda',
                    slotEnfocado: siguienteSlot,
                    punteroAnterior: slotRevisado,
                    puntero: siguienteSlot,
                    victima: null,
                    candidatoSlot: -1,
                    siguienteCandidato: null,
                    esFinalDeRef: false,
                    celdas: clonarCeldas(),
                    mensaje: `Gira manecilla: M${slotRevisado + 1} → M${siguienteSlot + 1} para revisar ${sigInfo}.`
                });
            }

            // 3. Se encontró marco con R = 0 (vacío u ocupado): cargar/reemplazar con R = 1
            //    y la manecilla SE QUEDA en ese último cambio.
            const slotDestino = puntero;
            const eraVacio = marcos[slotDestino] === null;
            victima = eraVacio ? null : marcos[slotDestino].pagina;
            marcos[slotDestino] = { pagina, bitR: 1 };
            slotModificado = slotDestino;

            const prox = siguienteVictimaReloj();
            const extraOp = segundasOportunidades.length > 0
                ? ` (bajó R=1→0 en: ${segundasOportunidades.join(', ')})`
                : '';

            if (eraVacio) {
                razon = `Fallo (carga en marco libre): M${slotDestino + 1} (vacío, R = 0) recibe Pág. ${pagina} → R = 1${extraOp}. Manecilla queda en M${slotDestino + 1}.`;
                microPasos.push({
                    refIndex: idx + 1,
                    colIndex: idx,
                    pagina,
                    esFallo: true,
                    accion: 'carga_libre',
                    slotEnfocado: slotDestino,
                    punteroAnterior: slotDestino,
                    puntero: slotDestino,
                    victima: null,
                    candidatoSlot: prox.slot,
                    siguienteCandidato: prox.pagina,
                    esFinalDeRef: true,
                    celdas: clonarCeldas(),
                    mensaje: `Carga en M${slotDestino + 1}: marco vacío (R = 0) recibe Pág. ${pagina} con R = 1. La manecilla se queda en M${slotDestino + 1}.`
                });
            } else {
                razon = `Fallo (reemplazo): M${slotDestino + 1} tenía Pág. ${victima} con R = 0 → sale ${victima}, entra ${pagina} con R = 1${extraOp}. Manecilla queda en M${slotDestino + 1}.`;
                microPasos.push({
                    refIndex: idx + 1,
                    colIndex: idx,
                    pagina,
                    esFallo: true,
                    accion: 'reemplazo',
                    slotEnfocado: slotDestino,
                    punteroAnterior: slotDestino,
                    puntero: slotDestino,
                    victima,
                    candidatoSlot: prox.slot,
                    siguienteCandidato: prox.pagina,
                    esFinalDeRef: true,
                    celdas: clonarCeldas(),
                    mensaje: `Reemplazo en M${slotDestino + 1}: Pág. ${victima} tenía R = 0 → sale ${victima}, entra Pág. ${pagina} con R = 1. La manecilla se queda en M${slotDestino + 1}.`
                });
            }
        }

        const totalMicroRef = microPasos.length;
        microPasos.forEach((mp, mIdx) => {
            mp.microEnRef = mIdx + 1;
            mp.totalMicroEnRef = totalMicroRef;
            mp.indiceGlobal = timelineDetallada.length + 1;
            timelineDetallada.push(mp);
        });

        const prox = siguienteVictimaReloj();

        pasos.push({
            paso: idx + 1,
            refIndex: idx + 1,
            headerLabel: String(pagina),
            pagina,
            esReset: false,
            esFallo,
            slotModificado,
            victima,
            puntero,
            candidatoSlot: prox.slot,
            siguienteCandidato: prox.pagina,
            segundasOportunidades,
            microPasos,
            celdas: clonarCeldas(),
            razon
        });
    });

    return construirResumen('CLOCK', 'Reloj', secuencia, numMarcos, pasos, {
        subTipo: 'Bit R',
        timelineDetallada
    });
}

// ============================================================================
// 6. NUR (No Usado Recientemente / NRU)
//    - Clases de prioridad: (0,0) < (0,1) < (1,0) < (1,1)
//    - Desempate dentro de la misma clase: FIFO (más antigua cargada)
//    - "*" fuerza bit M = 1 (tanto en carga como en acierto)
//    - "/" (Reset manual) reinicia todos los bits R a 0 sin alterar M
// ============================================================================
export function simularNUR(eventos, numMarcos) {
    const marcos = Array(numMarcos).fill(null); // { pagina, bitR, bitM, carga }
    const pasos = [];
    const secuenciaLimpia = [];
    let refCounter = 0;

    const claseNUR = (m) => m.bitR * 2 + m.bitM;

    const elegirVictimaNUR = () => {
        let mejorIdx = 0;
        for (let i = 1; i < numMarcos; i++) {
            const a = marcos[i];
            const b = marcos[mejorIdx];
            const cA = claseNUR(a);
            const cB = claseNUR(b);
            if (cA < cB || (cA === cB && a.carga < b.carga)) {
                mejorIdx = i;
            }
        }
        return mejorIdx;
    };

    eventos.forEach((ev, idx) => {
        if (ev.tipo === 'reset') {
            marcos.forEach(m => {
                if (m !== null) m.bitR = 0;
            });

            const estaLleno = marcos.every(m => m !== null);
            const candSlot = estaLleno ? elegirVictimaNUR() : -1;
            const siguienteCandidato = estaLleno ? marcos[candSlot].pagina : null;

            pasos.push({
                paso: idx + 1,
                refIndex: refCounter,
                headerLabel: 'R→0',
                pagina: null,
                esReset: true,
                esFallo: false,
                slotModificado: -1,
                victima: null,
                puntero: null,
                candidatoSlot: candSlot,
                siguienteCandidato,
                celdas: marcos.map(m => (m !== null ? { pagina: m.pagina, bitR: m.bitR, bitM: m.bitM } : null)),
                razon: `Interrupción de reloj: todos los bits de referencia R se reinician a 0 (M se conserva).`
            });
            return;
        }

        refCounter++;
        const pagina = ev.pagina;
        const mod = Boolean(ev.modificado);
        secuenciaLimpia.push(pagina);

        const posHit = marcos.findIndex(m => m !== null && m.pagina === pagina);
        let esFallo = false;
        let slotModificado = posHit;
        let victima = null;
        let razon = '';

        if (posHit !== -1) {
            marcos[posHit].bitR = 1;
            if (mod) marcos[posHit].bitM = 1;
            const notaMod = mod ? ' y fuerza M = 1 (*)' : '';
            razon = `Acierto (Hit): página ${pagina} en M${posHit + 1} activa R = 1${notaMod} → (${marcos[posHit].bitR}, ${marcos[posHit].bitM}).`;
        } else {
            esFallo = true;
            const libre = marcos.findIndex(m => m === null);
            const mInit = mod ? 1 : 0;
            if (libre !== -1) {
                marcos[libre] = { pagina, bitR: 1, bitM: mInit, carga: idx };
                slotModificado = libre;
                razon = `Fallo: página ${pagina}${mod ? '*' : ''} entra en M${libre + 1} con (R=1, M=${mInit}).`;
            } else {
                const vicIdx = elegirVictimaNUR();
                const vicObj = marcos[vicIdx];
                victima = vicObj.pagina;
                const claseVic = claseNUR(vicObj);
                marcos[vicIdx] = { pagina, bitR: 1, bitM: mInit, carga: idx };
                slotModificado = vicIdx;
                razon = `Fallo: sale página ${victima} en M${vicIdx + 1} (Clase ${claseVic}: R=${vicObj.bitR}, M=${vicObj.bitM}), entra ${pagina}${mod ? '*' : ''} con (R=1, M=${mInit}).`;
            }
        }

        const estaLleno = marcos.every(m => m !== null);
        const candSlot = estaLleno ? elegirVictimaNUR() : -1;
        const siguienteCandidato = estaLleno ? marcos[candSlot].pagina : null;

        pasos.push({
            paso: idx + 1,
            refIndex: refCounter,
            headerLabel: ev.label,
            pagina,
            modificado: mod,
            esReset: false,
            esFallo,
            slotModificado,
            victima,
            puntero: null,
            candidatoSlot: candSlot,
            siguienteCandidato,
            celdas: marcos.map(m => (m !== null ? { pagina: m.pagina, bitR: m.bitR, bitM: m.bitM } : null)),
            razon
        });
    });

    return construirResumen('NUR', 'NUR', secuenciaLimpia, numMarcos, pasos, { esNUR: true });
}

// ============================================================================
// Comparación global de los 6 algoritmos (FIFO primero, NUR incluido)
// ============================================================================
export function simularTodosSustitucion(secuencia, numMarcos, eventosNUR = null) {
    const evs = eventosNUR || secuencia.map(p => ({ tipo: 'ref', pagina: p, modificado: false, label: String(p) }));

    const resultados = [
        simularFIFO(secuencia, numMarcos),
        simularOptimo(secuencia, numMarcos),
        simularLRU(secuencia, numMarcos),
        simularLFU(secuencia, numMarcos),
        simularReloj(secuencia, numMarcos),
        simularNUR(evs, numMarcos)
    ];

    const menorFallos = Math.min(...resultados.map(r => r.fallos));
    resultados.forEach(r => {
        r.esOptimo = r.fallos === menorFallos;
    });

    const ganadores = resultados.filter(r => r.esOptimo);
    return {
        resultados,
        ganadores,
        menorFallos
    };
}