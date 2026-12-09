document.addEventListener("DOMContentLoaded", () => {
  // Año automático en el pie de página
  const anioEl = document.getElementById("anio");
  if (anioEl) {
    anioEl.textContent = new Date().getFullYear();
  }

  // Menú móvil
  const menuBoton = document.getElementById("menuBoton");
  const menu = document.getElementById("menu");
  if (menuBoton && menu) {
    menuBoton.addEventListener("click", () => {
      menu.classList.toggle("abierto");
    });

    menu.querySelectorAll("a").forEach((enlace) => {
      enlace.addEventListener("click", () => {
        menu.classList.remove("abierto");
      });
    });
  }

  // Visor de imágenes (si existe en el HTML)
  const visor = document.getElementById("visor");
  const visorImg = document.getElementById("visorImg");
  const visorPie = document.getElementById("visorPie");
  const visorCerrar = visor ? visor.querySelector(".visor-cerrar") : null;

  function abrirVisor(src, pie = "") {
    if (!visor || !visorImg) return;
    visorImg.src = src;
    visorImg.alt = pie;
    if (visorPie) visorPie.textContent = pie;
    visor.hidden = false;
  }

  function cerrarVisor() {
    if (!visor || !visorImg) return;
    visor.hidden = true;
    visorImg.src = "";
  }

  if (visorCerrar) visorCerrar.addEventListener("click", cerrarVisor);
  if (visor) {
    visor.addEventListener("click", (e) => {
      if (e.target === visor) cerrarVisor();
    });
  }

  // Helper para cargar JSON sin romper la página si falta el archivo
  async function cargarJSON(ruta) {
    try {
      const resp = await fetch(`${ruta}?v=${Date.now()}`);
      if (!resp.ok) return null;
      return await resp.json();
    } catch {
      return null;
    }
  }

  // Renderizar "Quiénes somos"
  function renderQuienesSomos(data) {
    const textoEl = document.getElementById("sobreTexto");
    const fotoEl = document.getElementById("sobreFoto");
    if (!textoEl || !data) return;

    const contenido = data.quienes_somos || data.sobre_mi || data;
    if (!contenido) return;

    if (typeof contenido === "string") {
      textoEl.innerHTML = `<p>${contenido}</p>`;
    } else {
      const parrafos = Array.isArray(contenido.parrafos)
        ? contenido.parrafos.map((p) => `<p>${p}</p>`).join("")
        : contenido.texto
          ? `<p>${contenido.texto}</p>`
          : "";
      textoEl.innerHTML = parrafos;

      if (fotoEl && contenido.foto) {
        fotoEl.src = contenido.foto;
        fotoEl.alt = contenido.alt || "Quiénes somos - Senderos de Luz";
        fotoEl.hidden = false;
      }
    }
  }

  // Renderizar "Rezos poderosos"
  function renderRezos(lista) {
    const contenedor = document.getElementById("listaRezos");
    if (!contenedor || !Array.isArray(lista) || lista.length === 0) return;

    contenedor.innerHTML = lista
      .map(
        (rezo) => `
        <article class="tarjeta-texto">
          <h3>${rezo.titulo || "Rezo"}</h3>
          ${rezo.intencion ? `<p class="subtitulo">${rezo.intencion}</p>` : ""}
          <div class="cuerpo-texto">
            ${
              Array.isArray(rezo.parrafos)
                ? rezo.parrafos.map((p) => `<p>${p}</p>`).join("")
                : `<p>${rezo.texto || ""}</p>`
            }
          </div>
        </article>
      `
      )
      .join("");
  }

  // Renderizar "Redes sociales"
  function renderRedesSociales(redes) {
    const contenedor = document.getElementById("redesSociales");
    if (!contenedor || !Array.isArray(redes) || redes.length === 0) return;

    contenedor.innerHTML = `<p>${redes
      .filter((r) => r.url)
      .map(
        (r) =>
          `<a href="${r.url}" target="_blank" rel="noopener noreferrer">${r.nombre}</a>`
      )
      .join(" · ")}</p>`;
  }

  // Renderizar "Contacto"
  function renderContacto(contacto) {
    const contenedor = document.getElementById("contactoTexto");
    if (!contenedor || !contacto) return;

    if (typeof contacto === "string") {
      contenedor.innerHTML = `<p>${contacto}</p>`;
      return;
    }

    const partes = [];
    if (contacto.mensaje) partes.push(`<p>${contacto.mensaje}</p>`);
    if (contacto.email) {
      partes.push(
        `<p><a href="mailto:${contacto.email}">${contacto.email}</a></p>`
      );
    }
    if (partes.length > 0) {
      contenedor.innerHTML = partes.join("");
    }
  }

  // Inicialización de datos (intenta datos.json y también archivos individuales si existen)
  (async function iniciar() {
    const datosGenerales = await cargarJSON("datos.json");
    const rezosIndependientes = await cargarJSON("rezos.json");
    const redesIndependientes = await cargarJSON("redes.json");

    if (datosGenerales) {
      const heroTitulo = document.getElementById("heroTitulo");
      const heroSubtitulo = document.getElementById("heroSubtitulo");
      if (heroTitulo && datosGenerales.titulo) heroTitulo.textContent = datosGenerales.titulo;
      if (heroSubtitulo && datosGenerales.subtitulo) heroSubtitulo.textContent = datosGenerales.subtitulo;

      renderQuienesSomos(datosGenerales);
      renderRezos(datosGenerales.rezos_poderosos || datosGenerales.rezos);
      renderRedesSociales(datosGenerales.redes_sociales || datosGenerales.redes);
      renderContacto(datosGenerales.contacto);
    }

    if (Array.isArray(rezosIndependientes)) {
      renderRezos(rezosIndependientes);
    }

    if (Array.isArray(redesIndependientes)) {
      renderRedesSociales(redesIndependientes);
    }
  })();
});
