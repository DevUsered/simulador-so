import {
    EJEMPLOS_BANQUERO,
    EJEMPLOS_GRAFO,
    simularBanquero,
    simularReduccionGrafo
} from './deadlock.js';

/**
 * Inicializa el Módulo 02: Bloqueos Irreversibles (Cap. 4)
 *  - 4.1 Evasión de bloqueos (Algoritmo del Banquero)
 *  - 4.2 Detección de bloqueos (Reducción de Grafos RAG)
 * Archivo separado para mantener main.js limpio y modular.
 */
export function initDeadlockModule({ onSubtituloChange } = {}) {
    const selectTecnica = document.getElementById('tecnica-bloqueos');
    const presetsGrid = document.getElementById('blq-presets-grid');
    const btnSimular = document.getElementById('btn-simular-blq');
    const chkDebug = document.getElementById('modo-debug-blq');

    // Contenedores por sub-tema
    const inputBanquero = document.getElementById('blq-input-banquero');
    const inputGrafo = document.getElementById('blq-input-grafo');
    const stageBanquero = document.getElementById('blq-stage-banquero');
    const stageGrafo = document.getElementById('blq-stage-grafo');

    // ========================================================================
    // A. ESTADO INTERNO
    // ========================================================================
    let tecnicaActual = 'BANQUERO'; // 'BANQUERO' | 'GRAFO'

    // Estado Banquero (4.1)
    let bProcesos = ['P1', 'P2', 'P3', 'P4', 'P5'];
    let bRecursos = ['A', 'B', 'C'];
    let bResultado = null;
    let bPasoActual = 0;

    // Estado Grafo RAG (4.2)
    let gProcesos = ['P1', 'P2', 'P3', 'P4'];
    let gRecursos = [
        { nombre: 'R1', instancias: 2 },
        { nombre: 'R2', instancias: 3 },
        { nombre: 'R3', instancias: 1 }
    ];
    let gResultado = null;
    let gPasoActual = 0;

    const SUBTITULOS = {
        BANQUERO: 'Evasión de Bloqueos · Banquero',
        GRAFO: 'Detección de Bloqueos · Grafos RAG'
    };

    function limpiarPresetsActivos() {
        presetsGrid.querySelectorAll('.btn-preset-inline').forEach(b => b.classList.remove('active'));
    }

    function flashEl(el) {
        if (!el) return;
        el.classList.remove('just-pasted');
        void el.offsetWidth;
        el.classList.add('just-pasted');
    }

    function vectorTexto(arr) {
        return `(${arr.join('  ')})`;
    }

    // ========================================================================
    // B. NAVEGACIÓN DE TÉCNICA (BANQUERO <-> GRAFO) Y PRESETS
    // ========================================================================
    function renderizarPresets(tecnica, claveActiva = null) {
        const mapa = tecnica === 'BANQUERO' ? EJEMPLOS_BANQUERO : EJEMPLOS_GRAFO;
        presetsGrid.innerHTML = '';

        Object.entries(mapa).forEach(([clave, ej]) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `btn-preset-inline ${clave === claveActiva ? 'active' : ''}`;
            btn.dataset.preset = clave;
            btn.innerHTML = `<strong>${ej.nombre}</strong><span>${ej.subtitulo}</span>`;
            btn.addEventListener('click', () => {
                if (tecnica === 'BANQUERO') cargarPresetBanquero(clave);
                else cargarPresetGrafo(clave);
            });
            presetsGrid.appendChild(btn);
        });
    }

    function aplicarVistaTecnica(tecnica) {
        tecnicaActual = tecnica;
        const esBanquero = tecnica === 'BANQUERO';

        inputBanquero.style.display = esBanquero ? 'flex' : 'none';
        stageBanquero.style.display = esBanquero ? 'flex' : 'none';
        inputGrafo.style.display = esBanquero ? 'none' : 'flex';
        stageGrafo.style.display = esBanquero ? 'none' : 'flex';

        btnSimular.querySelector('span').textContent = esBanquero
            ? 'Verificar Estado Seguro'
            : 'Reducir Grafo';

        if (typeof onSubtituloChange === 'function') {
            onSubtituloChange(SUBTITULOS[tecnica]);
        }
    }

    // ========================================================================
    // C. MODO 4.1: ALGORITMO DEL BANQUERO (TABLAS DIRECTAS + TRAZA PASO A PASO)
    // ========================================================================
    const theadExist = document.querySelector('#blq-tabla-existentes thead');
    const tbodyExist = document.querySelector('#blq-tabla-existentes tbody');
    const theadAsig = document.querySelector('#blq-tabla-asignacion thead');
    const tbodyAsig = document.querySelector('#blq-tabla-asignacion tbody');
    const theadMax = document.querySelector('#blq-tabla-maximo thead');
    const tbodyMax = document.querySelector('#blq-tabla-maximo tbody');

    function leerMatricesBanqueroDOM() {
        const existentes = Array.from(tbodyExist.querySelectorAll('.b-exist-val')).map(i => parseInt(i.value, 10));
        const asignacion = Array.from(tbodyAsig.querySelectorAll('tr')).map(tr =>
            Array.from(tr.querySelectorAll('.b-asig-val')).map(i => parseInt(i.value, 10))
        );
        const maximo = Array.from(tbodyMax.querySelectorAll('tr')).map(tr =>
            Array.from(tr.querySelectorAll('.b-max-val')).map(i => parseInt(i.value, 10))
        );
        return { existentes, asignacion, maximo };
    }

    function renderizarTablasBanquero(existentes, asignacion, maximo) {
        document.getElementById('count-blq-proc').textContent = `${bProcesos.length} proc.`;
        document.getElementById('count-blq-rec').textContent = `${bRecursos.length} rec.`;

        // 1. Tabla de Recursos Existentes (editables los nombres en encabezado si se desea o fijos)
        theadExist.innerHTML = `<tr>${bRecursos.map(r => `<th>${r}</th>`).join('')}</tr>`;
        tbodyExist.innerHTML = `<tr>${bRecursos.map((_, j) => {
            const val = existentes[j] ?? 0;
            return `<td><input type="number" class="sheet-cell-input b-exist-val" value="${val}" min="0"></td>`;
        }).join('')}</tr>`;

        // 2. Matriz de Asignación
        theadAsig.innerHTML = `<tr><th class="col-inc">Proc</th>${bRecursos.map(r => `<th>${r}</th>`).join('')}</tr>`;
        tbodyAsig.innerHTML = bProcesos.map((p, i) => `
            <tr>
                <td class="sheet-cell-inc">${p}</td>
                ${bRecursos.map((_, j) => {
                    const val = asignacion[i]?.[j] ?? 0;
                    return `<td><input type="number" class="sheet-cell-input b-asig-val" value="${val}" min="0"></td>`;
                }).join('')}
            </tr>
        `).join('');

        // 3. Matriz de Máximo
        theadMax.innerHTML = `<tr><th class="col-inc">Proc</th>${bRecursos.map(r => `<th>${r}</th>`).join('')}</tr>`;
        tbodyMax.innerHTML = bProcesos.map((p, i) => `
            <tr>
                <td class="sheet-cell-inc">${p}</td>
                ${bRecursos.map((_, j) => {
                    const val = maximo[i]?.[j] ?? 0;
                    return `<td><input type="number" class="sheet-cell-input b-max-val" value="${val}" min="0"></td>`;
                }).join('')}
            </tr>
        `).join('');
    }

    // Agregar / quitar procesos y recursos en Banquero
    document.getElementById('btn-blq-add-proc').addEventListener('click', () => {
        if (bProcesos.length >= 12) return;
        const { existentes, asignacion, maximo } = leerMatricesBanqueroDOM();
        limpiarPresetsActivos();
        bProcesos.push(`P${bProcesos.length + 1}`);
        asignacion.push(Array(bRecursos.length).fill(0));
        maximo.push(Array(bRecursos.length).fill(1));
        renderizarTablasBanquero(existentes, asignacion, maximo);
    });

    document.getElementById('btn-blq-del-proc').addEventListener('click', () => {
        if (bProcesos.length <= 1) return;
        const { existentes, asignacion, maximo } = leerMatricesBanqueroDOM();
        limpiarPresetsActivos();
        bProcesos.pop();
        asignacion.pop();
        maximo.pop();
        renderizarTablasBanquero(existentes, asignacion, maximo);
    });

    document.getElementById('btn-blq-add-rec').addEventListener('click', () => {
        if (bRecursos.length >= 8) return;
        const { existentes, asignacion, maximo } = leerMatricesBanqueroDOM();
        limpiarPresetsActivos();
        const usaLetras = bRecursos.every(r => /^[A-Z]$/.test(r));
        const nuevoNombre = usaLetras
            ? String.fromCharCode(65 + bRecursos.length)
            : `R${bRecursos.length + 1}`;
        bRecursos.push(nuevoNombre);
        existentes.push(5);
        asignacion.forEach(f => f.push(0));
        maximo.forEach(f => f.push(2));
        renderizarTablasBanquero(existentes, asignacion, maximo);
    });

    document.getElementById('btn-blq-del-rec').addEventListener('click', () => {
        if (bRecursos.length <= 1) return;
        const { existentes, asignacion, maximo } = leerMatricesBanqueroDOM();
        limpiarPresetsActivos();
        bRecursos.pop();
        existentes.pop();
        asignacion.forEach(f => f.pop());
        maximo.forEach(f => f.pop());
        renderizarTablasBanquero(existentes, asignacion, maximo);
    });

    // Pegado masivo Ctrl+V para Asignación y Máximo en Banquero
    function parsearMatrizPegada(texto) {
        return texto
            .split(/\r?\n/)
            .map(linea => {
                // Quita etiqueta inicial tipo "P1" si existe
                const sinProc = linea.replace(/^\s*P\d+\s*[:\t ]*/i, '');
                return (sinProc.match(/-?\d+/g) || []).map(n => parseInt(n, 10));
            })
            .filter(nums => nums.length > 0);
    }

    function conectarPasteMatrizBanquero(tbody, tipo) {
        tbody.addEventListener('input', () => limpiarPresetsActivos());
        tbody.addEventListener('paste', (e) => {
            const texto = (e.clipboardData || window.clipboardData).getData('text');
            if (!/[\t\n\r\s,]/.test(texto.trim())) return;
            const mat = parsearMatrizPegada(texto);
            if (mat.length === 0) return;

            e.preventDefault();
            limpiarPresetsActivos();
            const { existentes, asignacion, maximo } = leerMatricesBanqueroDOM();
            const nFilas = mat.length;
            const nCols = Math.max(...mat.map(f => f.length));

            bProcesos = Array.from({ length: nFilas }, (_, i) => `P${i + 1}`);
            bRecursos = Array.from({ length: nCols }, (_, j) => bRecursos[j] || `R${j + 1}`);

            const norm = (mOrig) => Array.from({ length: nFilas }, (_, i) =>
                Array.from({ length: nCols }, (_, j) => mOrig[i]?.[j] ?? 0)
            );
            const newExist = Array.from({ length: nCols }, (_, j) => existentes[j] ?? 10);
            const newAsig = tipo === 'asig' ? norm(mat) : norm(asignacion);
            const newMax = tipo === 'max' ? norm(mat) : norm(maximo);

            renderizarTablasBanquero(newExist, newAsig, newMax);
            flashEl(tbody.closest('.sheet-card'));
        });
    }

    conectarPasteMatrizBanquero(tbodyAsig, 'asig');
    conectarPasteMatrizBanquero(tbodyMax, 'max');
    tbodyExist.addEventListener('input', () => limpiarPresetsActivos());

    function cargarPresetBanquero(clave) {
        const ej = EJEMPLOS_BANQUERO[clave];
        if (!ej) return;

        aplicarVistaTecnica('BANQUERO');
        renderizarPresets('BANQUERO', clave);

        bProcesos = [...ej.procesos];
        bRecursos = [...ej.recursos];
        renderizarTablasBanquero(ej.existentes, ej.asignacion, ej.maximo);
        ejecutarBanquero();
    }

    function ejecutarBanquero() {
        const { existentes, asignacion, maximo } = leerMatricesBanqueroDOM();

        if (existentes.some(v => isNaN(v) || v < 0)) {
            return alert('Todos los recursos existentes deben ser números ≥ 0.');
        }
        if (asignacion.some(f => f.some(v => isNaN(v) || v < 0))) {
            return alert('Todos los valores de la matriz de Asignación deben ser ≥ 0.');
        }
        if (maximo.some(f => f.some(v => isNaN(v) || v < 0))) {
            return alert('Todos los valores de la matriz Máximo deben ser ≥ 0.');
        }

        const res = simularBanquero(bProcesos, bRecursos, existentes, asignacion, maximo);
        if (!res.valido) {
            return alert(res.error);
        }

        bResultado = res;
        const esDebug = chkDebug.checked;
        const ctrl = document.getElementById('controles-debug-banquero');
        const consola = document.getElementById('consola-debug-banquero');

        if (esDebug) {
            ctrl.style.display = 'flex';
            consola.style.display = 'block';
            bPasoActual = 0;
            configurarBotonesDebugBanquero();
            renderizarBanqueroEnPaso(0, false);
        } else {
            ctrl.style.display = 'none';
            consola.style.display = 'none';
            bPasoActual = res.pasos.length;
            renderizarBanqueroEnPaso(res.pasos.length, true);
        }
    }

    function configurarBotonesDebugBanquero() {
        const btnSig = document.getElementById('btn-blq-b-siguiente');
        const btnRet = document.getElementById('btn-blq-b-retroceder');
        const nuevoSig = btnSig.cloneNode(true);
        const nuevoRet = btnRet.cloneNode(true);
        btnSig.parentNode.replaceChild(nuevoSig, btnSig);
        btnRet.parentNode.replaceChild(nuevoRet, btnRet);

        nuevoSig.addEventListener('click', () => {
            if (bResultado && bPasoActual < bResultado.pasos.length) {
                bPasoActual++;
                renderizarBanqueroEnPaso(bPasoActual, bPasoActual === bResultado.pasos.length);
            }
        });

        nuevoRet.addEventListener('click', () => {
            if (bResultado && bPasoActual > 0) {
                bPasoActual--;
                renderizarBanqueroEnPaso(bPasoActual, false);
            }
        });
    }

    function renderizarBanqueroEnPaso(pasoVisible, esFinal) {
        const res = bResultado;
        const snapActual = pasoVisible > 0 ? res.pasos[pasoVisible - 1] : null;
        const terminados = snapActual ? snapActual.terminadosSnapshot : Array(res.procesos.length).fill(false);
        const dispActual = snapActual ? snapActual.dispTrasRecuperar : res.disponibleInicial;

        // 1. Matriz de Necesidad (calculada) + Vector Disponible actual
        const needContainer = document.getElementById('blq-need-container');
        const dispStrip = document.getElementById('blq-disp-strip');

        dispStrip.innerHTML = `
            <span class="blq-disp-label">Disponible ${pasoVisible === 0 ? 'Inicial' : `(tras Paso ${pasoVisible})`}:</span>
            ${res.recursos.map((r, j) => `
                <span class="blq-disp-chip"><strong>${r}</strong>: ${dispActual[j]}</span>
            `).join('')}
            <span class="blq-disp-meta">Existentes: ${vectorTexto(res.existentes)} · Asignados: ${vectorTexto(res.sumaAsignados)}</span>
        `;

        const filasNeed = res.procesos.map((p, i) => {
            const yaTermino = terminados[i];
            const esElegidoAhora = snapActual && snapActual.procesoIdx === i;
            const esBloqueadoFinal = esFinal && !res.esSeguro && !yaTermino;
            const cumpleAhora = !yaTermino && res.necesidad[i].every((v, j) => v <= dispActual[j]);

            let rowCls = '';
            let estadoBadge = '';
            if (yaTermino) {
                rowCls = esElegidoAhora ? 'blq-row-current' : 'blq-row-done';
                estadoBadge = `<span class="blq-pill ok">Atendido</span>`;
            } else if (esBloqueadoFinal) {
                rowCls = 'blq-row-blocked';
                estadoBadge = `<span class="blq-pill err">Bloqueado</span>`;
            } else if (cumpleAhora) {
                rowCls = 'blq-row-ready';
                estadoBadge = `<span class="blq-pill ready">Elegible</span>`;
            } else {
                estadoBadge = `<span class="blq-pill wait">Espera</span>`;
            }

            return `
                <tr class="${rowCls}">
                    <td style="font-weight: 700;">${p}</td>
                    ${res.necesidad[i].map(v => `<td>${v}</td>`).join('')}
                    <td>${estadoBadge}</td>
                </tr>
            `;
        }).join('');

        needContainer.innerHTML = `
            <div class="table-frame">
                <table class="data-table stats-table">
                    <thead>
                        <tr>
                            <th>Proceso</th>
                            ${res.recursos.map(r => `<th>Nec. ${r}</th>`).join('')}
                            <th>Estado</th>
                        </tr>
                    </thead>
                    <tbody>${filasNeed}</tbody>
                </table>
            </div>
        `;

        // 2. Desarrollo paso a paso (igual al libro del Ing. Jorge Orellana)
        const stepsContainer = document.getElementById('blq-banquero-steps');
        const pasosVisibles = res.pasos.slice(0, pasoVisible);

        if (pasosVisibles.length === 0) {
            if (res.pasos.length === 0) {
                stepsContainer.innerHTML = `
                    <div class="blq-unsafe-card">
                        <strong>Ningún proceso puede ser atendido desde el inicio.</strong>
                        <p>Disponible inicial = <code>${vectorTexto(res.disponibleInicial)}</code> es insuficiente para cubrir la necesidad de cualquier proceso (${res.bloqueados.join(', ')}).</p>
                    </div>
                `;
            } else {
                stepsContainer.innerHTML = `
                    <div class="empty-state">
                        <p>Disponible inicial = <strong>${vectorTexto(res.disponibleInicial)}</strong>. Presiona <strong>Siguiente Paso</strong> para atender el primer proceso elegible.</p>
                    </div>
                `;
            }
        } else {
            stepsContainer.innerHTML = pasosVisibles.map(st => {
                const textoEleg = st.elegibles.length > 1
                    ? `Se puede atender a ${st.elegibles.join(' o ')}, se elige <strong>${st.proceso}</strong>`
                    : `Se puede atender a <strong>${st.proceso}</strong>`;

                return `
                    <article class="banker-step-card">
                        <div class="banker-step-head">
                            <span class="inciso-badge">${st.paso}</span>
                            <div class="banker-step-title">${textoEleg}</div>
                            <span class="blq-pill ok">Disp. final: ${vectorTexto(st.dispTrasRecuperar)}</span>
                        </div>
                        <div class="banker-ledger">
                            <div class="ledger-row">
                                <span>Disponible actual</span>
                                <span class="ledger-op"></span>
                                <span class="ledger-vec">${vectorTexto(st.dispAntes)}</span>
                            </div>
                            <div class="ledger-row ledger-sub">
                                <span>Necesidad asignada a ${st.proceso}</span>
                                <span class="ledger-op">−</span>
                                <span class="ledger-vec">${vectorTexto(st.necesidadUsada)}</span>
                            </div>
                            <div class="ledger-row ledger-mid">
                                <span>Nuevo disponible después de la asignación</span>
                                <span class="ledger-op">=</span>
                                <span class="ledger-vec">${vectorTexto(st.dispTrasAsignar)}</span>
                            </div>
                            <div class="ledger-row ledger-add">
                                <span>Se recuperan todos los recursos de ${st.proceso} (Máximo)</span>
                                <span class="ledger-op">+</span>
                                <span class="ledger-vec">${vectorTexto(st.maxRecuperado)}</span>
                            </div>
                            <div class="ledger-row ledger-total">
                                <span>Nuevo disponible después de recuperar recursos</span>
                                <span class="ledger-op">=</span>
                                <span class="ledger-vec">${vectorTexto(st.dispTrasRecuperar)}</span>
                            </div>
                        </div>
                    </article>
                `;
            }).join('');
        }

        // 3. Banner de Veredicto (Estado Seguro / Inseguro)
        const verdictEl = document.getElementById('blq-veredicto-banquero');
        if (esFinal || res.pasos.length === 0) {
            verdictEl.style.display = 'flex';
            if (res.esSeguro) {
                verdictEl.className = 'verdict-banner';
                verdictEl.innerHTML = `
                    <div>
                        <strong>ES UN ESTADO SEGURO.</strong>
                        Secuencia segura de atención: <code>${res.secuenciaSegura.join(' → ')}</code>
                    </div>
                    <div style="font-family: var(--font-mono); font-weight: 700;">
                        Disponible recuperado: ${vectorTexto(res.disponibleFinal)}
                    </div>
                `;
            } else {
                verdictEl.className = 'verdict-banner verdict-danger';
                const atendidosTxt = res.secuenciaSegura.length > 0
                    ? `Atendidos: ${res.secuenciaSegura.join(' → ')} · `
                    : '';
                verdictEl.innerHTML = `
                    <div>
                        <strong>ES UN ESTADO INSEGURO (posible interbloqueo).</strong>
                        ${atendidosTxt}No pueden atenderse: <code>${res.bloqueados.join(', ')}</code>
                    </div>
                    <div style="font-family: var(--font-mono); font-weight: 700;">
                        Disponible estancado: ${vectorTexto(res.disponibleFinal)}
                    </div>
                `;
            }
        } else {
            verdictEl.style.display = 'none';
        }

        // 4. Consola y controles Paso a Paso
        const consola = document.getElementById('consola-debug-banquero');
        const btnRet = document.getElementById('btn-blq-b-retroceder');
        const btnSig = document.getElementById('btn-blq-b-siguiente');

        if (consola && consola.style.display !== 'none') {
            if (pasoVisible === 0) {
                consola.innerHTML = `> Paso 0/${res.pasos.length}: Disponible inicial = ${vectorTexto(res.disponibleInicial)}.`;
            } else {
                const st = res.pasos[pasoVisible - 1];
                consola.innerHTML = `<strong>Paso ${pasoVisible}/${res.pasos.length}</strong>: Se atiende <strong>${st.proceso}</strong> (elegibles: ${st.elegibles.join(', ')}). Nuevo disponible = ${vectorTexto(st.dispTrasRecuperar)}.`;
            }
            if (btnRet) btnRet.disabled = pasoVisible === 0;
            if (btnSig) {
                btnSig.disabled = pasoVisible === res.pasos.length;
                btnSig.textContent = pasoVisible === res.pasos.length ? 'Finalizado' : 'Siguiente Paso';
            }
        }
    }

    // ========================================================================
    // D. MODO 4.2: DETECCIÓN DE BLOQUEOS (REDUCCIÓN DE GRAFOS RAG + SVG)
    // ========================================================================
    const theadGInst = document.querySelector('#blq-grafo-instancias thead');
    const tbodyGInst = document.querySelector('#blq-grafo-instancias tbody');
    const theadGAsig = document.querySelector('#blq-grafo-asignacion thead');
    const tbodyGAsig = document.querySelector('#blq-grafo-asignacion tbody');
    const theadGSolic = document.querySelector('#blq-grafo-solicitud thead');
    const tbodyGSolic = document.querySelector('#blq-grafo-solicitud tbody');

    function leerMatricesGrafoDOM() {
        const instancias = Array.from(tbodyGInst.querySelectorAll('.g-inst-val')).map(i => parseInt(i.value, 10));
        const recursos = gRecursos.map((r, j) => ({ nombre: r.nombre, instancias: instancias[j] }));
        const asignacion = Array.from(tbodyGAsig.querySelectorAll('tr')).map(tr =>
            Array.from(tr.querySelectorAll('.g-asig-val')).map(i => parseInt(i.value, 10))
        );
        const solicitud = Array.from(tbodyGSolic.querySelectorAll('tr')).map(tr =>
            Array.from(tr.querySelectorAll('.g-solic-val')).map(i => parseInt(i.value, 10))
        );
        return { recursos, asignacion, solicitud };
    }

    function renderizarTablasGrafo(asignacion, solicitud) {
        document.getElementById('count-grafo-proc').textContent = `${gProcesos.length} proc.`;
        document.getElementById('count-grafo-rec').textContent = `${gRecursos.length} rec.`;

        // 1. Instancias por Recurso
        theadGInst.innerHTML = `<tr>${gRecursos.map(r => `<th>${r.nombre}</th>`).join('')}</tr>`;
        tbodyGInst.innerHTML = `<tr>${gRecursos.map(r =>
            `<td><input type="number" class="sheet-cell-input g-inst-val" value="${r.instancias}" min="1" max="12"></td>`
        ).join('')}</tr>`;

        // 2. Matriz de Asignación (R -> P)
        theadGAsig.innerHTML = `<tr><th class="col-inc">Proc</th>${gRecursos.map(r => `<th>${r.nombre}</th>`).join('')}</tr>`;
        tbodyGAsig.innerHTML = gProcesos.map((p, i) => `
            <tr>
                <td class="sheet-cell-inc">${p}</td>
                ${gRecursos.map((_, j) => `<td><input type="number" class="sheet-cell-input g-asig-val" value="${asignacion[i]?.[j] ?? 0}" min="0"></td>`).join('')}
            </tr>
        `).join('');

        // 3. Matriz de Solicitud (P -> R)
        theadGSolic.innerHTML = `<tr><th class="col-inc">Proc</th>${gRecursos.map(r => `<th>${r.nombre}</th>`).join('')}</tr>`;
        tbodyGSolic.innerHTML = gProcesos.map((p, i) => `
            <tr>
                <td class="sheet-cell-inc">${p}</td>
                ${gRecursos.map((_, j) => `<td><input type="number" class="sheet-cell-input g-solic-val" value="${solicitud[i]?.[j] ?? 0}" min="0"></td>`).join('')}
            </tr>
        `).join('');
    }

    document.getElementById('btn-grafo-add-proc').addEventListener('click', () => {
        if (gProcesos.length >= 8) return;
        const { recursos, asignacion, solicitud } = leerMatricesGrafoDOM();
        gRecursos = recursos;
        limpiarPresetsActivos();
        gProcesos.push(`P${gProcesos.length + 1}`);
        asignacion.push(Array(gRecursos.length).fill(0));
        solicitud.push(Array(gRecursos.length).fill(0));
        renderizarTablasGrafo(asignacion, solicitud);
    });

    document.getElementById('btn-grafo-del-proc').addEventListener('click', () => {
        if (gProcesos.length <= 2) return;
        const { recursos, asignacion, solicitud } = leerMatricesGrafoDOM();
        gRecursos = recursos;
        limpiarPresetsActivos();
        gProcesos.pop();
        asignacion.pop();
        solicitud.pop();
        renderizarTablasGrafo(asignacion, solicitud);
    });

    document.getElementById('btn-grafo-add-rec').addEventListener('click', () => {
        if (gRecursos.length >= 6) return;
        const { recursos, asignacion, solicitud } = leerMatricesGrafoDOM();
        gRecursos = recursos;
        limpiarPresetsActivos();
        const usaLetras = gRecursos.every(r => /^[A-Z]$/.test(r.nombre));
        const nombre = usaLetras ? String.fromCharCode(65 + gRecursos.length) : `R${gRecursos.length + 1}`;
        gRecursos.push({ nombre, instancias: 1 });
        asignacion.forEach(f => f.push(0));
        solicitud.forEach(f => f.push(0));
        renderizarTablasGrafo(asignacion, solicitud);
    });

    document.getElementById('btn-grafo-del-rec').addEventListener('click', () => {
        if (gRecursos.length <= 1) return;
        const { recursos, asignacion, solicitud } = leerMatricesGrafoDOM();
        gRecursos = recursos;
        limpiarPresetsActivos();
        gRecursos.pop();
        asignacion.forEach(f => f.pop());
        solicitud.forEach(f => f.pop());
        renderizarTablasGrafo(asignacion, solicitud);
    });

    [tbodyGInst, tbodyGAsig, tbodyGSolic].forEach(tb => {
        tb.addEventListener('input', () => limpiarPresetsActivos());
    });

    function cargarPresetGrafo(clave) {
        const ej = EJEMPLOS_GRAFO[clave];
        if (!ej) return;

        aplicarVistaTecnica('GRAFO');
        renderizarPresets('GRAFO', clave);

        gProcesos = [...ej.procesos];
        gRecursos = ej.recursos.map(r => ({ ...r }));
        renderizarTablasGrafo(ej.asignacion, ej.solicitud);
        ejecutarGrafo();
    }

    function ejecutarGrafo() {
        const { recursos, asignacion, solicitud } = leerMatricesGrafoDOM();

        if (recursos.some(r => isNaN(r.instancias) || r.instancias < 1)) {
            return alert('Cada recurso debe tener al menos 1 instancia.');
        }
        if (asignacion.some(f => f.some(v => isNaN(v) || v < 0)) || solicitud.some(f => f.some(v => isNaN(v) || v < 0))) {
            return alert('Las matrices de asignación y solicitud solo aceptan enteros ≥ 0.');
        }

        const res = simularReduccionGrafo(gProcesos, recursos, asignacion, solicitud);
        if (!res.valido) {
            return alert(res.error);
        }

        gResultado = res;
        const esDebug = chkDebug.checked;
        const ctrl = document.getElementById('controles-debug-grafo');
        const consola = document.getElementById('consola-debug-grafo');

        if (esDebug) {
            ctrl.style.display = 'flex';
            consola.style.display = 'block';
            gPasoActual = 0;
            configurarBotonesDebugGrafo();
            renderizarGrafoEnPaso(0, false);
        } else {
            ctrl.style.display = 'none';
            consola.style.display = 'none';
            gPasoActual = res.snapshots.length - 1;
            renderizarGrafoEnPaso(res.snapshots.length - 1, true);
        }
    }

    function configurarBotonesDebugGrafo() {
        const btnSig = document.getElementById('btn-blq-g-siguiente');
        const btnRet = document.getElementById('btn-blq-g-retroceder');
        const nuevoSig = btnSig.cloneNode(true);
        const nuevoRet = btnRet.cloneNode(true);
        btnSig.parentNode.replaceChild(nuevoSig, btnSig);
        btnRet.parentNode.replaceChild(nuevoRet, btnRet);

        nuevoSig.addEventListener('click', () => {
            if (gResultado && gPasoActual < gResultado.snapshots.length - 1) {
                gPasoActual++;
                renderizarGrafoEnPaso(gPasoActual, gPasoActual === gResultado.snapshots.length - 1);
            }
        });

        nuevoRet.addEventListener('click', () => {
            if (gResultado && gPasoActual > 0) {
                gPasoActual--;
                renderizarGrafoEnPaso(gPasoActual, false);
            }
        });
    }

    /**
     * Renderizador SVG de un Grafo de Asignación de Recursos (RAG)
     * - Procesos: círculos (fila superior)
     * - Recursos: rectángulos con puntos internos por cada instancia (fila inferior)
     * - Arista R -> P (Asignación): sólida verde oscuro
     * - Arista P -> R (Solicitud): punteada azul (o roja si pertenece al interbloqueo final)
     */
    function construirRAGSVG(res, snap, esUltimoEstado, svgIdSuffix) {
        const nP = res.procesos.length;
        const nR = res.recursos.length;
        const width = 620;
        const height = 270;
        const procY = 66;
        const recY = 204;
        const procR = 24;
        const recW = 68;
        const recH = 48;

        const posP = res.procesos.map((_, i) => ({
            x: (width / (nP + 1)) * (i + 1),
            y: procY
        }));

        const posR = res.recursos.map((_, j) => ({
            x: (width / (nR + 1)) * (j + 1),
            y: recY
        }));

        const blockedSet = new Set(esUltimoEstado && res.hayInterbloqueo ? res.bloqueadosIdx : []);

        // Flechas (markers con ID único por SVG para permitir múltiples gráficos en pantalla)
        const defs = `
            <defs>
                <marker id="arr-asig-${svgIdSuffix}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
                    <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#15803D" />
                </marker>
                <marker id="arr-req-${svgIdSuffix}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
                    <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#1D4ED8" />
                </marker>
                <marker id="arr-dead-${svgIdSuffix}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
                    <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#DC2626" />
                </marker>
            </defs>
        `;

        // Helper para dibujar arista curva entre dos puntos
        const dibujarArista = (x1, y1, x2, y2, curveOffset, color, dash, markerId, badgeMult) => {
            const dx = x2 - x1;
            const dy = y2 - y1;
            const dist = Math.hypot(dx, dy) || 1;
            const nx = -dy / dist;
            const ny = dx / dist;
            const mx = (x1 + x2) / 2 + nx * curveOffset;
            const my = (y1 + y2) / 2 + ny * curveOffset;

            let out = `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${color}" stroke-width="2" ${dash} marker-end="url(#${markerId})" />`;
            if (badgeMult > 1) {
                const lx = (x1 + 2 * mx + x2) / 4;
                const ly = (y1 + 2 * my + y2) / 4;
                out += `
                    <rect x="${(lx - 12).toFixed(1)}" y="${(ly - 8).toFixed(1)}" width="24" height="15" rx="4" fill="#FFFFFF" stroke="${color}" stroke-width="1.2" />
                    <text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="${color}">×${badgeMult}</text>
                `;
            }
            return out;
        };

        // 1. Aristas
        let edgesHTML = '';
        for (let i = 0; i < nP; i++) {
            for (let j = 0; j < nR; j++) {
                const cantAsig = snap.asignacion[i][j];
                const cantSolic = snap.solicitud[i][j];
                const hayAmbas = cantAsig > 0 && cantSolic > 0;
                const p = posP[i];
                const r = posR[j];

                // Recortar puntos al borde del círculo (proceso) y caja (recurso)
                const dx = r.x - p.x;
                const dy = r.y - p.y;
                const dist = Math.hypot(dx, dy) || 1;
                const ux = dx / dist;
                const uy = dy / dist;

                const px = p.x + ux * (procR + 3);
                const py = p.y + uy * (procR + 3);
                const rx = r.x - ux * (recH / 2 + 8);
                const ry = r.y - uy * (recH / 2 + 4);

                const esBloqueada = blockedSet.has(i);

                if (cantAsig > 0) {
                    // Asignación: R -> P
                    const col = esBloqueada ? '#DC2626' : '#15803D';
                    const mk = esBloqueada ? `arr-dead-${svgIdSuffix}` : `arr-asig-${svgIdSuffix}`;
                    const curv = hayAmbas ? 24 : 0;
                    edgesHTML += dibujarArista(rx, ry, px, py, curv, col, '', mk, cantAsig);
                }

                if (cantSolic > 0) {
                    // Solicitud: P -> R
                    const col = esBloqueada ? '#DC2626' : '#1D4ED8';
                    const mk = esBloqueada ? `arr-dead-${svgIdSuffix}` : `arr-req-${svgIdSuffix}`;
                    const curv = hayAmbas ? 24 : 0;
                    edgesHTML += dibujarArista(px, py, rx, ry, curv, col, 'stroke-dasharray="5 4"', mk, cantSolic);
                }
            }
        }

        // 2. Nodos de Procesos (círculos)
        let procsHTML = '';
        res.procesos.forEach((nombre, i) => {
            const { x, y } = posP[i];
            const reducido = snap.reducidos[i];
            const bloqueado = blockedSet.has(i);
            const esRecienReducido = snap.procesoIdx === i;

            const fill = bloqueado ? '#FEF2F2' : (reducido ? '#F4F4F5' : '#FFFFFF');
            const stroke = bloqueado ? '#DC2626' : (esRecienReducido ? '#16A34A' : (reducido ? '#A1A1AA' : '#18181B'));
            const dash = reducido ? 'stroke-dasharray="4 3"' : '';
            const textColor = bloqueado ? '#991B1B' : (reducido ? '#A1A1AA' : '#18181B');

            procsHTML += `
                <g>
                    <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${procR}" fill="${fill}" stroke="${stroke}" stroke-width="${bloqueado || esRecienReducido ? 2.4 : 1.8}" ${dash} />
                    <text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="12.5" font-weight="700" fill="${textColor}">${nombre}</text>
                    ${reducido ? `<text x="${x.toFixed(1)}" y="${(y - procR - 7).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700" fill="#16A34A">✓ libre</text>` : ''}
                    ${bloqueado ? `<text x="${x.toFixed(1)}" y="${(y - procR - 7).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700" fill="#DC2626">bloqueado</text>` : ''}
                </g>
            `;
        });

        // 3. Nodos de Recursos (rectángulos con puntos de instancia internos)
        let recsHTML = '';
        res.recursos.forEach((rec, j) => {
            const { x, y } = posR[j];
            const x0 = x - recW / 2;
            const y0 = y - recH / 2;
            const libres = snap.disponible[j];
            const ocupadas = rec.instancias - libres;

            // Dibujar circulitos de instancias dentro de la caja (hasta 6 en cuadrícula, o número si > 6)
            let dotsHTML = '';
            if (rec.instancias <= 6) {
                const cols = Math.min(rec.instancias, 3);
                const rows = Math.ceil(rec.instancias / 3);
                for (let k = 0; k < rec.instancias; k++) {
                    const colIdx = k % cols;
                    const rowIdx = Math.floor(k / cols);
                    const dx = (colIdx - (cols - 1) / 2) * 16;
                    const dy = (rowIdx - (rows - 1) / 2) * 15;
                    const estaOcupada = k < ocupadas;
                    dotsHTML += `<circle cx="${(x + dx).toFixed(1)}" cy="${(y + dy).toFixed(1)}" r="4.8" fill="${estaOcupada ? '#27272A' : '#FFFFFF'}" stroke="#27272A" stroke-width="1.4" />`;
                }
            } else {
                dotsHTML = `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#18181B">${ocupadas}/${rec.instancias}</text>`;
            }

            recsHTML += `
                <g>
                    <rect x="${x0.toFixed(1)}" y="${y0.toFixed(1)}" width="${recW}" height="${recH}" rx="5" fill="#FAF9F5" stroke="#27272A" stroke-width="1.8" />
                    ${dotsHTML}
                    <text x="${x.toFixed(1)}" y="${(y0 + recH + 15).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="700" fill="#18181B">${rec.nombre}</text>
                    <text x="${x.toFixed(1)}" y="${(y0 + recH + 26).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="600" fill="#71717A">disp: ${libres}/${rec.instancias}</text>
                </g>
            `;
        });

        return `
            <div class="rag-svg-wrap">
                <svg class="rag-svg" viewBox="0 0 ${width} ${height}" aria-label="Grafo de asignación de recursos">
                    ${defs}
                    ${edgesHTML}
                    ${procsHTML}
                    ${recsHTML}
                </svg>
            </div>
        `;
    }

    function renderizarGrafoEnPaso(pasoVisible, esFinal) {
        const res = gResultado;
        const container = document.getElementById('blq-grafo-steps');
        const verdictEl = document.getElementById('blq-veredicto-grafo');

        const snapsVisibles = res.snapshots.slice(0, pasoVisible + 1);
        const ultimoIdx = res.snapshots.length - 1;

        container.innerHTML = snapsVisibles.map((snap, idx) => {
            const esEstadoFinal = idx === ultimoIdx;
            const badgeAsig = snap.asignacionesNuevas.length > 0
                ? `<span class="blq-pill ready">${snap.asignacionesNuevas.map(a => `${a.recurso} → ${a.proceso}`).join(' · ')}</span>`
                : '';

            return `
                <article class="rag-step-card ${esEstadoFinal && res.hayInterbloqueo ? 'is-deadlock' : ''}">
                    <div class="rag-step-head">
                        <div class="rag-step-title-group">
                            <span class="inciso-badge">${idx === 0 ? '0' : idx}</span>
                            <div>
                                <h4 class="rag-step-title">${snap.titulo}</h4>
                                <span class="rag-step-msg">${snap.mensaje}</span>
                            </div>
                        </div>
                        ${badgeAsig}
                    </div>
                    ${construirRAGSVG(res, snap, esEstadoFinal, `s${idx}`)}
                </article>
            `;
        }).join('');

        // Veredicto
        if (esFinal) {
            verdictEl.style.display = 'flex';
            if (!res.hayInterbloqueo) {
                verdictEl.className = 'verdict-banner';
                verdictEl.innerHTML = `
                    <div>
                        <strong>NO EXISTE INTERBLOQUEO.</strong>
                        Todos los procesos pudieron reducirse: <code>${res.ordenReduccion.join(' → ')}</code>
                    </div>
                    <div style="font-family: var(--font-mono); font-weight: 700;">
                        Grafo completamente reducible
                    </div>
                `;
            } else {
                verdictEl.className = 'verdict-banner verdict-danger';
                const redTxt = res.ordenReduccion.length > 0
                    ? `Reducidos: ${res.ordenReduccion.join(' → ')} · `
                    : '';
                verdictEl.innerHTML = `
                    <div>
                        <strong>EXISTE INTERBLOQUEO (DEADLOCK).</strong>
                        ${redTxt}Procesos bloqueados sin poder reducirse: <code>${res.bloqueados.join(', ')}</code>
                    </div>
                    <div style="font-family: var(--font-mono); font-weight: 700;">
                        Ciclo / bloqueo irreducible
                    </div>
                `;
            }
        } else {
            verdictEl.style.display = 'none';
        }

        // Consola Paso a Paso
        const consola = document.getElementById('consola-debug-grafo');
        const btnRet = document.getElementById('btn-blq-g-retroceder');
        const btnSig = document.getElementById('btn-blq-g-siguiente');

        if (consola && consola.style.display !== 'none') {
            const snap = res.snapshots[pasoVisible];
            consola.innerHTML = `<strong>Paso ${pasoVisible}/${ultimoIdx} — ${snap.titulo}</strong><br>> ${snap.mensaje}`;
            if (btnRet) btnRet.disabled = pasoVisible === 0;
            if (btnSig) {
                btnSig.disabled = pasoVisible === ultimoIdx;
                btnSig.textContent = pasoVisible === ultimoIdx ? 'Finalizado' : 'Siguiente Paso';
            }
        }
    }

    // ========================================================================
    // E. EVENTOS GLOBALES DEL MÓDULO
    // ========================================================================
    selectTecnica.addEventListener('change', () => {
        const tec = selectTecnica.value;
        if (tec === 'BANQUERO') {
            cargarPresetBanquero('4.1.1');
        } else {
            cargarPresetGrafo('4.2.2');
        }
    });

    btnSimular.addEventListener('click', () => {
        if (tecnicaActual === 'BANQUERO') ejecutarBanquero();
        else ejecutarGrafo();
    });

    // Carga inicial por defecto: Ejemplo 4.1.1 (Banquero)
    cargarPresetBanquero('4.1.1');

    return {
        getSubtituloActual: () => SUBTITULOS[tecnicaActual] || 'Bloqueos Irreversibles'
    };
}