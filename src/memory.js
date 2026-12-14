export const EJEMPLOS_MEMORIA = {
    '5.1.1': {
        nombre: 'Ejemplo 5.1.1',
        descripcion: '8 huecos libres y 3 requerimientos (Kb)',
        unidad: 'Kb',
        huecos: [12, 14, 2, 21, 5, 18, 13, 32],
        requerimientos: [5, 29, 7]
    },
    '5.1.2': {
        nombre: 'Ejemplo 5.1.2',
        descripcion: '5 agujeros libres y 5 segmentos (Kb)',
        unidad: 'Kb',
        huecos: [1250, 845, 1750, 850, 1200],
        requerimientos: [1210, 845, 1225, 800, 1650]
    }
};

function crearHuecosBase(huecosInput) {
    return huecosInput.map((capacidad, index) => ({
        index,
        id: `H${index + 1}`,
        capacidad,
        disponible: capacidad,
        ocupado: false,
        asignaciones: [],
        usado: 0,
        sobrante: 0
    }));
}

function clonarHuecos(huecos) {
    return huecos.map(h => ({
        ...h,
        asignaciones: h.asignaciones.map(a => ({ ...a }))
    }));
}

function calcularMetricas(huecos, noAsignados) {
    let fragInterna = 0;
    let fragExterna = 0;
    let totalUtilizado = 0;
    let totalMemoria = 0;
    let asignadosCount = 0;

    huecos.forEach(h => {
        totalMemoria += h.capacidad;
        if (h.ocupado) {
            fragInterna += h.sobrante;
            totalUtilizado += h.usado;
            asignadosCount += h.asignaciones.length;
        } else {
            // Fragmentación Externa: suma de los espacios/huecos no utilizados
            fragExterna += h.capacidad;
        }
    });

    const totalFragmentacion = fragInterna + fragExterna;
    const porcentajeUso = totalMemoria > 0 ? (totalUtilizado / totalMemoria) * 100 : 0;

    return {
        fragInterna,
        fragExterna,
        totalFragmentacion,
        totalUtilizado,
        totalMemoria,
        asignadosCount,
        noAsignadosCount: noAsignados.length,
        porcentajeUso
    };
}

function esHuecoElegible(hueco, reqTamano, dinamico) {
    if (dinamico) {
        return hueco.disponible >= reqTamano;
    }
    return !hueco.ocupado && hueco.capacidad >= reqTamano;
}

function ejecutarAlgoritmo(tipo, nombre, codigo, huecosInput, reqsInput, dinamico = false) {
    const huecos = crearHuecosBase(huecosInput);
    const noAsignados = [];
    const historial = [];
    let punteroNextFit = 0;

    const modoEtiqueta = dinamico ? 'Particiones Dinámicas (ON)' : 'Huecos Fijos (OFF)';

    // Estado inicial (Paso 0)
    historial.push({
        paso: 0,
        reqId: null,
        reqTamano: null,
        asignado: null,
        huecoIndex: null,
        puntero: tipo === 'NF' ? 0 : null,
        huecos: clonarHuecos(huecos),
        noAsignados: [],
        metricas: calcularMetricas(huecos, []),
        mensaje: `Estado inicial (${modoEtiqueta}): ${huecos.length} huecos libres listos para ${nombre}.`
    });

    reqsInput.forEach((reqTamano, rIdx) => {
        const reqId = `S${rIdx + 1}`;
        let elegidoIdx = -1;

        if (tipo === 'FF') {
            for (let i = 0; i < huecos.length; i++) {
                if (esHuecoElegible(huecos[i], reqTamano, dinamico)) {
                    elegidoIdx = i;
                    break;
                }
            }
        } else if (tipo === 'NF') {
            const n = huecos.length;
            for (let offset = 0; offset < n; offset++) {
                const idx = (punteroNextFit + offset) % n;
                if (esHuecoElegible(huecos[idx], reqTamano, dinamico)) {
                    elegidoIdx = idx;
                    const restanteDespues = huecos[idx].disponible - reqTamano;
                    if (dinamico && restanteDespues > 0) {
                        punteroNextFit = idx;
                    } else {
                        punteroNextFit = (idx + 1) % n;
                    }
                    break;
                }
            }
        } else if (tipo === 'BF') {
            let menorDisponible = Infinity;
            for (let i = 0; i < huecos.length; i++) {
                if (esHuecoElegible(huecos[i], reqTamano, dinamico) && huecos[i].disponible < menorDisponible) {
                    menorDisponible = huecos[i].disponible;
                    elegidoIdx = i;
                }
            }
        } else if (tipo === 'WF') {
            let mayorDisponible = -1;
            for (let i = 0; i < huecos.length; i++) {
                if (esHuecoElegible(huecos[i], reqTamano, dinamico) && huecos[i].disponible > mayorDisponible) {
                    mayorDisponible = huecos[i].disponible;
                    elegidoIdx = i;
                }
            }
        }

        let mensaje = '';
        if (elegidoIdx !== -1) {
            const h = huecos[elegidoIdx];
            const espacioAntes = h.disponible;
            const fueReutilizado = h.ocupado;

            h.asignaciones.push({ reqId, reqIndex: rIdx, tamano: reqTamano });
            h.ocupado = true;
            h.usado += reqTamano;
            h.disponible -= reqTamano;
            h.sobrante = h.disponible;

            if (dinamico && fueReutilizado) {
                mensaje = `[${nombre}] ${reqId} (${reqTamano}) -> reutiliza sobrante (${espacioAntes}) de hueco ${h.capacidad}. Restante: ${h.sobrante}.`;
            } else {
                mensaje = `[${nombre}] ${reqId} (${reqTamano}) -> asignado en hueco ${h.capacidad}. Sobrante: ${h.sobrante}.`;
            }
        } else {
            noAsignados.push({ id: reqId, index: rIdx, tamano: reqTamano });
            mensaje = `[${nombre}] ${reqId} (${reqTamano}) -> no asignado (sin hueco con espacio suficiente).`;
        }

        historial.push({
            paso: rIdx + 1,
            reqId,
            reqTamano,
            asignado: elegidoIdx !== -1,
            huecoIndex: elegidoIdx !== -1 ? elegidoIdx : null,
            puntero: tipo === 'NF' ? punteroNextFit : null,
            huecos: clonarHuecos(huecos),
            noAsignados: noAsignados.map(x => ({ ...x })),
            metricas: calcularMetricas(huecos, noAsignados),
            mensaje
        });
    });

    const ultimo = historial[historial.length - 1];
    return {
        tipo,
        codigo,
        nombre,
        dinamico,
        huecos: ultimo.huecos,
        noAsignados: ultimo.noAsignados,
        metricas: ultimo.metricas,
        historial
    };
}

export function simularFirstFit(huecos, reqs, dinamico = false) {
    return ejecutarAlgoritmo('FF', 'First Fit', 'FF', huecos, reqs, dinamico);
}

export function simularNextFit(huecos, reqs, dinamico = false) {
    return ejecutarAlgoritmo('NF', 'Next Fit', 'NF', huecos, reqs, dinamico);
}

export function simularBestFit(huecos, reqs, dinamico = false) {
    return ejecutarAlgoritmo('BF', 'Best Fit', 'BF', huecos, reqs, dinamico);
}

export function simularWorstFit(huecos, reqs, dinamico = false) {
    return ejecutarAlgoritmo('WF', 'Worst Fit', 'WF', huecos, reqs, dinamico);
}

export function simularTodosMemoria(huecos, reqs, dinamico = false) {
    const resultados = [
        simularFirstFit(huecos, reqs, dinamico),
        simularNextFit(huecos, reqs, dinamico),
        simularBestFit(huecos, reqs, dinamico),
        simularWorstFit(huecos, reqs, dinamico)
    ];

    // Mejor aprovechamiento:
    // Prioridad 1: menor fragmentación total (equivale a mayor memoria utilizada)
    // Prioridad 2: menos requerimientos sin asignar
    // Prioridad 3: menor fragmentación interna
    let mejorTotal = Infinity;
    let menorNoAsig = Infinity;
    let menorInterna = Infinity;

    resultados.forEach(r => {
        const m = r.metricas;
        if (
            m.totalFragmentacion < mejorTotal ||
            (m.totalFragmentacion === mejorTotal && m.noAsignadosCount < menorNoAsig) ||
            (m.totalFragmentacion === mejorTotal && m.noAsignadosCount === menorNoAsig && m.fragInterna < menorInterna)
        ) {
            mejorTotal = m.totalFragmentacion;
            menorNoAsig = m.noAsignadosCount;
            menorInterna = m.fragInterna;
        }
    });

    const ganadores = resultados.filter(
        r =>
            r.metricas.totalFragmentacion === mejorTotal &&
            r.metricas.noAsignadosCount === menorNoAsig &&
            r.metricas.fragInterna === menorInterna
    );

    const codigosGanadores = new Set(ganadores.map(g => g.tipo));
    resultados.forEach(r => {
        r.esOptimo = codigosGanadores.has(r.tipo);
    });

    return {
        resultados,
        ganadores,
        dinamico,
        mejorFragmentacionTotal: mejorTotal
    };
}