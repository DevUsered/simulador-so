import { simularFCFS, simularSJF, simularRR, simularPR, simularMLQ } from './scheduler.js';
import {
    EJEMPLOS_MEMORIA,
    simularFirstFit,
    simularNextFit,
    simularBestFit,
    simularWorstFit,
    simularTodosMemoria
} from './memory.js';
import {
    EJEMPLOS_DIRECCIONAMIENTO,
    parsearDireccionLogica,
    simularPaginacion,
    simularSegmentacion,
    simularSegmentacionPaginada
} from './addressing.js';
import {
    EJEMPLOS_SUSTITUCION,
    parsearEventosSustitucion,
    construirSecuenciaDesdeTabla,
    simularFIFO,
    simularOptimo,
    simularLRU,
    simularLFU,
    simularReloj,
    simularNUR,
    simularTodosSustitucion
} from './replacement.js';
import {
    COLORES_LOTES_DISCO,
    EJEMPLOS_DISCO,
    parsearPeticionesDisco,
    simularDiscoFCFS,
    simularDiscoSSTF,
    simularDiscoSCAN,
    simularDiscoCSCAN,
    simularDiscoLOOK,
    simularDiscoCLOOK,
    simularDiscoSCANN,
    simularTodosDisco
} from './disk.js';
import { initDeadlockModule } from './deadlockUI.js';

// ============================================================================
// 1. SELECTORES PERSONALIZADOS (DROPDOWNS)
// ============================================================================
function inicializarDropdown(dropdownEl) {
    const trigger = dropdownEl.querySelector('.dropdown-trigger');
    const options = dropdownEl.querySelectorAll('.dropdown-option');
    const targetSelect = document.getElementById(dropdownEl.dataset.targetSelect);

    const cerrar = () => {
        dropdownEl.classList.remove('open');
        trigger.setAttribute('aria-expanded', 'false');
    };

    trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const estabaAbierto = dropdownEl.classList.contains('open');
        document.querySelectorAll('.custom-dropdown.open').forEach(el => {
            el.classList.remove('open');
            el.querySelector('.dropdown-trigger').setAttribute('aria-expanded', 'false');
        });
        if (!estabaAbierto) {
            dropdownEl.classList.add('open');
            trigger.setAttribute('aria-expanded', 'true');
        }
    });

    options.forEach(opt => {
        opt.addEventListener('click', () => {
            const val = opt.dataset.value;
            const badge = opt.dataset.badge;
            const label = opt.dataset.label;

            options.forEach(o => o.classList.remove('selected'));
            opt.classList.add('selected');

            trigger.querySelector('.trigger-badge').textContent = badge;
            trigger.querySelector('.trigger-text').textContent = label;

            if (targetSelect) {
                targetSelect.value = val;
                targetSelect.dispatchEvent(new Event('change'));
            }
            cerrar();
        });
    });

    document.addEventListener('click', (e) => {
        if (!dropdownEl.contains(e.target)) cerrar();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') cerrar();
    });
}

document.querySelectorAll('.custom-dropdown').forEach(inicializarDropdown);

// ============================================================================
// 2. NAVEGACIÓN ENTRE MÓDULOS (01 PROCESOS / 02 COLOCACIÓN / 03 DIRECCIONAMIENTO)
// ============================================================================
const moduleTabs = document.querySelectorAll('.module-tab');
const vistaProcesos = document.getElementById('vista-procesos');
const vistaBloqueos = document.getElementById('vista-bloqueos');
const vistaMemoria = document.getElementById('vista-memoria');
const vistaDireccionamiento = document.getElementById('vista-direccionamiento');
const vistaSustitucion = document.getElementById('vista-sustitucion');
const vistaDisco = document.getElementById('vista-disco');

const selectorProcesosWrap = document.getElementById('selector-procesos-wrap');
const selectorBloqueosWrap = document.getElementById('selector-bloqueos-wrap');
const selectorMemoriaWrap = document.getElementById('selector-memoria-wrap');
const selectorDirWrap = document.getElementById('selector-dir-wrap');
const selectorSustWrap = document.getElementById('selector-sust-wrap');
const selectorDiscoWrap = document.getElementById('selector-disco-wrap');

const subtituloModulo = document.getElementById('subtitulo-modulo');
const btnToggle = document.getElementById('btn-toggle');

let moduloActivo = 'procesos';

const SUBTITULOS_DIR = {
    PAG: 'Paginación de Memoria',
    SEG: 'Segmentación de Memoria',
    PAGSEG: 'Segmentación Paginada'
};

// Inicializar Módulo 02 (Cap. 4 Bloqueos) desde su archivo dedicado deadlockUI.js
const deadlockCtrl = initDeadlockModule({
    onSubtituloChange: (txt) => {
        if (moduloActivo === 'bloqueos') subtituloModulo.textContent = txt;
    }
});

function actualizarTextoToggle() {
    const spanText = btnToggle.querySelector('span');
    if (moduloActivo === 'bloqueos') {
        const oculto = vistaBloqueos.classList.contains('tables-ocultas');
        spanText.textContent = oculto ? 'Mostrar Tablas' : 'Ocultar Tablas';
    } else if (moduloActivo === 'direccionamiento') {
        const oculto = vistaDireccionamiento.classList.contains('tables-ocultas');
        spanText.textContent = oculto ? 'Mostrar Tablas' : 'Ocultar Tablas';
    } else if (moduloActivo === 'sustitucion') {
        const oculto = vistaSustitucion.classList.contains('tables-ocultas');
        spanText.textContent = oculto ? 'Mostrar Entrada' : 'Ocultar Entrada';
    } else if (moduloActivo === 'disco') {
        const oculto = vistaDisco.classList.contains('tables-ocultas');
        spanText.textContent = oculto ? 'Mostrar Entrada' : 'Ocultar Entrada';
    } else {
        const oculto = vistaProcesos.classList.contains('sidebar-oculta');
        spanText.textContent = oculto ? 'Mostrar Panel' : 'Ampliar Vista';
    }
}

moduleTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const target = tab.dataset.module;
        if (target === moduloActivo) return;

        moduloActivo = target;
        moduleTabs.forEach(t => {
            const activo = t.dataset.module === target;
            t.classList.toggle('active', activo);
            t.setAttribute('aria-selected', activo ? 'true' : 'false');
        });

        vistaProcesos.style.display = target === 'procesos' ? 'flex' : 'none';
        vistaBloqueos.style.display = target === 'bloqueos' ? 'flex' : 'none';
        vistaMemoria.style.display = target === 'memoria' ? 'flex' : 'none';
        vistaDireccionamiento.style.display = target === 'direccionamiento' ? 'flex' : 'none';
        vistaSustitucion.style.display = target === 'sustitucion' ? 'flex' : 'none';
        vistaDisco.style.display = target === 'disco' ? 'flex' : 'none';

        selectorProcesosWrap.style.display = target === 'procesos' ? 'flex' : 'none';
        selectorBloqueosWrap.style.display = target === 'bloqueos' ? 'flex' : 'none';
        selectorMemoriaWrap.style.display = target === 'memoria' ? 'flex' : 'none';
        selectorDirWrap.style.display = target === 'direccionamiento' ? 'flex' : 'none';
        selectorSustWrap.style.display = target === 'sustitucion' ? 'flex' : 'none';
        selectorDiscoWrap.style.display = target === 'disco' ? 'flex' : 'none';

        if (target === 'procesos') {
            subtituloModulo.textContent = 'Planificación de Procesos';
        } else if (target === 'bloqueos') {
            subtituloModulo.textContent = deadlockCtrl.getSubtituloActual();
        } else if (target === 'memoria') {
            subtituloModulo.textContent = 'Colocación de Memoria';
        } else if (target === 'direccionamiento') {
            const tec = document.getElementById('tecnica-dir').value;
            subtituloModulo.textContent = SUBTITULOS_DIR[tec] || 'Traducción de Direcciones';
        } else if (target === 'sustitucion') {
            subtituloModulo.textContent = 'Sustitución de Páginas';
        } else {
            subtituloModulo.textContent = 'Planificación de Discos';
        }
        actualizarTextoToggle();
    });
});

btnToggle.addEventListener('click', () => {
    if (moduloActivo === 'bloqueos') {
        vistaBloqueos.classList.toggle('tables-ocultas');
    } else if (moduloActivo === 'direccionamiento') {
        vistaDireccionamiento.classList.toggle('tables-ocultas');
    } else if (moduloActivo === 'sustitucion') {
        vistaSustitucion.classList.toggle('tables-ocultas');
    } else if (moduloActivo === 'disco') {
        vistaDisco.classList.toggle('tables-ocultas');
    } else {
        const ocultar = !vistaProcesos.classList.contains('sidebar-oculta');
        vistaProcesos.classList.toggle('sidebar-oculta', ocultar);
        vistaMemoria.classList.toggle('sidebar-oculta', ocultar);
    }
    actualizarTextoToggle();
});

// ============================================================================
// 3. MÓDULO 01: GESTIÓN DE PROCESOS
// ============================================================================
const colores = ['#1D4ED8', '#0F766E', '#7C3AED', '#D97706', '#BE123C', '#0284C7', '#4F46E5'];

const inputNumProcesos = document.getElementById('num-procesos');
const tbodyEntradas = document.querySelector('#tabla-entradas tbody');
const btnSimular = document.getElementById('btn-simular');
const selectAlgoritmo = document.getElementById('algoritmo');
const panelDinamico = document.getElementById('panel-dinamico');
const contenedorQuantum = document.getElementById('contenedor-quantum');
const contenedorMLQ = document.getElementById('contenedor-mlq');
const inputNumColasMLQ = document.getElementById('num-colas-mlq');
const mlqQuantumsContainer = document.getElementById('mlq-quantums-container');

selectAlgoritmo.addEventListener('change', (e) => {
    const val = e.target.value;
    const columnasPrio = document.querySelectorAll('.col-prio');

    const mostrarPanelExtra = val === 'RR' || val === 'MLQ';
    panelDinamico.style.display = mostrarPanelExtra ? 'block' : 'none';
    contenedorQuantum.style.display = val === 'RR' ? 'flex' : 'none';
    contenedorMLQ.style.display = val === 'MLQ' ? 'block' : 'none';

    columnasPrio.forEach(col => {
        col.style.display = val === 'PR' ? 'table-cell' : 'none';
    });
});

function generarInputsMLQ() {
    let numColas = parseInt(inputNumColasMLQ.value) || 3;
    if (numColas < 2) numColas = 2;

    mlqQuantumsContainer.innerHTML = '';

    for (let i = 1; i < numColas; i++) {
        let qValor = Math.pow(2, i);
        mlqQuantumsContainer.innerHTML += `
            <div class="form-group">
                <label>Q${i}</label>
                <input type="number" class="input-mono" value="${qValor}" min="1">
            </div>
        `;
    }
    mlqQuantumsContainer.innerHTML += `
        <div class="form-group">
            <label>Q${numColas}</label>
            <div class="fcfs-label">FCFS</div>
        </div>
    `;
}

inputNumColasMLQ.addEventListener('input', generarInputsMLQ);
generarInputsMLQ();
selectAlgoritmo.dispatchEvent(new Event('change'));

function obtenerLetra(index) {
    return String.fromCharCode(65 + index);
}

function generarGrillaProcesos() {
    const num = Math.min(Math.max(parseInt(inputNumProcesos.value) || 0, 0), 15);
    const algoritmoActual = selectAlgoritmo.value;
    const mostrarPrio = algoritmoActual === 'PR' ? 'table-cell' : 'none';

    tbodyEntradas.innerHTML = '';

    for (let i = 0; i < num; i++) {
        const letra = obtenerLetra(i);
        const color = colores[i % colores.length];
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <div class="letra-proceso" style="background-color: ${color}14; border: 1px solid ${color}40; color: ${color};">
                    ${letra}
                </div>
            </td>
            <td><input type="number" class="td-input teje" value="1" min="1"></td>
            <td><input type="number" class="td-input tlleg" value="0" min="0"></td>
            <td class="col-prio" style="display: ${mostrarPrio};"><input type="number" class="td-input prio" value="1" min="1"></td>
        `;
        tbodyEntradas.appendChild(tr);
    }
}

inputNumProcesos.addEventListener('input', generarGrillaProcesos);
generarGrillaProcesos();

tbodyEntradas.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        const inputsTeje = Array.from(tbodyEntradas.querySelectorAll('.teje'));
        const inputsTlleg = Array.from(tbodyEntradas.querySelectorAll('.tlleg'));
        const inputsPrio = Array.from(tbodyEntradas.querySelectorAll('.prio'));
        const todosLosInputs = [...inputsTeje, ...inputsTlleg, ...inputsPrio];

        const currentIndex = todosLosInputs.indexOf(e.target);
        if (currentIndex > -1) {
            let nextIndex = currentIndex + 1;
            while (nextIndex < todosLosInputs.length && todosLosInputs[nextIndex].closest('td').style.display === 'none') {
                nextIndex++;
            }
            if (nextIndex < todosLosInputs.length) {
                todosLosInputs[nextIndex].focus();
                todosLosInputs[nextIndex].select();
            } else {
                btnSimular.focus();
            }
        }
    }
});

let pasosGantt = [];
let pasoActual = 0;
let procesosGlobales = [];
let statsGlobales = [];

btnSimular.addEventListener('click', () => {
    const algoritmo = selectAlgoritmo.value;
    const ctxt = parseInt(document.getElementById('ctxt').value) || 0;
    const esDebug = document.getElementById('modo-debug').checked;

    const filas = document.querySelectorAll('#tabla-entradas tbody tr');
    let procesos = [];
    let hayErrores = false;

    filas.forEach((fila, index) => {
        let teje = parseInt(fila.querySelector('.teje').value);
        let tlleg = parseInt(fila.querySelector('.tlleg').value);
        let prio = parseInt(fila.querySelector('.prio').value) || 1;

        if (isNaN(teje) || teje <= 0) hayErrores = true;
        if (isNaN(tlleg) || tlleg < 0) tlleg = 0;
        procesos.push({ id: obtenerLetra(index), teje, tlleg, prio, color: colores[index % colores.length] });
    });

    if (hayErrores || procesos.length === 0) {
        return alert('Verifica que todos los procesos tengan un Tiempo de Ejecución (Tej) mayor a 0.');
    }

    let resultado;
    if (algoritmo === 'FCFS') resultado = simularFCFS(procesos, ctxt);
    else if (algoritmo === 'SJF') resultado = simularSJF(procesos, ctxt);
    else if (algoritmo === 'RR') {
        const quantum = parseInt(document.getElementById('quantum').value) || 2;
        resultado = simularRR(procesos, ctxt, quantum);
    } else if (algoritmo === 'PR') resultado = simularPR(procesos, ctxt);
    else if (algoritmo === 'MLQ') {
        const inputsQ = Array.from(document.querySelectorAll('#mlq-quantums-container input'));
        let quantums = inputsQ.map(inp => parseInt(inp.value)).filter(v => !isNaN(v) && v > 0);
        if (quantums.length === 0) quantums = [2, 4];
        resultado = simularMLQ(procesos, ctxt, quantums);
    }

    if (resultado) {
        if (esDebug) {
            document.getElementById('controles-debug').style.display = 'flex';
            document.getElementById('consola-debug').style.display = 'block';
            document.getElementById('btn-siguiente-paso').style.display = 'inline-block';
            iniciarModoDebugProcesos(resultado.gantt, resultado.stats, procesos);
        } else {
            document.getElementById('controles-debug').style.display = 'none';
            document.getElementById('consola-debug').style.display = 'none';
            renderizarMotorGrafico(resultado.gantt, procesos, true, resultado.stats);
        }
    }
});

function iniciarModoDebugProcesos(gantt, stats, procesos) {
    pasosGantt = gantt;
    statsGlobales = stats;
    procesosGlobales = procesos;
    pasoActual = 0;

    document.querySelector('#tabla-estadisticas tbody').innerHTML = '';
    document.getElementById('promedio-tret').innerText = '0.00';
    document.getElementById('promedio-tesp').innerText = '0.00';

    const btnSiguiente = document.getElementById('btn-siguiente-paso');
    const nuevoBtnSig = btnSiguiente.cloneNode(true);
    btnSiguiente.parentNode.replaceChild(nuevoBtnSig, btnSiguiente);

    const btnRetroceder = document.getElementById('btn-retroceder-paso');
    const nuevoBtnRet = btnRetroceder.cloneNode(true);
    btnRetroceder.parentNode.replaceChild(nuevoBtnRet, btnRetroceder);

    nuevoBtnSig.addEventListener('click', () => {
        if (pasoActual < pasosGantt.length) {
            pasoActual++;
            renderizarMotorGrafico(pasosGantt.slice(0, pasoActual), procesosGlobales, false, statsGlobales);
        }
    });

    nuevoBtnRet.addEventListener('click', () => {
        if (pasoActual > 0) {
            pasoActual--;
            renderizarMotorGrafico(pasosGantt.slice(0, pasoActual), procesosGlobales, false, statsGlobales);
        }
    });

    renderizarMotorGrafico([], procesosGlobales, false, statsGlobales);
}

function renderizarMotorGrafico(ganttData, procesos, esResultadoFinal, stats) {
    const contenedor = document.getElementById('gantt-container');
    const algoritmoActual = selectAlgoritmo.value;
    let qArray = Array.from(document.querySelectorAll('#mlq-quantums-container input'));

    let totalColas = 1;
    if (algoritmoActual === 'MLQ') {
        totalColas = ganttData.length > 0 ? Math.max(...ganttData.map(b => b.colaExec || 1)) : 1;
    }

    let htmlFinal = `<div style="display: flex; flex-direction: column; padding: 52px 220px 20px 44px;">`;

    for (let q = 1; q <= totalColas; q++) {
        let bloquesCarril = ganttData.filter(b => algoritmoActual === 'MLQ' ? b.colaExec === q : true);
        if (bloquesCarril.length === 0 && ganttData.length > 0) continue;

        let llegadasDeEstaCola = [];
        if (q === 1) {
            procesos.forEach(p => llegadasDeEstaCola.push({ id: p.id, t: p.tlleg }));
        } else {
            ganttData.forEach(b => {
                if (b.colaExec === q - 1 && b.tipo === 'proceso' && !b.esFinal && !b.razon.includes('Retenido')) {
                    llegadasDeEstaCola.push({ id: b.id, t: b.fin });
                }
            });
        }

        let marcasExistentes = new Set();
        bloquesCarril.forEach(b => {
            marcasExistentes.add(b.inicio);
            marcasExistentes.add(b.fin);
        });

        let maxApiladosCola = 0;
        let conteoLlegadas = {};
        llegadasDeEstaCola.forEach(l => {
            conteoLlegadas[l.t] = (conteoLlegadas[l.t] || 0) + 1;
            if (conteoLlegadas[l.t] > maxApiladosCola) maxApiladosCola = conteoLlegadas[l.t];
        });

        let margenInferior = 40 + (maxApiladosCola * 16);
        let nombreCola = algoritmoActual === 'MLQ' ? (q > qArray.length ? 'FCFS' : `Q${q}`) : 'CPU';

        htmlFinal += `
            <div style="display: flex; align-items: flex-end; position: relative; width: max-content; margin-bottom: ${margenInferior}px;">
                <div style="position: absolute; left: -44px; font-family: var(--font-mono); font-weight: 700; color: var(--accent); font-size: 0.85rem; bottom: 0;">${nombreCola}</div>
                <div style="position: absolute; left: 0; right: 0; bottom: 0; height: 1px; background: #CBD5E1; z-index: 0;"></div>
        `;

        if (bloquesCarril.length > 0) {
            htmlFinal += `
                <div style="position: relative; display: flex; flex-direction: column; align-items: center; margin-right: 2px;">
                    <div style="height: 6px; border-left: 1px solid #18181B;"></div>
                    <div style="font-family: var(--font-mono); font-size: 0.74rem; font-weight: 600; margin-top: 2px; color: #18181B;">${bloquesCarril[0].inicio}</div>
                </div>
            `;
        }

        for (let idx = 0; idx < bloquesCarril.length; idx++) {
            let bloque = bloquesCarril[idx];

            if (idx > 0) {
                let bloqueAnterior = bloquesCarril[idx - 1];
                if (bloque.inicio > bloqueAnterior.fin) {
                    let hueco = bloque.inicio - bloqueAnterior.fin;
                    let minWHueco = hueco * 20;
                    htmlFinal += `<div style="flex-grow: ${hueco}; min-width: ${minWHueco}px; background: transparent;"></div>`;
                }
            }

            let label = bloque.tipo === 'proceso' ? bloque.id : '';
            let isCS = bloque.tipo === 'cs';
            let isIdle = bloque.tipo === 'idle';
            let estiloTexto = (bloque.esFinal && bloque.tipo === 'proceso')
                ? 'text-decoration: line-through 2px solid; opacity: 0.6;'
                : '';

            let barraHTML = '';
            if (bloque.tipo === 'proceso') {
                barraHTML = `<div style="background-color: ${bloque.color}; width: 100%; height: 7px; border-radius: 2px; position: relative; z-index: 5;"></div>`;
            } else if (isCS) {
                barraHTML = `<div style="width: 100%; height: 8px; background: repeating-linear-gradient(-45deg, transparent, transparent 3px, #94A3B8 3px, #94A3B8 4px); z-index: 5;"></div>`;
            } else if (isIdle) {
                barraHTML = `<div style="width: 100%; height: 4px; background: transparent; z-index: 5;"></div>`;
            }

            let llegadasHTML = '';
            let llegadasPorTiempo = {};
            let llegadasEnEsteBloque = llegadasDeEstaCola.filter(l => l.t >= bloque.inicio && l.t < bloque.fin);

            llegadasEnEsteBloque.forEach(l => {
                if (!llegadasPorTiempo[l.t]) llegadasPorTiempo[l.t] = [];
                llegadasPorTiempo[l.t].push(l.id);
            });

            for (const [tiempoStr, letras] of Object.entries(llegadasPorTiempo)) {
                let tiempo = parseInt(tiempoStr);
                let porcentaje = ((tiempo - bloque.inicio) / bloque.duracion) * 100;

                let letrasHTML = letras.map(l => `<div style="font-family: var(--font-mono); font-size: 0.78rem; color: #52525B; font-weight: 700; line-height: 1.2;">${l}</div>`).join('');
                let numVisual = marcasExistentes.has(tiempo)
                    ? ''
                    : `<div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); font-family: var(--font-mono); font-size: 0.65rem; color: #52525B; background: #FFFFFF; padding: 0 2px; z-index: 2;">${tiempo}</div>`;

                llegadasHTML += `
                    <div style="position: absolute; left: ${porcentaje}%; top: 100%; display: flex; flex-direction: column; align-items: center; transform: translateX(-50%); z-index: 20; padding-top: 2px;">
                        <div style="position: relative; height: 26px; width: 24px; display: flex; justify-content: center;">
                            <div style="position: absolute; top: 0; bottom: 0; left: 50%; transform: translateX(-50%); border-left: 1.5px dashed #A1A1AA; z-index: 1;"></div>
                            ${numVisual}
                        </div>
                        <div style="display: flex; flex-direction: column; align-items: center;">${letrasHTML}</div>
                    </div>
                `;
            }

            let minW = Math.max(bloque.duracion * 20, 26);

            htmlFinal += `
                <div style="flex-grow: ${bloque.duracion}; min-width: ${minW}px; display: flex; flex-direction: column; justify-content: flex-end; position: relative;">
                    <div style="text-align: center; font-family: var(--font-mono); font-weight: 700; margin-bottom: 5px; color: #18181B; font-size: 0.88rem; ${estiloTexto}">${label}</div>
                    ${barraHTML}
                    ${llegadasHTML}
                    <div style="position: absolute; right: 0; bottom: -20px; display: flex; flex-direction: column; align-items: center; transform: translateX(50%); z-index: 10;">
                        <div style="height: 6px; border-left: 1px solid #18181B;"></div>
                        <div style="font-family: var(--font-mono); font-size: 0.74rem; font-weight: 600; color: #18181B; margin-top: 2px;">${bloque.fin}</div>
                    </div>
                </div>
            `;
        }

        let bloquesDeProceso = bloquesCarril.filter(b => b.tipo === 'proceso');
        let listaColita = bloquesDeProceso.map(b => {
            let esActualDebug = (!esResultadoFinal && pasoActual > 0 && pasosGantt[pasoActual - 1] === b);
            if (b.esFinal) return `<span style="text-decoration: line-through 2px solid; opacity: 0.4;">${b.id}</span>`;
            if (!esResultadoFinal && !esActualDebug) return `<span style="opacity: 0.4;">${b.id}</span>`;
            return `<span>${b.id}</span>`;
        }).join(', ');

        if (bloquesDeProceso.length > 0) {
            htmlFinal += `
                <div style="position: absolute; right: -15px; bottom: 56px; transform: translateX(100%); font-family: var(--font-mono); font-size: 0.82rem; font-weight: 600; color: #71717A; white-space: nowrap;">
                    ${listaColita}
                </div>
            `;
        }

        htmlFinal += `</div>`;
    }

    htmlFinal += `</div>`;
    contenedor.innerHTML = htmlFinal;

    if (contenedor.scrollWidth > contenedor.clientWidth) {
        contenedor.scrollLeft = contenedor.scrollWidth;
    }

    const tbodyStats = document.querySelector('#tabla-estadisticas tbody');
    const consola = document.getElementById('consola-debug');
    const btnRet = document.getElementById('btn-retroceder-paso');
    const btnSig = document.getElementById('btn-siguiente-paso');

    if (!esResultadoFinal) {
        if (pasoActual === 0) {
            if (consola) consola.innerHTML = `> Simulación lista. Presiona "Siguiente Paso" para comenzar.`;
        } else {
            const bloqueActual = pasosGantt[pasoActual - 1];
            const etiqueta = bloqueActual.tipo === 'proceso' ? 'PROC' : (bloqueActual.tipo === 'cs' ? 'CTXT' : 'IDLE');
            if (consola) consola.innerHTML = `> [${bloqueActual.inicio} - ${bloqueActual.fin}] (${etiqueta}) ${bloqueActual.razon}`;
        }

        if (btnRet) btnRet.disabled = pasoActual === 0;

        if (pasoActual === pasosGantt.length) {
            if (consola) consola.innerHTML += `<br>> Simulación completada.`;
            if (btnSig) {
                btnSig.disabled = true;
                btnSig.textContent = 'Finalizado';
            }
            mostrarEstadisticasProcesos(stats, tbodyStats);
        } else {
            if (btnSig) {
                btnSig.disabled = false;
                btnSig.textContent = 'Siguiente Paso';
            }
            if (tbodyStats) tbodyStats.innerHTML = '';
        }
    } else {
        mostrarEstadisticasProcesos(stats, tbodyStats);
    }
}

function mostrarEstadisticasProcesos(stats, tbodyStats) {
    let sumaTret = 0, sumaTesp = 0;
    if (tbodyStats) tbodyStats.innerHTML = '';

    if (stats && stats.length > 0) {
        [...stats].sort((a, b) => a.id.localeCompare(b.id)).forEach(s => {
            sumaTret += s.tret;
            sumaTesp += s.tesp;
            if (tbodyStats) {
                tbodyStats.innerHTML += `<tr><td style="font-weight: 700;">${s.id}</td><td>${s.tret}</td><td>${s.tesp}</td></tr>`;
            }
        });
        document.getElementById('promedio-tret').innerText = (sumaTret / stats.length).toFixed(2);
        document.getElementById('promedio-tesp').innerText = (sumaTesp / stats.length).toFixed(2);
    }
}

// ============================================================================
// 4. MÓDULO 02: COLOCACIÓN DE MEMORIA
// ============================================================================
const inputNumHuecos = document.getElementById('num-huecos');
const inputNumReqs = document.getElementById('num-reqs');
const selectUnidadMemoria = document.getElementById('unidad-memoria');
const selectAlgoritmoMemoria = document.getElementById('algoritmo-memoria');
const toggleDinamicoMemoria = document.getElementById('modo-dinamico-memoria');
const legendReused = document.getElementById('legend-reused');
const tbodyHuecos = document.querySelector('#tabla-huecos tbody');
const tbodyReqs = document.querySelector('#tabla-reqs tbody');
const btnSimularMemoria = document.getElementById('btn-simular-memoria');
const btnsPreset = document.querySelectorAll('#vista-memoria .btn-preset');

function actualizarEtiquetasUnidad() {
    const u = selectUnidadMemoria.value;
    document.getElementById('badge-unidad-huecos').textContent = u;
    document.getElementById('badge-unidad-reqs').textContent = u;
}

selectUnidadMemoria.addEventListener('change', () => {
    actualizarEtiquetasUnidad();
    if (memoriaSimuladaActiva) ejecutarSimulacionMemoria();
});

toggleDinamicoMemoria.addEventListener('change', () => {
    if (legendReused) {
        legendReused.style.display = toggleDinamicoMemoria.checked ? 'inline-flex' : 'none';
    }
    if (memoriaSimuladaActiva) ejecutarSimulacionMemoria();
});

function generarTablaHuecos(valores = null) {
    const n = valores ? valores.length : Math.min(Math.max(parseInt(inputNumHuecos.value) || 0, 0), 20);
    if (valores) inputNumHuecos.value = n;

    const existentes = Array.from(tbodyHuecos.querySelectorAll('.input-hueco')).map(i => i.value);
    tbodyHuecos.innerHTML = '';

    for (let i = 0; i < n; i++) {
        const val = valores ? valores[i] : (existentes[i] !== undefined ? existentes[i] : 100);
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><span class="tag-id">H${i + 1}</span></td>
            <td><input type="number" class="td-input input-hueco" value="${val}" min="1"></td>
        `;
        tbodyHuecos.appendChild(tr);
    }
}

function generarTablaReqs(valores = null) {
    const n = valores ? valores.length : Math.min(Math.max(parseInt(inputNumReqs.value) || 0, 0), 20);
    if (valores) inputNumReqs.value = n;

    const existentes = Array.from(tbodyReqs.querySelectorAll('.input-req')).map(i => i.value);
    tbodyReqs.innerHTML = '';

    for (let i = 0; i < n; i++) {
        const val = valores ? valores[i] : (existentes[i] !== undefined ? existentes[i] : 50);
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><span class="tag-id">S${i + 1}</span></td>
            <td><input type="number" class="td-input input-req" value="${val}" min="1"></td>
        `;
        tbodyReqs.appendChild(tr);
    }
}

inputNumHuecos.addEventListener('input', () => {
    limpiarPresetActivo();
    generarTablaHuecos();
});

inputNumReqs.addEventListener('input', () => {
    limpiarPresetActivo();
    generarTablaReqs();
});

function habilitarNavegacionEnter(tbody, selectorClase, botonFinal) {
    tbody.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const inputs = Array.from(tbody.querySelectorAll(selectorClase));
            const idx = inputs.indexOf(e.target);
            if (idx > -1 && idx + 1 < inputs.length) {
                inputs[idx + 1].focus();
                inputs[idx + 1].select();
            } else {
                botonFinal.focus();
            }
        }
    });
}

habilitarNavegacionEnter(tbodyHuecos, '.input-hueco', btnSimularMemoria);
habilitarNavegacionEnter(tbodyReqs, '.input-req', btnSimularMemoria);

function limpiarPresetActivo() {
    btnsPreset.forEach(b => b.classList.remove('active'));
}

function cargarPresetMemoria(clave) {
    const ej = EJEMPLOS_MEMORIA[clave];
    if (!ej) return;

    btnsPreset.forEach(b => b.classList.toggle('active', b.dataset.preset === clave));
    selectUnidadMemoria.value = ej.unidad;
    actualizarEtiquetasUnidad();
    generarTablaHuecos(ej.huecos);
    generarTablaReqs(ej.requerimientos);
    ejecutarSimulacionMemoria();
}

btnsPreset.forEach(btn => {
    btn.addEventListener('click', () => cargarPresetMemoria(btn.dataset.preset));
});

let memoriaSimuladaActiva = false;
let memResultadosActuales = [];
let memPasoActual = 0;
let memTotalPasos = 0;
let memReqsActuales = [];
let memModoComparativo = true;

function leerEntradasMemoria() {
    const huecos = Array.from(tbodyHuecos.querySelectorAll('.input-hueco')).map(i => parseInt(i.value));
    const reqs = Array.from(tbodyReqs.querySelectorAll('.input-req')).map(i => parseInt(i.value));

    if (huecos.length === 0 || huecos.some(v => isNaN(v) || v <= 0)) {
        alert('Todos los huecos de memoria deben ser números mayores a 0.');
        return null;
    }
    if (reqs.length === 0 || reqs.some(v => isNaN(v) || v <= 0)) {
        alert('Todos los requerimientos/segmentos deben ser números mayores a 0.');
        return null;
    }
    return { huecos, reqs };
}

function ejecutarSimulacionMemoria() {
    const datos = leerEntradasMemoria();
    if (!datos) return;

    const { huecos, reqs } = datos;
    const estrategia = selectAlgoritmoMemoria.value;
    const esDebug = document.getElementById('modo-debug-memoria').checked;
    const esDinamico = toggleDinamicoMemoria.checked;

    if (legendReused) {
        legendReused.style.display = esDinamico ? 'inline-flex' : 'none';
    }

    memReqsActuales = reqs;
    memTotalPasos = reqs.length;
    memoriaSimuladaActiva = true;

    if (estrategia === 'ALL') {
        const comp = simularTodosMemoria(huecos, reqs, esDinamico);
        memResultadosActuales = comp.resultados;
        memModoComparativo = true;
    } else {
        let single;
        if (estrategia === 'FF') single = simularFirstFit(huecos, reqs, esDinamico);
        else if (estrategia === 'NF') single = simularNextFit(huecos, reqs, esDinamico);
        else if (estrategia === 'BF') single = simularBestFit(huecos, reqs, esDinamico);
        else if (estrategia === 'WF') single = simularWorstFit(huecos, reqs, esDinamico);
        single.esOptimo = false;
        memResultadosActuales = [single];
        memModoComparativo = false;
    }

    const controlesDebug = document.getElementById('controles-debug-memoria');
    const consolaDebug = document.getElementById('consola-debug-memoria');

    if (esDebug) {
        controlesDebug.style.display = 'flex';
        consolaDebug.style.display = 'block';
        memPasoActual = 0;
        configurarBotonesDebugMemoria();
        renderizarMemoriaEnPaso(0, false);
    } else {
        controlesDebug.style.display = 'none';
        consolaDebug.style.display = 'none';
        memPasoActual = memTotalPasos;
        renderizarMemoriaEnPaso(memTotalPasos, true);
    }
}

function configurarBotonesDebugMemoria() {
    const btnSig = document.getElementById('btn-mem-siguiente');
    const btnRet = document.getElementById('btn-mem-retroceder');

    const nuevoSig = btnSig.cloneNode(true);
    const nuevoRet = btnRet.cloneNode(true);
    btnSig.parentNode.replaceChild(nuevoSig, btnSig);
    btnRet.parentNode.replaceChild(nuevoRet, btnRet);

    nuevoSig.addEventListener('click', () => {
        if (memPasoActual < memTotalPasos) {
            memPasoActual++;
            renderizarMemoriaEnPaso(memPasoActual, memPasoActual === memTotalPasos);
        }
    });

    nuevoRet.addEventListener('click', () => {
        if (memPasoActual > 0) {
            memPasoActual--;
            renderizarMemoriaEnPaso(memPasoActual, false);
        }
    });
}

function renderizarRibbonReqs(paso, esFinal) {
    const ribbon = document.getElementById('reqs-ribbon');
    const unidad = selectUnidadMemoria.value;
    ribbon.style.display = 'flex';

    const chips = memReqsActuales.map((tam, idx) => {
        const numPaso = idx + 1;
        let cls = 'req-chip';
        if (!esFinal && paso === numPaso) cls += ' req-active';
        else if (paso > numPaso) cls += ' req-done';
        return `<span class="${cls}" title="Segmento S${numPaso}: ${tam} ${unidad}">${tam}</span>`;
    }).join('');

    ribbon.innerHTML = `<span class="reqs-ribbon-label">Requerimientos (${unidad}):</span>${chips}`;
}

function construirBloqueOcupadoHTML(capacidadDisponible, asignaciones, idx, unidad) {
    const asig = asignaciones[idx];
    const sobrante = capacidadDisponible - asig.tamano;
    const tieneSiguiente = idx + 1 < asignaciones.length;

    let html = `
        <div class="seg-used" style="flex: ${asig.tamano} 1 auto;" title="Utilizado (${asig.reqId}): ${asig.tamano} ${unidad}">
            ${asig.tamano}
        </div>
    `;

    if (sobrante > 0) {
        if (!tieneSiguiente) {
            html += `
                <div class="seg-frag" style="flex: ${sobrante} 1 auto;" title="Fragmentación Interna: ${sobrante} ${unidad}">
                    ${sobrante}
                </div>
            `;
        } else {
            const subContenido = construirBloqueOcupadoHTML(sobrante, asignaciones, idx + 1, unidad);
            html += `
                <div class="seg-reused-box" style="flex: ${sobrante} 1 auto;">
                    <div class="seg-reused-cap" title="Espacio sobrante reutilizado: ${sobrante} ${unidad}">
                        ${sobrante}
                    </div>
                    <div class="seg-reused-children">
                        ${subContenido}
                    </div>
                </div>
            `;
        }
    }

    return html;
}

function renderizarMemoriaEnPaso(paso, esFinal) {
    const contenedor = document.getElementById('memoria-container');
    const unidad = selectUnidadMemoria.value;

    contenedor.classList.toggle('single-mode', !memModoComparativo);
    renderizarRibbonReqs(paso, esFinal);

    let html = '';

    memResultadosActuales.forEach(res => {
        const snap = res.historial[paso];
        const mostrarOptimo = esFinal && memModoComparativo && res.esOptimo;

        let filasHTML = '';
        snap.huecos.forEach((h, idx) => {
            const esRecienAsignado = !esFinal && paso > 0 && snap.huecoIndex === idx;
            const esPunteroNF = !esFinal && res.tipo === 'NF' && snap.puntero === idx;

            let contenidoBloque = '';
            if (h.ocupado && h.asignaciones.length > 0) {
                contenidoBloque = construirBloqueOcupadoHTML(h.capacidad, h.asignaciones, 0, unidad);
            } else {
                contenidoBloque = `<div class="seg-free" title="Hueco libre: ${h.capacidad} ${unidad}"></div>`;
            }

            filasHTML += `
                <div class="hole-row">
                    <div class="hole-cap-label ${esPunteroNF ? 'is-pointer' : ''}" title="Capacidad total del hueco ${h.id}: ${h.capacidad} ${unidad}">
                        ${h.capacidad}
                    </div>
                    <div class="hole-block ${esRecienAsignado ? 'just-assigned' : ''}">
                        ${contenidoBloque}
                    </div>
                </div>
            `;
        });

        const m = snap.metricas;
        const noAsigLista = snap.noAsignados.map(x => x.tamano).join(', ');

        html += `
            <article class="algo-column ${mostrarOptimo ? 'is-optimal' : ''}">
                <div class="algo-col-header">
                    <h4 class="algo-col-title">${res.nombre}</h4>
                    ${mostrarOptimo ? '<span class="optimal-pill">Óptimo</span>' : ''}
                </div>

                <div class="holes-stack">
                    ${filasHTML}
                </div>

                <div class="algo-col-footer">
                    <div class="frag-metric-row" title="Suma de sobrantes en huecos ocupados">
                        <span>Frag. Interna =</span>
                        <span class="frag-metric-val ${m.fragInterna > 0 ? 'val-interna' : 'val-zero'}">${m.fragInterna}</span>
                    </div>
                    <div class="frag-metric-row" title="Suma de los huecos libres que no fueron utilizados">
                        <span>Frag. Externa =</span>
                        <span class="frag-metric-val ${m.fragExterna > 0 ? 'val-externa-warn' : 'val-zero'}">${m.fragExterna}</span>
                    </div>
                    ${snap.noAsignados.length > 0 ? `<div class="unassigned-note">No asignados: ${noAsigLista}</div>` : ''}
                </div>
            </article>
        `;
    });

    contenedor.innerHTML = html;

    const consola = document.getElementById('consola-debug-memoria');
    const btnRet = document.getElementById('btn-mem-retroceder');
    const btnSig = document.getElementById('btn-mem-siguiente');

    if (consola && consola.style.display !== 'none') {
        if (paso === 0) {
            consola.innerHTML = `> Paso 0/${memTotalPasos}: Memoria lista. Presiona "Siguiente Paso" para asignar los segmentos.`;
        } else {
            const lineas = memResultadosActuales.map(r => `> ${r.historial[paso].mensaje}`).join('<br>');
            consola.innerHTML = `<strong>Paso ${paso}/${memTotalPasos} (Segmento S${paso}: ${memReqsActuales[paso - 1]} ${unidad})</strong><br>${lineas}`;
        }

        if (btnRet) btnRet.disabled = paso === 0;
        if (btnSig) {
            btnSig.disabled = paso === memTotalPasos;
            btnSig.textContent = paso === memTotalPasos ? 'Finalizado' : 'Siguiente Paso';
        }
    }

    renderizarTablaStatsMemoria(paso, esFinal);
}

function renderizarTablaStatsMemoria(paso, esFinal) {
    const tbody = document.querySelector('#tabla-stats-memoria tbody');
    const veredicto = document.getElementById('veredicto-memoria');
    const unidad = selectUnidadMemoria.value;

    tbody.innerHTML = '';

    memResultadosActuales.forEach(res => {
        const snap = res.historial[paso];
        const m = snap.metricas;
        const badgeOpt = (esFinal && memModoComparativo && res.esOptimo)
            ? '<span class="badge-table-opt">MEJOR</span>'
            : '';
        const noAsigTexto = snap.noAsignados.length > 0
            ? snap.noAsignados.map(x => x.tamano).join(', ')
            : 'Ninguno';

        tbody.innerHTML += `
            <tr>
                <td style="font-family: var(--font-sans); font-weight: 700; text-align: left;">${res.nombre}${badgeOpt}</td>
                <td>${m.asignadosCount}/${memReqsActuales.length}</td>
                <td style="color: ${snap.noAsignados.length > 0 ? '#B91C1C' : '#15803D'};">${noAsigTexto}</td>
                <td style="color: ${m.fragInterna > 0 ? '#DC2626' : '#15803D'}; font-weight: 700;">${m.fragInterna} ${unidad}</td>
                <td style="color: ${m.fragExterna > 0 ? '#B91C1C' : '#15803D'}; font-weight: 700;">${m.fragExterna} ${unidad}</td>
                <td style="font-weight: 700;">${m.totalFragmentacion} ${unidad}</td>
                <td>${m.porcentajeUso.toFixed(1)}%</td>
            </tr>
        `;
    });

    if (esFinal && memModoComparativo && memResultadosActuales.length > 1) {
        const ganadores = memResultadosActuales.filter(r => r.esOptimo);
        const nombres = ganadores.map(g => g.nombre).join(', ');
        const mWin = ganadores[0].metricas;

        veredicto.style.display = 'flex';
        veredicto.innerHTML = `
            <div>
                <strong>Mejor aprovechamiento de memoria:</strong> ${nombres}
                ${ganadores.length > 1 ? '(empate técnico)' : ''}
            </div>
            <div style="font-family: var(--font-mono); font-weight: 700;">
                Frag. Interna: ${mWin.fragInterna} ${unidad} · Frag. Externa: ${mWin.fragExterna} ${unidad} · Total: ${mWin.totalFragmentacion} ${unidad}
            </div>
        `;
    } else {
        veredicto.style.display = 'none';
    }
}

btnSimularMemoria.addEventListener('click', ejecutarSimulacionMemoria);
selectAlgoritmoMemoria.addEventListener('change', () => {
    if (memoriaSimuladaActiva) ejecutarSimulacionMemoria();
});

cargarPresetMemoria('5.1.2');

// ============================================================================
// 5. MÓDULO 03: DIRECCIONAMIENTO (TABLAS EDITABLES DIRECTAS + CTRL+V MASIVO)
// ============================================================================
const selectTecnicaDir = document.getElementById('tecnica-dir');
const dirPresetsGrid = document.getElementById('dir-presets-grid');
const dirTablesSection = document.getElementById('dir-tables-section');
const panelTamPagina = document.getElementById('panel-tam-pagina');
const panelTablaSegs = document.getElementById('panel-tabla-segmentos');
const panelTablaPags = document.getElementById('panel-tabla-paginas');
const panelTablaConsultas = document.getElementById('panel-tabla-consultas');

const inputTamPagina = document.getElementById('dir-tam-pagina');
const tbodyDirSegs = document.querySelector('#dir-tabla-segmentos tbody');
const tbodyDirPags = document.querySelector('#dir-tabla-paginas tbody');
const theadDirConsultas = document.getElementById('dir-thead-consultas');
const tbodyDirConsultas = document.querySelector('#dir-tabla-consultas tbody');
const btnSimularDir = document.getElementById('btn-simular-dir');

const dirStageTitle = document.getElementById('dir-stage-title');
const dirFormulaBar = document.getElementById('dir-formula-bar');
const pasteInputDirs = document.getElementById('paste-input-dirs');

let dirResultadosActuales = [];
let dirPasoActual = 0;
let dirEsDebug = false;
let dirTarjetaSeleccionada = 0;

function flashCard(cardEl) {
    cardEl.classList.remove('just-pasted');
    void cardEl.offsetWidth;
    cardEl.classList.add('just-pasted');
}

function limpiarPresetsDirActivos() {
    dirPresetsGrid.querySelectorAll('.btn-preset-inline').forEach(b => b.classList.remove('active'));
}

function actualizarContadoresTablas() {
    document.getElementById('count-segs').textContent = tbodyDirSegs.querySelectorAll('tr').length;
    document.getElementById('count-pags').textContent = tbodyDirPags.querySelectorAll('tr').length;
    document.getElementById('count-dirs').textContent = tbodyDirConsultas.querySelectorAll('tr').length;
}

function reindexarIncisosConsultas() {
    tbodyDirConsultas.querySelectorAll('tr').forEach((tr, idx) => {
        const inc = tr.querySelector('.sheet-cell-inc');
        if (inc) inc.textContent = `${String.fromCharCode(97 + idx)})`;
    });
    actualizarContadoresTablas();
}

// --- Creación de filas para cada tabla directa ---
function crearFilaSegmento(segmento = '', base = '', longitud = '') {
    const tr = document.createElement('tr');
    tr.innerHTML = `
        <td><input type="number" class="sheet-cell-input dir-seg-id" value="${segmento}" min="0" placeholder="0"></td>
        <td><input type="number" class="sheet-cell-input dir-seg-base" value="${base}" min="0" placeholder="Base"></td>
        <td><input type="number" class="sheet-cell-input dir-seg-long" value="${longitud}" min="1" placeholder="Long"></td>
        <td><button type="button" class="btn-row-del" title="Eliminar fila">&times;</button></td>
    `;
    tr.querySelector('.btn-row-del').addEventListener('click', () => {
        limpiarPresetsDirActivos();
        if (tbodyDirSegs.querySelectorAll('tr').length > 1) {
            tr.remove();
        } else {
            tr.querySelectorAll('input').forEach(i => (i.value = ''));
        }
        actualizarContadoresTablas();
    });
    return tr;
}

function crearFilaPagina(pagina = '', marco = '') {
    const tr = document.createElement('tr');
    tr.innerHTML = `
        <td><input type="number" class="sheet-cell-input dir-pag-id" value="${pagina}" min="0" placeholder="0"></td>
        <td><input type="number" class="sheet-cell-input dir-pag-marco" value="${marco}" min="0" placeholder="Marco"></td>
        <td><button type="button" class="btn-row-del" title="Eliminar fila">&times;</button></td>
    `;
    tr.querySelector('.btn-row-del').addEventListener('click', () => {
        limpiarPresetsDirActivos();
        if (tbodyDirPags.querySelectorAll('tr').length > 1) {
            tr.remove();
        } else {
            tr.querySelectorAll('input').forEach(i => (i.value = ''));
        }
        actualizarContadoresTablas();
    });
    return tr;
}

function crearFilaConsulta(valor1 = '', valor2 = '') {
    const tec = selectTecnicaDir.value;
    const tr = document.createElement('tr');

    if (tec === 'PAG') {
        tr.innerHTML = `
            <td class="sheet-cell-inc">a)</td>
            <td><input type="text" class="sheet-cell-input dir-consulta-val" value="${valor1}" placeholder="ej: 252 o (2, 265)"></td>
            <td><button type="button" class="btn-row-del" title="Eliminar fila">&times;</button></td>
        `;
    } else {
        tr.innerHTML = `
            <td class="sheet-cell-inc">a)</td>
            <td><input type="number" class="sheet-cell-input dir-consulta-seg" value="${valor1}" min="0" placeholder="Seg"></td>
            <td><input type="number" class="sheet-cell-input dir-consulta-desp" value="${valor2}" min="0" placeholder="Desp"></td>
            <td><button type="button" class="btn-row-del" title="Eliminar fila">&times;</button></td>
        `;
    }

    tr.querySelector('.btn-row-del').addEventListener('click', () => {
        limpiarPresetsDirActivos();
        if (tbodyDirConsultas.querySelectorAll('tr').length > 1) {
            tr.remove();
            reindexarIncisosConsultas();
        } else {
            tr.querySelectorAll('input').forEach(i => (i.value = ''));
        }
    });
    return tr;
}

function llenarTablaSegs(filas) {
    tbodyDirSegs.innerHTML = '';
    const lista = filas && filas.length > 0 ? filas : [{ segmento: 0, base: '', longitud: '' }];
    lista.forEach(f => tbodyDirSegs.appendChild(crearFilaSegmento(f.segmento, f.base, f.longitud)));
    actualizarContadoresTablas();
}

function llenarTablaPags(filas) {
    tbodyDirPags.innerHTML = '';
    const lista = filas && filas.length > 0 ? filas : [{ pagina: 0, marco: '' }];
    lista.forEach(f => tbodyDirPags.appendChild(crearFilaPagina(f.pagina, f.marco)));
    actualizarContadoresTablas();
}

function llenarTablaConsultas(direcciones) {
    const tec = selectTecnicaDir.value;
    if (tec === 'PAG') {
        theadDirConsultas.innerHTML = `
            <tr>
                <th class="col-inc">Inc.</th>
                <th>Dir. Lógica (N o (p, d))</th>
                <th class="col-del"></th>
            </tr>
        `;
    } else {
        theadDirConsultas.innerHTML = `
            <tr>
                <th class="col-inc">Inc.</th>
                <th>N° Seg</th>
                <th>Desplazamiento</th>
                <th class="col-del"></th>
            </tr>
        `;
    }

    tbodyDirConsultas.innerHTML = '';
    const lista = direcciones && direcciones.length > 0 ? direcciones : [''];

    lista.forEach(item => {
        if (tec === 'PAG') {
            tbodyDirConsultas.appendChild(crearFilaConsulta(item));
        } else if (typeof item === 'object' && item !== null) {
            tbodyDirConsultas.appendChild(crearFilaConsulta(item.seg, item.desp));
        } else {
            const p = parsearDireccionLogica(item);
            if (p.valido && p.formato === 'par') {
                tbodyDirConsultas.appendChild(crearFilaConsulta(p.a, p.b));
            } else {
                tbodyDirConsultas.appendChild(crearFilaConsulta('', ''));
            }
        }
    });
    reindexarIncisosConsultas();
}

function siguienteIndiceTabla(tbody, selectorId) {
    const vals = Array.from(tbody.querySelectorAll(selectorId))
        .map(i => parseInt(i.value, 10))
        .filter(n => !isNaN(n));
    return vals.length > 0 ? Math.max(...vals) + 1 : 0;
}

// --- Botones + Fila y Limpiar ---
document.getElementById('btn-add-seg').addEventListener('click', () => {
    limpiarPresetsDirActivos();
    const tr = crearFilaSegmento(siguienteIndiceTabla(tbodyDirSegs, '.dir-seg-id'), '', '');
    tbodyDirSegs.appendChild(tr);
    actualizarContadoresTablas();
    tr.querySelector('.dir-seg-base').focus();
});

document.getElementById('btn-clear-seg').addEventListener('click', () => {
    limpiarPresetsDirActivos();
    llenarTablaSegs([{ segmento: 0, base: '', longitud: '' }]);
});

document.getElementById('btn-add-pag').addEventListener('click', () => {
    limpiarPresetsDirActivos();
    const tr = crearFilaPagina(siguienteIndiceTabla(tbodyDirPags, '.dir-pag-id'), '');
    tbodyDirPags.appendChild(tr);
    actualizarContadoresTablas();
    tr.querySelector('.dir-pag-marco').focus();
});

document.getElementById('btn-clear-pag').addEventListener('click', () => {
    limpiarPresetsDirActivos();
    llenarTablaPags([{ pagina: 0, marco: '' }]);
});

document.getElementById('btn-add-dir').addEventListener('click', () => {
    limpiarPresetsDirActivos();
    const tr = crearFilaConsulta('', '');
    tbodyDirConsultas.appendChild(tr);
    reindexarIncisosConsultas();
    const primerInput = tr.querySelector('input');
    if (primerInput) primerInput.focus();
});

document.getElementById('btn-clear-dir').addEventListener('click', () => {
    limpiarPresetsDirActivos();
    llenarTablaConsultas(['']);
});

// --- Navegación tipo hoja de cálculo (Enter agrega fila al final, Flechas arriba/abajo) ---
function habilitarNavegacionHoja(tbody, crearNuevaFilaFn) {
    tbody.addEventListener('input', () => limpiarPresetsDirActivos());

    tbody.addEventListener('keydown', (e) => {
        if (!e.target.classList.contains('sheet-cell-input')) return;
        if (e.key !== 'Enter' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;

        const trActual = e.target.closest('tr');
        const inputsFila = Array.from(trActual.querySelectorAll('.sheet-cell-input'));
        const colIdx = inputsFila.indexOf(e.target);
        const filas = Array.from(tbody.querySelectorAll('tr'));
        const rowIdx = filas.indexOf(trActual);

        if (e.key === 'ArrowUp') {
            if (rowIdx > 0) {
                e.preventDefault();
                const destino = filas[rowIdx - 1].querySelectorAll('.sheet-cell-input')[colIdx];
                if (destino) { destino.focus(); destino.select(); }
            }
        } else if (e.key === 'ArrowDown' || e.key === 'Enter') {
            e.preventDefault();
            if (rowIdx + 1 < filas.length) {
                const destino = filas[rowIdx + 1].querySelectorAll('.sheet-cell-input')[colIdx];
                if (destino) { destino.focus(); destino.select(); }
            } else if (e.key === 'Enter') {
                limpiarPresetsDirActivos();
                const nuevaFila = crearNuevaFilaFn();
                tbody.appendChild(nuevaFila);
                reindexarIncisosConsultas();
                const destino = nuevaFila.querySelectorAll('.sheet-cell-input')[colIdx] || nuevaFila.querySelector('.sheet-cell-input');
                if (destino) { destino.focus(); destino.select(); }
            }
        }
    });
}

habilitarNavegacionHoja(tbodyDirSegs, () => crearFilaSegmento(siguienteIndiceTabla(tbodyDirSegs, '.dir-seg-id'), '', ''));
habilitarNavegacionHoja(tbodyDirPags, () => crearFilaPagina(siguienteIndiceTabla(tbodyDirPags, '.dir-pag-id'), ''));
habilitarNavegacionHoja(tbodyDirConsultas, () => crearFilaConsulta('', ''));

// --- Parsers de pegado masivo (Excel / Word / PDF / texto) ---
function parsearPegadoSegmentos(texto) {
    const filas = [];
    let autoIdx = 0;
    texto.split(/\r?\n/).forEach(linea => {
        const nums = (linea.match(/-?\d+/g) || []).map(n => parseInt(n, 10));
        if (nums.length >= 3) {
            filas.push({ segmento: nums[0], base: nums[1], longitud: nums[2] });
            autoIdx = nums[0] + 1;
        } else if (nums.length === 2) {
            filas.push({ segmento: autoIdx, base: nums[0], longitud: nums[1] });
            autoIdx++;
        }
    });
    return filas;
}

function parsearPegadoPaginas(texto) {
    const lineas = texto.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (lineas.length === 1) {
        const nums = (lineas[0].match(/-?\d+/g) || []).map(n => parseInt(n, 10));
        if (nums.length === 2) return [{ pagina: nums[0], marco: nums[1] }];
        if (nums.length > 2) return nums.map((m, i) => ({ pagina: i, marco: m }));
    }

    const filas = [];
    let autoIdx = 0;
    lineas.forEach(linea => {
        const nums = (linea.match(/-?\d+/g) || []).map(n => parseInt(n, 10));
        if (nums.length >= 2) {
            filas.push({ pagina: nums[0], marco: nums[1] });
            autoIdx = nums[0] + 1;
        } else if (nums.length === 1) {
            filas.push({ pagina: autoIdx, marco: nums[0] });
            autoIdx++;
        }
    });
    return filas;
}

function parsearPegadoDirecciones(texto, tecnica) {
    if (tecnica === 'PAG') {
        const limpio = texto.replace(/(?:^|[\n\r])\s*[a-zA-Z]\)\s*/g, '\n');
        const tokens = limpio.match(/\(\s*-?\d+\s*[,;]\s*-?\d+\s*\)|-?\d+/g) || [];
        return tokens.map(t => {
            const m = t.match(/\(\s*(-?\d+)\s*[,;]\s*(-?\d+)\s*\)/);
            return m ? `(${parseInt(m[1], 10)}, ${parseInt(m[2], 10)})` : String(parseInt(t, 10));
        });
    }

    // SEG o PAGSEG -> pares (seg, desp)
    const pares = [];
    const regexPar = /\(\s*(-?\d+)\s*[,;]\s*(-?\d+)\s*\)/g;
    let m;
    while ((m = regexPar.exec(texto)) !== null) {
        pares.push({ seg: parseInt(m[1], 10), desp: parseInt(m[2], 10) });
    }
    if (pares.length > 0) return pares;

    texto.split(/\r?\n/).forEach(linea => {
        const limpia = linea.replace(/^\s*[a-zA-Z]\)\s*/, '');
        const nums = (limpia.match(/-?\d+/g) || []).map(n => parseInt(n, 10));
        if (nums.length >= 2) {
            pares.push({ seg: nums[0], desp: nums[1] });
        }
    });
    return pares;
}

// Pegado directo Ctrl+V sobre cualquier celda de las tablas
tbodyDirSegs.addEventListener('paste', (e) => {
    const texto = (e.clipboardData || window.clipboardData).getData('text');
    if (!/[\t\n\r,;\s]/.test(texto.trim())) return;
    const filas = parsearPegadoSegmentos(texto);
    if (filas.length > 0) {
        e.preventDefault();
        limpiarPresetsDirActivos();
        llenarTablaSegs(filas);
        flashCard(panelTablaSegs);
    }
});

tbodyDirPags.addEventListener('paste', (e) => {
    const texto = (e.clipboardData || window.clipboardData).getData('text');
    if (!/[\t\n\r,;\s]/.test(texto.trim())) return;
    const filas = parsearPegadoPaginas(texto);
    if (filas.length > 0) {
        e.preventDefault();
        limpiarPresetsDirActivos();
        llenarTablaPags(filas);
        flashCard(panelTablaPags);
    }
});

tbodyDirConsultas.addEventListener('paste', (e) => {
    const texto = (e.clipboardData || window.clipboardData).getData('text');
    const tec = selectTecnicaDir.value;
    const pareceMultiple = /[\t\n\r;]/.test(texto.trim()) ||
        (tec === 'PAG' && texto.includes(',') && !/^\(\s*-?\d+\s*,\s*-?\d+\s*\)$/.test(texto.trim())) ||
        (tec !== 'PAG' && (/\(/.test(texto) || /[\t\s,]/.test(texto.trim())));
    if (!pareceMultiple) return;

    const dirs = parsearPegadoDirecciones(texto, tec);
    if (dirs.length > 0) {
        e.preventDefault();
        limpiarPresetsDirActivos();
        llenarTablaConsultas(dirs);
        flashCard(panelTablaConsultas);
    }
});

// Botones "Pegar" (abren/cierran el cajón inline de pegado)
document.querySelectorAll('[data-toggle-paste]').forEach(btn => {
    btn.addEventListener('click', () => {
        const box = document.getElementById(btn.dataset.togglePaste);
        if (!box) return;
        const visible = box.style.display !== 'none';
        box.style.display = visible ? 'none' : 'flex';
        if (!visible) {
            const ta = box.querySelector('textarea');
            if (ta) ta.focus();
        }
    });
});

document.getElementById('btn-apply-paste-segs').addEventListener('click', () => {
    const ta = document.getElementById('paste-input-segs');
    const filas = parsearPegadoSegmentos(ta.value);
    if (filas.length === 0) return alert('No se detectaron filas válidas (usa formato: Seg Base Longitud).');
    limpiarPresetsDirActivos();
    llenarTablaSegs(filas);
    ta.value = '';
    document.getElementById('paste-box-segs').style.display = 'none';
    flashCard(panelTablaSegs);
});

document.getElementById('btn-apply-paste-pags').addEventListener('click', () => {
    const ta = document.getElementById('paste-input-pags');
    const filas = parsearPegadoPaginas(ta.value);
    if (filas.length === 0) return alert('No se detectaron filas válidas (usa formato: Página Marco).');
    limpiarPresetsDirActivos();
    llenarTablaPags(filas);
    ta.value = '';
    document.getElementById('paste-box-pags').style.display = 'none';
    flashCard(panelTablaPags);
});

document.getElementById('btn-apply-paste-dirs').addEventListener('click', () => {
    const ta = document.getElementById('paste-input-dirs');
    const tec = selectTecnicaDir.value;
    const dirs = parsearPegadoDirecciones(ta.value, tec);
    if (dirs.length === 0) return alert('No se detectaron direcciones válidas.');
    limpiarPresetsDirActivos();
    llenarTablaConsultas(dirs);
    ta.value = '';
    document.getElementById('paste-box-dirs').style.display = 'none';
    flashCard(panelTablaConsultas);
});

// --- Presets y adaptación de la vista según técnica (PAG / SEG / PAGSEG) ---
function renderizarPresetsDir(tecnica, claveActiva = null) {
    const mapa = EJEMPLOS_DIRECCIONAMIENTO[tecnica] || {};
    dirPresetsGrid.innerHTML = '';

    Object.entries(mapa).forEach(([clave, ej]) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `btn-preset-inline ${clave === claveActiva ? 'active' : ''}`;
        btn.dataset.preset = clave;
        btn.innerHTML = `<strong>${ej.nombre}</strong><span>${ej.subtitulo}</span>`;
        btn.addEventListener('click', () => cargarPresetDir(tecnica, clave));
        dirPresetsGrid.appendChild(btn);
    });
}

function actualizarPanelesPorTecnica(tecnica) {
    panelTamPagina.style.display = (tecnica === 'PAG' || tecnica === 'PAGSEG') ? 'inline-flex' : 'none';
    panelTablaSegs.style.display = (tecnica === 'SEG' || tecnica === 'PAGSEG') ? 'flex' : 'none';
    panelTablaPags.style.display = (tecnica === 'PAG' || tecnica === 'PAGSEG') ? 'flex' : 'none';
    dirTablesSection.classList.toggle('cols-3', tecnica === 'PAGSEG');

    if (moduloActivo === 'direccionamiento') {
        subtituloModulo.textContent = SUBTITULOS_DIR[tecnica];
    }

    if (tecnica === 'PAG') {
        dirStageTitle.textContent = '5.2 Traducción por Paginación de Memoria';
        pasteInputDirs.placeholder = 'Pega todas las direcciones juntas, ej: 252, 62, 125, (2, 265)';
        dirFormulaBar.innerHTML = `
            <span class="formula-pill"><strong>#página</strong> = ⌊Dir / TamPág⌋</span>
            <span class="formula-pill"><strong>d</strong> = Dir mod TamPág</span>
            <span class="formula-pill"><strong>Dir. Física</strong> = Marco × TamPág + d</span>
        `;
    } else if (tecnica === 'SEG') {
        dirStageTitle.textContent = '5.3 Traducción por Segmentación de Memoria';
        pasteInputDirs.placeholder = 'Pega pares o columnas, ej: (0, 444), (1, 23), (2, 738) o desde Excel';
        dirFormulaBar.innerHTML = `
            <span class="formula-pill"><strong>Entrada</strong> = (N° segmento, d)</span>
            <span class="formula-pill"><strong>Validación</strong>: d &lt; Longitud</span>
            <span class="formula-pill"><strong>Dir. Física</strong> = Base + d</span>
        `;
    } else {
        dirStageTitle.textContent = '5.4 Traducción por Segmentación Paginada';
        pasteInputDirs.placeholder = 'Pega pares o columnas, ej: (0, 259), (0, 518), (1, 10) o desde Excel';
        dirFormulaBar.innerHTML = `
            <span class="formula-pill"><strong>#pág</strong> = ⌊d / TamPág⌋</span>
            <span class="formula-pill"><strong>d'</strong> = d mod TamPág</span>
            <span class="formula-pill"><strong>Validar</strong>: #pág &lt; Longitud</span>
            <span class="formula-pill"><strong>Pág. Global</strong> = Base + #pág</span>
            <span class="formula-pill"><strong>Dir. Física</strong> = Marco × TamPág + d'</span>
        `;
    }
}

function cargarPresetDir(tecnica, clave) {
    const ej = EJEMPLOS_DIRECCIONAMIENTO[tecnica]?.[clave];
    if (!ej) return;

    actualizarPanelesPorTecnica(tecnica);
    renderizarPresetsDir(tecnica, clave);

    if (ej.tamPagina !== undefined) inputTamPagina.value = ej.tamPagina;
    if (ej.tablaSegmentos) llenarTablaSegs(ej.tablaSegmentos);
    if (ej.tablaPaginas) llenarTablaPags(ej.tablaPaginas);
    llenarTablaConsultas(ej.direcciones);

    ejecutarSimulacionDir();
}

function leerEntradasDir() {
    const tecnica = selectTecnicaDir.value;
    const tamPagina = parseInt(inputTamPagina.value, 10);

    if ((tecnica === 'PAG' || tecnica === 'PAGSEG') && (isNaN(tamPagina) || tamPagina <= 0)) {
        alert('El tamaño de página debe ser un entero mayor a 0.');
        return null;
    }

    const tablaSegmentos = [];
    if (tecnica === 'SEG' || tecnica === 'PAGSEG') {
        const filasSeg = tbodyDirSegs.querySelectorAll('tr');
        for (const tr of filasSeg) {
            const rawId = tr.querySelector('.dir-seg-id').value.trim();
            const rawBase = tr.querySelector('.dir-seg-base').value.trim();
            const rawLong = tr.querySelector('.dir-seg-long').value.trim();
            if (!rawId && !rawBase && !rawLong) continue;

            const segmento = parseInt(rawId, 10);
            const base = parseInt(rawBase, 10);
            const longitud = parseInt(rawLong, 10);
            if (isNaN(segmento) || segmento < 0 || isNaN(base) || base < 0 || isNaN(longitud) || longitud <= 0) {
                alert('Revisa la Tabla de Segmentos (N° Seg ≥ 0, Base ≥ 0 y Longitud > 0).');
                return null;
            }
            tablaSegmentos.push({ segmento, base, longitud });
        }
        if (tablaSegmentos.length === 0) {
            alert('Ingresa al menos una fila en la Tabla de Segmentos.');
            return null;
        }
    }

    const tablaPaginas = [];
    if (tecnica === 'PAG' || tecnica === 'PAGSEG') {
        const filasPag = tbodyDirPags.querySelectorAll('tr');
        for (const tr of filasPag) {
            const rawPag = tr.querySelector('.dir-pag-id').value.trim();
            const rawMarco = tr.querySelector('.dir-pag-marco').value.trim();
            if (!rawPag && !rawMarco) continue;

            const pagina = parseInt(rawPag, 10);
            const marco = parseInt(rawMarco, 10);
            if (isNaN(pagina) || pagina < 0 || isNaN(marco) || marco < 0) {
                alert('Revisa la Tabla de Páginas (Página ≥ 0 y Marco ≥ 0).');
                return null;
            }
            tablaPaginas.push({ pagina, marco });
        }
        if (tablaPaginas.length === 0) {
            alert('Ingresa al menos una fila en la Tabla de Páginas.');
            return null;
        }
    }

    const direcciones = [];
    const filasDir = tbodyDirConsultas.querySelectorAll('tr');
    for (const tr of filasDir) {
        if (tecnica === 'PAG') {
            const val = tr.querySelector('.dir-consulta-val').value.trim();
            if (val) direcciones.push(val);
        } else {
            const seg = tr.querySelector('.dir-consulta-seg').value.trim();
            const desp = tr.querySelector('.dir-consulta-desp').value.trim();
            if (!seg && !desp) continue;
            direcciones.push(`(${seg}, ${desp})`);
        }
    }

    if (direcciones.length === 0) {
        alert('Ingresa al menos una dirección lógica en la tabla.');
        return null;
    }

    return { tecnica, tamPagina, tablaSegmentos, tablaPaginas, direcciones };
}

function ejecutarSimulacionDir() {
    const datos = leerEntradasDir();
    if (!datos) return;

    const { tecnica, tamPagina, tablaSegmentos, tablaPaginas, direcciones } = datos;

    if (tecnica === 'PAG') {
        dirResultadosActuales = simularPaginacion(tamPagina, tablaPaginas, direcciones);
    } else if (tecnica === 'SEG') {
        dirResultadosActuales = simularSegmentacion(tablaSegmentos, direcciones);
    } else {
        dirResultadosActuales = simularSegmentacionPaginada(tamPagina, tablaSegmentos, tablaPaginas, direcciones);
    }

    dirEsDebug = document.getElementById('modo-debug-dir').checked;
    const controlesDebug = document.getElementById('controles-debug-dir');
    const consolaDebug = document.getElementById('consola-debug-dir');

    if (dirEsDebug) {
        controlesDebug.style.display = 'flex';
        consolaDebug.style.display = 'block';
        dirPasoActual = 0;
        dirTarjetaSeleccionada = -1;
        configurarBotonesDebugDir();
        renderizarResultadosDir(0);
    } else {
        controlesDebug.style.display = 'none';
        consolaDebug.style.display = 'none';
        dirPasoActual = dirResultadosActuales.length;
        dirTarjetaSeleccionada = 0;
        renderizarResultadosDir(dirResultadosActuales.length);
    }
}

function configurarBotonesDebugDir() {
    const btnSig = document.getElementById('btn-dir-siguiente');
    const btnRet = document.getElementById('btn-dir-retroceder');

    const nuevoSig = btnSig.cloneNode(true);
    const nuevoRet = btnRet.cloneNode(true);
    btnSig.parentNode.replaceChild(nuevoSig, btnSig);
    btnRet.parentNode.replaceChild(nuevoRet, btnRet);

    nuevoSig.addEventListener('click', () => {
        if (dirPasoActual < dirResultadosActuales.length) {
            dirPasoActual++;
            dirTarjetaSeleccionada = dirPasoActual - 1;
            renderizarResultadosDir(dirPasoActual);
        }
    });

    nuevoRet.addEventListener('click', () => {
        if (dirPasoActual > 0) {
            dirPasoActual--;
            dirTarjetaSeleccionada = dirPasoActual - 1;
            renderizarResultadosDir(dirPasoActual);
        }
    });
}

// Resalta en vivo la fila consultada directamente sobre las tablas editables
function resaltarFilasTablasDir(resultadoActivo, indiceConsulta = -1) {
    tbodyDirSegs.querySelectorAll('tr').forEach(tr => tr.classList.remove('sheet-row-hit-ok', 'sheet-row-hit-err'));
    tbodyDirPags.querySelectorAll('tr').forEach(tr => tr.classList.remove('sheet-row-hit-ok', 'sheet-row-hit-err'));
    tbodyDirConsultas.querySelectorAll('tr').forEach(tr => tr.classList.remove('sheet-row-active'));

    if (!resultadoActivo) return;

    const hitClass = resultadoActivo.exito ? 'sheet-row-hit-ok' : 'sheet-row-hit-err';

    if (resultadoActivo.refSegmento !== null && resultadoActivo.refSegmento !== undefined) {
        tbodyDirSegs.querySelectorAll('tr').forEach(tr => {
            const idVal = parseInt(tr.querySelector('.dir-seg-id').value, 10);
            if (idVal === resultadoActivo.refSegmento) tr.classList.add(hitClass);
        });
    }

    if (resultadoActivo.refPagina !== null && resultadoActivo.refPagina !== undefined) {
        tbodyDirPags.querySelectorAll('tr').forEach(tr => {
            const idVal = parseInt(tr.querySelector('.dir-pag-id').value, 10);
            if (idVal === resultadoActivo.refPagina) tr.classList.add(hitClass);
        });
    }

    if (indiceConsulta >= 0) {
        const filasCons = tbodyDirConsultas.querySelectorAll('tr');
        if (filasCons[indiceConsulta]) filasCons[indiceConsulta].classList.add('sheet-row-active');
    }
}

function construirPipelineHTML(r) {
    if (r.tecnica === 'PAG') {
        const estadoNodo = r.exito ? 'node-ok' : 'node-err';
        return `
            <div class="mmu-pipeline">
                <div class="pipe-node">
                    <small>Dir. Lógica</small>
                    <strong>${r.entrada}</strong>
                </div>
                <span class="pipe-arrow">→</span>
                <div class="pipe-node">
                    <small>(Pág, d)</small>
                    <strong>${r.tuplaLogica}</strong>
                </div>
                <span class="pipe-arrow">→</span>
                <div class="pipe-node ${estadoNodo}">
                    <small>Tabla Páginas</small>
                    <strong>${r.exito ? `Marco ${r.marco}` : r.tipoError}</strong>
                </div>
                ${r.exito ? `
                    <span class="pipe-arrow">→</span>
                    <div class="pipe-node node-ok">
                        <small>Dir. Física</small>
                        <strong>${r.dirFisica}</strong>
                    </div>
                ` : ''}
            </div>
        `;
    }

    if (r.tecnica === 'SEG') {
        const estadoNodo = r.exito ? 'node-ok' : 'node-err';
        let barraLimiteHTML = '';
        if (r.longitud !== null && r.longitud !== undefined) {
            if (r.exito) {
                const restante = r.longitud - r.desplazamiento;
                barraLimiteHTML = `
                    <div class="limit-bar-wrap">
                        <div class="limit-bar" title="Desplazamiento ${r.desplazamiento} dentro del límite ${r.longitud}">
                            <div class="limit-bar-ok" style="flex: ${Math.max(r.desplazamiento, 1)} 1 auto;">${r.desplazamiento}</div>
                            <div class="limit-bar-rem" style="flex: ${Math.max(restante, 1)} 1 auto;">+${restante}</div>
                        </div>
                        <span class="limit-bar-meta">Límite: ${r.longitud}</span>
                    </div>
                `;
            } else {
                const exceso = Math.max(r.desplazamiento - r.longitud, 0);
                barraLimiteHTML = `
                    <div class="limit-bar-wrap">
                        <div class="limit-bar" title="Fuera de límite: ${r.desplazamiento} ≥ ${r.longitud}">
                            <div class="limit-bar-ok" style="flex: ${r.longitud} 1 auto;">${r.longitud}</div>
                            <div class="limit-bar-over" style="flex: ${Math.max(exceso, r.longitud * 0.35)} 1 auto;">${exceso === 0 ? '= Lím' : `+${exceso}`}</div>
                        </div>
                        <span class="limit-bar-meta">${r.desplazamiento} ≥ ${r.longitud}</span>
                    </div>
                `;
            }
        }

        return `
            <div class="mmu-pipeline">
                <div class="pipe-node">
                    <small>(Seg, d)</small>
                    <strong>${r.entrada}</strong>
                </div>
                <span class="pipe-arrow">→</span>
                <div class="pipe-node ${estadoNodo}">
                    <small>Verificación</small>
                    <strong>${r.validacionTexto}</strong>
                </div>
                ${r.exito ? `
                    <span class="pipe-arrow">→</span>
                    <div class="pipe-node">
                        <small>Base + d</small>
                        <strong>${r.formula}</strong>
                    </div>
                    <span class="pipe-arrow">→</span>
                    <div class="pipe-node node-ok">
                        <small>Dir. Física</small>
                        <strong>${r.dirFisica}</strong>
                    </div>
                ` : ''}
            </div>
            ${barraLimiteHTML}
        `;
    }

    const segOk = r.baseSeg !== null && r.pagRelativa < r.longSeg;
    const pagOk = r.exito;

    return `
        <div class="mmu-pipeline">
            <div class="pipe-node">
                <small>(Seg, d)</small>
                <strong>${r.entrada}</strong>
            </div>
            <span class="pipe-arrow">→</span>
            <div class="pipe-node">
                <small>(#pág, d')</small>
                <strong>${r.tuplaIntermedia}</strong>
            </div>
            <span class="pipe-arrow">→</span>
            <div class="pipe-node ${segOk ? 'node-ok' : 'node-err'}">
                <small>Tabla Seg.</small>
                <strong>${segOk ? `Pág. ${r.pagGlobal}` : r.validacionTexto}</strong>
            </div>
            ${segOk ? `
                <span class="pipe-arrow">→</span>
                <div class="pipe-node ${pagOk ? 'node-ok' : 'node-err'}">
                    <small>Tabla Pág.</small>
                    <strong>${pagOk ? `Marco ${r.marco}` : r.tipoError}</strong>
                </div>
            ` : ''}
            ${pagOk ? `
                <span class="pipe-arrow">→</span>
                <div class="pipe-node node-ok">
                    <small>Dir. Física</small>
                    <strong>${r.dirFisica}</strong>
                </div>
            ` : ''}
        </div>
    `;
}

function renderizarResultadosDir(cantidadVisible) {
    const cardsContainer = document.getElementById('dir-cards-container');
    const tbodyResumen = document.querySelector('#tabla-resumen-dir tbody');
    const visibles = dirResultadosActuales.slice(0, cantidadVisible);

    if (visibles.length === 0) {
        cardsContainer.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;"><p>Presiona <strong>Siguiente Paso</strong> para traducir la primera dirección lógica.</p></div>`;
        tbodyResumen.innerHTML = '';
        resaltarFilasTablasDir(null, -1);
    } else {
        cardsContainer.innerHTML = '';
        visibles.forEach((r, idx) => {
            const card = document.createElement('article');
            const esSel = idx === dirTarjetaSeleccionada;
            card.className = `mmu-card ${r.exito ? '' : 'is-error'} ${esSel ? 'is-selected' : ''}`;

            const pillHTML = r.exito
                ? `<span class="mmu-result-pill ok">${r.dirFisica}</span>`
                : `<span class="mmu-result-pill err">${r.tipoError}</span>`;

            const pasosHTML = r.pasos.map(linea => `<div>${linea}</div>`).join('');
            const warnHTML = r.advertenciaOffset
                ? `<div class="mmu-warn-note">Nota: el desplazamiento (${r.desplazamiento}) excede el tamaño de página (${r.tamPagina} B); se calculó directamente según convención del ejercicio.</div>`
                : '';

            card.innerHTML = `
                <div class="mmu-card-top">
                    <div class="mmu-card-left">
                        <span class="inciso-badge">${r.inciso})</span>
                        <span class="mmu-input-val">${r.entrada}</span>
                    </div>
                    ${pillHTML}
                </div>
                ${construirPipelineHTML(r)}
                <div class="mmu-steps">${pasosHTML}</div>
                ${warnHTML}
            `;

            card.addEventListener('click', () => {
                dirTarjetaSeleccionada = idx;
                cardsContainer.querySelectorAll('.mmu-card').forEach((c, cIdx) => {
                    c.classList.toggle('is-selected', cIdx === idx);
                });
                resaltarFilasTablasDir(r, idx);
            });

            cardsContainer.appendChild(card);
        });

        const idxActivo = (dirTarjetaSeleccionada >= 0 && dirTarjetaSeleccionada < visibles.length)
            ? dirTarjetaSeleccionada
            : visibles.length - 1;
        resaltarFilasTablasDir(visibles[idxActivo], idxActivo);

        tbodyResumen.innerHTML = visibles.map(r => {
            const descomp = r.tecnica === 'PAGSEG' ? r.tuplaIntermedia : r.tuplaLogica;
            const calc = r.formula || '—';
            const resCelda = r.exito
                ? `<span style="color: #15803D; font-weight: 700;">${r.dirFisica}</span>`
                : `<span style="color: #DC2626; font-weight: 700;">${r.tipoError}</span>`;

            return `
                <tr>
                    <td style="font-weight: 700;">${r.inciso})</td>
                    <td>${r.entrada}</td>
                    <td>${descomp}</td>
                    <td style="font-family: var(--font-sans); font-size: 0.8rem;">${r.validacionTexto || '—'}</td>
                    <td>${calc}</td>
                    <td>${resCelda}</td>
                </tr>
            `;
        }).join('');
    }

    const consola = document.getElementById('consola-debug-dir');
    const btnRet = document.getElementById('btn-dir-retroceder');
    const btnSig = document.getElementById('btn-dir-siguiente');

    if (consola && consola.style.display !== 'none') {
        if (cantidadVisible === 0) {
            consola.innerHTML = `> Paso 0/${dirResultadosActuales.length}: MMU lista. Presiona "Siguiente Paso" para comenzar.`;
        } else {
            const ult = visibles[visibles.length - 1];
            const estado = ult.exito ? `Dir. Física = ${ult.dirFisica}` : `${ult.tipoError} (${ult.detalleError})`;
            consola.innerHTML = `<strong>Paso ${cantidadVisible}/${dirResultadosActuales.length} — Inciso ${ult.inciso}) ${ult.entrada}</strong><br>> ${estado}`;
        }

        if (btnRet) btnRet.disabled = cantidadVisible === 0;
        if (btnSig) {
            btnSig.disabled = cantidadVisible === dirResultadosActuales.length;
            btnSig.textContent = cantidadVisible === dirResultadosActuales.length ? 'Finalizado' : 'Siguiente Paso';
        }
    }
}

selectTecnicaDir.addEventListener('change', () => {
    const tec = selectTecnicaDir.value;
    const primeraClave = Object.keys(EJEMPLOS_DIRECCIONAMIENTO[tec])[0];
    cargarPresetDir(tec, primeraClave);
});

btnSimularDir.addEventListener('click', ejecutarSimulacionDir);

// Inicializar Módulo 03 con el Ejemplo 5.2.1 (Paginación)
cargarPresetDir('PAG', '5.2.1');


// ============================================================================
// 6. MÓDULO 04: SUSTITUCIÓN DE MEMORIA (FIFO / OPT / LRU / LFU / RELOJ / NUR)
// ============================================================================
const selectAlgoritmoSust = document.getElementById('algoritmo-sust');
const inputSustMarcos = document.getElementById('sust-num-marcos');
const inputSustSecuencia = document.getElementById('sust-secuencia-input');
const panelSustSecuencia = document.getElementById('panel-sust-secuencia');
const panelSustTabla = document.getElementById('panel-sust-tabla');
const tbodySustTabla = document.querySelector('#sust-tabla-tiempos tbody');
const derivedSeqBar = document.getElementById('sust-seq-derivada');
const btnSimularSust = document.getElementById('btn-simular-sust');
const btnsSustPreset = document.querySelectorAll('[data-sust-preset]');
const btnsSustMode = document.querySelectorAll('[data-sust-mode]');

let sustModoEntrada = 'secuencia'; // 'secuencia' | 'tabla'
let sustSimuladoActivo = false;
let sustResultadosActuales = [];
let sustEventosGlobales = []; // Flujo completo (refs + resets manuales)
let sustPasoActual = 0;
let sustTotalPasos = 0;
let sustModoComparativo = true;
let sustModoMicroReloj = false;
let sustMicroTimeline = [];

function limpiarPresetsSustActivos() {
    btnsSustPreset.forEach(b => b.classList.remove('active'));
}

function cambiarModoEntradaSust(modo) {
    sustModoEntrada = modo;
    btnsSustMode.forEach(b => b.classList.toggle('active', b.dataset.sustMode === modo));
    panelSustSecuencia.style.display = modo === 'secuencia' ? 'flex' : 'none';
    panelSustTabla.style.display = modo === 'tabla' ? 'flex' : 'none';
    if (modo === 'tabla') actualizarPreviewSecuenciaTabla();
}

btnsSustMode.forEach(btn => {
    btn.addEventListener('click', () => {
        limpiarPresetsSustActivos();
        cambiarModoEntradaSust(btn.dataset.sustMode);
    });
});

function actualizarContadorSecuencia() {
    const parsed = parsearEventosSustitucion(inputSustSecuencia.value);
    const extraReset = parsed.totalResets > 0 ? ` · ${parsed.totalResets} reset` : '';
    document.getElementById('count-sust-refs').textContent = `${parsed.secuencia.length} ref.${extraReset}`;
}

inputSustSecuencia.addEventListener('input', () => {
    limpiarPresetsSustActivos();
    actualizarContadorSecuencia();
});

inputSustSecuencia.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        ejecutarSimulacionSust();
    }
});

// Botones rápidos para insertar "*" (modificación M=1) y "/" (reset manual R->0)
function insertarEnSecuencia(snippet) {
    const inp = inputSustSecuencia;
    const val = inp.value;
    const start = inp.selectionStart ?? val.length;
    const end = inp.selectionEnd ?? val.length;
    const antes = val.slice(0, start);
    const despues = val.slice(end);

    let textoInsertar = snippet;
    if (snippet === '/') {
        const prefijo = antes.trim().length === 0 || /[,;\s]$/.test(antes) ? '' : ', ';
        const sufijo = despues.trim().length === 0 || /^[,;\s]/.test(despues) ? ', ' : ', ';
        textoInsertar = `${prefijo}/${sufijo}`;
    }

    inp.value = antes + textoInsertar + despues;
    const nuevaPos = antes.length + textoInsertar.length;
    inp.focus();
    inp.setSelectionRange(nuevaPos, nuevaPos);
    limpiarPresetsSustActivos();
    actualizarContadorSecuencia();
}

document.getElementById('btn-insert-mod').addEventListener('click', () => insertarEnSecuencia('*'));
document.getElementById('btn-insert-reset').addEventListener('click', () => insertarEnSecuencia('/'));

document.getElementById('btn-clear-sust-seq').addEventListener('click', () => {
    limpiarPresetsSustActivos();
    inputSustSecuencia.value = '';
    actualizarContadorSecuencia();
    inputSustSecuencia.focus();
});

// --- Tabla editable de tiempos (Ej. 5.5.1) ---
function actualizarContadorSustTabla() {
    document.getElementById('count-sust-tabla').textContent = tbodySustTabla.querySelectorAll('tr').length;
}

function crearFilaSustTabla(pag = '', carga = '', ultima = '', bitR = 0, bitM = 0) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
        <td><input type="number" class="sheet-cell-input sust-t-pag" value="${pag}" min="0" placeholder="0"></td>
        <td><input type="number" class="sheet-cell-input sust-t-carga" value="${carga}" min="0" placeholder="Carga"></td>
        <td><input type="number" class="sheet-cell-input sust-t-ultima" value="${ultima}" min="0" placeholder="Última"></td>
        <td><input type="number" class="sheet-cell-input sust-t-r" value="${bitR}" min="0" max="1" placeholder="0/1"></td>
        <td><input type="number" class="sheet-cell-input sust-t-m" value="${bitM}" min="0" max="1" placeholder="0/1"></td>
        <td><button type="button" class="btn-row-del" title="Eliminar fila">&times;</button></td>
    `;
    tr.querySelector('.btn-row-del').addEventListener('click', () => {
        limpiarPresetsSustActivos();
        if (tbodySustTabla.querySelectorAll('tr').length > 1) {
            tr.remove();
        } else {
            tr.querySelectorAll('input').forEach(i => (i.value = ''));
        }
        actualizarContadorSustTabla();
        actualizarPreviewSecuenciaTabla();
    });
    return tr;
}

function llenarSustTabla(filas) {
    tbodySustTabla.innerHTML = '';
    const lista = filas && filas.length > 0 ? filas : [{ pagina: 0, cargaInicial: '', ultimaRef: '', bitR: 0, bitM: 0 }];
    lista.forEach(f => {
        tbodySustTabla.appendChild(crearFilaSustTabla(f.pagina, f.cargaInicial, f.ultimaRef, f.bitR, f.bitM));
    });
    actualizarContadorSustTabla();
    actualizarPreviewSecuenciaTabla();
}

function leerTablaTiemposSust() {
    const filas = [];
    tbodySustTabla.querySelectorAll('tr').forEach(tr => {
        const rawPag = tr.querySelector('.sust-t-pag').value.trim();
        const rawCarga = tr.querySelector('.sust-t-carga').value.trim();
        const rawUltima = tr.querySelector('.sust-t-ultima').value.trim();
        const rawR = tr.querySelector('.sust-t-r').value.trim();
        const rawM = tr.querySelector('.sust-t-m').value.trim();
        if (!rawPag && !rawCarga && !rawUltima) return;
        filas.push({
            pagina: parseInt(rawPag, 10),
            cargaInicial: parseInt(rawCarga, 10),
            ultimaRef: parseInt(rawUltima, 10),
            bitR: parseInt(rawR, 10) || 0,
            bitM: parseInt(rawM, 10) || 0
        });
    });
    return filas;
}

function actualizarPreviewSecuenciaTabla() {
    const filas = leerTablaTiemposSust().filter(f => !isNaN(f.pagina) && (!isNaN(f.cargaInicial) || !isNaN(f.ultimaRef)));
    const { eventos } = construirSecuenciaDesdeTabla(filas);
    if (eventos.length === 0) {
        derivedSeqBar.innerHTML = `<span>Ingresa tiempos de carga y última referencia para generar la secuencia cronológica.</span>`;
        return;
    }
    const pills = eventos.map(e => `<span class="derived-pill">${e.label}</span>`).join('');
    derivedSeqBar.innerHTML = `<strong>Secuencia cronológica generada (${eventos.length} ref.):</strong> ${pills}`;
}

function parsearPegadoSustTabla(texto) {
    const filas = [];
    let autoIdx = 0;
    texto.split(/\r?\n/).forEach(linea => {
        const nums = (linea.match(/-?\d+/g) || []).map(n => parseInt(n, 10));
        if (nums.length >= 5) {
            filas.push({ pagina: nums[0], cargaInicial: nums[1], ultimaRef: nums[2], bitR: nums[3], bitM: nums[4] });
            autoIdx = nums[0] + 1;
        } else if (nums.length >= 3) {
            filas.push({ pagina: nums[0], cargaInicial: nums[1], ultimaRef: nums[2], bitR: nums[3] || 0, bitM: 0 });
            autoIdx = nums[0] + 1;
        } else if (nums.length === 2) {
            filas.push({ pagina: autoIdx, cargaInicial: nums[0], ultimaRef: nums[1], bitR: 0, bitM: 0 });
            autoIdx++;
        }
    });
    return filas;
}

tbodySustTabla.addEventListener('input', () => {
    limpiarPresetsSustActivos();
    actualizarPreviewSecuenciaTabla();
});

tbodySustTabla.addEventListener('paste', (e) => {
    const texto = (e.clipboardData || window.clipboardData).getData('text');
    if (!/[\t\n\r,;\s]/.test(texto.trim())) return;
    const filas = parsearPegadoSustTabla(texto);
    if (filas.length > 0) {
        e.preventDefault();
        limpiarPresetsSustActivos();
        llenarSustTabla(filas);
        flashCard(panelSustTabla);
    }
});

habilitarNavegacionHoja(tbodySustTabla, () => {
    const nextId = siguienteIndiceTabla(tbodySustTabla, '.sust-t-pag');
    return crearFilaSustTabla(nextId, '', '', 0, 0);
});

document.getElementById('btn-add-sust-row').addEventListener('click', () => {
    limpiarPresetsSustActivos();
    const tr = crearFilaSustTabla(siguienteIndiceTabla(tbodySustTabla, '.sust-t-pag'), '', '', 0, 0);
    tbodySustTabla.appendChild(tr);
    actualizarContadorSustTabla();
    tr.querySelector('.sust-t-carga').focus();
});

document.getElementById('btn-clear-sust-tabla').addEventListener('click', () => {
    limpiarPresetsSustActivos();
    llenarSustTabla([{ pagina: 0, cargaInicial: '', ultimaRef: '', bitR: 0, bitM: 0 }]);
});

document.getElementById('btn-apply-paste-sust').addEventListener('click', () => {
    const ta = document.getElementById('paste-input-sust');
    const filas = parsearPegadoSustTabla(ta.value);
    if (filas.length === 0) return alert('No se detectaron filas válidas (usa formato: Página Carga Última BitR BitM).');
    limpiarPresetsSustActivos();
    llenarSustTabla(filas);
    ta.value = '';
    document.getElementById('paste-box-sust').style.display = 'none';
    flashCard(panelSustTabla);
});

// --- Presets 5.5.1, 5.5.2, 5.5.3, NUR ---
function cargarPresetSust(clave) {
    const ej = EJEMPLOS_SUSTITUCION[clave];
    if (!ej) return;

    btnsSustPreset.forEach(b => b.classList.toggle('active', b.dataset.sustPreset === clave));
    inputSustMarcos.value = ej.marcos;
    cambiarModoEntradaSust(ej.modo);

    if (ej.modo === 'secuencia') {
        inputSustSecuencia.value = ej.secuenciaTexto;
        actualizarContadorSecuencia();
    } else {
        llenarSustTabla(ej.tablaTiempos);
    }
    ejecutarSimulacionSust();
}

btnsSustPreset.forEach(btn => {
    btn.addEventListener('click', () => cargarPresetSust(btn.dataset.sustPreset));
});

// --- Ejecución de Sustitución ---
function leerEntradasSust() {
    const numMarcos = parseInt(inputSustMarcos.value, 10);
    if (isNaN(numMarcos) || numMarcos < 1 || numMarcos > 10) {
        alert('La cantidad de marcos debe estar entre 1 y 10.');
        return null;
    }

    let secuencia = [];
    let eventos = [];

    if (sustModoEntrada === 'secuencia') {
        const parsed = parsearEventosSustitucion(inputSustSecuencia.value);
        secuencia = parsed.secuencia;
        eventos = parsed.eventos;
        if (secuencia.length === 0) {
            alert('Ingresa al menos una referencia de página en la secuencia.');
            return null;
        }
    } else {
        const filas = leerTablaTiemposSust();
        if (filas.length === 0 || filas.some(f => isNaN(f.pagina) || (isNaN(f.cargaInicial) && isNaN(f.ultimaRef)))) {
            alert('Revisa la tabla de tiempos: cada fila debe tener Página y al menos un tiempo válido.');
            return null;
        }
        const derivado = construirSecuenciaDesdeTabla(filas);
        secuencia = derivado.secuencia;
        eventos = derivado.eventos;
    }

    return { numMarcos, secuencia, eventos };
}

function ejecutarSimulacionSust() {
    const datos = leerEntradasSust();
    if (!datos) return;

    const { numMarcos, secuencia, eventos } = datos;
    const algo = selectAlgoritmoSust.value;
    const esDebug = document.getElementById('modo-debug-sust').checked;

    sustSimuladoActivo = true;
    sustModoMicroReloj = false;
    sustMicroTimeline = [];

    if (algo === 'ALL') {
        const comp = simularTodosSustitucion(secuencia, numMarcos, eventos);
        sustResultadosActuales = comp.resultados;
        sustEventosGlobales = eventos;
        sustTotalPasos = eventos.length;
        sustModoComparativo = true;
    } else {
        let single;
        if (algo === 'FIFO') single = simularFIFO(secuencia, numMarcos);
        else if (algo === 'OPT') single = simularOptimo(secuencia, numMarcos);
        else if (algo === 'LRU') single = simularLRU(secuencia, numMarcos);
        else if (algo === 'LFU') single = simularLFU(secuencia, numMarcos);
        else if (algo === 'CLOCK') single = simularReloj(secuencia, numMarcos);
        else if (algo === 'NUR') single = simularNUR(eventos, numMarcos);
        single.esOptimo = false;
        sustResultadosActuales = [single];
        sustEventosGlobales = algo === 'NUR'
            ? eventos
            : secuencia.map(p => ({ tipo: 'ref', pagina: p, modificado: false, label: String(p) }));
        sustModoComparativo = false;

        if (algo === 'CLOCK' && esDebug && single.timelineDetallada) {
            sustModoMicroReloj = true;
            sustMicroTimeline = single.timelineDetallada;
            sustTotalPasos = sustMicroTimeline.length;
        } else {
            sustTotalPasos = single.pasos.length;
        }
    }

    const controlesDebug = document.getElementById('controles-debug-sust');
    const consolaDebug = document.getElementById('consola-debug-sust');
    const btnSaltoRef = document.getElementById('btn-sust-salto-ref');

    if (esDebug) {
        controlesDebug.style.display = 'flex';
        consolaDebug.style.display = 'block';
        if (btnSaltoRef) btnSaltoRef.style.display = sustModoMicroReloj ? 'inline-block' : 'none';
        sustPasoActual = 0;
        configurarBotonesDebugSust();
        renderizarSustEnPaso(0, false);
    } else {
        controlesDebug.style.display = 'none';
        consolaDebug.style.display = 'none';
        if (btnSaltoRef) btnSaltoRef.style.display = 'none';
        sustPasoActual = sustTotalPasos;
        renderizarSustEnPaso(sustTotalPasos, true);
    }
}

function configurarBotonesDebugSust() {
    const btnSig = document.getElementById('btn-sust-siguiente');
    const btnRet = document.getElementById('btn-sust-retroceder');
    const btnSalto = document.getElementById('btn-sust-salto-ref');

    const nuevoSig = btnSig.cloneNode(true);
    const nuevoRet = btnRet.cloneNode(true);
    btnSig.parentNode.replaceChild(nuevoSig, btnSig);
    btnRet.parentNode.replaceChild(nuevoRet, btnRet);

    let nuevoSalto = null;
    if (btnSalto) {
        nuevoSalto = btnSalto.cloneNode(true);
        btnSalto.parentNode.replaceChild(nuevoSalto, btnSalto);
    }

    nuevoSig.addEventListener('click', () => {
        if (sustPasoActual < sustTotalPasos) {
            sustPasoActual++;
            renderizarSustEnPaso(sustPasoActual, sustPasoActual === sustTotalPasos);
        }
    });

    nuevoRet.addEventListener('click', () => {
        if (sustPasoActual > 0) {
            sustPasoActual--;
            renderizarSustEnPaso(sustPasoActual, false);
        }
    });

    if (nuevoSalto) {
        nuevoSalto.addEventListener('click', () => {
            if (!sustModoMicroReloj || sustPasoActual >= sustTotalPasos) return;
            // Avanzar hasta el micro-paso final de la referencia actual (o siguiente si ya estaba al final)
            let idx = sustPasoActual;
            while (idx < sustMicroTimeline.length) {
                const mp = sustMicroTimeline[idx];
                idx++;
                if (mp.esFinalDeRef) break;
            }
            sustPasoActual = idx;
            renderizarSustEnPaso(sustPasoActual, sustPasoActual === sustTotalPasos);
        });
    }
}

function construirDiagramaRelojSVG(celdas, puntero, candidatoSlot, esGrande = false, microEstado = null) {
    const n = celdas.length;
    const size = 220;
    const cx = size / 2;
    const cy = size / 2;
    const radioAnillo = 74;
    const radioNodo = n > 6 ? 19 : 23;

    const anguloPorIndice = (i) => ((2 * Math.PI * i) / n) - Math.PI / 2;

    let nodosSVG = '';
    for (let i = 0; i < n; i++) {
        const ang = anguloPorIndice(i);
        const x = cx + radioAnillo * Math.cos(ang);
        const y = cy + radioAnillo * Math.sin(ang);
        const c = celdas[i];
        const esPuntero = puntero === i;
        const esCand = candidatoSlot === i;
        const esFocoMicro = microEstado && microEstado.slotEnfocado === i;

        let fill = !c ? '#F8F7F4' : (esCand ? '#FEF3C7' : (c.sub === 1 ? '#EFF6FF' : '#FEE2E2'));
        let stroke = esPuntero ? '#1D4ED8' : (esCand ? '#D97706' : '#27272A');
        let strokeW = esPuntero ? 2.6 : 1.5;

        if (esFocoMicro) {
            if (microEstado.accion === 'bajar_bit') {
                fill = '#DBEAFE';
                stroke = '#1D4ED8';
                strokeW = 3;
            } else if (microEstado.accion === 'girar_busqueda' || microEstado.accion === 'avanzar_puntero') {
                fill = '#F5F3FF';
                stroke = '#7C3AED';
                strokeW = 2.6;
            } else if (microEstado.accion === 'reemplazo') {
                fill = '#FEE2E2';
                stroke = '#DC2626';
                strokeW = 3;
            } else if (microEstado.accion === 'hit') {
                fill = '#DCFCE7';
                stroke = '#16A34A';
                strokeW = 3;
            } else if (microEstado.accion === 'carga_libre') {
                fill = '#FEF3C7';
                stroke = '#D97706';
                strokeW = 3;
            }
        }

        const labelPag = c ? c.pagina : '—';
        const bitBadge = c ? `R=${c.sub}` : 'R=0';
        const bitColor = !c ? '#71717A' : (c.sub === 1 ? '#1D4ED8' : '#DC2626');

        const rx = cx + (radioAnillo + radioNodo + 11) * Math.cos(ang);
        const ry = cy + (radioAnillo + radioNodo + 11) * Math.sin(ang);

        nodosSVG += `
            <g>
                <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${radioNodo}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeW}" />
                <text x="${x.toFixed(1)}" y="${(y - 2).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700" fill="${c ? '#18181B' : '#A1A1AA'}">${labelPag}</text>
                <text x="${x.toFixed(1)}" y="${(y + 11).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700" fill="${bitColor}">${bitBadge}</text>
                <text x="${rx.toFixed(1)}" y="${(ry + 3).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700" fill="#71717A">M${i + 1}</text>
            </g>
        `;
    }

    // Arco de giro y rastro fantasma cuando la manecilla cambia de marco
    let giroSVG = '';
    const esAccionGiro = microEstado && microEstado.accion === 'girar_busqueda';
    const esAccionHit = microEstado && microEstado.accion === 'hit';
    const huboMovimiento = microEstado && microEstado.punteroAnterior !== undefined && microEstado.punteroAnterior >= 0 && microEstado.punteroAnterior !== puntero;

    if ((esAccionGiro || esAccionHit) && huboMovimiento && puntero >= 0) {
        const i1 = microEstado.punteroAnterior;
        const i2 = puntero;
        const ang1 = anguloPorIndice(i1);
        const ang2 = anguloPorIndice(i2);
        const lenGhost = radioAnillo - radioNodo - 7;
        const gx = cx + lenGhost * Math.cos(ang1);
        const gy = cy + lenGhost * Math.sin(ang1);

        const rArc = Math.max(22, radioAnillo - radioNodo - 16);
        const ax1 = cx + rArc * Math.cos(ang1);
        const ay1 = cy + rArc * Math.sin(ang1);
        const ax2 = cx + rArc * Math.cos(ang2);
        const ay2 = cy + rArc * Math.sin(ang2);
        const deltaSteps = (i2 - i1 + n) % n;
        const largeArc = deltaSteps / n > 0.5 ? 1 : 0;
        const colorArco = esAccionHit ? '#16A34A' : '#7C3AED';

        giroSVG = `
            <line x1="${cx}" y1="${cy}" x2="${gx.toFixed(1)}" y2="${gy.toFixed(1)}" stroke="#CBD5E1" stroke-width="2" stroke-dasharray="3 3" stroke-linecap="round" />
            <path d="M ${ax1.toFixed(1)} ${ay1.toFixed(1)} A ${rArc} ${rArc} 0 ${largeArc} 1 ${ax2.toFixed(1)} ${ay2.toFixed(1)}" fill="none" stroke="${colorArco}" stroke-width="2" stroke-dasharray="4 3" />
        `;
    }

    let flechaSVG = '';
    if (puntero !== null && puntero !== undefined && puntero >= 0 && puntero < n) {
        const angP = anguloPorIndice(puntero);
        const lenFlecha = radioAnillo - radioNodo - 7;
        const fx = cx + lenFlecha * Math.cos(angP);
        const fy = cy + lenFlecha * Math.sin(angP);
        const deg = (angP * 180) / Math.PI + 90;
        let colorFlecha = '#1D4ED8';
        if (esAccionGiro) colorFlecha = '#7C3AED';
        else if (esAccionHit) colorFlecha = '#16A34A';
        else if (microEstado && microEstado.accion === 'reemplazo') colorFlecha = '#DC2626';
        else if (microEstado && microEstado.accion === 'carga_libre') colorFlecha = '#D97706';

        flechaSVG = `
            ${giroSVG}
            <line x1="${cx}" y1="${cy}" x2="${fx.toFixed(1)}" y2="${fy.toFixed(1)}" stroke="${colorFlecha}" stroke-width="2.5" stroke-linecap="round" />
            <polygon points="0,-6 -4.5,4 4.5,4" fill="${colorFlecha}" transform="translate(${fx.toFixed(1)}, ${fy.toFixed(1)}) rotate(${deg.toFixed(1)})" />
            <circle cx="${cx}" cy="${cy}" r="4.5" fill="#18181B" />
        `;
    } else {
        flechaSVG = `<circle cx="${cx}" cy="${cy}" r="4" fill="#A1A1AA" />`;
    }

    let badgeMicroHTML = puntero >= 0
        ? `<span class="clock-action-pill act-idle">Último cambio: M${puntero + 1}</span>`
        : `<span class="clock-action-pill act-idle">Marcos vacíos (R = 0)</span>`;
    if (microEstado) {
        const mapaAcc = {
            bajar_bit: { cls: 'act-scan', txt: `M${microEstado.slotEnfocado + 1}: R 1 → 0` },
            girar_busqueda: { cls: 'act-rot', txt: `Gira M${microEstado.punteroAnterior + 1} → M${microEstado.puntero + 1}` },
            reemplazo: { cls: 'act-rep', txt: `Reemplaza M${microEstado.slotEnfocado + 1}: ${microEstado.victima} → ${microEstado.pagina}` },
            hit: { cls: 'act-hit', txt: `Hit M${microEstado.slotEnfocado + 1} · R = 1` },
            carga_libre: { cls: 'act-load', txt: `Carga M${microEstado.slotEnfocado + 1} · R 0 → 1` }
        };
        const info = mapaAcc[microEstado.accion];
        if (info) {
            badgeMicroHTML = `<span class="clock-action-pill ${info.cls}">${info.txt}</span>`;
        }
    }

    const textoPie = puntero !== null && puntero !== undefined && puntero >= 0
        ? `Manecilla → M${puntero + 1}${celdas[puntero] ? ` (Pág. ${celdas[puntero].pagina}, R=${celdas[puntero].sub})` : ' (vacío, R=0)'}`
        : 'En espera de la primera carga';

    return `
        <div class="clock-diagram-box ${esGrande ? 'clock-large' : ''}">
            <span class="clock-diagram-title">Estado del Reloj</span>
            <div class="clock-action-slot">${badgeMicroHTML}</div>
            <svg class="clock-svg" viewBox="0 0 ${size} ${size}" aria-label="Diagrama circular del algoritmo Reloj">
                <circle cx="${cx}" cy="${cy}" r="${radioAnillo}" fill="none" stroke="#DCD9D0" stroke-width="1.5" stroke-dasharray="4 4" />
                ${flechaSVG}
                ${nodosSVG}
            </svg>
            <div class="clock-caption">${textoPie}</div>
        </div>
    `;
}

function construirCuadroClasesNUR() {
    return `
        <div class="nur-classes-box">
            <div class="nur-classes-title">Prioridad de Salida NUR</div>
            <table class="nur-classes-table">
                <thead>
                    <tr><th>Clase</th><th>R</th><th>M</th></tr>
                </thead>
                <tbody>
                    <tr><td><span class="nur-class-tag c0">1° (C0)</span></td><td>0</td><td>0</td></tr>
                    <tr><td><span class="nur-class-tag c1">2° (C1)</span></td><td>0</td><td>1</td></tr>
                    <tr><td><span class="nur-class-tag c2">3° (C2)</span></td><td>1</td><td>0</td></tr>
                    <tr><td><span class="nur-class-tag c3">4° (C3)</span></td><td>1</td><td>1</td></tr>
                </tbody>
            </table>
            <div class="nur-classes-note">Empate en misma clase: sale la página más antigua (FIFO).</div>
        </div>
    `;
}

const DESCRIPCION_ALGO_SUST = {
    FIFO: 'Primero en entrar, primero en salir',
    OPT: 'Reemplaza la página de uso futuro más lejano',
    LRU: 'Orden de pila: arriba más reciente, abajo candidata a salir',
    LFU: 'Subíndice = frecuencia de uso (desempate FIFO)',
    CLOCK: 'Manecilla queda en el último cambio · Flecha izquierda sincronizada · Bits R en el reloj circular',
    NUR: 'Formato Pág | R | M · Rojo = reset R→0 · (*) fuerza M=1'
};

/**
 * Calcula cuántas columnas visibles le corresponden a cada algoritmo en el paso global `pasoGlobal`.
 */
function columnasVisiblesParaAlgo(res, pasoGlobal) {
    if (sustModoMicroReloj && res.codigo === 'CLOCK') {
        if (pasoGlobal === 0) return 0;
        const mp = sustMicroTimeline[pasoGlobal - 1];
        return mp ? mp.colIndex + 1 : res.pasos.length;
    }
    if (res.esNUR) {
        return Math.min(pasoGlobal, res.pasos.length);
    }
    let refsHastaAhora = 0;
    for (let i = 0; i < Math.min(pasoGlobal, sustEventosGlobales.length); i++) {
        if (sustEventosGlobales[i].tipo === 'ref') refsHastaAhora++;
    }
    return Math.min(refsHastaAhora, res.pasos.length);
}

function renderizarSustEnPaso(pasoGlobal, esFinal) {
    const contenedor = document.getElementById('sust-results-container');
    const microActivo = (sustModoMicroReloj && pasoGlobal > 0)
        ? sustMicroTimeline[pasoGlobal - 1]
        : null;

    // Preservar posición de scroll horizontal y vertical para evitar saltos visuales
    const scrollYPrev = window.scrollY;
    const prevScrolls = Array.from(contenedor.querySelectorAll('.sust-matrix-scroll')).map(el => el.scrollLeft);

    let html = '';

    sustResultadosActuales.forEach(res => {
        const esClock = res.codigo === 'CLOCK';
        const esMicroEstaCard = Boolean(microActivo && esClock);
        const pasoVisible = columnasVisiblesParaAlgo(res, pasoGlobal);
        const pasosCompletos = esMicroEstaCard && !microActivo.esFinalDeRef
            ? res.pasos.slice(0, Math.max(0, pasoVisible - 1))
            : res.pasos.slice(0, pasoVisible);

        const pasosRefMostrados = pasosCompletos.filter(p => !p.esReset);
        let fallosParciales = pasosRefMostrados.filter(p => p.esFallo).length;
        let aciertosParciales = pasosRefMostrados.length - fallosParciales;
        if (esMicroEstaCard && !microActivo.esFinalDeRef) {
            if (microActivo.esFallo) fallosParciales += 1;
            else aciertosParciales += 1;
        }

        const ultimoSnap = esMicroEstaCard
            ? microActivo
            : (pasoVisible > 0 ? res.pasos[pasoVisible - 1] : null);

        // Posición actual de la manecilla del reloj (se queda en el último cambio/acceso)
        const ptrRelojActual = esClock ? (ultimoSnap ? ultimoSnap.puntero : -1) : -1;

        let claseTonoManecilla = 'is-hand-active';
        if (esMicroEstaCard && microActivo) {
            if (microActivo.accion === 'girar_busqueda') {
                claseTonoManecilla = 'is-hand-rot';
            } else if (microActivo.accion === 'bajar_bit') {
                claseTonoManecilla = 'is-hand-scan';
            } else if (microActivo.accion === 'reemplazo') {
                claseTonoManecilla = 'is-hand-rep';
            } else if (microActivo.accion === 'carga_libre') {
                claseTonoManecilla = 'is-hand-load';
            } else if (microActivo.accion === 'hit') {
                claseTonoManecilla = 'is-hand-hit';
            }
        }

        const candidatoTxt = ultimoSnap && ultimoSnap.siguienteCandidato !== null
            ? `Pág. ${ultimoSnap.siguienteCandidato}`
            : (esMicroEstaCard && !microActivo.esFinalDeRef ? 'Buscando R=0...' : '—');
        const mostrarOptimo = esFinal && sustModoComparativo && res.esOptimo;

        const totalCols = res.pasos.length;

        // Encabezado de columnas
        const headersCols = res.pasos.map((st, idx) => {
            const esActual = !esFinal && idx === pasoVisible - 1;
            if (res.esNUR) {
                const cls = st.esReset
                    ? `nur-col-reset ${esActual ? 'pr-col-current' : ''}`
                    : (esActual ? 'pr-col-current' : '');
                return `
                    <th class="${cls}">
                        <div class="nur-head-ref">
                            <span>${st.headerLabel}</span>
                            <span class="nur-head-sub">P · R · M</span>
                        </div>
                    </th>
                `;
            }
            const cls = esActual ? 'pr-col-current' : '';
            return `<th class="${cls}">${st.headerLabel}</th>`;
        }).join('');

        // Filas de marcos
        let filasMarcosHTML = '';
        for (let m = 0; m < res.numMarcos; m++) {
            const labelFila = res.esPila
                ? (m === 0 ? 'MRU' : (m === res.numMarcos - 1 ? 'LRU' : `P${m + 1}`))
                : `M${m + 1}`;

            let celdasFila = '';
            for (let col = 0; col < totalCols; col++) {
                if (col >= pasoVisible) {
                    celdasFila += `<td></td>`;
                    continue;
                }

                const esColumnaMicroActual = esMicroEstaCard && col === microActivo.colIndex;
                const step = res.pasos[col];
                const celdasCol = esColumnaMicroActual ? microActivo.celdas : step.celdas;
                const candSlotCol = esColumnaMicroActual ? microActivo.candidatoSlot : step.candidatoSlot;
                const cell = celdasCol[m];
                const esUltimaCol = col === pasoVisible - 1;
                const esCandidato = esUltimaCol && candSlotCol === m;

                let tdCls = '';
                if (esColumnaMicroActual && microActivo.slotEnfocado === m) {
                    if (microActivo.accion === 'bajar_bit') {
                        tdCls = 'cell-clock-scan';
                    } else if (microActivo.accion === 'girar_busqueda' || microActivo.accion === 'avanzar_puntero') {
                        tdCls = esCandidato ? 'cell-candidate' : 'cell-clock-rotate';
                    } else if (microActivo.accion === 'reemplazo' || microActivo.accion === 'carga_libre') {
                        tdCls = 'cell-fault-new';
                    } else if (microActivo.accion === 'hit') {
                        tdCls = 'cell-hit';
                    }
                } else if (step.esReset) {
                    tdCls = esCandidato ? 'cell-reset-r cell-candidate' : 'cell-reset-r';
                } else if (esCandidato) {
                    tdCls = 'cell-candidate';
                } else if (!esColumnaMicroActual && step.slotModificado === m) {
                    tdCls = step.esFallo ? 'cell-fault-new' : 'cell-hit';
                }

                if (!cell) {
                    celdasFila += `<td class="${step.esReset ? 'cell-reset-r' : ''}"></td>`;
                } else if (res.esNUR) {
                    celdasFila += `
                        <td class="${tdCls}">
                            <div class="nur-cell-grid">
                                <span class="nur-p">${cell.pagina}</span>
                                <span class="nur-r ${cell.bitR === 0 ? 'bit-zero' : ''}">${cell.bitR}</span>
                                <span class="nur-m ${cell.bitM === 0 ? 'bit-zero' : ''}">${cell.bitM}</span>
                            </div>
                        </td>
                    `;
                } else if (esClock) {
                    // En Reloj: solo número de página limpio (los bits R se muestran en el reloj circular)
                    celdasFila += `<td class="${tdCls}"><span class="pr-cell-val">${cell.pagina}</span></td>`;
                } else {
                    const subHTML = cell.sub !== undefined
                        ? `<sub class="pr-cell-sub">${cell.sub}</sub>`
                        : '';
                    celdasFila += `<td class="${tdCls}"><span class="pr-cell-val">${cell.pagina}</span>${subHTML}</td>`;
                }
            }

            if (esClock) {
                const esFilaManecilla = ptrRelojActual === m;
                const thCls = esFilaManecilla
                    ? `pr-row-label pr-row-clock clock-hand-row ${claseTonoManecilla}`
                    : 'pr-row-label pr-row-clock';
                const flechaSVG = esFilaManecilla
                    ? `<svg class="clock-row-arrow-svg" viewBox="0 0 18 14" aria-hidden="true"><path d="M1 7H15M10 2L16 7L10 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
                    : '';
                filasMarcosHTML += `
                    <tr>
                        <th class="${thCls}" title="${esFilaManecilla ? `Manecilla apuntando a ${labelFila}` : labelFila}">
                            <span class="clock-row-wrap">
                                <span class="clock-row-arrow">${flechaSVG}</span>
                                <span class="clock-row-name">${labelFila}</span>
                            </span>
                        </th>
                        ${celdasFila}
                    </tr>
                `;
            } else {
                filasMarcosHTML += `<tr><th class="pr-row-label">${labelFila}</th>${celdasFila}</tr>`;
            }
        }

        // Fila inferior de fallos (X / ✓ / R→0 / girando)
        const clsRowLabelExt = esClock ? 'pr-row-label pr-row-clock' : 'pr-row-label';
        let filaFootHTML = `<th class="${clsRowLabelExt}">Fallo</th>`;
        for (let col = 0; col < totalCols; col++) {
            if (col >= pasoVisible) {
                filaFootHTML += `<td></td>`;
            } else if (esMicroEstaCard && col === microActivo.colIndex && !microActivo.esFinalDeRef) {
                if (microActivo.accion === 'hit') {
                    filaFootHTML += `<td class="foot-hit" title="Acierto (Hit) — pendiente girar manecilla">✓</td>`;
                } else if (microActivo.accion === 'reemplazo' || microActivo.accion === 'carga_libre') {
                    filaFootHTML += `<td class="foot-fault" title="Fallo aplicado — pendiente girar manecilla">X</td>`;
                } else {
                    filaFootHTML += `<td class="foot-scanning" title="Evaluando/girando manecilla en busca de R = 0">↻</td>`;
                }
            } else {
                const st = res.pasos[col];
                if (st.esReset) {
                    filaFootHTML += `<td class="foot-reset" title="Interrupción de reloj: R → 0">R→0</td>`;
                } else if (st.esFallo) {
                    filaFootHTML += `<td class="foot-fault" title="Fallo de página">X</td>`;
                } else {
                    filaFootHTML += `<td class="foot-hit" title="Acierto (Hit)">✓</td>`;
                }
            }
        }

        // Panel lateral visual (Reloj SVG para CLOCK, Cuadro de Clases para NUR)
        let panelLateralHTML = '';
        if (esClock) {
            const celdasReloj = ultimoSnap ? ultimoSnap.celdas : Array(res.numMarcos).fill(null);
            const ptrReloj = ptrRelojActual;
            const candReloj = ultimoSnap ? ultimoSnap.candidatoSlot : -1;
            panelLateralHTML = construirDiagramaRelojSVG(
                celdasReloj,
                ptrReloj,
                candReloj,
                !sustModoComparativo,
                esMicroEstaCard ? microActivo : null
            );
        } else if (res.esNUR) {
            panelLateralHTML = construirCuadroClasesNUR();
        }

        html += `
            <article class="sust-card ${mostrarOptimo ? 'is-optimal' : ''}">
                <div class="sust-card-header">
                    <div class="sust-card-title-group">
                        <span class="sust-code-badge">${esClock ? 'REL' : res.codigo}</span>
                        <div>
                            <h4 class="sust-card-title">${res.nombre}</h4>
                            <span class="sust-card-sub">${DESCRIPCION_ALGO_SUST[res.codigo] || ''}</span>
                        </div>
                        ${mostrarOptimo ? '<span class="optimal-pill">Menor Fallos</span>' : ''}
                    </div>
                    <div class="sust-kpi-strip">
                        <span class="kpi-chip kpi-fault">Fallos: ${fallosParciales}</span>
                        <span class="kpi-chip kpi-hit">Aciertos: ${aciertosParciales}</span>
                        <span class="kpi-chip kpi-cand">Candidato: ${candidatoTxt}</span>
                    </div>
                </div>

                <div class="sust-card-body">
                    <div class="sust-matrix-scroll">
                        <table class="pr-matrix ${res.esNUR ? 'pr-matrix-nur' : ''} ${esClock ? 'pr-matrix-clock' : ''}">
                            <thead>
                                <tr>
                                    <th class="${clsRowLabelExt}">Ref.</th>
                                    ${headersCols}
                                </tr>
                            </thead>
                            <tbody>
                                ${filasMarcosHTML}
                            </tbody>
                            <tfoot>
                                <tr>${filaFootHTML}</tr>
                            </tfoot>
                        </table>
                    </div>
                    ${panelLateralHTML}
                </div>
            </article>
        `;
    });

    contenedor.innerHTML = html;

    // Restaurar scroll horizontal y solo moverlo si la columna actual quedó fuera de vista
    contenedor.querySelectorAll('.sust-matrix-scroll').forEach((el, idx) => {
        if (prevScrolls[idx] !== undefined) {
            el.scrollLeft = prevScrolls[idx];
        }
        if (!esFinal && pasoGlobal > 0) {
            const thActual = el.querySelector('.pr-col-current');
            if (thActual) {
                const colLeft = thActual.offsetLeft;
                const colRight = colLeft + thActual.offsetWidth;
                const stickyPad = 84;
                const viewLeft = el.scrollLeft + stickyPad;
                const viewRight = el.scrollLeft + el.clientWidth - 24;
                if (colRight > viewRight) {
                    el.scrollLeft = colRight - el.clientWidth + 48;
                } else if (colLeft < viewLeft) {
                    el.scrollLeft = Math.max(0, colLeft - stickyPad - 16);
                }
            }
        }
    });

    const consola = document.getElementById('consola-debug-sust');
    const btnRet = document.getElementById('btn-sust-retroceder');
    const btnSig = document.getElementById('btn-sust-siguiente');
    const btnSalto = document.getElementById('btn-sust-salto-ref');

    if (consola && consola.style.display !== 'none') {
        consola.classList.toggle('is-micro-console', sustModoMicroReloj);

        if (sustModoMicroReloj) {
            const totalRefs = sustResultadosActuales[0].secuencia.length;
            if (pasoGlobal === 0) {
                consola.innerHTML = `
                    <div class="console-micro-header">
                        <strong>Debug Detallado de Reloj</strong>
                        <span class="console-micro-counter">0/${sustTotalPasos} micro-pasos · ${totalRefs} ref.</span>
                    </div>
                    <div class="console-micro-list">
                        <div class="console-micro-item is-active-micro">▸ Marcos vacíos (R = 0). La manecilla se ubicará en cada último cambio. Presiona "Siguiente Micro-paso".</div>
                    </div>
                `;
            } else {
                const mp = microActivo;
                const pasoRefObj = sustResultadosActuales[0].pasos[mp.colIndex];
                const microHistorialRef = pasoRefObj.microPasos.slice(0, mp.microEnRef);

                const listaHtml = microHistorialRef.map((item, i) => {
                    const activo = i === microHistorialRef.length - 1;
                    return `<div class="console-micro-item ${activo ? 'is-active-micro' : ''}">${activo ? '▸' : '·'} [${item.microEnRef}/${item.totalMicroEnRef}] ${item.mensaje}</div>`;
                }).join('');

                consola.innerHTML = `
                    <div class="console-micro-header">
                        <strong>Ref. ${mp.refIndex}/${totalRefs} (Pág. ${mp.pagina}) · Micro-paso ${mp.microEnRef}/${mp.totalMicroEnRef}</strong>
                        <span class="console-micro-counter">Global ${pasoGlobal}/${sustTotalPasos}</span>
                    </div>
                    <div class="console-micro-list">${listaHtml}</div>
                `;

                const listEl = consola.querySelector('.console-micro-list');
                if (listEl) listEl.scrollTop = listEl.scrollHeight;
            }
        } else if (pasoGlobal === 0) {
            const notaReloj = sustModoComparativo
                ? ' <span style="color: var(--ink-muted); font-weight: 500;">(Tip: selecciona solo "Reloj" arriba para ver cada cambio R 1→0 y giro de manecilla por separado.)</span>'
                : '';
            consola.innerHTML = `> Paso 0/${sustTotalPasos}: Marcos vacíos listos. Presiona "Siguiente Paso" para iniciar.${notaReloj}`;
        } else {
            const evActual = sustEventosGlobales[pasoGlobal - 1];
            if (evActual.tipo === 'reset') {
                const nurRes = sustResultadosActuales.find(r => r.esNUR);
                const nurMsg = nurRes ? nurRes.pasos[pasoGlobal - 1].razon : '';
                const extra = sustModoComparativo ? '<br>> (FIFO, Óptimo, LRU, LFU y Reloj ignoran el reset manual de R)' : '';
                consola.innerHTML = `<strong>Paso ${pasoGlobal}/${sustTotalPasos} — Interrupción de Reloj (Reset R → 0)</strong><br>> <strong>[NUR]</strong> ${nurMsg}${extra}`;
            } else {
                const lineas = sustResultadosActuales.map(r => {
                    const colIdx = columnasVisiblesParaAlgo(r, pasoGlobal) - 1;
                    const st = r.pasos[colIdx];
                    return `> <strong>[${r.nombre}]</strong> ${st.razon}`;
                }).join('<br>');
                consola.innerHTML = `<strong>Paso ${pasoGlobal}/${sustTotalPasos} — Referencia a Página ${evActual.label}</strong><br>${lineas}`;
            }
        }

        if (btnRet) btnRet.disabled = pasoGlobal === 0;
        if (btnSig) {
            btnSig.disabled = pasoGlobal === sustTotalPasos;
            btnSig.textContent = pasoGlobal === sustTotalPasos
                ? 'Finalizado'
                : (sustModoMicroReloj ? 'Siguiente Micro-paso' : 'Siguiente Paso');
        }
        if (btnSalto) btnSalto.disabled = pasoGlobal === sustTotalPasos;
    }

    renderizarTablaStatsSust(pasoGlobal, esFinal);

    // Mantener estable la posición vertical de la ventana
    if (window.scrollY !== scrollYPrev) {
        window.scrollTo({ top: scrollYPrev, behavior: 'instant' });
    }
}

function renderizarTablaStatsSust(pasoGlobal, esFinal) {
    const tbody = document.querySelector('#tabla-stats-sust tbody');
    const veredicto = document.getElementById('veredicto-sust');
    tbody.innerHTML = '';

    const microActivo = (sustModoMicroReloj && pasoGlobal > 0)
        ? sustMicroTimeline[pasoGlobal - 1]
        : null;

    sustResultadosActuales.forEach(res => {
        const esMicroEsta = Boolean(microActivo && res.codigo === 'CLOCK');
        const colCount = columnasVisiblesParaAlgo(res, pasoGlobal);
        const subPasos = esMicroEsta && !microActivo.esFinalDeRef
            ? res.pasos.slice(0, Math.max(0, colCount - 1))
            : res.pasos.slice(0, colCount);
        const subRefs = subPasos.filter(p => !p.esReset);
        let fallos = subRefs.filter(p => p.esFallo).length;
        let aciertos = subRefs.length - fallos;
        let totalEval = subRefs.length;
        if (esMicroEsta && !microActivo.esFinalDeRef) {
            if (microActivo.esFallo) fallos += 1;
            else aciertos += 1;
            totalEval += 1;
        }

        const tasaF = totalEval > 0 ? (fallos / totalEval) * 100 : 0;
        const tasaA = totalEval > 0 ? (aciertos / totalEval) * 100 : 0;
        const ult = esMicroEsta ? microActivo : (subPasos.length > 0 ? subPasos[subPasos.length - 1] : null);
        const cand = ult && ult.siguienteCandidato !== null ? `Página ${ult.siguienteCandidato}` : '—';

        const badgeOpt = (esFinal && sustModoComparativo && res.esOptimo)
            ? '<span class="badge-table-opt">MEJOR</span>'
            : '';

        tbody.innerHTML += `
            <tr>
                <td style="font-family: var(--font-sans); font-weight: 700; text-align: left;">${res.nombre}${badgeOpt}</td>
                <td style="color: #DC2626; font-weight: 700;">${fallos}</td>
                <td style="color: #15803D; font-weight: 700;">${aciertos}</td>
                <td>${tasaF.toFixed(1)}%</td>
                <td>${tasaA.toFixed(1)}%</td>
                <td style="font-weight: 700;">${cand}</td>
            </tr>
        `;
    });

    if (esFinal && sustModoComparativo && sustResultadosActuales.length > 1) {
        const ganadores = sustResultadosActuales.filter(r => r.esOptimo);
        const nombres = ganadores.map(g => g.nombre).join(', ');
        const win = ganadores[0];

        veredicto.style.display = 'flex';
        veredicto.innerHTML = `
            <div>
                <strong>Menor cantidad de fallos de página:</strong> ${nombres}
                ${ganadores.length > 1 ? '(empate)' : ''}
            </div>
            <div style="font-family: var(--font-mono); font-weight: 700;">
                ${win.fallos} fallos · ${win.aciertos} aciertos (${win.tasaAciertos.toFixed(1)}% acierto)
            </div>
        `;
    } else {
        veredicto.style.display = 'none';
    }
}

btnSimularSust.addEventListener('click', ejecutarSimulacionSust);
selectAlgoritmoSust.addEventListener('change', () => {
    if (sustSimuladoActivo) ejecutarSimulacionSust();
});

// Inicializar Módulo 04 con el Ejemplo 5.5.2 (5 marcos, 13 referencias)
cargarPresetSust('5.5.2');


// ============================================================================
// 7. MÓDULO 05: PLANIFICACIÓN DE DISCOS (7.1 E/S)
// ============================================================================
const selectAlgoritmoDisco = document.getElementById('algoritmo-disco');
const inputDiscoTotalPistas = document.getElementById('disco-total-pistas');
const inputDiscoCabezal = document.getElementById('disco-cabezal');
const inputDiscoMsPista = document.getElementById('disco-ms-pista');
const inputDiscoMsRetorno = document.getElementById('disco-ms-retorno');
const inputDiscoMsRetornoCLook = document.getElementById('disco-ms-retorno-clook');
const inputDiscoPeticiones = document.getElementById('disco-peticiones-input');
const badgeRangoPistas = document.getElementById('badge-rango-pistas');
const btnSimularDisco = document.getElementById('btn-simular-disco');
const btnsDiscoPreset = document.querySelectorAll('[data-disco-preset]');
const btnsDiscoDir = document.querySelectorAll('[data-disco-dir]');

// Contenedores dinámicos para separar los 6 algoritmos estándar del modo por lotes SCAN-N (t1..tn)
const discoPanelTitle = document.getElementById('disco-panel-title');
const discoParamsGrid = document.getElementById('disco-params-grid');
const fieldDiscoRetCScan = document.getElementById('field-disco-ret-cscan');
const fieldDiscoRetCLook = document.getElementById('field-disco-ret-clook');
const discoActionsCola = document.getElementById('disco-actions-cola');
const discoActionsLotes = document.getElementById('disco-actions-lotes');
const discoColaUnicaWrap = document.getElementById('disco-cola-unica-wrap');
const discoLotesWrap = document.getElementById('disco-lotes-wrap');
const discoLotesList = document.getElementById('disco-lotes-list');
const legendDiskJump = document.getElementById('legend-disk-jump');

let discoDireccion = 'up';
let discoSimuladoActivo = false;
let discoResultadosActuales = [];
let discoPasoActual = 0;
let discoTotalPasos = 0;
let discoModoComparativo = true;

function esModoScanN() {
    return selectAlgoritmoDisco.value === 'SCANN';
}

function colorLoteDisco(loteIdx) {
    return COLORES_LOTES_DISCO[loteIdx % COLORES_LOTES_DISCO.length];
}

function limpiarPresetsDiscoActivos() {
    btnsDiscoPreset.forEach(b => b.classList.remove('active'));
}

function actualizarBadgeRangoPistas() {
    const total = parseInt(inputDiscoTotalPistas.value, 10);
    if (!isNaN(total) && total >= 2) {
        badgeRangoPistas.textContent = `0–${total - 1}`;
    } else {
        badgeRangoPistas.textContent = '0–?';
    }
}

function actualizarContadorPeticionesDisco() {
    const badge = document.getElementById('count-disco-reqs');
    if (esModoScanN()) {
        const filas = Array.from(discoLotesList.querySelectorAll('.disk-batch-row'));
        let totalPet = 0;
        let lotesConDatos = 0;
        filas.forEach(row => {
            const inp = row.querySelector('.disk-batch-input');
            const parsed = parsearPeticionesDisco(inp.value);
            const n = parsed.valido ? parsed.pistas.length : 0;
            row.querySelector('.disk-batch-count').textContent = `${n} pet.`;
            if (n > 0) {
                totalPet += n;
                lotesConDatos++;
            }
        });
        badge.textContent = `${lotesConDatos} lotes · ${totalPet} pet.`;
    } else {
        const parsed = parsearPeticionesDisco(inputDiscoPeticiones.value);
        const n = parsed.valido ? parsed.pistas.length : 0;
        badge.textContent = `${n} pet.`;
    }
}

// --- Editor de lotes independientes t1, t2, ..., tn para SCAN-N ---
function reindexarLotesDisco() {
    const filas = Array.from(discoLotesList.querySelectorAll('.disk-batch-row'));
    filas.forEach((row, idx) => {
        const color = colorLoteDisco(idx);
        const tag = row.querySelector('.disk-batch-tag');
        tag.textContent = `t${idx + 1}:`;
        tag.style.color = color;
        tag.style.borderLeftColor = color;
        tag.style.backgroundColor = `${color}12`;
        const inp = row.querySelector('.disk-batch-input');
        inp.placeholder = `Pistas para t${idx + 1}, ej: 52, 35, 46`;
    });
    actualizarContadorPeticionesDisco();
}

function crearFilaLoteDisco(valor = '') {
    const row = document.createElement('div');
    row.className = 'disk-batch-row';
    row.innerHTML = `
        <span class="disk-batch-tag">t1:</span>
        <input type="text" class="disk-batch-input" value="${valor}" placeholder="Pistas del lote...">
        <span class="disk-batch-count">0 pet.</span>
        <button type="button" class="btn-row-del" title="Eliminar lote">&times;</button>
    `;

    const inp = row.querySelector('.disk-batch-input');
    inp.addEventListener('input', () => {
        limpiarPresetsDiscoActivos();
        actualizarContadorPeticionesDisco();
    });
    inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            ejecutarSimulacionDisco();
        }
    });

    row.querySelector('.btn-row-del').addEventListener('click', () => {
        limpiarPresetsDiscoActivos();
        if (discoLotesList.querySelectorAll('.disk-batch-row').length > 1) {
            row.remove();
            reindexarLotesDisco();
        } else {
            inp.value = '';
            actualizarContadorPeticionesDisco();
        }
    });

    return row;
}

function llenarLotesDisco(textos) {
    discoLotesList.innerHTML = '';
    const lista = textos && textos.length > 0 ? textos : ['', ''];
    lista.forEach(txt => discoLotesList.appendChild(crearFilaLoteDisco(txt)));
    reindexarLotesDisco();
}

document.getElementById('btn-add-lote-disco').addEventListener('click', () => {
    limpiarPresetsDiscoActivos();
    const row = crearFilaLoteDisco('');
    discoLotesList.appendChild(row);
    reindexarLotesDisco();
    row.querySelector('.disk-batch-input').focus();
});

document.getElementById('btn-clear-lotes-disco').addEventListener('click', () => {
    limpiarPresetsDiscoActivos();
    llenarLotesDisco(['', '']);
    const first = discoLotesList.querySelector('.disk-batch-input');
    if (first) first.focus();
});

function actualizarUIPorAlgoritmoDisco() {
    const scann = esModoScanN();

    discoPanelTitle.textContent = scann
        ? 'Parámetros del Disco y Lotes de Peticiones (SCAN-N)'
        : 'Parámetros del Disco y Cola de Peticiones';

    discoParamsGrid.classList.toggle('is-scann-mode', scann);
    fieldDiscoRetCScan.style.display = scann ? 'none' : 'flex';
    fieldDiscoRetCLook.style.display = scann ? 'none' : 'flex';

    discoActionsCola.style.display = scann ? 'none' : 'inline-flex';
    discoActionsLotes.style.display = scann ? 'inline-flex' : 'none';
    discoColaUnicaWrap.style.display = scann ? 'none' : 'flex';
    discoLotesWrap.style.display = scann ? 'flex' : 'none';

    if (legendDiskJump) {
        legendDiskJump.style.display = scann ? 'none' : 'inline-flex';
    }

    actualizarContadorPeticionesDisco();
}

inputDiscoTotalPistas.addEventListener('input', () => {
    limpiarPresetsDiscoActivos();
    actualizarBadgeRangoPistas();
});

[inputDiscoCabezal, inputDiscoMsPista, inputDiscoMsRetorno, inputDiscoMsRetornoCLook].forEach(inp => {
    inp.addEventListener('input', () => limpiarPresetsDiscoActivos());
    inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            ejecutarSimulacionDisco();
        }
    });
});

inputDiscoPeticiones.addEventListener('input', () => {
    limpiarPresetsDiscoActivos();
    actualizarContadorPeticionesDisco();
});

inputDiscoPeticiones.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        ejecutarSimulacionDisco();
    }
});

document.getElementById('btn-clear-disco-reqs').addEventListener('click', () => {
    limpiarPresetsDiscoActivos();
    inputDiscoPeticiones.value = '';
    actualizarContadorPeticionesDisco();
    inputDiscoPeticiones.focus();
});

btnsDiscoDir.forEach(btn => {
    btn.addEventListener('click', () => {
        discoDireccion = btn.dataset.discoDir;
        btnsDiscoDir.forEach(b => b.classList.toggle('active', b.dataset.discoDir === discoDireccion));
        if (discoSimuladoActivo) ejecutarSimulacionDisco();
    });
});

function cargarPresetDisco(clave) {
    const ej = EJEMPLOS_DISCO[clave];
    if (!ej) return;

    btnsDiscoPreset.forEach(b => b.classList.toggle('active', b.dataset.discoPreset === clave));
    inputDiscoTotalPistas.value = ej.totalPistas;
    inputDiscoCabezal.value = ej.cabezalInicial;
    inputDiscoMsPista.value = ej.tiempoPorPista;
    inputDiscoMsRetorno.value = ej.tiempoRetornoExtremo;
    inputDiscoMsRetornoCLook.value = ej.tiempoRetornoCLOOK ?? ej.tiempoRetornoExtremo;
    inputDiscoPeticiones.value = ej.peticionesTexto;
    llenarLotesDisco(ej.lotesTexto || [ej.peticionesTexto]);

    discoDireccion = ej.direccion;
    btnsDiscoDir.forEach(b => b.classList.toggle('active', b.dataset.discoDir === discoDireccion));

    actualizarBadgeRangoPistas();
    actualizarUIPorAlgoritmoDisco();
    ejecutarSimulacionDisco();
}

btnsDiscoPreset.forEach(btn => {
    btn.addEventListener('click', () => cargarPresetDisco(btn.dataset.discoPreset));
});

function leerEntradasDisco() {
    const totalPistas = parseInt(inputDiscoTotalPistas.value, 10);
    const cabezalInicial = parseInt(inputDiscoCabezal.value, 10);
    const tiempoPorPista = parseFloat(inputDiscoMsPista.value);
    const tiempoRetornoExtremo = parseFloat(inputDiscoMsRetorno.value);
    const tiempoRetornoCLOOK = parseFloat(inputDiscoMsRetornoCLook.value);

    if (isNaN(totalPistas) || totalPistas < 2) {
        alert('El total de pistas debe ser al menos 2.');
        return null;
    }
    if (isNaN(cabezalInicial) || cabezalInicial < 0 || cabezalInicial >= totalPistas) {
        alert(`El cabezal inicial debe estar entre 0 y ${totalPistas - 1}.`);
        return null;
    }
    if (isNaN(tiempoPorPista) || tiempoPorPista < 0) {
        alert('El tiempo de acceso entre pistas debe ser ≥ 0.');
        return null;
    }

    const configBase = {
        totalPistas,
        cabezalInicial,
        direccion: discoDireccion,
        tiempoPorPista,
        tiempoRetornoExtremo: isNaN(tiempoRetornoExtremo) ? 0 : tiempoRetornoExtremo,
        tiempoRetornoCLOOK: isNaN(tiempoRetornoCLOOK) ? 0 : tiempoRetornoCLOOK
    };

    if (esModoScanN()) {
        const filas = Array.from(discoLotesList.querySelectorAll('.disk-batch-row'));
        const lotes = [];

        for (let i = 0; i < filas.length; i++) {
            const raw = filas[i].querySelector('.disk-batch-input').value.trim();
            if (!raw) continue;
            const parsed = parsearPeticionesDisco(raw);
            if (!parsed.valido) {
                alert(`Error en lote t${i + 1}: ${parsed.error}`);
                return null;
            }
            const fueraRango = parsed.pistas.filter(p => p < 0 || p >= totalPistas);
            if (fueraRango.length > 0) {
                alert(`En el lote t${i + 1}, las pistas [${fueraRango.join(', ')}] están fuera del rango permitido (0–${totalPistas - 1}).`);
                return null;
            }
            lotes.push({
                nombre: `t${i + 1}`,
                peticiones: parsed.pistas
            });
        }

        if (lotes.length === 0) {
            alert('Ingresa al menos un lote (t1, t2, ...) con pistas válidas para simular SCAN-N.');
            return null;
        }

        return { modo: 'SCANN', lotes, config: configBase };
    }

    if (isNaN(tiempoRetornoExtremo) || tiempoRetornoExtremo < 0) {
        alert('El tiempo de retorno de C-SCAN debe ser ≥ 0.');
        return null;
    }
    if (isNaN(tiempoRetornoCLOOK) || tiempoRetornoCLOOK < 0) {
        alert('El tiempo de retorno de C-LOOK debe ser ≥ 0.');
        return null;
    }

    const parsed = parsearPeticionesDisco(inputDiscoPeticiones.value);
    if (!parsed.valido) {
        alert(parsed.error);
        return null;
    }

    const fueraRango = parsed.pistas.filter(p => p < 0 || p >= totalPistas);
    if (fueraRango.length > 0) {
        alert(`Las pistas [${fueraRango.join(', ')}] están fuera del rango permitido (0–${totalPistas - 1}).`);
        return null;
    }

    return {
        modo: 'STANDARD',
        peticiones: parsed.pistas,
        config: configBase
    };
}

function ejecutarSimulacionDisco() {
    const datos = leerEntradasDisco();
    if (!datos) return;

    const algo = selectAlgoritmoDisco.value;
    const esDebug = document.getElementById('modo-debug-disco').checked;

    discoSimuladoActivo = true;

    if (datos.modo === 'SCANN') {
        const single = simularDiscoSCANN(datos.lotes, datos.config);
        single.esOptimo = false;
        discoResultadosActuales = [single];
        discoModoComparativo = false;
    } else if (algo === 'ALL') {
        const comp = simularTodosDisco(datos.peticiones, datos.config);
        discoResultadosActuales = comp.resultados;
        discoModoComparativo = true;
    } else {
        let single;
        if (algo === 'FCFS') single = simularDiscoFCFS(datos.peticiones, datos.config);
        else if (algo === 'SSTF') single = simularDiscoSSTF(datos.peticiones, datos.config);
        else if (algo === 'SCAN') single = simularDiscoSCAN(datos.peticiones, datos.config);
        else if (algo === 'CSCAN') single = simularDiscoCSCAN(datos.peticiones, datos.config);
        else if (algo === 'LOOK') single = simularDiscoLOOK(datos.peticiones, datos.config);
        else if (algo === 'CLOOK') single = simularDiscoCLOOK(datos.peticiones, datos.config);
        single.esOptimo = false;
        discoResultadosActuales = [single];
        discoModoComparativo = false;
    }

    discoTotalPasos = Math.max(...discoResultadosActuales.map(r => r.segmentos.length));

    const controlesDebug = document.getElementById('controles-debug-disco');
    const consolaDebug = document.getElementById('consola-debug-disco');

    if (esDebug) {
        controlesDebug.style.display = 'flex';
        consolaDebug.style.display = 'block';
        discoPasoActual = 0;
        configurarBotonesDebugDisco();
        renderizarDiscoEnPaso(0, false);
    } else {
        controlesDebug.style.display = 'none';
        consolaDebug.style.display = 'none';
        discoPasoActual = discoTotalPasos;
        renderizarDiscoEnPaso(discoTotalPasos, true);
    }
}

function configurarBotonesDebugDisco() {
    const btnSig = document.getElementById('btn-disco-siguiente');
    const btnRet = document.getElementById('btn-disco-retroceder');

    const nuevoSig = btnSig.cloneNode(true);
    const nuevoRet = btnRet.cloneNode(true);
    btnSig.parentNode.replaceChild(nuevoSig, btnSig);
    btnRet.parentNode.replaceChild(nuevoRet, btnRet);

    nuevoSig.addEventListener('click', () => {
        if (discoPasoActual < discoTotalPasos) {
            discoPasoActual++;
            renderizarDiscoEnPaso(discoPasoActual, discoPasoActual === discoTotalPasos);
        }
    });

    nuevoRet.addEventListener('click', () => {
        if (discoPasoActual > 0) {
            discoPasoActual--;
            renderizarDiscoEnPaso(discoPasoActual, false);
        }
    });
}

function formatearNumeroDisco(val) {
    return Number.isInteger(val) ? String(val) : val.toFixed(2);
}

/**
 * Genera el gráfico SVG de trayectoria del cabezal (eje X: pistas 0..max, eje Y: pasos 0..N de arriba hacia abajo)
 */
function construirGraficoDiscoSVG(res, pasosVisibles) {
    const nodos = res.nodos;
    const totalFilas = nodos.length;
    const maxPistaEje = res.totalPistas;
    const esScanN = res.codigo === 'SCANN';

    const width = 560;
    const padL = 34;
    const padR = 26;
    const padT = 26;
    const padB = 30;
    const rowH = Math.max(19, Math.min(25, Math.floor(330 / Math.max(totalFilas - 1, 1))));
    const plotW = width - padL - padR;
    const plotH = Math.max((totalFilas - 1) * rowH, 120);
    const height = padT + plotH + padB;

    const xOf = (pista) => padL + (pista / maxPistaEje) * plotW;
    const yOf = (idx) => padT + idx * rowH;

    // 1. Cuadrícula vertical (10 divisiones limpias: ej. 0, 20, 40 ... 200)
    const numTicks = 10;
    let gridHTML = `<rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" fill="#FAF9F5" stroke="#27272A" stroke-width="1.2" />`;

    for (let t = 0; t <= numTicks; t++) {
        const val = Math.round((maxPistaEje * t) / numTicks);
        const x = xOf(val);
        gridHTML += `
            <line x1="${x.toFixed(1)}" y1="${padT}" x2="${x.toFixed(1)}" y2="${(padT + plotH).toFixed(1)}" stroke="${t === 0 || t === numTicks ? '#27272A' : '#DCD9D0'}" stroke-width="${t === 0 || t === numTicks ? 1.2 : 1}" />
            <text x="${x.toFixed(1)}" y="${(padT + plotH + 17).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600" fill="#52525B">${val}</text>
            <text x="${x.toFixed(1)}" y="${(padT - 8).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="600" fill="#A1A1AA">${val}</text>
        `;
    }

    // 2. Líneas horizontales por paso
    for (let r = 0; r < totalFilas; r++) {
        const y = yOf(r);
        gridHTML += `
            <line x1="${padL}" y1="${y.toFixed(1)}" x2="${(padL + plotW).toFixed(1)}" y2="${y.toFixed(1)}" stroke="#E6E3DA" stroke-width="1" />
            <text x="${padL - 8}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="600" fill="#A1A1AA">${r}</text>
        `;
    }

    // 3. Segmentos visibles hasta `pasosVisibles`
    const maxSeg = Math.min(pasosVisibles, res.segmentos.length);
    let lineasHTML = '';
    for (let i = 0; i < maxSeg; i++) {
        const seg = res.segmentos[i];
        const x1 = xOf(seg.desde);
        const y1 = yOf(i);
        const x2 = xOf(seg.hasta);
        const y2 = yOf(i + 1);

        const esUltimo = i === maxSeg - 1 && pasosVisibles < res.segmentos.length;
        let strokeColor;
        if (seg.esRetorno) {
            strokeColor = '#1D4ED8';
        } else if (esScanN && seg.lote !== null) {
            strokeColor = colorLoteDisco(seg.lote);
        } else {
            strokeColor = esUltimo ? '#16A34A' : '#DC2626';
        }

        const dash = seg.esRetorno ? 'stroke-dasharray="6 4"' : '';
        const strokeW = esUltimo ? 2.8 : 2.2;
        const tituloSeg = seg.esRetorno
            ? `Paso ${seg.paso}: Retorno ${seg.desde} → ${seg.hasta} (Δ 0 · ${formatearNumeroDisco(seg.tiempo)} ms)`
            : `${seg.loteNombre ? `${seg.loteNombre} · ` : ''}Paso ${seg.paso}: ${seg.desde} → ${seg.hasta} (Δ ${seg.delta} · ${formatearNumeroDisco(seg.tiempo)} ms)`;

        lineasHTML += `
            <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${strokeColor}" stroke-width="${strokeW}" stroke-linecap="round" ${dash}>
                <title>${tituloSeg}</title>
            </line>
        `;

        if (seg.esRetorno) {
            const mx = (x1 + x2) / 2;
            const my = (y1 + y2) / 2 - 4;
            const txtRet = `Retorno (${formatearNumeroDisco(seg.tiempo)} ms)`;
            const boxW = Math.max(82, txtRet.length * 5.6);
            lineasHTML += `
                <rect x="${(mx - boxW / 2).toFixed(1)}" y="${(my - 10).toFixed(1)}" width="${boxW.toFixed(1)}" height="14" rx="3" fill="#EFF6FF" stroke="#BFDBFE" stroke-width="1" />
                <text x="${mx.toFixed(1)}" y="${(my).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700" fill="#1D4ED8">${txtRet}</text>
            `;
        }
    }

    // 4. Puntos y etiquetas de pista
    let puntosHTML = '';
    const maxNodo = Math.min(maxSeg, nodos.length - 1);

    for (let i = 0; i <= maxNodo; i++) {
        const nodo = nodos[i];
        const x = xOf(nodo.pista);
        const y = yOf(i);
        const esInicio = nodo.tipo === 'inicio';
        const esExtremo = nodo.tipo === 'extremo';
        const esRetorno = nodo.tipo === 'retorno' || nodo.tipo === 'retorno_clook';
        const esActivo = i === maxNodo && maxSeg > 0 && pasosVisibles < res.segmentos.length;

        let dx = 8;
        let anchor = 'start';
        if (nodo.pista > maxPistaEje * 0.86) {
            dx = -8;
            anchor = 'end';
        } else if (i > 0 && nodo.pista < nodos[i - 1].pista && nodo.pista > maxPistaEje * 0.12) {
            dx = -8;
            anchor = 'end';
        }
        const dy = esInicio ? -8 : 3;

        if (esInicio) {
            puntosHTML += `
                <g>
                    <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="#18181B" stroke="#FFFFFF" stroke-width="1.5">
                        <title>Cabezal inicial: pista ${nodo.pista}</title>
                    </circle>
                    <text x="${x.toFixed(1)}" y="${(y - 9).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#18181B">${nodo.pista}</text>
                </g>
            `;
        } else {
            let colorPunto;
            if (esRetorno) {
                colorPunto = '#1D4ED8';
            } else if (esScanN && nodo.lote !== undefined && nodo.lote >= 0) {
                colorPunto = colorLoteDisco(nodo.lote);
            } else if (esExtremo) {
                colorPunto = '#D97706';
            } else {
                colorPunto = esActivo ? '#16A34A' : '#DC2626';
            }

            const rCross = 4.5;
            const haloActivo = esActivo
                ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="none" stroke="${colorPunto}" stroke-width="1.4" opacity="0.45" />`
                : '';
            const tagLote = nodo.loteNombre || (nodo.lote !== undefined && nodo.lote >= 0 ? `t${nodo.lote + 1}` : '');
            const tituloNodo = `${tagLote ? `${tagLote} · ` : ''}Paso ${i}: pista ${nodo.pista}${esExtremo ? ' (extremo)' : ''}`;

            puntosHTML += `
                <g>
                    ${haloActivo}
                    <line x1="${(x - rCross).toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x + rCross).toFixed(1)}" y2="${y.toFixed(1)}" stroke="${colorPunto}" stroke-width="2" />
                    <line x1="${x.toFixed(1)}" y1="${(y - rCross).toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y + rCross).toFixed(1)}" stroke="${colorPunto}" stroke-width="2" />
                    <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${esExtremo ? '3' : '2.2'}" fill="${esExtremo ? colorPunto : '#FFFFFF'}" stroke="${colorPunto}" stroke-width="1.2">
                        <title>${tituloNodo}</title>
                    </circle>
                    <text x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anchor}" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="${esRetorno ? '#1D4ED8' : (esScanN ? colorPunto : '#18181B')}">${nodo.pista}</text>
                </g>
            `;
        }
    }

    return `
        <div class="disk-chart-frame">
            <svg class="disk-svg" viewBox="0 0 ${width} ${height}" aria-label="Gráfico de planificación de disco ${res.nombre}">
                ${gridHTML}
                ${lineasHTML}
                ${puntosHTML}
            </svg>
        </div>
    `;
}

const DESCRIPCION_ALGO_DISCO = {
    FCFS: 'Atiende peticiones estrictamente en orden de llegada',
    SSTF: 'Selecciona siempre la pista más cercana al cabezal',
    SCAN: 'Barre hasta el extremo del disco y regresa atendiendo',
    CSCAN: 'Barre hasta el extremo y salta en retorno rápido al inicio',
    LOOK: 'Barre hasta la última petición e invierte sin tocar el extremo',
    CLOOK: 'Salto circular con diferencia 0 + tiempo de retorno propio',
    SCANN: 'SCAN normal sobre tus lotes t1..tn; cada lote continúa donde terminó el anterior'
};

function renderizarDiscoEnPaso(pasoGlobal, esFinal) {
    const contenedor = document.getElementById('disco-results-container');
    contenedor.classList.toggle('single-mode', !discoModoComparativo);

    let html = '';

    discoResultadosActuales.forEach(res => {
        const esScanN = res.codigo === 'SCANN';
        const pasosAlgo = Math.min(pasoGlobal, res.segmentos.length);
        const segsVisibles = res.segmentos.slice(0, pasosAlgo);

        const despParcial = segsVisibles.reduce((acc, s) => acc + (s.esRetorno ? 0 : s.delta), 0);
        const tiempoParcial = segsVisibles.reduce((acc, s) => acc + s.tiempo, 0);
        const segsRetornoVisibles = segsVisibles.filter(s => s.esRetorno);
        const tiempoRetornoParcial = segsRetornoVisibles.reduce((acc, s) => acc + s.tiempo, 0);
        const promParcial = res.numPeticiones > 0 ? despParcial / res.numPeticiones : 0;

        const mostrarOptimo = esFinal && discoModoComparativo && res.esOptimo;

        // Suma detallada de desplazamientos estilo examen
        const terminosDesp = segsVisibles.map(s => {
            if (s.esRetorno) {
                return `<span class="disk-jump-badge">[${s.desde}→${s.hasta} = 0]</span>`;
            }
            if (esScanN && s.lote !== null) {
                return `<span style="color: ${colorLoteDisco(s.lote)}; font-weight: 700;">${s.delta}</span>`;
            }
            return `<span>${s.delta}</span>`;
        }).join(' + ');

        const formulaTiempo = segsRetornoVisibles.length > 0
            ? `(${despParcial} × ${formatearNumeroDisco(res.tiempoPorPista)}) + ${formatearNumeroDisco(tiempoRetornoParcial)} = <span class="disk-math-time">${formatearNumeroDisco(tiempoParcial)} ms</span>`
            : `${despParcial} × ${formatearNumeroDisco(res.tiempoPorPista)} = <span class="disk-math-time">${formatearNumeroDisco(tiempoParcial)} ms</span>`;

        // Leyenda de lotes coloreados (solo para SCAN-N)
        let lotesLegendHTML = '';
        if (esScanN && res.lotes && res.lotes.length > 0) {
            const pills = res.lotes.map(l => `
                <span class="disk-batch-pill" style="border-left-color: ${l.color};">
                    <i class="disk-batch-dot" style="background-color: ${l.color};"></i>
                    <strong style="color: ${l.color};">${l.nombre}:</strong>
                    <span>[${l.peticiones.join(', ')}]</span>
                </span>
            `).join('');
            lotesLegendHTML = `<div class="disk-batches-legend">${pills}</div>`;
        }

        // Tira compacta de pistas recorridas
        const nodosVisibles = res.nodos.slice(0, pasosAlgo + 1);
        const ordenHTML = nodosVisibles.map(n => {
            if (n.tipo === 'inicio') {
                return `<span class="disk-order-chip is-head">${n.pista}</span>`;
            }
            if (n.tipo === 'retorno' || n.tipo === 'retorno_clook') {
                return `<span class="disk-order-chip is-return" title="Tras salto circular (0 cil.)">${n.pista}</span>`;
            }
            if (esScanN && n.lote !== undefined && n.lote >= 0) {
                const col = colorLoteDisco(n.lote);
                const bg = n.tipo === 'extremo' ? `${col}22` : `${col}10`;
                const tagLote = n.loteNombre || `t${n.lote + 1}`;
                const extraTitle = n.tipo === 'extremo' ? `${tagLote} (extremo)` : tagLote;
                return `<span class="disk-order-chip" style="border-color: ${col}; color: ${col}; background-color: ${bg};" title="${extraTitle}">${n.pista}</span>`;
            }
            const cls = n.tipo === 'extremo' ? 'is-edge' : '';
            return `<span class="disk-order-chip ${cls}">${n.pista}</span>`;
        }).join('<span>→</span>');

        html += `
            <article class="disk-card ${mostrarOptimo ? 'is-optimal' : ''}">
                <div class="disk-card-header">
                    <div class="disk-card-title-wrap">
                        <span class="sust-code-badge">${esScanN ? 'SC-N' : res.codigo}</span>
                        <div>
                            <h4 class="disk-card-title">${res.nombre}</h4>
                            <span class="disk-card-sub">${DESCRIPCION_ALGO_DISCO[res.codigo] || ''}</span>
                        </div>
                        ${mostrarOptimo ? '<span class="optimal-pill">Óptimo</span>' : ''}
                    </div>
                    <div class="disk-kpis">
                        <span class="disk-kpi">${despParcial} cil.</span>
                        <span class="disk-kpi ${mostrarOptimo ? 'kpi-best' : 'kpi-time'}">${formatearNumeroDisco(tiempoParcial)} ms</span>
                    </div>
                </div>

                ${lotesLegendHTML}

                ${construirGraficoDiscoSVG(res, pasosAlgo)}

                <div class="disk-math-box">
                    <div class="disk-math-row">
                        <span class="disk-math-label">Desplazamientos:</span>
                        <span>${terminosDesp || '0'}</span>
                        <span class="disk-math-result">= ${despParcial}</span>
                        ${esFinal ? `<span>(${despParcial} / ${res.numPeticiones} = <strong>${promParcial.toFixed(2)}</strong>)</span>` : ''}
                    </div>
                    <div class="disk-math-row">
                        <span class="disk-math-label">Tiempo de acceso:</span>
                        <span>${formulaTiempo}</span>
                    </div>
                </div>

                <div class="disk-order-strip" title="Secuencia recorrida por el cabezal">
                    ${ordenHTML}
                </div>
            </article>
        `;
    });

    contenedor.innerHTML = html;

    // Consola de depuración paso a paso
    const consola = document.getElementById('consola-debug-disco');
    const btnRet = document.getElementById('btn-disco-retroceder');
    const btnSig = document.getElementById('btn-disco-siguiente');

    if (consola && consola.style.display !== 'none') {
        if (pasoGlobal === 0) {
            consola.innerHTML = `> Paso 0/${discoTotalPasos}: Cabezal posicionado en pista ${inputDiscoCabezal.value}. Presiona "Siguiente Paso" para comenzar.`;
        } else {
            const lineas = discoResultadosActuales.map(r => {
                if (pasoGlobal <= r.segmentos.length) {
                    const seg = r.segmentos[pasoGlobal - 1];
                    return `> <strong>[${r.nombre}]</strong> ${seg.razon}`;
                }
                return `> <strong>[${r.nombre}]</strong> Recorrido finalizado (${r.desplazamientoTotal} cil. · ${formatearNumeroDisco(r.tiempoAcceso)} ms).`;
            }).join('<br>');
            consola.innerHTML = `<strong>Paso ${pasoGlobal}/${discoTotalPasos}</strong><br>${lineas}`;
        }

        if (btnRet) btnRet.disabled = pasoGlobal === 0;
        if (btnSig) {
            btnSig.disabled = pasoGlobal === discoTotalPasos;
            btnSig.textContent = pasoGlobal === discoTotalPasos ? 'Finalizado' : 'Siguiente Paso';
        }
    }

    renderizarTablaStatsDisco(pasoGlobal, esFinal);
}

function renderizarTablaStatsDisco(pasoGlobal, esFinal) {
    const tbody = document.querySelector('#tabla-stats-disco tbody');
    const veredicto = document.getElementById('veredicto-disco');
    tbody.innerHTML = '';

    discoResultadosActuales.forEach(res => {
        const segs = res.segmentos.slice(0, Math.min(pasoGlobal, res.segmentos.length));
        const desp = segs.reduce((acc, s) => acc + (s.esRetorno ? 0 : s.delta), 0);
        const tiempo = segs.reduce((acc, s) => acc + s.tiempo, 0);
        const promDesp = res.numPeticiones > 0 ? desp / res.numPeticiones : 0;
        const promTiempo = res.numPeticiones > 0 ? tiempo / res.numPeticiones : 0;
        const saltosVis = segs.filter(s => s.esRetorno).length;
        const notaRetorno = saltosVis > 0 ? ` (+${saltosVis} ret.)` : '';

        const badgeOpt = (esFinal && discoModoComparativo && res.esOptimo)
            ? '<span class="badge-table-opt">MEJOR</span>'
            : '';

        tbody.innerHTML += `
            <tr>
                <td style="font-family: var(--font-sans); font-weight: 700; text-align: left;">${res.nombre}${badgeOpt}</td>
                <td style="font-weight: 700;">${desp} cil.${notaRetorno}</td>
                <td>${promDesp.toFixed(2)} cil.</td>
                <td style="color: ${res.esOptimo && esFinal ? '#15803D' : '#1D4ED8'}; font-weight: 700;">${formatearNumeroDisco(tiempo)} ms</td>
                <td>${promTiempo.toFixed(2)} ms</td>
            </tr>
        `;
    });

    if (esFinal && discoModoComparativo && discoResultadosActuales.length > 1) {
        const ganadores = discoResultadosActuales.filter(r => r.esOptimo);
        const nombres = ganadores.map(g => g.nombre).join(', ');
        const win = ganadores[0];

        veredicto.style.display = 'flex';
        veredicto.innerHTML = `
            <div>
                <strong>Menor tiempo de acceso al disco:</strong> ${nombres}
                ${ganadores.length > 1 ? '(empate)' : ''}
            </div>
            <div style="font-family: var(--font-mono); font-weight: 700;">
                ${win.desplazamientoTotal} cilindros · ${formatearNumeroDisco(win.tiempoAcceso)} ms
            </div>
        `;
    } else {
        veredicto.style.display = 'none';
    }
}

btnSimularDisco.addEventListener('click', ejecutarSimulacionDisco);
selectAlgoritmoDisco.addEventListener('change', () => {
    actualizarUIPorAlgoritmoDisco();
    if (discoSimuladoActivo) ejecutarSimulacionDisco();
});

// Inicializar Módulo 05 con el Ejemplo 7.1.1
cargarPresetDisco('7.1.1');
