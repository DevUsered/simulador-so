export const EJEMPLOS_DIRECCIONAMIENTO = {
    PAG: {
        '5.2.1': {
            nombre: 'Ej. 5.2.1',
            subtitulo: 'Pág. 64 B · 4 dir.',
            tamPagina: 64,
            tablaPaginas: [
                { pagina: 0, marco: 520 },
                { pagina: 1, marco: 430 },
                { pagina: 2, marco: 230 },
                { pagina: 3, marco: 610 }
            ],
            direcciones: ['252', '62', '125', '(2, 265)']
        },
        '5.2.2': {
            nombre: 'Ej. 5.2.2',
            subtitulo: 'Pág. 32 B · 4 dir.',
            tamPagina: 32,
            tablaPaginas: [
                { pagina: 0, marco: 70 },
                { pagina: 1, marco: 65 },
                { pagina: 2, marco: 99 },
                { pagina: 3, marco: 65 }
            ],
            direcciones: ['65', '31', '100', '(4, 25)']
        }
    },
    SEG: {
        '5.3.1': {
            nombre: 'Ej. 5.3.1',
            subtitulo: '4 seg. · 4 dir.',
            tablaSegmentos: [
                { segmento: 0, base: 534, longitud: 440 },
                { segmento: 1, base: 230, longitud: 50 },
                { segmento: 2, base: 290, longitud: 739 },
                { segmento: 3, base: 1562, longitud: 287 }
            ],
            direcciones: ['(0, 444)', '(1, 23)', '(2, 738)', '(3, 287)']
        },
        '5.3.2': {
            nombre: 'Ej. 5.3.2',
            subtitulo: '5 seg. · 3 dir.',
            tablaSegmentos: [
                { segmento: 0, base: 500, longitud: 300 },
                { segmento: 1, base: 1800, longitud: 600 },
                { segmento: 2, base: 100, longitud: 320 },
                { segmento: 3, base: 2634, longitud: 650 },
                { segmento: 4, base: 900, longitud: 45 }
            ],
            direcciones: ['(0, 128)', '(3, 558)', '(0, 950)']
        }
    },
    PAGSEG: {
        '5.4.1': {
            nombre: 'Ej. 5.4.1',
            subtitulo: 'Pág. 256 B · 5 dir.',
            tamPagina: 256,
            tablaSegmentos: [
                { segmento: 0, base: 3, longitud: 6 },
                { segmento: 1, base: 2, longitud: 8 }
            ],
            tablaPaginas: [
                { pagina: 0, marco: 50 },
                { pagina: 1, marco: 22 },
                { pagina: 2, marco: 145 },
                { pagina: 3, marco: 29 },
                { pagina: 4, marco: 21 },
                { pagina: 5, marco: 83 },
                { pagina: 6, marco: 210 }
            ],
            direcciones: ['(0, 259)', '(0, 518)', '(1, 10)', '(0, 800)', '(3, 150)']
        }
    }
};

function letraInciso(index) {
    return String.fromCharCode(97 + index);
}

/**
 * Parsea una dirección lógica en formato:
 *  - Entero lineal: "252"
 *  - Par ordenado:  "(2, 265)" o "2, 265"
 */
export function parsearDireccionLogica(raw) {
    const texto = String(raw || '').trim();
    if (!texto) return { valido: false, error: 'Dirección vacía' };

    const matchPar = texto.match(/^\(?\s*(-?\d+)\s*[,;]\s*(-?\d+)\s*\)?$/);
    if (matchPar) {
        const a = parseInt(matchPar[1], 10);
        const b = parseInt(matchPar[2], 10);
        return { valido: true, formato: 'par', a, b, raw: `(${a}, ${b})` };
    }

    const matchNum = texto.match(/^(-?\d+)$/);
    if (matchNum) {
        const valor = parseInt(matchNum[1], 10);
        return { valido: true, formato: 'lineal', valor, raw: String(valor) };
    }

    return {
        valido: false,
        error: `Formato inválido "${texto}". Usa un número (ej: 252) o un par (ej: (2, 265)).`
    };
}

/**
 * 5.2 Paginación de Memoria
 */
export function simularPaginacion(tamPagina, tablaPaginas, direccionesRaw) {
    const mapaPaginas = new Map();
    tablaPaginas.forEach(row => mapaPaginas.set(row.pagina, row.marco));

    return direccionesRaw.map((raw, idx) => {
        const inciso = letraInciso(idx);
        const parsed = parsearDireccionLogica(raw);

        if (!parsed.valido) {
            return {
                tecnica: 'PAG',
                inciso,
                entrada: raw,
                exito: false,
                tipoError: 'Error de formato',
                detalleError: parsed.error,
                pasos: [parsed.error],
                dirFisica: null,
                tuplaLogica: '—',
                tuplaFisica: null,
                validacionTexto: 'Formato inválido',
                formula: null,
                refPagina: null,
                refSegmento: null
            };
        }

        let numPagina, desplazamiento;
        const pasos = [];

        if (parsed.formato === 'lineal') {
            if (parsed.valor < 0) {
                return {
                    tecnica: 'PAG',
                    inciso,
                    entrada: parsed.raw,
                    exito: false,
                    tipoError: 'Error de paginación',
                    detalleError: 'La dirección lógica no puede ser negativa.',
                    pasos: [`Dirección ${parsed.valor} < 0 → Error de paginación`],
                    dirFisica: null,
                    tuplaLogica: '—',
                    tuplaFisica: null,
                    validacionTexto: 'Dirección < 0',
                    formula: null,
                    refPagina: null,
                    refSegmento: null
                };
            }
            numPagina = Math.floor(parsed.valor / tamPagina);
            desplazamiento = parsed.valor % tamPagina;
            pasos.push(`#página = ${parsed.valor} / ${tamPagina} = ${numPagina}`);
            pasos.push(`Desplazamiento = ${parsed.valor} mod ${tamPagina} = ${desplazamiento}`);
        } else {
            numPagina = parsed.a;
            desplazamiento = parsed.b;
            pasos.push(`Dirección directa en formato (página, desplazamiento) = (${numPagina}, ${desplazamiento})`);
        }

        const existePagina = mapaPaginas.has(numPagina);
        if (!existePagina || desplazamiento < 0) {
            const motivo = !existePagina
                ? `La página ${numPagina} no existe en la tabla de páginas.`
                : `Desplazamiento negativo (${desplazamiento}).`;
            pasos.push(`(${numPagina}, ${desplazamiento}) = Error de paginación`);
            return {
                tecnica: 'PAG',
                inciso,
                entrada: parsed.raw,
                formato: parsed.formato,
                numPagina,
                desplazamiento,
                marco: null,
                tamPagina,
                exito: false,
                tipoError: 'Error de paginación',
                detalleError: motivo,
                validacionTexto: !existePagina ? `Pág. ${numPagina} inexistente` : `d = ${desplazamiento} < 0`,
                pasos,
                dirFisica: null,
                tuplaLogica: `(${numPagina}, ${desplazamiento})`,
                tuplaFisica: null,
                formula: null,
                advertenciaOffset: false,
                refPagina: null,
                refSegmento: null
            };
        }

        const marco = mapaPaginas.get(numPagina);
        const dirFisica = marco * tamPagina + desplazamiento;
        const advertenciaOffset = parsed.formato === 'par' && desplazamiento >= tamPagina;

        pasos.push(`(${numPagina}, ${desplazamiento}) = (${marco}, ${desplazamiento}) = ${marco} × ${tamPagina} + ${desplazamiento} = ${dirFisica}`);

        return {
            tecnica: 'PAG',
            inciso,
            entrada: parsed.raw,
            formato: parsed.formato,
            numPagina,
            desplazamiento,
            marco,
            tamPagina,
            exito: true,
            tipoError: null,
            detalleError: null,
            validacionTexto: `Pág. ${numPagina} → Marco ${marco}`,
            pasos,
            dirFisica,
            tuplaLogica: `(${numPagina}, ${desplazamiento})`,
            tuplaFisica: `(${marco}, ${desplazamiento})`,
            formula: `${marco} × ${tamPagina} + ${desplazamiento}`,
            advertenciaOffset,
            refPagina: numPagina,
            refSegmento: null
        };
    });
}

/**
 * 5.3 Segmentación de Memoria
 */
export function simularSegmentacion(tablaSegmentos, direccionesRaw) {
    const mapaSegs = new Map();
    tablaSegmentos.forEach(row => {
        mapaSegs.set(row.segmento, { base: row.base, longitud: row.longitud });
    });

    return direccionesRaw.map((raw, idx) => {
        const inciso = letraInciso(idx);
        const parsed = parsearDireccionLogica(raw);

        if (!parsed.valido || parsed.formato !== 'par') {
            return {
                tecnica: 'SEG',
                inciso,
                entrada: raw,
                exito: false,
                tipoError: 'Error de formato',
                detalleError: 'En segmentación debes ingresar el par (N° segmento, desplazamiento), ej: (1, 23).',
                validacionTexto: 'Formato inválido',
                pasos: ['Formato requerido: (N° segmento, desplazamiento)'],
                dirFisica: null,
                tuplaLogica: raw,
                formula: null,
                refPagina: null,
                refSegmento: null
            };
        }

        const numSeg = parsed.a;
        const desplazamiento = parsed.b;
        const pasos = [];

        if (!mapaSegs.has(numSeg)) {
            pasos.push(`(${numSeg}, ${desplazamiento}) → No existe el segmento ${numSeg} → Error de Segmentación`);
            return {
                tecnica: 'SEG',
                inciso,
                entrada: parsed.raw,
                numSeg,
                desplazamiento,
                base: null,
                longitud: null,
                exito: false,
                tipoError: 'Error de Segmentación',
                detalleError: `No existe el segmento ${numSeg} en la tabla de segmentos.`,
                validacionTexto: `Seg. ${numSeg} inexistente`,
                pasos,
                dirFisica: null,
                tuplaLogica: parsed.raw,
                formula: null,
                refPagina: null,
                refSegmento: null
            };
        }

        const { base, longitud } = mapaSegs.get(numSeg);
        const valido = desplazamiento >= 0 && desplazamiento < longitud;

        if (!valido) {
            const cond = desplazamiento < 0 ? `${desplazamiento} < 0` : `${desplazamiento} < ${longitud} (Falso)`;
            pasos.push(`Si ${desplazamiento} < ${longitud} → Falso → Error de Segmentación`);
            return {
                tecnica: 'SEG',
                inciso,
                entrada: parsed.raw,
                numSeg,
                desplazamiento,
                base,
                longitud,
                exito: false,
                tipoError: 'Error de Segmentación',
                detalleError: `El desplazamiento (${desplazamiento}) no es estrictamente menor que la longitud (${longitud}).`,
                validacionTexto: cond,
                pasos,
                dirFisica: null,
                tuplaLogica: parsed.raw,
                formula: null,
                refPagina: null,
                refSegmento: numSeg
            };
        }

        const dirFisica = base + desplazamiento;
        pasos.push(`Si ${desplazamiento} < ${longitud} (Verdadero) → ${base} + ${desplazamiento} = ${dirFisica}`);

        return {
            tecnica: 'SEG',
            inciso,
            entrada: parsed.raw,
            numSeg,
            desplazamiento,
            base,
            longitud,
            exito: true,
            tipoError: null,
            detalleError: null,
            validacionTexto: `${desplazamiento} < ${longitud}`,
            pasos,
            dirFisica,
            tuplaLogica: parsed.raw,
            formula: `${base} + ${desplazamiento}`,
            refPagina: null,
            refSegmento: numSeg
        };
    });
}

/**
 * 5.4 Segmentación Paginada (Paginación - Segmentación)
 */
export function simularSegmentacionPaginada(tamPagina, tablaSegmentos, tablaPaginas, direccionesRaw) {
    const mapaSegs = new Map();
    tablaSegmentos.forEach(row => {
        mapaSegs.set(row.segmento, { base: row.base, longitud: row.longitud });
    });

    const mapaPaginas = new Map();
    tablaPaginas.forEach(row => {
        mapaPaginas.set(row.pagina, row.marco);
    });

    return direccionesRaw.map((raw, idx) => {
        const inciso = letraInciso(idx);
        const parsed = parsearDireccionLogica(raw);

        if (!parsed.valido || parsed.formato !== 'par') {
            return {
                tecnica: 'PAGSEG',
                inciso,
                entrada: raw,
                exito: false,
                tipoError: 'Error de formato',
                detalleError: 'Ingresa la dirección lógica en formato (N° segmento, desplazamiento), ej: (0, 259).',
                validacionTexto: 'Formato inválido',
                pasos: ['Formato requerido: (N° segmento, desplazamiento)'],
                dirFisica: null,
                tuplaLogica: raw,
                tuplaIntermedia: '—',
                tuplaFisica: null,
                formula: null,
                refPagina: null,
                refSegmento: null
            };
        }

        const numSeg = parsed.a;
        const despSeg = parsed.b;
        const pasos = [];

        if (despSeg < 0) {
            pasos.push(`Desplazamiento negativo (${despSeg}) → Error de Segmentación`);
            return {
                tecnica: 'PAGSEG',
                inciso,
                entrada: parsed.raw,
                numSeg,
                despSeg,
                exito: false,
                tipoError: 'Error de Segmentación',
                detalleError: 'El desplazamiento no puede ser negativo.',
                validacionTexto: `d = ${despSeg} < 0`,
                pasos,
                dirFisica: null,
                tuplaLogica: parsed.raw,
                tuplaIntermedia: '—',
                tuplaFisica: null,
                formula: null,
                refPagina: null,
                refSegmento: null
            };
        }

        const pagRelativa = Math.floor(despSeg / tamPagina);
        const despPagina = despSeg % tamPagina;

        pasos.push(`#página = ${despSeg} / ${tamPagina} = ${pagRelativa}`);
        pasos.push(`Desplazamiento = ${despSeg} mod ${tamPagina} = ${despPagina} → (${pagRelativa}, ${despPagina})`);

        if (!mapaSegs.has(numSeg)) {
            pasos.push(`No hay segmento ${numSeg} → Error de Segmentación`);
            return {
                tecnica: 'PAGSEG',
                inciso,
                entrada: parsed.raw,
                numSeg,
                despSeg,
                pagRelativa,
                despPagina,
                baseSeg: null,
                longSeg: null,
                pagGlobal: null,
                marco: null,
                tamPagina,
                exito: false,
                tipoError: 'Error de Segmentación',
                detalleError: `No existe el segmento ${numSeg} en la tabla de segmentos.`,
                validacionTexto: `Seg. ${numSeg} inexistente`,
                pasos,
                dirFisica: null,
                tuplaLogica: parsed.raw,
                tuplaIntermedia: `(${pagRelativa}, ${despPagina})`,
                tuplaFisica: null,
                formula: null,
                refPagina: null,
                refSegmento: null
            };
        }

        const { base: baseSeg, longitud: longSeg } = mapaSegs.get(numSeg);

        if (pagRelativa >= longSeg) {
            pasos.push(`Si ${pagRelativa} < ${longSeg} → Falso → Error de Segmentación`);
            return {
                tecnica: 'PAGSEG',
                inciso,
                entrada: parsed.raw,
                numSeg,
                despSeg,
                pagRelativa,
                despPagina,
                baseSeg,
                longSeg,
                pagGlobal: null,
                marco: null,
                tamPagina,
                exito: false,
                tipoError: 'Error de Segmentación',
                detalleError: `La página relativa (${pagRelativa}) excede o iguala la longitud del segmento (${longSeg}).`,
                validacionTexto: `${pagRelativa} < ${longSeg} (Falso)`,
                pasos,
                dirFisica: null,
                tuplaLogica: parsed.raw,
                tuplaIntermedia: `(${pagRelativa}, ${despPagina})`,
                tuplaFisica: null,
                formula: null,
                refPagina: null,
                refSegmento: numSeg
            };
        }

        const pagGlobal = baseSeg + pagRelativa;
        pasos.push(`Si ${pagRelativa} < ${longSeg} (Verdadero) → base + #página = ${baseSeg} + ${pagRelativa} = ${pagGlobal}`);

        if (!mapaPaginas.has(pagGlobal)) {
            pasos.push(`Página global ${pagGlobal} no existe en la tabla de páginas → Error de Paginación`);
            return {
                tecnica: 'PAGSEG',
                inciso,
                entrada: parsed.raw,
                numSeg,
                despSeg,
                pagRelativa,
                despPagina,
                baseSeg,
                longSeg,
                pagGlobal,
                marco: null,
                tamPagina,
                exito: false,
                tipoError: 'Error de Paginación',
                detalleError: `La página global ${pagGlobal} no existe en la tabla de páginas.`,
                validacionTexto: `Pág. ${pagGlobal} inexistente`,
                pasos,
                dirFisica: null,
                tuplaLogica: parsed.raw,
                tuplaIntermedia: `(${pagRelativa}, ${despPagina})`,
                tuplaFisica: null,
                formula: null,
                refPagina: null,
                refSegmento: numSeg
            };
        }

        const marco = mapaPaginas.get(pagGlobal);
        const dirFisica = marco * tamPagina + despPagina;
        pasos.push(`(${marco}, ${despPagina}) = ${marco} × ${tamPagina} + ${despPagina} = ${dirFisica}`);

        return {
            tecnica: 'PAGSEG',
            inciso,
            entrada: parsed.raw,
            numSeg,
            despSeg,
            pagRelativa,
            despPagina,
            baseSeg,
            longSeg,
            pagGlobal,
            marco,
            tamPagina,
            exito: true,
            tipoError: null,
            detalleError: null,
            validacionTexto: `${pagRelativa} < ${longSeg} → Pág. ${pagGlobal} → M.${marco}`,
            pasos,
            dirFisica,
            tuplaLogica: parsed.raw,
            tuplaIntermedia: `(${pagRelativa}, ${despPagina})`,
            tuplaFisica: `(${marco}, ${despPagina})`,
            formula: `${marco} × ${tamPagina} + ${despPagina}`,
            refPagina: pagGlobal,
            refSegmento: numSeg
        };
    });
}