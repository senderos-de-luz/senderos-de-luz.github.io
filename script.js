// Senderos de Luz — carga el contenido desde la carpeta /contenido
// No hace falta tocar este archivo: el contenido se edita desde Pages CMS.

function escapar(texto) {
  const d = document.createElement("div");
  d.textContent = texto == null ? "" : String(texto);
  return d.innerHTML;
}

// Convierte un texto con saltos de línea en párrafos
function aParrafos(texto) {
  return String(texto || "")
    .split(/\n\s*\n/)
    .map(p => p.trim())
    .filter(Boolean)
    .map(p => "<p>" + escapar(p).replace(/\n/g, "<br>") + "</p>")
    .join("");
}

function formatearFecha(f) {
  if (!f) return "";
  const d = new Date(f);
  if (isNaN(d)) return escapar(f);
  return d.toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" });
}

async function cargar(ruta) {
  try {
    const r = await fetch(ruta + "?v=" + Date.now());
    if (!r.ok) throw new Error(r.status);
    return await r.json();
  } catch (e) {
    console.warn("No se pudo cargar " + ruta, e);
    return null;
  }
}

// ---------- Inicio ----------
async function pintarInicio() {
  const datos = await cargar("contenido/inicio.json");
  if (!datos) return;
  if (datos.titulo) document.getElementById("heroTitulo").textContent = datos.titulo;
  if (datos.subtitulo) document.getElementById("heroSubtitulo").textContent = datos.subtitulo;
  if (datos.imagen_fondo) {
    const hero = document.getElementById("inicio");
    hero.style.backgroundImage =
      "linear-gradient(rgba(251,246,234,.6), rgba(251,246,234,.8)), url('" + encodeURI(datos.imagen_fondo) + "')";
  }
}

// ---------- Textos ----------
async function pintarTextos() {
  const cont = document.getElementById("listaTextos");
  const datos = await cargar("contenido/textos.json");
  const lista = datos && datos.textos ? datos.textos : [];
  if (!lista.length) {
    cont.innerHTML = '<p class="cargando">Pronto habrá nuevos textos ✦</p>';
    return;
  }
  lista.sort((a, b) => new Date(b.fecha || 0) - new Date(a.fecha || 0));
  cont.innerHTML = lista.map(t => `
    <article class="tarjeta">
      ${t.imagen ? `<img src="${encodeURI(t.imagen)}" alt="${escapar(t.titulo)}" loading="lazy">` : ""}
      <div class="tarjeta-cuerpo">
        <h3>${escapar(t.titulo)}</h3>
        <div class="fecha">${formatearFecha(t.fecha)}</div>
        <div class="resumen">${aParrafos(t.contenido)}</div>
        <button class="leer-mas" type="button">Leer más</button>
      </div>
    </article>`).join("");

  activarLeerMas(cont);
}

// Botón "Leer más" para las tarjetas con texto largo
function activarLeerMas(cont) {
  cont.querySelectorAll(".tarjeta").forEach(tarjeta => {
    const boton = tarjeta.querySelector(".leer-mas");
    const resumen = tarjeta.querySelector(".resumen");
    if (!boton || !resumen) return;
    // Si el texto es corto, no hace falta el botón
    if (resumen.scrollHeight <= resumen.clientHeight + 2) boton.hidden = true;
    boton.addEventListener("click", () => {
      const abierta = tarjeta.classList.toggle("abierta");
      boton.textContent = abierta ? "Leer menos" : "Leer más";
    });
  });
}

// ---------- Historias paranormales ----------
async function pintarHistorias() {
  const cont = document.getElementById("listaHistorias");
  const datos = await cargar("contenido/historias.json");
  const lista = datos && datos.historias ? datos.historias.filter(h => h.titulo) : [];
  if (!lista.length) {
    cont.innerHTML = '<p class="cargando">Pronto habrá nuevas historias ✦</p>';
    return;
  }
  lista.sort((a, b) => new Date(b.fecha || 0) - new Date(a.fecha || 0));
  cont.innerHTML = lista.map(h => `
    <article class="tarjeta">
      ${h.imagen ? `<img src="${encodeURI(h.imagen)}" alt="${escapar(h.titulo)}" loading="lazy">` : ""}
      <div class="tarjeta-cuerpo">
        <h3>${escapar(h.titulo)}</h3>
        <div class="fecha">${formatearFecha(h.fecha)}</div>
        <div class="resumen">${aParrafos(h.texto)}</div>
        <button class="leer-mas" type="button">Leer más</button>
      </div>
    </article>`).join("");
  activarLeerMas(cont);
}

// ---------- Cursos ----------
// Solo se admiten enlaces web, de correo o de teléfono
function enlaceSeguro(url) {
  const u = String(url || "").trim();
  return /^(https?:\/\/|mailto:|tel:)/i.test(u) ? u : "";
}

async function pintarCursos() {
  const cont = document.getElementById("listaCursos");
  const datos = await cargar("contenido/cursos.json");
  const lista = datos && datos.cursos ? datos.cursos.filter(c => c.titulo) : [];
  if (!lista.length) {
    cont.innerHTML = '<p class="cargando">Pronto habrá nuevos cursos ✦</p>';
    return;
  }
  cont.innerHTML = lista.map(c => {
    const enlace = enlaceSeguro(c.enlace);
    const datosCurso = [c.cuando, c.lugar, c.precio].filter(Boolean)
      .map(d => `<div class="fecha">${escapar(d)}</div>`).join("");
    return `
    <article class="tarjeta">
      ${c.imagen ? `<img src="${encodeURI(c.imagen)}" alt="${escapar(c.titulo)}" loading="lazy">` : ""}
      <div class="tarjeta-cuerpo">
        <h3>${escapar(c.titulo)}</h3>
        ${datosCurso}
        ${aParrafos(c.descripcion)}
        ${enlace ? `<a class="boton" style="margin-top:12px;padding:10px 26px;font-size:.95rem" href="${escapar(enlace)}" target="_blank" rel="noopener">${escapar(c.texto_boton || "Más información")}</a>` : ""}
      </div>
    </article>`;
  }).join("");
}

// ---------- Consultas ----------
async function pintarConsultas() {
  const cont = document.getElementById("listaConsultas");
  const intro = document.getElementById("introConsultas");
  const datos = await cargar("contenido/consultas.json");
  if (datos && datos.introduccion) {
    intro.innerHTML = aParrafos(datos.introduccion);
    intro.hidden = false;
  }
  const lista = datos && datos.consultas ? datos.consultas.filter(c => c.titulo) : [];
  if (!lista.length) {
    cont.innerHTML = '<p class="cargando">Pronto habrá información sobre consultas ✦</p>';
    return;
  }
  cont.innerHTML = lista.map(c => {
    const enlace = enlaceSeguro(c.enlace);
    const datosConsulta = [c.duracion, c.precio].filter(Boolean)
      .map(d => `<div class="fecha">${escapar(d)}</div>`).join("");
    return `
    <article class="tarjeta">
      ${c.imagen ? `<img src="${encodeURI(c.imagen)}" alt="${escapar(c.titulo)}" loading="lazy">` : ""}
      <div class="tarjeta-cuerpo">
        <h3>${escapar(c.titulo)}</h3>
        ${datosConsulta}
        ${aParrafos(c.descripcion)}
        ${enlace ? `<a class="boton" style="margin-top:12px;padding:10px 26px;font-size:.95rem" href="${escapar(enlace)}" target="_blank" rel="noopener">${escapar(c.texto_boton || "Pedir consulta")}</a>` : ""}
      </div>
    </article>`;
  }).join("");
}

// ---------- Galería ----------
async function pintarGaleria() {
  const cont = document.getElementById("listaGaleria");
  const datos = await cargar("contenido/galeria.json");
  const lista = datos && datos.fotos ? datos.fotos.filter(f => f.foto) : [];
  if (!lista.length) {
    cont.innerHTML = '<p class="cargando">Pronto habrá fotos ✦</p>';
    return;
  }
  cont.innerHTML = lista.map(f => `
    <figure class="foto" data-src="${encodeURI(f.foto)}" data-pie="${escapar(f.descripcion)}">
      <img src="${encodeURI(f.foto)}" alt="${escapar(f.descripcion)}" loading="lazy">
      ${f.descripcion ? `<p>${escapar(f.descripcion)}</p>` : ""}
    </figure>`).join("");

  const visor = document.getElementById("visor");
  cont.querySelectorAll(".foto").forEach(fig => {
    fig.addEventListener("click", () => {
      document.getElementById("visorImg").src = fig.dataset.src;
      document.getElementById("visorPie").textContent = fig.dataset.pie;
      visor.hidden = false;
    });
  });
}

// ---------- Redes sociales ----------
async function pintarRedes() {
  const cont = document.getElementById("listaRedes");
  const datos = await cargar("contenido/redes.json");
  const lista = datos && datos.redes ? datos.redes.filter(r => r.nombre && enlaceSeguro(r.enlace)) : [];
  if (!lista.length) {
    cont.innerHTML = '<p class="cargando">Pronto estaremos en redes ✦</p>';
    return;
  }
  cont.innerHTML = lista.map(r =>
    `<a class="boton" href="${escapar(enlaceSeguro(r.enlace))}" target="_blank" rel="noopener">${escapar(r.nombre)}</a>`
  ).join("");
}

// ---------- Sobre nosotros y Contacto ----------
async function pintarSobreMi() {
  const datos = await cargar("contenido/sobre-mi.json");
  if (!datos) return;
  document.getElementById("sobreTexto").innerHTML = aParrafos(datos.texto);
  if (datos.foto) {
    const img = document.getElementById("sobreFoto");
    img.src = encodeURI(datos.foto);
    img.hidden = false;
  }
}

async function pintarContacto() {
  const datos = await cargar("contenido/contacto.json");
  if (!datos) return;
  let html = aParrafos(datos.texto);
  if (datos.email) {
    html += `<p><a class="boton" href="mailto:${escapar(datos.email)}">Escríbeme</a></p>`;
  }
  if (datos.enlace_redes && datos.nombre_redes) {
    html += `<p><a href="${escapar(datos.enlace_redes)}" target="_blank" rel="noopener">${escapar(datos.nombre_redes)}</a></p>`;
  }
  document.getElementById("contactoTexto").innerHTML = html;
}

 // ---------- Libros ----------
async function pintarLibros() {
  const cont = document.getElementById("listaLibros");
  const datos = await cargar("contenido/libros.json");
  const lista = datos && datos.libros ? datos.libros.filter(l => l.titulo) : [];
  if (!lista.length) {
    cont.innerHTML = '<p class="cargando">Pronto habrá nuevos libros ✦</p>';
    return;
  }
  cont.innerHTML = lista.map(l => {
    const pdf = enlaceSeguro(l.pdf) ? encodeURI(l.pdf) : "";
    return `
    <article class="tarjeta">
      ${l.imagen ? `<img src="${encodeURI(l.imagen)}" alt="${escapar(l.titulo)}" loading="lazy">` : ""}
      <div class="tarjeta-cuerpo">
        <h3>${escapar(l.titulo)}</h3>
        ${l.autor ? `<div class="fecha">${escapar(l.autor)}</div>` : ""}
        ${aParrafos(l.descripcion)}
        ${pdf ? `<a class="boton" style="margin-top:12px;padding:10px 26px;font-size:.95rem" href="${pdf}" target="_blank" rel="noopener">Leer PDF</a>` : ""}
      </div>
    </article>`;
  }).join("");
} // ---------- Menú móvil y visor ----------

document.getElementById("menuBoton").addEventListener("click", () => {
  document.getElementById("menu").classList.toggle("abierto");
});
document.querySelectorAll("#menu a").forEach(a =>
  a.addEventListener("click", () => document.getElementById("menu").classList.remove("abierto"))
);
const visor = document.getElementById("visor");
visor.addEventListener("click", e => {
  if (e.target === visor || e.target.classList.contains("visor-cerrar")) visor.hidden = true;
});
document.addEventListener("keydown", e => { if (e.key === "Escape") visor.hidden = true; });

document.getElementById("anio").textContent = "2020–" + new Date().getFullYear();

pintarInicio();
pintarTextos();
pintarHistorias();
pintarCursos();
pintarConsultas();
pintarGaleria();
pintarSobreMi();
pintarRedes();
pintarContacto();
pintarLibros();
