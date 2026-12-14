export const EJEMPLOS_BANQUERO = {
    '4.1.1': {
        nombre: 'Ej. 4.1.1',
        subtitulo: '5 proc · 3 rec (A, B, C)',
        procesos: ['P1', 'P2', 'P3', 'P4', 'P5'],
        recursos: ['A', 'B', 'C'],
        existentes: [10, 5, 7],
        asignacion: [
            [0, 1, 0],
            [2, 0, 0],
            [3, 0, 2],
            [2, 1, 1],
            [0, 0, 2]
        ],
        maximo: [
            [7, 5, 3],
            [3, 2, 2],
            [9, 0, 2],
            [2, 2, 2],
            [4, 3, 3]
        ]
    },
    '4.1.2a': {
        nombre: 'Ej. 4.1.2 a)',
        subtitulo: '3 proc · 1 rec (Seguro)',
        procesos: ['P1', 'P2', 'P3'],
        recursos: ['R1'],
        existentes: [10],
        asignacion: [[3], [2], [1]],
        maximo: [[5], [6], [4]]
    },
    '4.1.2b': {
        nombre: 'Ej. 4.1.2 b)',
        subtitulo: '3 proc · 1 rec (Inseguro)',
        procesos: ['P1', 'P2', 'P3'],
        recursos: ['R1'],
        existentes: [10],
        asignacion: [[3], [4], [2]],
        maximo: [[5], [6], [4]]
    },
    '4.1.3': {
        nombre: 'Ej. 4.1.3',
        subtitulo: '3 proc · 4 rec (R1..R4)',
        procesos: ['P1', 'P2', 'P3'],
        recursos: ['R1', 'R2', 'R3', 'R4'],
        existentes: [8, 8, 4, 3],
        asignacion: [
            [3, 2, 0, 0],
            [1, 1, 1, 0],
            [2, 3, 1, 1]
        ],
        maximo: [
            [5, 2, 1, 3],
            [4, 3, 2, 2],
            [3, 4, 3, 1]
        ]
    }
};

// ============================================================================
// PRESETS 4.2: DETECCIÓN DE BLOQUEOS (REDUCCIÓN DE GRAFOS RAG)
// ============================================================================
export const EJEMPLOS_GRAFO = {
    '4.2.1': {
        nombre: 'Ej. 4.2.1',
        subtitulo: 'Tráfico · Ciclo (Bloqueo)',
        procesos: ['P1', 'P2', 'P3', 'P4'],
        recursos: [
            { nombre: 'A', instancias: 1 },
            { nombre: 'B', instancias: 1 },
            { nombre: 'C', instancias: 1 },
            { nombre: 'D', instancias: 1 }
        ],
        // R -> P (B->P1, C->P2, D->P3, A->P4)
        asignacion: [
            [0, 1, 0, 0],
            [0, 0, 1, 0],
            [0, 0, 0, 1],
            [1, 0, 0, 0]
        ],
        // P -> R (P1->A, P2->B, P3->C, P4->D)
        solicitud: [
            [1, 0, 0, 0],
            [0, 1, 0, 0],
            [0, 0, 1, 0],
            [0, 0, 0, 1]
        ]
    },
    '4.2.2': {
        nombre: 'Ej. 4.2.2',
        subtitulo: '4 proc · 3 rec (Sin bloqueo)',
        procesos: ['P1', 'P2', 'P3', 'P4'],
        recursos: [
            { nombre: 'R1', instancias: 2 },
            { nombre: 'R2', instancias: 3 },
            { nombre: 'R3', instancias: 1 }
        ],
        // R1->P1, R2->P1 | R3->P2 | R1->P3, R2(x2)->P3
        asignacion: [
            [1, 1, 0],
            [0, 0, 1],
            [1, 2, 0],
            [0, 0, 0]
        ],
        // P2->R1 | P3->R3 | P4->R1, P4->R2
        solicitud: [
            [0, 0, 0],
            [1, 0, 0],
            [0, 0, 1],
            [1, 1, 0]
        ]
    },
    '4.2.3': {
        nombre: 'Ej. 4.2.3',
        subtitulo: '4 proc · 4 rec (Bloqueo)',
        procesos: ['P1', 'P2', 'P3', 'P4'],
        recursos: [
            { nombre: 'R1', instancias: 1 },
            { nombre: 'R2', instancias: 1 },
            { nombre: 'R3', instancias: 2 },
            { nombre: 'R4', instancias: 1 }
        ],
        // R1->P1 | R2->P2, R3->P2 | R3->P4, R4->P4
        asignacion: [
            [1, 0, 0, 0],
            [0, 1, 1, 0],
            [0, 0, 0, 0],
            [0, 0, 1, 1]
        ],
        // P1->R2, P1->R4 | P2->R1 | P3->R1, P3->R3
        solicitud: [
            [0, 1, 0, 1],
            [1, 0, 0, 0],
            [1, 0, 1, 0],
            [0, 0, 0, 0]
        ]
    },
    '4.2.4': {
        nombre: 'Ej. 4.2.4',
        subtitulo: '4 proc · 3 rec (Sin bloqueo)',
        procesos: ['P1', 'P2', 'P3', 'P4'],
        recursos: [
            { nombre: 'R1', instancias: 1 },
            { nombre: 'R2', instancias: 1 },
            { nombre: 'R3', instancias: 2 }
        ],
        // R3->P1 | R1->P2 | R3->P3 | R2->P4
        asignacion: [
            [0, 0, 1],
            [1, 0, 0],
            [0, 0, 1],
            [0, 1, 0]
        ],
        // P1->R1 | P2->R2, P2->R3
        solicitud: [
            [1, 0, 0],
            [0, 1, 1],
            [0, 0, 0],
            [0, 0, 0]
        ]
    }
};

// ============================================================================
// 4.1 ALGORITMO DEL BANQUERO (EVASIÓN DE BLOQUEOS)
// ============================================================================
export function simularBanquero(procesos, recursos, existentes, asignacion, maximo) {
    const n = procesos.length;
    const m = recursos.length;

    // 1. Validar coherencia de matrices
    const sumaAsignados = Array(m).fill(0);
    const necesidad = [];

    for (let i = 0; i < n; i++) {
        const filaNec = [];
        for (let j = 0; j < m; j++) {
            const asig = asignacion[i][j];
            const max = maximo[i][j];
            if (asig > max) {
                return {
                    valido: false,
                    error: `En ${procesos[i]} (${recursos[j]}), la asignación (${asig}) no puede superar al máximo (${max}).`
                };
            }
            sumaAsignados[j] += asig;
            filaNec.push(max - asig);
        }
        necesidad.push(filaNec);
    }

    const disponibleInicial = [];
    for (let j = 0; j < m; j++) {
        const disp = existentes[j] - sumaAsignados[j];
        if (disp < 0) {
            return {
                valido: false,
                error: `Recurso ${recursos[j]}: el total asignado (${sumaAsignados[j]}) excede los ejemplares existentes (${existentes[j]}).`
            };
        }
        disponibleInicial.push(disp);
    }

    // 2. Ejecutar algoritmo de estado seguro (siguiendo el desarrollo completo del libro)
    const terminados = Array(n).fill(false);
    let disponibleActual = [...disponibleInicial];
    const pasos = [];
    const secuenciaSegura = [];

    while (secuenciaSegura.length < n) {
        const elegibles = [];
        for (let i = 0; i < n; i++) {
            if (!terminados[i]) {
                let cumple = true;
                for (let j = 0; j < m; j++) {
                    if (necesidad[i][j] > disponibleActual[j]) {
                        cumple = false;
                        break;
                    }
                }
                if (cumple) elegibles.push(i);
            }
        }

        if (elegibles.length === 0) break;

        // Elegir el primer proceso elegible en orden P1..Pn
        const elegido = elegibles[0];
        const dispAntes = [...disponibleActual];
        const necElegido = [...necesidad[elegido]];
        const maxElegido = [...maximo[elegido]];
        const asigElegido = [...asignacion[elegido]];

        const dispTrasAsignar = dispAntes.map((val, j) => val - necElegido[j]);
        const dispTrasRecuperar = dispTrasAsignar.map((val, j) => val + maxElegido[j]);

        disponibleActual = [...dispTrasRecuperar];
        terminados[elegido] = true;
        secuenciaSegura.push(procesos[elegido]);

        const listaElegiblesNombres = elegibles.map(idx => procesos[idx]);

        pasos.push({
            paso: pasos.length + 1,
            procesoIdx: elegido,
            proceso: procesos[elegido],
            elegibles: listaElegiblesNombres,
            dispAntes,
            necesidadUsada: necElegido,
            dispTrasAsignar,
            maxRecuperado: maxElegido,
            asigLiberada: asigElegido,
            dispTrasRecuperar,
            terminadosSnapshot: [...terminados]
        });
    }

    const bloqueados = [];
    for (let i = 0; i < n; i++) {
        if (!terminados[i]) bloqueados.push(procesos[i]);
    }

    const esSeguro = bloqueados.length === 0;

    return {
        valido: true,
        procesos,
        recursos,
        existentes: [...existentes],
        sumaAsignados,
        disponibleInicial,
        asignacion: asignacion.map(f => [...f]),
        maximo: maximo.map(f => [...f]),
        necesidad,
        pasos,
        secuenciaSegura,
        bloqueados,
        esSeguro,
        disponibleFinal: [...disponibleActual]
    };
}

// ============================================================================
// 4.2 REDUCCIÓN DE GRAFOS DE ASIGNACIÓN DE RECURSOS (DETECCIÓN DE BLOQUEOS)
// ============================================================================
function clonarMatriz(mat) {
    return mat.map(fila => [...fila]);
}

function calcularDisponibleRAG(recursos, asignacion) {
    const m = recursos.length;
    const disp = Array(m).fill(0);
    for (let j = 0; j < m; j++) {
        let usados = 0;
        for (let i = 0; i < asignacion.length; i++) {
            usados += asignacion[i][j];
        }
        disp[j] = recursos[j].instancias - usados;
    }
    return disp;
}

/**
 * Ejecuta la reducción de grafo paso a paso.
 * En cada paso:
 *  - Identifica un proceso no bloqueado (preferentemente con 0 solicitudes pendientes;
 *    si no hay, uno cuyas solicitudes puedan satisfacerse con los recursos libres).
 *  - Al reducirse el proceso, se liberan sus recursos asignados y se satisfacen
 *    inmediatamente solicitudes pendientes posibles (flipeando P->R a R->P como en el libro).
 */
export function simularReduccionGrafo(procesos, recursos, asignacionIn, solicitudIn) {
    const n = procesos.length;
    const m = recursos.length;

    // Validar que las instancias asignadas no excedan la capacidad del recurso
    for (let j = 0; j < m; j++) {
        let totalAsig = 0;
        for (let i = 0; i < n; i++) {
            if (asignacionIn[i][j] < 0 || solicitudIn[i][j] < 0) {
                return { valido: false, error: 'Las aristas de asignación y solicitud deben ser ≥ 0.' };
            }
            totalAsig += asignacionIn[i][j];
        }
        if (totalAsig > recursos[j].instancias) {
            return {
                valido: false,
                error: `Recurso ${recursos[j].nombre}: tiene ${totalAsig} instancias asignadas pero solo posee ${recursos[j].instancias}.`
            };
        }
    }

    const asig = clonarMatriz(asignacionIn);
    const solic = clonarMatriz(solicitudIn);
    const reducidos = Array(n).fill(false);
    const ordenReduccion = [];

    const snapshots = [];
    const dispInicial = calcularDisponibleRAG(recursos, asig);

    // Snapshot 0: Estado inicial del grafo
    snapshots.push({
        paso: 0,
        titulo: 'Grafo inicial',
        procesoReducido: null,
        procesoIdx: -1,
        asignacionesNuevas: [],
        asignacion: clonarMatriz(asig),
        solicitud: clonarMatriz(solic),
        disponible: [...dispInicial],
        reducidos: [...reducidos],
        mensaje: 'Estado inicial del grafo de asignación de recursos (RAG).'
    });

    while (ordenReduccion.length < n) {
        const disp = calcularDisponibleRAG(recursos, asig);

        // 1. Buscar procesos que pueden terminar: primero sin solicitudes pendientes
        let elegiblesSinReq = [];
        let elegiblesConReq = [];

        for (let i = 0; i < n; i++) {
            if (reducidos[i]) continue;
            const totalSolic = solic[i].reduce((a, b) => a + b, 0);
            if (totalSolic === 0) {
                elegiblesSinReq.push(i);
            } else {
                const puedeSatisfacerse = solic[i].every((req, j) => req <= disp[j]);
                if (puedeSatisfacerse) elegiblesConReq.push(i);
            }
        }

        const elegido = elegiblesSinReq.length > 0
            ? elegiblesSinReq[0]
            : (elegiblesConReq.length > 0 ? elegiblesConReq[0] : -1);

        if (elegido === -1) break;

        // Reducir el proceso elegido: se quitan sus aristas de asignación y solicitud
        const liberadosTexto = [];
        for (let j = 0; j < m; j++) {
            if (asig[elegido][j] > 0) {
                liberadosTexto.push(asig[elegido][j] > 1 ? `${recursos[j].nombre} (×${asig[elegido][j]})` : recursos[j].nombre);
            }
            asig[elegido][j] = 0;
            solic[elegido][j] = 0;
        }
        reducidos[elegido] = true;
        ordenReduccion.push(procesos[elegido]);

        // Reasignar recursos liberados a procesos en espera cuyas solicitudes puedan cubrirse
        // (Prioriza procesos que pueden desbloquearse completamente, como en Ej. 4.2.2 y 4.2.3)
        const dispPost = calcularDisponibleRAG(recursos, asig);
        const asignacionesNuevas = [];

        // Primero: procesos que pueden completar TODAS sus solicitudes pendientes
        let cambio = true;
        while (cambio) {
            cambio = false;
            for (let i = 0; i < n; i++) {
                if (reducidos[i]) continue;
                const totalSolic = solic[i].reduce((a, b) => a + b, 0);
                if (totalSolic > 0 && solic[i].every((req, j) => req <= dispPost[j])) {
                    for (let j = 0; j < m; j++) {
                        if (solic[i][j] > 0) {
                            const cant = solic[i][j];
                            asig[i][j] += cant;
                            dispPost[j] -= cant;
                            solic[i][j] = 0;
                            asignacionesNuevas.push({
                                recurso: recursos[j].nombre,
                                proceso: procesos[i],
                                cantidad: cant
                            });
                        }
                    }
                    cambio = true;
                }
            }
        }

        // Segundo: asignar instancias libres restantes a solicitudes parciales (como R4->P1 y R3->P3 en Ej. 4.2.3)
        for (let j = 0; j < m; j++) {
            if (dispPost[j] <= 0) continue;
            for (let i = 0; i < n; i++) {
                if (reducidos[i] || dispPost[j] <= 0) continue;
                if (solic[i][j] > 0) {
                    const otorgar = Math.min(solic[i][j], dispPost[j]);
                    asig[i][j] += otorgar;
                    solic[i][j] -= otorgar;
                    dispPost[j] -= otorgar;
                    asignacionesNuevas.push({
                        recurso: recursos[j].nombre,
                        proceso: procesos[i],
                        cantidad: otorgar
                    });
                }
            }
        }

        const asigTexto = asignacionesNuevas.length > 0
            ? ` → Asignar ${asignacionesNuevas.map(a => `${a.recurso} a ${a.proceso}`).join(', ')}.`
            : (liberadosTexto.length > 0 ? ` → Libera ${liberadosTexto.join(', ')}.` : '.');

        snapshots.push({
            paso: snapshots.length,
            titulo: `Reducir grafo por ${procesos[elegido]}`,
            procesoReducido: procesos[elegido],
            procesoIdx: elegido,
            asignacionesNuevas,
            asignacion: clonarMatriz(asig),
            solicitud: clonarMatriz(solic),
            disponible: calcularDisponibleRAG(recursos, asig),
            reducidos: [...reducidos],
            mensaje: `Se reduce ${procesos[elegido]}${asigTexto}`
        });
    }

    const bloqueadosIdx = [];
    const bloqueados = [];
    for (let i = 0; i < n; i++) {
        if (!reducidos[i]) {
            bloqueadosIdx.push(i);
            bloqueados.push(procesos[i]);
        }
    }

    const hayInterbloqueo = bloqueados.length > 0;

    return {
        valido: true,
        procesos,
        recursos: recursos.map(r => ({ ...r })),
        ordenReduccion,
        bloqueados,
        bloqueadosIdx,
        hayInterbloqueo,
        snapshots
    };
}