/* =========================================================
   INFRASOL - INFORMES TÉCNICOS
   PARTE 1: CONFIGURACIÓN Y GENERACIÓN DE INFORMES
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    // ==========================================
    // ELEMENTOS PRINCIPALES
    // ==========================================

    const $ = (selector, parent = document) =>
        parent.querySelector(selector);

    const $$ = (selector, parent = document) =>
        [...parent.querySelectorAll(selector)];

    const uniqueId = $("#uniqueId");
    const cantidadEquipos = $("#cantidadEquipos");

    const contenedorInformes = $("#contenedorInformes");
    const plantillaInforme = $("#plantillaInforme");

    const btnGenerarEquipos = $("#btnGenerarEquipos");
    const btnGenerarPDF = $("#btnGenerarPDF");
    const btnReiniciar = $("#btnReiniciar");

    const mensajeEquipos = $("#mensajeEquipos");

    // ==========================================
    // VALIDAR ELEMENTOS DEL HTML
    // ==========================================

    const obligatorios = {
        uniqueId,
        cantidadEquipos,
        contenedorInformes,
        plantillaInforme,
        btnGenerarEquipos,
        btnGenerarPDF,
        btnReiniciar,
        mensajeEquipos
    };

    const faltantes = Object.entries(obligatorios)
        .filter(([, elemento]) => !elemento)
        .map(([nombre]) => nombre);

    if (faltantes.length > 0) {
        console.error("Elementos faltantes:", faltantes);

        alert(
            "No se pudo iniciar INFRASOL. " +
            "Faltan elementos en index.html: " +
            faltantes.join(", ")
        );

        return;
    }

    // ==========================================
    // CONFIGURACIÓN DEL UNIQUE ID
    // ==========================================

    const CLAVE_UNIQUE_ID = "infrasol_ultimo_unique_id";

    function validarCodigo(codigo) {
        return /^ITMU-\d{4,}$/.test(codigo);
    }

    function avanzarUniqueId(codigo, cantidad) {
        const coincidencia =
            codigo.match(/^(ITMU-)(\d+)$/);

        if (!coincidencia) {
            throw new Error("El UNIQUE ID no tiene un formato válido.");
        }

        const prefijo = coincidencia[1];
        const numero = Number(coincidencia[2]);

        return prefijo +
            String(numero + cantidad).padStart(
                coincidencia[2].length,
                "0"
            );
    }

    const codigoGuardado =
        localStorage.getItem(CLAVE_UNIQUE_ID);

    if (codigoGuardado && validarCodigo(codigoGuardado)) {
        uniqueId.value = codigoGuardado;
    } else {
        uniqueId.value = "ITMU-0001";
        localStorage.setItem(
            CLAVE_UNIQUE_ID,
            uniqueId.value
        );
    }

    // ==========================================
    // VARIABLES DEL SISTEMA
    // ==========================================

    let informesGenerados = [];

    let idInformeActual = uniqueId.value.trim();

    // ==========================================
    // GENERAR TABLA DE DATOS TÉCNICOS
    // ==========================================

    function crearTablaEquipo(numero) {
        const tabla = document.createElement("table");

        tabla.className = "tabla-tecnica";

        const campos = [
            ["EQUIPO", "Equipo UPS"],
            ["Marca", "Marca UPS"],
            ["Modelo", "Modelo UPS"],
            ["Serie", "Serie UPS"],
            ["Potencia", "Potencia"],
            ["Tipo Rack / Torre", "Tipo Rack o Torre"],
            ["Tarjeta de red", "Tarjeta de red"],
            ["Soporte para tipo torre", "Soporte para tipo torre"],
            ["Caja de transferencia", "Caja de transferencia"],
            ["EQUIPO", "Equipo de baterías"],
            ["Marca de Batería", "Marca de batería"],
            ["Modelo de la Batería", "Modelo de batería"],
            ["Año de la batería", "Año de batería"],
            ["N° de Baterías", "Número de baterías"],
            ["Voltaje de Baterías", "Voltaje de baterías"]
        ];

        tabla.innerHTML = `
            <thead>
                <tr>
                    <th colspan="2">
                        DATOS TÉCNICOS DEL EQUIPO ${numero}
                    </th>
                </tr>
            </thead>

            <tbody>
                ${campos.map(([etiqueta, descripcion]) => `
                    <tr>
                        <td>${etiqueta}</td>
                        <td>
                            <input
                                type="text"
                                data-descripcion="${descripcion}"
                                aria-label="${descripcion} ${numero}"
                            >
                        </td>
                    </tr>
                `).join("")}
            </tbody>
        `;

        return tabla;
    }

    // ==========================================
    // GENERAR UN INFORME COMPLETO
    // ==========================================

    function crearInforme(numero) {
        const copia = plantillaInforme.content.cloneNode(true);

        const informe = $(".informe-equipo", copia);

        informe.dataset.numeroEquipo = numero;

        const codigo = avanzarUniqueId(
            idInformeActual,
            numero - 1
        );

        $(".valor-unique-id", informe).textContent = codigo;

        // Generar tabla técnica propia
        const contenedorTecnico =
            $(".equipos-generados", informe);

        contenedorTecnico.innerHTML = "";

        contenedorTecnico.appendChild(
            crearTablaEquipo(numero)
        );

        // Guardar referencia del informe
        informesGenerados.push(informe);

        return copia;
    }

    // ==========================================
    // GENERAR TODOS LOS INFORMES
    // ==========================================

    function generarInformes() {
        const cantidad = Math.min(
            4,
            Math.max(
                1,
                Number(cantidadEquipos.value) || 1
            )
        );

        const codigoInicial = uniqueId.value.trim();

        if (!validarCodigo(codigoInicial)) {
            alert(
                "El UNIQUE ID debe tener el formato ITMU-0001."
            );
            uniqueId.focus();
            return;
        }

        idInformeActual = codigoInicial;

        // Evitar duplicar informes anteriores
        contenedorInformes.innerHTML = "";

        informesGenerados = [];

        // Crear los informes independientes
        for (let i = 1; i <= cantidad; i++) {
            contenedorInformes.appendChild(
                crearInforme(i)
            );
        }

        mensajeEquipos.textContent =
            `Se generaron ${cantidad} informe(s) independiente(s).`;

        console.log(
            `Informes generados: ${cantidad}`,
            informesGenerados
        );
    }

    // ==========================================
    // BOTÓN GENERAR EQUIPOS
    // ==========================================

    btnGenerarEquipos.addEventListener(
        "click",
        generarInformes
    );

    // ==========================================
    // GENERACIÓN INICIAL
    // ==========================================

    generarInformes();

    // ==========================================
    // UTILIDADES PARA CADA INFORME
    // ==========================================

    function obtenerCampo(informe, nombre) {
        return informe.querySelector(`[data-campo="${nombre}"]`);
    }

    function obtenerValor(informe, nombre) {
        const campo = obtenerCampo(informe, nombre);
        return campo ? String(campo.value || "").trim() : "";
    }

    function fechaLegible(valorFecha) {
        if (!valorFecha) return "No especificada";

        const [anio, mes, dia] = valorFecha.split("-").map(Number);

        if (!anio || !mes || !dia) return valorFecha;

        return new Date(anio, mes - 1, dia).toLocaleDateString("es-PE", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });
    }

    function actualizarDatosInforme(informe) {
        const campoFecha = obtenerCampo(informe, "fecha");
        const campoLugar = obtenerCampo(informe, "lugarEjecucion");

        const fechaTexto = informe.querySelector(".fecha-trabajos");
        const lugarTexto = informe.querySelector(".lugar-trabajos");

        // Actualizar la fecha del módulo IV
        if (fechaTexto && campoFecha) {
        fechaTexto.textContent = campoFecha.value
        ? fechaLegible(campoFecha.value)
        : "No especificada";
}

        // Actualizar el lugar de ejecución
        if (lugarTexto && campoLugar) {
            lugarTexto.textContent =
                campoLugar.value.trim() || "No especificado";
        }
    }

    // ==========================================
    // FECHA INICIAL EN CADA INFORME
    // ==========================================

    function establecerFechaInicial(informe) {
        const campoFecha = obtenerCampo(informe, "fecha");

        if (campoFecha && !campoFecha.value) {
            const hoy = new Date();

            campoFecha.value =
                `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
        }

        actualizarDatosInforme(informe);
    }

    // ==========================================
    // RUC DEL CLIENTE
    // ==========================================

    const RUC_CLIENTES = {
        "20608300393": "20608300393",
        "20492092313": "20492092313",
        "20607281921": "20607281921",
        "20493020618": "20493020618"
    };

const LOCALES_CLIENTES = {
    "20608300393": [
        "Jockey Plaza - PVH",
        "Higuereta - PVH",
        "Brasil - PVH",
        "Cortijo - PVH",
        "Callao - PVH",
        "Ate - PVH",
        "Bolichera - PVH",
        "Risso - PVH",
        "Los Olivos - PVH",
        "Comas - PVH",
        "Trujillo - PVH",
        "Chiclayo - PVH",
        "Arequipa - PVH",
        "Ceres - PVH",
        "Pro - PVH",
        "Huancayo - PVH",
        "Izaguirre - PVH",
        "Alfonso Ugarte - PVH",
        "Universitaria - PVH",
        "Puente Piedra - PVH",
        "SJ Lurigancho - PVH",
        "Ica - PVH",
        "El Chacarero - PVH",
        "Santa Clara - PVH",
        "Colonial - PVH",
        "Centro Civico - PVH",
        "Chimbote - PVH",
        "Chosica - PVH",
        "Chincha - PVH",
        "Piura - PVH",
        "Huacho - PVH",
        "Nvo Chimbote - PVH",
        "Tacna - PVH",
        "Juliaca - PVH",
        "Guardia Civil - PVH",
        "LurIn - PVH",
        "Talara - PVH",
        "Puno - PVH",
        "San Borja - PVH",
        "Acho - PVH",
        "Huanuco - PVO",
        "Rimac Alcazar - PVH",
        "Huaral - PVH",
        "Sullana - PVH",
        "San Isidro - PVH",
        "Salaverry - PVH",
        "Paita - PVH",
        "Cusco Mall - PVH",
        "Barranca - PVH",
        "Cajamarca - PVH",
        "Brena - PVH",
        "Ventanilla - PVH",
        "Valle Hermoso - PVH",
        "La Molina - PVH",
        "Pucallpa - PVO",
        "Grifo Mexico - PVH",
        "Pisco - PVH",
        "Jaen - PVO",
        "Moquegua - PVH",
        "Talara Municipalidad - PVH",
        "El Agustino - PVH",
        "Armado de canastas",
        "La Curva - PVH",
        "Ves Placita - PVH",
        "Sucre - PVH",
        "Tarapoto - PVO",
        "Ilo - PVH",
        "Tumbes - PVH",
        "Puruchuco - PVH",
        "Chiclayo Aventura - PVH",
        "Miraflores - PVH",
        "Caminos del Inca - PVS",
        "Art Express - PVS",
        "El Ejercito - PVS",
        "Salamanca - PVS",
        "Ayacucho - PVS",
        "Corpac - PVS",
        "Dasso - PVS",
        "San Jorge - PVS",
        "Alameda Sur - PVS",
        "El Tambo Huancayo - PVS",
        "Villa el Salvador - PVS",
        "Multiplaza - PVS",
        "Trujillo Mansiche - PVS",
        "Chorrillos Iglesias - PVS",
        "Magdalena - PVS",
        "Cine Rimac - PVS",
        "Grifo Kio - PVS",
        "La Paz - PVS",
        "Villa Marina - PVS",
        "Proceres - PVS",
        "La Victoria - PVS",
        "La Perla - PVS",
        "Trujillo Valcarcel - PVS",
        "Chaclacayo - PVS",
        "Bolognesi - PVE",
        "Santa Cruz - PVE",
        "Supermercados SKA - PVE",
        "Centro Trujillo - PVE",
        "Jiron de la Union - PVE",
        "San Miguel - PVH",
        "Cusco Wanchaq - PVH",
        "Mercaderes - PVS",
        "Primavera - PVH",
        "Aventura SJL - PVH",
        "Pezet - VIV",
        "Benavides - VIV",
        "Dos de Mayo - VIV",
        "Monterrico - VIV",
        "Javier Prado - VIV",
        "Libertadores - VIV",
        "Asia - VIV",
        "Destinos del Sabor - VIV",
        "Pardo - VIV",
        "Alm. Santa Rosa",
        "Oficinas Morelli"
    ],

    "20492092313": [
        "Zarate 2 - MK",
        "Cusco - MK",
        "Piura 2 - MK",
        "Arequipa 2 - MK",
        "Sullana - MK",
        "Independencia - MK",
        "Callao - MK",
        "Santa Anita - MK",
        "Surco - MK",
        "Arequipa - MK",
        "Chiclayo - MK",
        "Zarate - MK",
        "Trujillo - MK",
        "Piura - MK",
        "Comas - MK",
        "Villa El Salvador - MK",
        "Huancayo - MK",
        "Chincha - MK",
        "Ica - MK",
        "Huacho - MK",
        "Trujillo 2 - MK",
        "Cercado - MK",
        "Chorrillos - MK",
        "Chimbote - MK",
        "Cañete - MK",
        "SMP - MK",
        "SJM - MK",
        "HO (Oficina Central) - MK",
        "Cusco - MK (Centro Comercial)"
    ],

    "20607281921": [
        "Punta Negra",
        "VES Aldea",
        "Arequipa",
        "Arequipa 2",
        "Callao LATAM",
        "Chiclayo",
        "Chiclayo 2",
        "Huachipa",
        "Huachipa Merkao",
        "Huancayo",
        "Piura Aldeas",
        "Punta Hermosa",
        "Trujillo Ventanilla",
        "Ventanilla"
    ],

    "20493020618": [
        "Arequipa - OE",
        "Cajamarca - OE",
        "Cusco - OE",
        "Huanuco - OE",
        "Juliaca - OE",
        "Lima Norte - OE",
        "Megaplaza - OE",
        "Miraflores - OE",
        "Pucallpa - OE",
        "Salaverry - OE",
        "San Borja - OE",
        "SJL - OE",
        "Barranca - OE",
        "Centro Civico - OE",
        "Huancayo - OE",
        "Jiron - OE",
        "Jockey - OE",
        "Mall del Sur - OE",
        "Piura - OE",
        "Primavera - OE",
        "Puruchuco - OE",
        "Sfera Puruchuco - OE",
        "Trujillo - OE"
    ]
};

function actualizarRuc(informe) {
    const cliente = obtenerCampo(informe, "cliente");
    const valorRuc = informe.querySelector(".valor-ruc");
    const campoLocal = obtenerCampo(informe, "lugarEjecucion");

    if (!cliente || !valorRuc || !campoLocal) return;

    const ruc = cliente.value;

    valorRuc.textContent = ruc || "Seleccione un cliente";

    campoLocal.innerHTML = "";

    if (!ruc || !LOCALES_CLIENTES[ruc]) {
        campoLocal.disabled = true;
        campoLocal.innerHTML = `
            <option value="">Primero seleccione un cliente</option>
        `;
        return;
    }

    campoLocal.disabled = false;

    campoLocal.innerHTML = `
        <option value="">Seleccione un local</option>
        ${LOCALES_CLIENTES[ruc]
            .map(local => `<option value="${local}">${local}</option>`)
            .join("")}
    `;

    actualizarDatosInforme(informe);
}
        // ==========================================
    // INICIALIZAR CADA INFORME
    // ==========================================

    function inicializarInforme(informe) {
        establecerFechaInicial(informe);
        actualizarDatosInforme(informe);

        const campoFecha = obtenerCampo(informe, "fecha");
        const campoLugar = obtenerCampo(informe, "lugarEjecucion");
        const campoCliente = obtenerCampo(informe, "cliente");

        if (campoFecha) {
            campoFecha.addEventListener("change", () => {
                actualizarDatosInforme(informe);
            });

            campoFecha.addEventListener("input", () => {
                actualizarDatosInforme(informe);
            });
        }

        if (campoLugar) {
            campoLugar.addEventListener("input", () => {
                actualizarDatosInforme(informe);
            });
        }

        if (campoCliente) {
            campoCliente.addEventListener("change", () => {
                actualizarRuc(informe);
            });
        }

        actualizarRuc(informe);
    }

    // ==========================================
    // RECOMENDACIONES INDEPENDIENTES
    // ==========================================

    function agregarRecomendacion(informe) {
        const lista = informe.querySelector(".lista-recomendaciones");
        if (!lista) return;

        const li = document.createElement("li");
        li.className = "nueva-recomendacion";

        const textarea = document.createElement("textarea");
        textarea.placeholder = "Escriba una nueva recomendación...";
        textarea.className = "campo-recomendacion";

        const eliminar = document.createElement("button");
        eliminar.type = "button";
        eliminar.className = "btn-eliminar-recomendacion";
        eliminar.textContent = "Eliminar";

        eliminar.addEventListener("click", () => li.remove());

        li.append(textarea, eliminar);
        lista.appendChild(li);
        textarea.focus();
    }


    // ==========================================
    // NUMERACIÓN AUTOMÁTICA DE LA MATRIZ
    // ==========================================

    function actualizarNumeracionMatriz(informe) {
        const filas = informe.querySelectorAll(".fila-riesgo");

        filas.forEach((fila, indice) => {
            const numero = String(indice + 1).padStart(2, "0");

            const campoAspecto = fila.querySelector(
                '[data-riesgo="aspecto"]'
            );

            const campoTitulo = fila.querySelector(
                '[data-riesgo="titulo"]'
            );

            if (campoAspecto) {
                const texto = campoAspecto.value
                    .replace(/^\d{2}\.\s*/, "")
                    .trim();

                campoAspecto.value = `${numero}. ${texto}`;
            }

            if (campoTitulo) {
                const texto = campoTitulo.value
                    .replace(/^\d{2}\.\s*/, "")
                    .trim();

                campoTitulo.value = texto
                    ? `${numero}. ${texto}`
                    : `${numero}. `;
            }
        });
    }

    // ==========================================
    // EVENTOS DE RECOMENDACIONES Y MATRIZ
    // ==========================================

    contenedorInformes.addEventListener("click", evento => {

        // AGREGAR RECOMENDACIÓN
        const botonAgregarRecomendacion = evento.target.closest(
            ".btn-agregar-recomendacion"
        );

        if (botonAgregarRecomendacion) {
            const informe = botonAgregarRecomendacion.closest(
                ".informe-equipo"
            );

            if (informe) {
                agregarRecomendacion(informe);
            }
        }

        // ELIMINAR RECOMENDACIÓN
        const botonEliminarRecomendacion = evento.target.closest(
            ".btn-eliminar-recomendacion"
        );

        if (botonEliminarRecomendacion) {
            botonEliminarRecomendacion.closest("li")?.remove();
        }

        // AGREGAR FILA DE RIESGO
        const botonAgregarRiesgo = evento.target.closest(
            ".btn-agregar-riesgo"
        );

        if (botonAgregarRiesgo) {
            const informe = botonAgregarRiesgo.closest(
                ".informe-equipo"
            );

            if (informe) {
                const lista = informe.querySelector(
                    ".lista-filas-riesgos"
                );

                if (lista) {
                    const fila = document.createElement("tr");
                    fila.classList.add("fila-riesgo");

                    fila.innerHTML = `
                        <td>
                            <textarea
                                class="campo-editable-matriz"
                                data-riesgo="aspecto"
                                placeholder="Aspecto evaluado"
                            ></textarea>
                        </td>

                        <td>
                            <textarea
                                class="campo-editable-matriz"
                                data-riesgo="hallazgo"
                                placeholder="Ingrese el hallazgo observado..."
                            ></textarea>
                        </td>

                        <td>
                            <label>Nivel de riesgo</label>

                            <select
                                class="campo-editable-matriz"
                                data-riesgo="nivel"
                            >
                                <option value="ALTO / CRÍTICO">
                                    ALTO / CRÍTICO
                                </option>
                                <option value="MEDIO" selected>
                                    MEDIO
                                </option>
                                <option value="BAJO">
                                    BAJO
                                </option>
                            </select>

                            <label>Título del riesgo</label>

                            <input
                                class="campo-editable-matriz"
                                type="text"
                                data-riesgo="titulo"
                                placeholder="Título del riesgo"
                            >

                            <label>Descripción del riesgo</label>

                            <textarea
                                class="campo-editable-matriz"
                                data-riesgo="descripcion"
                                placeholder="Descripción del riesgo"
                            ></textarea>
                        </td>

                        <td>
                            <textarea
                                class="campo-editable-matriz"
                                data-riesgo="accion"
                                placeholder="Acción correctiva y plazo..."
                            ></textarea>

                            <button
                                type="button"
                                class="btn-eliminar-riesgo"
                            >
                                Eliminar fila
                            </button>
                        </td>
                    `;

                    lista.appendChild(fila);

                    actualizarNumeracionMatriz(informe);
                }
            }
        }

        // ELIMINAR FILA DE RIESGO
        const botonEliminarRiesgo = evento.target.closest(
            ".btn-eliminar-riesgo"
        );

        if (botonEliminarRiesgo) {
            const informe = botonEliminarRiesgo.closest(
                ".informe-equipo"
            );

            botonEliminarRiesgo.closest(".fila-riesgo")?.remove();

            if (informe) {
                actualizarNumeracionMatriz(informe);
            }
        }
    });

    // ==========================================
    // FOTOGRAFÍAS INDEPENDIENTES
    // ==========================================

    contenedorInformes.addEventListener("change", evento => {
        const selector = evento.target.closest(".selector-foto");
        if (!selector) return;

        const archivo = selector.files?.[0];
        if (!archivo) return;

        if (!archivo.type.startsWith("image/")) {
            alert("Seleccione un archivo de imagen válido.");
            selector.value = "";
            return;
        }

        const espacio = selector.closest(".espacio-foto");
        const imagen = espacio?.querySelector(".vista-foto");

        if (!espacio || !imagen) return;

        const lector = new FileReader();

        lector.onload = resultado => {
            imagen.src = resultado.target.result;
            espacio.classList.add("tiene-foto");
        };

        lector.onerror = () => {
            alert("No se pudo leer la fotografía.");
        };

        lector.readAsDataURL(archivo);
    });

    // ==========================================
    // INICIALIZAR LOS INFORMES GENERADOS
    // ==========================================

    const generarInformesOriginal = generarInformes;

    generarInformes = function () {
        generarInformesOriginal();

        $$(".informe-equipo", contenedorInformes).forEach(informe => {
            inicializarInforme(informe);
        });
    };

    // ==========================================
    // REINICIAR NUMERACIÓN
    // ==========================================

    btnReiniciar.addEventListener("click", () => {
        const confirmar = confirm(
            "¿Desea reiniciar la numeración a ITMU-0001?"
        );

        if (!confirmar) return;

        uniqueId.value = "ITMU-0001";
        idInformeActual = "ITMU-0001";

        localStorage.setItem(
            CLAVE_UNIQUE_ID,
            "ITMU-0001"
        );

        generarInformes();

        mensajeEquipos.textContent =
            "La numeración se reinició correctamente.";
    });

    // ==========================================
    // OBTENER INFORMACIÓN DE UN INFORME
    // ==========================================

    function obtenerDatosInforme(informe) {
        const tabla = informe.querySelector(".tabla-tecnica");

        const equipos = tabla
            ? [...tabla.querySelectorAll("tbody tr")].map(fila => ({
                etiqueta: fila.querySelector("td:first-child")
                    ?.textContent.trim() || "",
                dato: fila.querySelector("input")
                    ?.value.trim() || ""
            }))
            : [];

        const recomendaciones = [
            ...informe.querySelectorAll(".lista-recomendaciones li")
        ].map(li => {
            const textarea = li.querySelector("textarea");
            const texto = li.querySelector(".texto-recomendacion");

            return (
                textarea?.value ||
                texto?.textContent ||
                li.textContent
            ).trim();
        }).filter(Boolean);

        const fotografias = [
            ...informe.querySelectorAll(".grupo-fotografico")
        ].map(grupo => ({
            titulo: grupo.querySelector("h3")?.textContent.trim() ||
                "REGISTRO FOTOGRÁFICO",

            fotos: [
                ...grupo.querySelectorAll(".espacio-foto")
            ].map(espacio => {
                const imagen = espacio.querySelector(".vista-foto");

                return {
                    elemento: imagen,
                    cargada:
                        espacio.classList.contains("tiene-foto") &&
                        Boolean(imagen?.src)
                };
            })
        }));
                const matriz = [
            ...informe.querySelectorAll(".fila-riesgo")
        ].map(fila => ({
            aspecto: fila.querySelector('[data-riesgo="aspecto"]')?.value.trim() || "",
            hallazgo: fila.querySelector('[data-riesgo="hallazgo"]')?.value.trim() || "",
            nivel: fila.querySelector('[data-riesgo="nivel"]')?.value || "",
            titulo: fila.querySelector('[data-riesgo="titulo"]')?.value.trim() || "",
            descripcion: fila.querySelector('[data-riesgo="descripcion"]')?.value.trim() || "",
            accion: fila.querySelector('[data-riesgo="accion"]')?.value.trim() || ""
        }));

        const campoCliente = obtenerCampo(informe, "cliente");

        return {
            codigo: informe.querySelector(".valor-unique-id")?.textContent.trim(),

            cliente: obtenerValor(informe, "cliente"),

            clienteNombre:
                campoCliente?.selectedOptions[0]?.textContent.trim() || "",

            rucCliente:
                RUC_CLIENTES[obtenerValor(informe, "cliente")] || "",

            lugar: (() => {
            const campoLocal = obtenerCampo(informe, "lugarEjecucion");

            return campoLocal?.selectedOptions[0]?.textContent.trim() ||
            campoLocal?.value.trim() ||
            "";
            })(),
            lugar: obtenerValor(informe, "lugarEjecucion"),
            area: obtenerValor(informe, "area"),
            equiposEnergizados: obtenerValor(informe, "equiposEnergizados"),

            tecnicoResponsable: obtenerValor(informe, "tecnicoResponsable"),

            fecha: (
                obtenerValor(informe, "fecha") ||
                informe.querySelector('input[type="date"]')?.value ||
                ""
            ).trim(),

            observaciones: obtenerValor(informe, "observaciones"),
            equipos,
            recomendaciones,
            matriz,
            fotografias
        };
    }

    // ==========================================
    // CONVERTIR IMAGEN A FORMATO COMPATIBLE CON PDF
    // ==========================================

    function imagenADataURL(imagen) {
        return new Promise(resolve => {
            if (!imagen) {
                resolve(null);
                return;
            }

            if (imagen.complete && imagen.naturalWidth > 0) {
                try {
                    const canvas = document.createElement("canvas");
                    canvas.width = imagen.naturalWidth;
                    canvas.height = imagen.naturalHeight;

                    const contexto = canvas.getContext("2d");
                    contexto.drawImage(imagen, 0, 0);

                    resolve(canvas.toDataURL("image/jpeg", 0.88));
                } catch (error) {
                    console.warn("No se pudo convertir la imagen:", error);
                    resolve(imagen.src.startsWith("data:") ? imagen.src : null);
                }

                return;
            }

            imagen.addEventListener("load", async () => {
                resolve(await imagenADataURL(imagen));
            }, { once: true });

            imagen.addEventListener("error", () => resolve(null), {
                once: true
            });
        });
    }

    // ==========================================
    // PREPARAR LOGOTIPO
    // ==========================================

    async function prepararLogo() {
        const logo = document.querySelector(".logo");
        if (!logo) return null;

        if (!logo.complete || !logo.naturalWidth) {
            await new Promise(resolve => {
                logo.onload = resolve;
                logo.onerror = resolve;
            });
        }

        if (!logo.naturalWidth) return null;

        const canvas = document.createElement("canvas");
        canvas.width = logo.naturalWidth;
        canvas.height = logo.naturalHeight;

        const contexto = canvas.getContext("2d");
        contexto.drawImage(logo, 0, 0);

        const imagen = contexto.getImageData(
            0, 0, canvas.width, canvas.height
        );

        const pixeles = imagen.data;

        for (let i = 0; i < pixeles.length; i += 4) {
            const r = pixeles[i];
            const g = pixeles[i + 1];
            const b = pixeles[i + 2];

            // Hacer transparente el fondo negro
            if (r < 45 && g < 45 && b < 45) {
                pixeles[i + 3] = 0;
            }
        }

        contexto.putImageData(imagen, 0, 0);

        return canvas.toDataURL("image/png");
    }
        // ==========================================
    // CONFIGURACIÓN DEL PDF
    // ==========================================

    async function descargarPDF() {
        const boton = btnGenerarPDF;
        const textoOriginal = boton.textContent;

        try {
            if (!window.jspdf || !window.jspdf.jsPDF) {
                throw new Error("No se cargó la librería jsPDF.");
            }

            const informes = $$(".informe-equipo", contenedorInformes);

            if (!informes.length) {
                alert("Primero debe generar los equipos.");
                return;
            }

            const codigoInicial = uniqueId.value.trim();

            if (!validarCodigo(codigoInicial)) {
                alert("El UNIQUE ID debe tener el formato ITMU-0001.");
                uniqueId.focus();
                return;
            }

            boton.disabled = true;
            boton.textContent = "Generando PDF...";

            const { jsPDF } = window.jspdf;

            let doc = new jsPDF({
                orientation: "portrait",
                unit: "mm",
                format: "a4"
            });

            if (typeof doc.autoTable !== "function") {
                throw new Error("No se cargó la librería AutoTable.");
            }

            const AZUL = [2, 68, 119];
            const AZUL_OSCURO = [0, 48, 83];
            const CELESTE = [204, 219, 239];
            const GRIS = [75, 85, 99];

            const margenIzq = 15;
            const margenDer = 15;
            const anchoUtil = 180;
            const altoPagina = 297;
            const margenInferior = 18;

            let y = 25;

            const logoData = await prepararLogo();

            // ======================================
            // ENCABEZADO Y PIE DE PÁGINA
            // ======================================

            function encabezadoPie() {
                const total = doc.internal.getNumberOfPages();

                for (let pagina = 1; pagina <= total; pagina++) {
                    doc.setPage(pagina);

                    doc.setFillColor(245, 245, 245);
                    doc.rect(0, 0, 210, 14, "F");

                    doc.setFillColor(64, 83, 110);
                    doc.rect(184, 0, 8, 14, "F");

                    doc.setFillColor(255, 196, 0);
                    doc.rect(192, 0, 8, 14, "F");

                    doc.setFillColor(181, 181, 181);
                    doc.rect(200, 0, 10, 14, "F");

                    if (logoData) {
                        doc.addImage(
                            logoData,
                            "PNG",
                            12,
                            1.5,
                            11,
                            11
                        );
                    }

                    doc.setDrawColor(40, 40, 40);
                    doc.setLineWidth(0.25);
                    doc.line(15, 279, 195, 279);

                    doc.setFont("helvetica", "normal");
                    doc.setFontSize(7.5);
                    doc.setTextColor(110, 115, 120);

                    doc.text(
                        "INFRASOL | INFORME TÉCNICO",
                        15,
                        285
                    );

                    doc.text(
                        `Página ${pagina} de ${total}`,
                        195,
                        285,
                        { align: "right" }
                    );
                }
            }

            // ======================================
            // TEXTO CON CONTROL DE SALTO DE PÁGINA
            // ======================================

            function escribirTexto(contenido, opciones = {}) {
                const tam = opciones.tam || 9;
                const x = opciones.x ?? margenIzq;
                const ancho = opciones.ancho || anchoUtil;
                const estilo = opciones.estilo || "normal";
                const color = opciones.color || GRIS;

                doc.setFont("helvetica", estilo);
                doc.setFontSize(tam);
                doc.setTextColor(...color);

                const lineas = doc.splitTextToSize(
                    String(contenido || "—"),
                    ancho
                );

                const alto = lineas.length * tam * 0.43 + 2;

                if (y + alto > altoPagina - margenInferior) {
                    doc.addPage();
                    y = 25;
                }

                doc.text(lineas, x, y);
                y += alto + (opciones.espacio ?? 2);
            }

            // ======================================
            // TÍTULO DE SECCIÓN
            // ======================================

            function tituloSeccion(titulo) {
                if (y > altoPagina - 35) {
                    doc.addPage();
                    y = 25;
                }

                y += 3;

                doc.setFont("helvetica", "bold");
                doc.setFontSize(11);
                doc.setTextColor(...AZUL_OSCURO);

                const lineas = doc.splitTextToSize(titulo, anchoUtil);
                doc.text(lineas, margenIzq, y);

                y += lineas.length * 5 + 3;
            }

            // ======================================
            // TABLA PDF
            // ======================================

            function crearTablaPDF(cabecera, cuerpo, opciones = {}) {
                doc.autoTable({
                    startY: y,
                    head: cabecera ? [cabecera] : undefined,
                    body: cuerpo,
                    theme: "grid",

                    margin: {
                        left: margenIzq,
                        right: margenDer,
                        top: 25,
                        bottom: margenInferior
                    },

                    styles: {
                        font: "helvetica",
                        fontSize: opciones.fontSize || 8.5,
                        cellPadding: 2.2,
                        textColor: [55, 65, 75],
                        lineColor: [40, 40, 40],
                        lineWidth: 0.2,
                        overflow: "linebreak",
                        valign: "middle"
                    },

                    headStyles: {
                        fillColor: CELESTE,
                        textColor: AZUL_OSCURO,
                        fontStyle: "bold",
                        halign: "center"
                    },

                   
                    alternateRowStyles: {
                        fillColor: [248, 251, 253]
                    },

                    columnStyles: opciones.columnStyles || {},

                    rowPageBreak: "avoid"
                });

                y = doc.lastAutoTable.finalY + 5;
            }

            // ======================================
            // GENERAR CADA INFORME
            // ======================================

            for (let indice = 0; indice < informes.length; indice++) {
                const informe = informes[indice];

                // Crear un PDF independiente para cada equipo
                doc = new jsPDF({
                    orientation: "portrait",
                    unit: "mm",
                    format: "a4"
                });

                y = 25;

                const datos = obtenerDatosInforme(informe);

                // I. PORTADA Y NÚMERO
                doc.setFont("helvetica", "bold");
                doc.setFontSize(13);
                doc.setTextColor(...AZUL_OSCURO);

                const titulo =
                    `INFORME TÉCNICO DE MANTENIMIENTO PREVENTIVO DE UPS Y TRANSFORMADORES N° ${datos.codigo}`;

                const lineasTitulo = doc.splitTextToSize(titulo, 175);

                doc.text(lineasTitulo, 105, y, { align: "center" });

                y += lineasTitulo.length * 6 + 5;

                doc.setDrawColor(...AZUL);
                doc.setLineWidth(0.6);
                doc.line(margenIzq, y, 195, y);
                y += 8;


                // I. REQUERIMIENTO

                // PRIMERO: CUADRO DE CONCEPTO Y DETALLE
                crearTablaPDF(
                    ["CONCEPTO", "DETALLE"],
                    [
                        [
                            "Cliente",
                            datos.clienteNombre
                                ? `${datos.clienteNombre} (RUC: ${datos.rucCliente})`
                                : "No especificado"
                        ],
[
    "Local / Área",
    [datos.lugar, datos.area]
        .filter(Boolean)
        .join(" | ") || "No especificado"
],
[
    "Equipos Energizados",
    datos.equiposEnergizados || "No especificado"
],
[
    "Fecha de Intervención",
    fechaLegible(datos.fecha)
],
                        [
                            "Técnico Responsable",
                            datos.tecnicoResponsable || "No especificado"
                        ]
                    ]
                );

                // SEGUNDO: TÍTULO DEL MÓDULO I
                tituloSeccion("I. REQUERIMIENTO");

                escribirTexto(
                    "Brindar el servicio de mantenimiento preventivo de los equipos de UPS, baterías y transformadores."
                );

// ======================================
// II. EPPS Y EQUIPO PARA LA EJECUCIÓN
// ======================================

tituloSeccion(
    "II. EPPS Y EQUIPO PARA LA EJECUCIÓN DEL SERVICIO"
);

const epps = [
    ...informe.querySelectorAll(".lista-epps li")
];

if (epps.length > 0) {
    epps.forEach(item => {
        const texto = item.textContent.trim();

        const lineas = doc.splitTextToSize(texto, anchoUtil - 8);

        // Viñeta circular
        doc.setFillColor(55, 65, 75);
        doc.circle(margenIzq + 2, y - 1, 0.5, "F");

        // Texto sin bordes ni recuadros
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(55, 65, 75);

        doc.text(lineas, margenIzq + 7, y);

        y += lineas.length * 4.5 + 2;
    });
} else {
    escribirTexto("No se registraron equipos de protección.");
}
                // III. DATOS TÉCNICOS
                tituloSeccion("III. DATOS TÉCNICOS DEL EQUIPO");

                crearTablaPDF(
                    ["Descripción", "Dato registrado"],
                    datos.equipos.map(item => [
                        item.etiqueta,
                        item.dato || "No especificado"
                    ])
                );

                // IV. TRABAJOS REALIZADOS
                tituloSeccion("IV. TRABAJOS REALIZADOS");

                escribirTexto(
                    `El ${fechaLegible(datos.fecha)}, el equipo técnico de INFRASOL hizo el ingreso a las instalaciones de ${datos.lugar || "No especificado"} para realizar los trabajos de mantenimiento preventivo de los UPS, banco de baterías y transformador.`
                );


// ======================================
// ACTIVIDADES DE MANTENIMIENTO
// CONSERVAR TÍTULOS Y SUBTÍTULOS DEL INFORME
// ======================================

const elementosActividades = [
    ...informe.querySelectorAll(
        ".actividades-mantenimiento > h3, .actividades-mantenimiento > .actividad"
    )
];

elementosActividades.forEach(elemento => {

    // TÍTULOS PRINCIPALES:
    // Mantenimiento Preventivo del UPS...
    // Mantenimiento Preventivo de Transformador
    if (elemento.tagName === "H3") {

        escribirTexto(elemento.textContent.trim(), {
            tam: 10,
            estilo: "bold",
            color: AZUL_OSCURO,
            espacio: 3
        });

        return;
    }

    // SUBTÍTULOS Y DESCRIPCIONES
    const parrafos = [...elemento.querySelectorAll("p")];

    parrafos.forEach((parrafo, indice) => {

        const texto = parrafo.textContent.trim();

        if (!texto) return;

        // Primer párrafo: subtítulo resaltado
        if (indice === 0) {
            escribirTexto(texto, {
                tam: 9,
                estilo: "bold",
                color: AZUL_OSCURO,
                espacio: 1
            });
        }

        // Segundo párrafo: descripción normal
        else {
            escribirTexto(texto, {
                tam: 8.5,
                estilo: "normal",
                color: GRIS,
                espacio: 2
            });
        }
    });

    y += 1;
});

                                // ======================================
                // V. REGISTRO VISUAL
                // CADA SUBPUNTO EN UNA PÁGINA INDEPENDIENTE
                // ======================================

                // Empezar el registro visual en una página nueva
                doc.addPage();
                y = 25;

                // TÍTULO GENERAL
                doc.setFont("helvetica", "bold");
                doc.setFontSize(11);
                doc.setTextColor(...AZUL_OSCURO);

                doc.text("V. REGISTRO VISUAL", margenIzq, y);

                y += 12;

                // RECORRER LOS 7 SUBPUNTOS
                for (
                    let indiceGrupo = 0;
                    indiceGrupo < datos.fotografias.length;
                    indiceGrupo++
                ) {
                    const grupo = datos.fotografias[indiceGrupo];

                    // Cada subpunto, excepto el primero,
                    // comienza obligatoriamente en una página nueva.
                    if (indiceGrupo > 0) {
                        doc.addPage();
                        y = 25;
                    }

                    // ======================================
                    // RECUADRO GRIS DEL SUBPUNTO
                    // ======================================

                    const anchoTitulo = 110;
                    const altoTitulo = 11;
                    const xTitulo = (210 - anchoTitulo) / 2;

                    doc.setFillColor(190, 190, 190);
                    doc.setDrawColor(50, 50, 50);
                    doc.setLineWidth(0.35);

                    doc.rect(
                        xTitulo,
                        y,
                        anchoTitulo,
                        altoTitulo,
                        "FD"
                    );

                    doc.setFont("helvetica", "bold");
                    doc.setFontSize(8);
                    doc.setTextColor(255, 255, 255);

                    doc.text(
                        grupo.titulo.toUpperCase(),
                        105,
                        y + 7,
                        { align: "center" }
                    );

                    y += 22;

                    // ======================================
                    // FOTOGRAFÍAS DEL SUBPUNTO
                    // ======================================

                    const fotosCargadas = grupo.fotos.filter(
                        foto => foto.cargada && foto.elemento
                    );

                    // Si no hay fotografías, conservar la página
                    // y mostrar únicamente el recuadro.
                    if (fotosCargadas.length === 0) {
                        continue;
                    }

                    for (const foto of fotosCargadas) {
                        const imagen = foto.elemento;

                        const imagenData = await imagenADataURL(imagen);

                        if (!imagenData) {
                            continue;
                        }

                        // Dimensiones máximas de cada fotografía
                        const anchoMaximo = 110;
                        const altoMaximo = 78;

                        const proporcion =
                            imagen.naturalHeight / imagen.naturalWidth;

                        let anchoFoto = anchoMaximo;
                        let altoFoto = anchoFoto * proporcion;

                        // Ajustar imágenes verticales
                        if (altoFoto > altoMaximo) {
                            altoFoto = altoMaximo;
                            anchoFoto = altoFoto / proporcion;
                        }

                        // Centrar horizontalmente
                        const xFoto = (210 - anchoFoto) / 2;

                        // Verificar espacio disponible
                        if (y + altoFoto > 265) {
                            console.warn(
                                "No hay espacio suficiente para la fotografía:",
                                grupo.titulo
                            );
                            continue;
                        }

                        // Insertar fotografía
                        try {
                            const formato = imagenData.startsWith("data:image/png")
                                ? "PNG"
                                : "JPEG";

                            doc.addImage(
                                imagenData,
                                formato,
                                xFoto,
                                y,
                                anchoFoto,
                                altoFoto,
                                undefined,
                                "FAST"
                            );

                            // Espacio antes de la siguiente fotografía
                            y += altoFoto + 10;

                        } catch (error) {
                            console.error(
                                "Error al insertar fotografía:",
                                grupo.titulo,
                                error
                            );
                        }
                    }
                }



                // ======================================
                // VI. MATRIZ DE DIAGNÓSTICO, RIESGOS
                // TÉCNICOS Y ACCIONES CORRECTIVAS
                // ======================================

                doc.addPage();
                y = 25;

                tituloSeccion(
                    "VI. MATRIZ DE DIAGNÓSTICO, RIESGOS TÉCNICOS Y ACCIONES CORRECTIVAS"
                );

                const filasMatriz = datos.matriz.map((item, indice) => {
                    const numero = String(indice + 1).padStart(2, "0");

                    const aspecto = (item.aspecto || "")
                        .replace(/^\d{2}\.\s*/, "")
                        .trim();

                    const tituloRiesgo = (item.titulo || "")
                        .replace(/^\d{2}\.\s*/, "")
                        .trim();

                    return [
                        `${numero}. ${aspecto || "Aspecto no especificado"}`,

                        item.hallazgo || "—",

                        [
                            item.nivel || "MEDIO",
                            `${numero}. ${tituloRiesgo || "Riesgo no especificado"}`,
                            item.descripcion || "Sin descripción registrada."
                        ].join("\n\n"),

                        item.accion || "—"
                    ];
                });

                crearTablaPDF(
                    [
                        "ÍTEM / ASPECTO EVALUADO",
                        "HALLAZGO / CONDICIÓN OBSERVADA",
                        "NIVEL DE RIESGO Y SALVEDAD DE GARANTÍA",
                        "ACCIÓN CORRECTIVA Y P  LAZO (SLA)"
                    ],

                    filasMatriz.length
                        ? filasMatriz
                        : [["—", "Sin registros", "—", "—"]],

                    {
                        fontSize: 7.5,

                        columnStyles: {
                            0: { cellWidth: 36 },
                            1: { cellWidth: 48 },
                            2: { cellWidth: 54 },
                            3: { cellWidth: 42 }
                        }
                    }
                );

                // ENCABEZADO Y PIE DEL PDF ACTUAL
                encabezadoPie();

                // DESCARGAR PDF INDEPENDIENTE
                const nombreArchivo =
                    `${datos.codigo}_Informe_Mantenimiento_INFRASOL.pdf`;

                doc.save(nombreArchivo);
            }

            // ==========================================
            // ACTUALIZAR UNIQUE ID DESPUÉS DE GENERAR
            // ==========================================

            const siguienteCodigo = avanzarUniqueId(
                codigoInicial,
                informes.length
            );

            uniqueId.value = siguienteCodigo;
            idInformeActual = siguienteCodigo;

            localStorage.setItem(
                CLAVE_UNIQUE_ID,
                siguienteCodigo
            );

            mensajeEquipos.textContent =
                `Se generaron ${informes.length} PDF independientes. Próximo UNIQUE ID: ${siguienteCodigo}`;

        } catch (error) {
            console.error("Error al generar el PDF:", error);

            alert(
                "Ocurrió un error al generar el PDF. Revise la consola del navegador (F12)."
            );

        } finally {
            boton.disabled = false;
            boton.textContent = textoOriginal;
        }
    }

    // ==========================================
    // CONECTAR BOTÓN GENERAR PDF
    // ==========================================

    btnGenerarPDF.addEventListener("click", descargarPDF);

    // ==========================================
    // GENERACIÓN INICIAL DE INFORMES
    // ==========================================

    generarInformes();

    console.log("INFRASOL iniciado correctamente.");

});
