/* Efemérides: selector de tres meses (actual y los dos siguientes). */
(function () {
  const CSV_URL = "data/efemerides.csv";
  const CARPETA_FOTOS = "img/efemerides/";
  const MESES = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
  ];
  const COLOR = {
    literatura: "#7B1C3E",
    musica: "#b5532f",
    "artes visuales": "#9a6b1f",
    historia: "#5b4636",
    "lengua y tradiciones": "#5b2a4e",
    "casa de la cultura": "#3a1220",
  };
  const el = (id) => document.getElementById(id);
  const norm = (s) => (s || "").toString().normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
  const esc = (s) => (s || "").replace(/[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  function leerCSV(t) {
    t = t.replace(/^\uFEFF/, "");
    const h = t.split(/\r?\n/)[0];
    const sep = (h.match(/;/g) || []).length > (h.match(/,/g) || []).length ? ";" : ",";
    const filas = [];
    let fila = [], campo = "", q = false;
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (q) {
        if (c === '"') {
          if (t[i + 1] === '"') { campo += '"'; i++; }
          else q = false;
        } else campo += c;
      } else if (c === '"') q = true;
      else if (c === sep) { fila.push(campo); campo = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && t[i + 1] === "\n") i++;
        fila.push(campo); filas.push(fila); fila = []; campo = "";
      } else campo += c;
    }
    if (campo || fila.length) { fila.push(campo); filas.push(fila); }
    return filas;
  }

  function aEntradas(filas) {
    if (!filas.length) return [];
    const cab = filas[0].map(norm);
    const col = (k) => cab.findIndex((h) => h.startsWith(k));
    const ix = {
      d: col("dia"), m: col("mes"), y: col("ano"), n: col("nombre"),
      t: col("descripcion"), c: col("categoria"), a: col("ambito"),
      f: col("foto"), p: col("publicar"),
    };
    return filas.slice(1).map((r) => {
      const v = (k) => (ix[k] > -1 ? (r[ix[k]] || "").trim() : "");
      const mv = norm(v("m"));
      let m = MESES.findIndex((x) => norm(x) === mv ||
        (mv.length >= 3 && norm(x).slice(0, 3) === mv.slice(0, 3)));
      if (m < 0 && +mv >= 1 && +mv <= 12) m = +mv - 1;
      return {
        d: parseInt(v("d"), 10), m, y: parseInt(v("y"), 10),
        nombre: v("n"), desc: v("t"), cat: v("c"), amb: v("a"),
        foto: v("f"), pub: norm(v("p")),
      };
    }).filter((e) => e.nombre && e.d >= 1 && e.d <= 31 && e.m >= 0 && e.pub !== "no");
  }

  function renderizar(lista, anioCalendario) {
    const cont = el("efm-linea");
    if (!lista.length) {
      cont.className = "efm-vacio";
      cont.textContent = "Aún no hay efemérides publicadas para este mes. Las iremos agregando.";
      return;
    }
    cont.className = "efm-linea" + (lista.length === 1 ? " uno" : "");
    cont.innerHTML = lista.map((e) => {
      const c = COLOR[norm(e.cat)] || "#6d6a5a";
      const foto = e.foto && (/[\/:]/.test(e.foto) ? e.foto : CARPETA_FOTOS + e.foto);
      const anioTexto = e.y ? `<i>${e.y}</i>` : (anioCalendario ? `<i>${anioCalendario}</i>` : "");
      return `<li class="efm-item" style="--c:${c}"><span class="efm-nodo"></span><article class="efm-tarjeta">
        ${foto ? `<img src="${esc(foto)}" alt="" loading="lazy">` : `<span class="efm-ini">${esc(e.nombre[0])}</span>`}
        <div class="efm-cinta"><b>${e.d}</b><span>${MESES[e.m].slice(0, 3).toUpperCase()}</span>${anioTexto}</div>
        <div class="efm-texto"><small>${esc([e.cat, e.amb].filter(Boolean).join(" · "))}</small><h3>${esc(e.nombre)}</h3><p>${esc(e.desc)}</p></div>
      </article></li>`;
    }).join("");
    cont.querySelectorAll("img").forEach((i) => i.addEventListener("error", () => i.remove()));
  }

  function iniciar(datos) {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const base = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    const mesesVisibles = [0, 1, 2].map((offset) => {
      const fecha = new Date(base.getFullYear(), base.getMonth() + offset, 1);
      return { mes: fecha.getMonth(), anio: fecha.getFullYear(), offset };
    });
    const nav = el("efm-meses");
    const encabezado = el("efm-proxima");
    let seleccionado = 0;

    nav.innerHTML = mesesVisibles.map(({ mes, anio, offset }) => {
      const tiene = datos.some((e) => e.m === mes);
      return `<button type="button" data-offset="${offset}" class="${tiene ? "tiene" : ""}" aria-pressed="${offset === 0}" title="${MESES[mes]} ${anio}">${MESES[mes].slice(0, 3)}</button>`;
    }).join("");

    function mostrar(offset) {
      seleccionado = offset;
      const periodo = mesesVisibles[offset];
      nav.querySelectorAll("button").forEach((b) => {
        b.setAttribute("aria-pressed", Number(b.dataset.offset) === offset ? "true" : "false");
      });
      const lista = datos.filter((e) => e.m === periodo.mes).sort((a, b) => a.d - b.d);
      encabezado.textContent = `Efemérides de ${MESES[periodo.mes]} de ${periodo.anio}`;
      renderizar(lista, periodo.anio);
    }

    nav.addEventListener("click", (ev) => {
      const boton = ev.target.closest("button[data-offset]");
      if (boton) mostrar(Number(boton.dataset.offset));
    });

    mostrar(seleccionado);
  }

  async function cargar() {
    const r = await fetch(CSV_URL, { cache: "no-cache" });
    if (!r.ok) throw new Error("No se pudo cargar " + CSV_URL);
    return r.text();
  }

  cargar().then((t) => iniciar(aEntradas(leerCSV(t)))).catch(() => {
    el("efm-proxima").textContent = "Efemérides";
    el("efm-linea").className = "efm-vacio";
    el("efm-linea").textContent = "No pudimos cargar las efemérides. Intenta de nuevo más tarde.";
  });
})();
