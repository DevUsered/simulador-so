export const COLORES_LOTES_DISCO = [
    '#DC2626', // t1 - Rojo
    '#1D4ED8', // t2 - Azul cobalto
    '#0F766E', // t3 - Verde petróleo
    '#7C3AED', // t4 - Violeta
    '#D97706', // t5 - Ámbar
    '#BE123C'  // t6 - Carmesí
];

export const EJEMPLOS_DISCO = {
    '7.1.1': {
        nombre: 'Ej. 7.1.1',
        subtitulo: '200 pistas · Cab. 30 · 15 pet.',
        totalPistas: 200,
        cabezalInicial: 30,
        direccion: 'up',
        tiempoPorPista: 4,
        tiempoRetornoExtremo: 8,
        tiempoRetornoCLOOK: 8,
        peticionesTexto: '52, 35, 46, 23, 90, 102, 13, 134, 20, 42, 100, 55, 70, 180, 150',
        lotesTexto: [
            '52, 35, 46, 23, 90',
            '102, 13, 134, 20, 42',
            '100, 55, 70, 180, 150'
        ]
    }
};

/**
 * Parsea la lista de pistas solicitadas separadas por coma, espacio o salto de línea.
 */
export function parsearPeticionesDisco(texto) {
    const tokens = String(texto || '')
        .trim()
        .split(/[\s,;|\t\r\n]+/)
        .map(t => t.trim())
        .filter(Boolean);

    const pistas = [];
    for (const tok of tokens) {
        if (!/^-?\d+$/.test(tok)) {
            return { valido: false, error: `Valor inválido "${tok}". Ingresa solo números enteros de pista.` };
        }
        pistas.push(parseInt(tok, 10));
    }

    if (pistas.length === 0) {
        return { valido: false, error: 'Ingresa al menos una pista en la cola de peticiones.' };
    }

    return { valido: true, pistas };
}

/**
 * Construye los segmentos de recorrido y métricas a partir de una secuencia de eventos de cabezal.
 * Cada evento en `nodos` tiene:
 *  { pista, tipo: 'inicio' | 'peticion' | 'extremo' | 'retorno' | 'retorno_clook', lote?: number, loteNombre?: string }
 */
function construirResultadoDisco(codigo, nombre, config, nodos, extra = {}) {
    const {
        totalPistas,
        cabezalInicial,
        direccion,
        tiempoPorPista,
        tiempoRetornoExtremo,
        tiempoRetornoCLOOK = tiempoRetornoExtremo,
        numPeticiones
    } = config;

    const segmentos = [];
    let desplazamientoTotal = 0;
    let desplazamientoConRetorno = 0;
    let tiempoAcceso = 0;
    let tiempoRetornoTotal = 0;
    let saltosRetorno = 0;

    for (let i = 1; i < nodos.length; i++) {
        const desde = nodos[i - 1];
        const hasta = nodos[i];
        const delta = Math.abs(hasta.pista - desde.pista);
        const esRetornoCScan = hasta.tipo === 'retorno';
        const esRetornoCLook = hasta.tipo === 'retorno_clook';
        const esRetorno = esRetornoCScan || esRetornoCLook;
        const lote = hasta.lote !== undefined ? hasta.lote : null;
        const loteNombre = hasta.loteNombre || (lote !== null ? `t${lote + 1}` : null);

        let tiempoSeg;
        if (esRetornoCScan) {
            tiempoSeg = tiempoRetornoExtremo;
            saltosRetorno++;
            tiempoRetornoTotal += tiempoSeg;
            desplazamientoConRetorno += delta;
        } else if (esRetornoCLook) {
            tiempoSeg = tiempoRetornoCLOOK;
            saltosRetorno++;
            tiempoRetornoTotal += tiempoSeg;
            desplazamientoConRetorno += delta;
        } else {
            tiempoSeg = delta * tiempoPorPista;
            desplazamientoTotal += delta;
            desplazamientoConRetorno += delta;
        }

        tiempoAcceso += tiempoSeg;

        const prefijoLote = loteNombre ? `[${loteNombre}] ` : '';
        const razon = esRetornoCLook
            ? `Retorno circular C-LOOK ${desde.pista} → ${hasta.pista} (diferencia = 0 · retorno ${tiempoSeg} ms) y atiende pista ${hasta.pista}.`
            : esRetornoCScan
                ? `Retorno de extremo a extremo C-SCAN ${desde.pista} → ${hasta.pista} (diferencia = 0 · retorno ${tiempoSeg} ms).`
                : hasta.tipo === 'extremo'
                    ? `${prefijoLote}Avance hasta el extremo del disco ${desde.pista} → ${hasta.pista} (Δ ${delta} cilindros · ${tiempoSeg} ms).`
                    : `${prefijoLote}Atiende pista ${hasta.pista} desde ${desde.pista} (Δ ${delta} cilindros · ${tiempoSeg} ms).`;

        segmentos.push({
            paso: i,
            desde: desde.pista,
            hasta: hasta.pista,
            delta,
            tiempo: tiempoSeg,
            esRetorno,
            esRetornoCScan,
            esRetornoCLook,
            esExtremo: hasta.tipo === 'extremo',
            lote,
            loteNombre,
            acumuladoCilindros: desplazamientoTotal,
            acumuladoTiempo: tiempoAcceso,
            razon
        });
    }

    const promedioDesplazamiento = numPeticiones > 0 ? desplazamientoTotal / numPeticiones : 0;
    const promedioTiempo = numPeticiones > 0 ? tiempoAcceso / numPeticiones : 0;

    return {
        codigo,
        nombre,
        direccion,
        totalPistas,
        maxPista: totalPistas - 1,
        cabezalInicial,
        tiempoPorPista,
        tiempoRetornoExtremo,
        tiempoRetornoCLOOK,
        tiempoRetornoTotal,
        numPeticiones,
        nodos,
        segmentos,
        desplazamientoTotal,
        desplazamientoConRetorno,
        saltosRetorno,
        promedioDesplazamiento,
        tiempoAcceso,
        promedioTiempo,
        ...extra
    };
}

// ============================================================================
// 1. FCFS (First-Come, First-Served)
// ============================================================================
export function simularDiscoFCFS(peticiones, config) {
    const nodos = [{ pista: config.cabezalInicial, tipo: 'inicio' }];
    peticiones.forEach(p => nodos.push({ pista: p, tipo: 'peticion' }));
    return construirResultadoDisco('FCFS', 'FCFS', { ...config, numPeticiones: peticiones.length }, nodos);
}

// ============================================================================
// 2. SSTF (Shortest Seek Time First / SSFT)
// ============================================================================
export function simularDiscoSSTF(peticiones, config) {
    const pendientes = [...peticiones];
    let actual = config.cabezalInicial;
    const nodos = [{ pista: actual, tipo: 'inicio' }];

    while (pendientes.length > 0) {
        let mejorIdx = 0;
        let mejorDist = Math.abs(pendientes[0] - actual);

        for (let i = 1; i < pendientes.length; i++) {
            const d = Math.abs(pendientes[i] - actual);
            if (d < mejorDist) {
                mejorDist = d;
                mejorIdx = i;
            } else if (d === mejorDist) {
                const prefiere = config.direccion === 'up'
                    ? pendientes[i] > pendientes[mejorIdx]
                    : pendientes[i] < pendientes[mejorIdx];
                if (prefiere) mejorIdx = i;
            }
        }

        actual = pendientes.splice(mejorIdx, 1)[0];
        nodos.push({ pista: actual, tipo: 'peticion' });
    }

    return construirResultadoDisco('SSTF', 'SSTF', { ...config, numPeticiones: peticiones.length }, nodos);
}

// ============================================================================
// 3. SCAN (Algoritmo del Elevador)
// ============================================================================
export function simularDiscoSCAN(peticiones, config) {
    const { cabezalInicial, totalPistas, direccion } = config;
    const maxPista = totalPistas - 1;
    const nodos = [{ pista: cabezalInicial, tipo: 'inicio' }];

    if (direccion === 'up') {
        const mayores = peticiones.filter(p => p >= cabezalInicial).sort((a, b) => a - b);
        const menores = peticiones.filter(p => p < cabezalInicial).sort((a, b) => b - a);

        mayores.forEach(p => nodos.push({ pista: p, tipo: 'peticion' }));
        if (menores.length > 0) {
            if (nodos[nodos.length - 1].pista !== maxPista) {
                nodos.push({ pista: maxPista, tipo: 'extremo' });
            }
            menores.forEach(p => nodos.push({ pista: p, tipo: 'peticion' }));
        }
    } else {
        const menores = peticiones.filter(p => p <= cabezalInicial).sort((a, b) => b - a);
        const mayores = peticiones.filter(p => p > cabezalInicial).sort((a, b) => a - b);

        menores.forEach(p => nodos.push({ pista: p, tipo: 'peticion' }));
        if (mayores.length > 0) {
            if (nodos[nodos.length - 1].pista !== 0) {
                nodos.push({ pista: 0, tipo: 'extremo' });
            }
            mayores.forEach(p => nodos.push({ pista: p, tipo: 'peticion' }));
        }
    }

    const etiquetaDir = direccion === 'up' ? 'up' : 'down';
    return construirResultadoDisco('SCAN', `SCAN (${etiquetaDir})`, { ...config, numPeticiones: peticiones.length }, nodos);
}

// ============================================================================
// 4. C-SCAN (Circular SCAN — retorno rápido 199→0 o 0→199 con costo fijo en ms)
// ============================================================================
export function simularDiscoCSCAN(peticiones, config) {
    const { cabezalInicial, totalPistas, direccion } = config;
    const maxPista = totalPistas - 1;
    const nodos = [{ pista: cabezalInicial, tipo: 'inicio' }];

    if (direccion === 'up') {
        const mayores = peticiones.filter(p => p >= cabezalInicial).sort((a, b) => a - b);
        const menores = peticiones.filter(p => p < cabezalInicial).sort((a, b) => a - b);

        mayores.forEach(p => nodos.push({ pista: p, tipo: 'peticion' }));
        if (menores.length > 0) {
            if (nodos[nodos.length - 1].pista !== maxPista) {
                nodos.push({ pista: maxPista, tipo: 'extremo' });
            }
            nodos.push({ pista: 0, tipo: 'retorno' });
            menores.forEach(p => nodos.push({ pista: p, tipo: 'peticion' }));
        }
    } else {
        const menores = peticiones.filter(p => p <= cabezalInicial).sort((a, b) => b - a);
        const mayores = peticiones.filter(p => p > cabezalInicial).sort((a, b) => b - a);

        menores.forEach(p => nodos.push({ pista: p, tipo: 'peticion' }));
        if (mayores.length > 0) {
            if (nodos[nodos.length - 1].pista !== 0) {
                nodos.push({ pista: 0, tipo: 'extremo' });
            }
            nodos.push({ pista: maxPista, tipo: 'retorno' });
            mayores.forEach(p => nodos.push({ pista: p, tipo: 'peticion' }));
        }
    }

    const etiquetaDir = direccion === 'up' ? 'up' : 'down';
    return construirResultadoDisco('CSCAN', `C-SCAN (${etiquetaDir})`, { ...config, numPeticiones: peticiones.length }, nodos);
}

// ============================================================================
// 5. LOOK (Elevador sin tocar los extremos vacíos del disco)
// ============================================================================
export function simularDiscoLOOK(peticiones, config) {
    const { cabezalInicial, direccion } = config;
    const nodos = [{ pista: cabezalInicial, tipo: 'inicio' }];

    if (direccion === 'up') {
        const mayores = peticiones.filter(p => p >= cabezalInicial).sort((a, b) => a - b);
        const menores = peticiones.filter(p => p < cabezalInicial).sort((a, b) => b - a);
        mayores.forEach(p => nodos.push({ pista: p, tipo: 'peticion' }));
        menores.forEach(p => nodos.push({ pista: p, tipo: 'peticion' }));
    } else {
        const menores = peticiones.filter(p => p <= cabezalInicial).sort((a, b) => b - a);
        const mayores = peticiones.filter(p => p > cabezalInicial).sort((a, b) => a - b);
        menores.forEach(p => nodos.push({ pista: p, tipo: 'peticion' }));
        mayores.forEach(p => nodos.push({ pista: p, tipo: 'peticion' }));
    }

    const etiquetaDir = direccion === 'up' ? 'up' : 'down';
    return construirResultadoDisco('LOOK', `LOOK (${etiquetaDir})`, { ...config, numPeticiones: peticiones.length }, nodos);
}

// ============================================================================
// 6. C-LOOK (Circular LOOK — salto circular con diferencia 0 y tiempo de retorno configurable)
// ============================================================================
export function simularDiscoCLOOK(peticiones, config) {
    const { cabezalInicial, direccion } = config;
    const nodos = [{ pista: cabezalInicial, tipo: 'inicio' }];

    if (direccion === 'up') {
        const mayores = peticiones.filter(p => p >= cabezalInicial).sort((a, b) => a - b);
        const menores = peticiones.filter(p => p < cabezalInicial).sort((a, b) => a - b);
        mayores.forEach(p => nodos.push({ pista: p, tipo: 'peticion' }));
        menores.forEach((p, idx) => {
            nodos.push({ pista: p, tipo: idx === 0 ? 'retorno_clook' : 'peticion' });
        });
    } else {
        const menores = peticiones.filter(p => p <= cabezalInicial).sort((a, b) => b - a);
        const mayores = peticiones.filter(p => p > cabezalInicial).sort((a, b) => b - a);
        menores.forEach(p => nodos.push({ pista: p, tipo: 'peticion' }));
        mayores.forEach((p, idx) => {
            nodos.push({ pista: p, tipo: idx === 0 ? 'retorno_clook' : 'peticion' });
        });
    }

    const etiquetaDir = direccion === 'up' ? 'up' : 'down';
    return construirResultadoDisco('CLOOK', `C-LOOK (${etiquetaDir})`, { ...config, numPeticiones: peticiones.length }, nodos);
}

// ============================================================================
// 7. SCAN-N (N-Step-SCAN — Lotes explícitos t1, t2, ..., tn definidos por el usuario)
//    - Recibe un arreglo de lotes: [{ nombre: 't1', peticiones: [...] }, ...]
//    - Cada lote se resuelve con SCAN normal y el siguiente lote continúa
//      exactamente desde la pista y dirección donde terminó el lote anterior.
//    - Independiente de los otros 6 algoritmos.
// ============================================================================
export function simularDiscoSCANN(lotesEntrada, config) {
    const { cabezalInicial, totalPistas, direccion } = config;
    const maxPista = totalPistas - 1;

    const lotesNormalizados = (lotesEntrada || [])
        .map((lote, idx) => {
            if (Array.isArray(lote)) {
                return { nombre: `t${idx + 1}`, peticiones: lote };
            }
            return {
                nombre: lote.nombre || `t${idx + 1}`,
                peticiones: Array.isArray(lote.peticiones) ? lote.peticiones : []
            };
        })
        .filter(l => l.peticiones.length > 0);

    const nodos = [{ pista: cabezalInicial, tipo: 'inicio', lote: -1, loteNombre: null }];
    const lotesInfo = [];

    let actual = cabezalInicial;
    let dirActual = direccion;
    let totalPeticiones = 0;

    lotesNormalizados.forEach((loteObj, loteIdx) => {
        const batch = loteObj.peticiones;
        const nombreLote = loteObj.nombre;
        const dirInicioLote = dirActual;
        totalPeticiones += batch.length;

        if (dirActual === 'up') {
            const mayores = batch.filter(p => p >= actual).sort((a, b) => a - b);
            const menores = batch.filter(p => p < actual).sort((a, b) => b - a);

            mayores.forEach(p => {
                nodos.push({ pista: p, tipo: 'peticion', lote: loteIdx, loteNombre: nombreLote });
                actual = p;
            });

            if (menores.length > 0) {
                if (actual !== maxPista) {
                    nodos.push({ pista: maxPista, tipo: 'extremo', lote: loteIdx, loteNombre: nombreLote });
                    actual = maxPista;
                }
                menores.forEach(p => {
                    nodos.push({ pista: p, tipo: 'peticion', lote: loteIdx, loteNombre: nombreLote });
                    actual = p;
                });
                dirActual = 'down';
            }
        } else {
            const menores = batch.filter(p => p <= actual).sort((a, b) => b - a);
            const mayores = batch.filter(p => p > actual).sort((a, b) => a - b);

            menores.forEach(p => {
                nodos.push({ pista: p, tipo: 'peticion', lote: loteIdx, loteNombre: nombreLote });
                actual = p;
            });

            if (mayores.length > 0) {
                if (actual !== 0) {
                    nodos.push({ pista: 0, tipo: 'extremo', lote: loteIdx, loteNombre: nombreLote });
                    actual = 0;
                }
                mayores.forEach(p => {
                    nodos.push({ pista: p, tipo: 'peticion', lote: loteIdx, loteNombre: nombreLote });
                    actual = p;
                });
                dirActual = 'up';
            }
        }

        lotesInfo.push({
            index: loteIdx,
            nombre: nombreLote,
            color: COLORES_LOTES_DISCO[loteIdx % COLORES_LOTES_DISCO.length],
            peticiones: [...batch],
            direccionInicio: dirInicioLote,
            direccionFin: dirActual
        });
    });

    const etiquetaDir = direccion === 'up' ? 'up' : 'down';
    return construirResultadoDisco(
        'SCANN',
        `SCAN-N (${lotesInfo.length} lotes · ${etiquetaDir})`,
        { ...config, numPeticiones: totalPeticiones },
        nodos,
        { lotes: lotesInfo }
    );
}

// ============================================================================
// Comparación global SOLO de los 6 algoritmos estándar (sin mezclar SCAN-N)
// ============================================================================
export function simularTodosDisco(peticiones, config) {
    const resultados = [
        simularDiscoFCFS(peticiones, config),
        simularDiscoSSTF(peticiones, config),
        simularDiscoSCAN(peticiones, config),
        simularDiscoCSCAN(peticiones, config),
        simularDiscoLOOK(peticiones, config),
        simularDiscoCLOOK(peticiones, config)
    ];

    const menorTiempo = Math.min(...resultados.map(r => r.tiempoAcceso));
    resultados.forEach(r => {
        r.esOptimo = r.tiempoAcceso === menorTiempo;
    });

    const ganadores = resultados.filter(r => r.esOptimo);
    return {
        resultados,
        ganadores,
        menorTiempo
    };
}