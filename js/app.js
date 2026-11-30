/* =========================================================
   App del sitio. Todo el contenido sale de datos.json.
   - Lo que falta en datos.json NO se inventa: el público no ve nada raro,
     y quien administra (entrando con ?admin=1) ve recuadros "Información pendiente".
   ========================================================= */
(function () {
  'use strict';

  const ROOT = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* sin almacenamiento */ } },
  };
  const get = (o, path) => path.split('.').reduce((a, k) => (a == null ? undefined : a[k]), o);
  const vacio = (v) => v == null || v === '' || (Array.isArray(v) && v.length === 0) || (typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 0);
  const nf = (n, dec = 0) => Number(n).toLocaleString('es-CO', { minimumFractionDigits: dec, maximumFractionDigits: dec });

  const ICONS = window.ICONS || {};
  const BRANDS = window.BRANDS || {};
  const icon = (n, cls) => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[n] || ''}</svg>`;
  const brand = (k, fill) => {
    const b = BRANDS[k]; if (!b) return '';
    return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="${fill || b.hex}" d="${b.path}"/></svg>`;
  };

  // En WordPress (window.IV_CFG) las páginas y archivos tienen otras direcciones
  const CFG = window.IV_CFG || null;
  const url = (p) => {
    if (!CFG) return p;
    const m = /^([a-z0-9-]+)\.html(.*)$/.exec(p);
    if (m) return (CFG.rutas[m[1]] || CFG.base) + m[2];
    if (/^(img|video|fonts)\//.test(p)) return CFG.tema + p;
    return p;
  };
  const PAGINAS = [
    ['inicio', 'Inicio', url('index.html')],
    ['quienes', 'Quiénes somos', url('quienes-somos.html')],
    ['servicios', 'Servicios', url('servicios.html')],
    ['reciclar', 'Cómo reciclar', url('como-reciclar.html')],
    ['rutas', 'Rutas y horarios', url('rutas-y-horarios.html')],
    ['toneladas', 'Toneladas aprovechadas', url('toneladas.html'), 'Toneladas'],
    ['noticias', 'Noticias', url('noticias.html')],
    ['contacto', 'Contacto', url('contacto.html')],
  ];

  /* Versión pequeña: Toneladas y Noticias solo aparecen en el menú cuando ya hay datos
     (o si estás viendo esa página, o en modo administrador). */
  const OPCIONALES = { toneladas: () => !vacio(D.toneladas), noticias: () => !vacio(D.noticias) };
  const paginasVisibles = (actual) => PAGINAS.filter(([id]) => !OPCIONALES[id] || OPCIONALES[id]() || id === actual || document.body.classList.contains('es-admin'));

  /* Lista de todo lo que puede faltar. Sirve para los recuadros y para la lista de pendientes. */
  const CAMPOS = {
    'empresa.fundacion': ['Año de fundación', 'Cifras del inicio y Quiénes somos'],
    'empresa.telefono': ['Teléfono', 'Encabezado, pie y Contacto'],
    'empresa.whatsapp': ['Número de WhatsApp (con indicativo, ej. 573001234567)', 'Botón del encabezado, botón flotante y trámites'],
    'empresa.correo': ['Correo electrónico', 'Pie y Contacto'],
    'empresa.direccion': ['Dirección', 'Pie y Contacto'],
    'empresa.horario': ['Horario de atención', 'Encabezado, pie y Contacto'],
    'empresa.mapaUrl': ['Mapa o cómo llegar (enlace de inserción de Google Maps; también se puede agregar un video corto de cómo llegar)', 'Contacto'],
    'redes.facebook': ['Enlace de Facebook', 'Encabezado, pie y Contacto'],
    'redes.instagram': ['Enlace de Instagram', 'Encabezado, pie y Contacto'],
    'redes.tiktok': ['Enlace de TikTok', 'Encabezado, pie y Contacto'],
    'redes.youtube': ['Enlace de YouTube', 'Encabezado, pie y Contacto'],
    'inicio.galeria': ['Galería: de 6 a 8 fotos buenas (recicladores con uniforme, sin basura ni piso sucio)', 'Inicio'],
    'inicio.video': ['Un video corto (formato vertical)', 'Inicio'],
    'quienes.historia': ['Historia de la asociación', 'Quiénes somos'],
    'quienes.mision': ['Misión', 'Quiénes somos'],
    'quienes.vision': ['Visión', 'Quiénes somos'],
    'quienes.objetivoGeneral': ['Objetivo general', 'Quiénes somos'],
    'quienes.objetivos': ['Objetivos específicos (lista)', 'Quiénes somos'],
    'quienes.trabajoSocial': ['Trabajo social con los recicladores y sus familias (actividades, capacitaciones, jornadas)', 'Quiénes somos'],
    'quienes.equipo': ['Equipo (solo con autorización escrita para publicar nombre y foto)', 'Quiénes somos'],
    'quienes.certificaciones': ['Certificaciones y registros (si existen)', 'Quiénes somos'],
    'legal.razonSocial': ['Razón social (nombre legal completo)', 'Pie y Quiénes somos'],
    'legal.nit': ['NIT', 'Pie y Quiénes somos'],
    'legal.representanteLegal': ['Representante legal', 'Quiénes somos'],
    'legal.politicaDatosUrl': ['Política de tratamiento de datos personales (revisada por un abogado)', 'Pie y formulario de Contacto'],
    'servicios.reciben': ['Materiales que recibimos', 'Servicios'],
    'servicios.recolectan': ['Qué recolectamos y dónde', 'Servicios'],
    'servicios.comoPedir': ['Pasos para pedir el servicio', 'Servicios'],
    'servicios.tarifa': ['Costo y condiciones de la recolección (¿desde qué cantidad es gratis, por ejemplo 250 kg?, ¿cuánto cuesta por debajo de ese peso?)', 'Servicios'],
    'servicios.certificados': ['Certificados de aprovechamiento: cómo se solicitan o dónde se descargan', 'Servicios'],
    'servicios.contratoUrl': ['Contrato de condiciones uniformes (enlace al documento)', 'Servicios'],
    'servicios.bodega': ['Estación de clasificación y aprovechamiento (la bodega): dónde queda y qué se hace allí', 'Servicios'],
    'quienes.normatividad': ['Normatividad que cumple la asociación (normas, con enlace si existe)', 'Quiénes somos'],
    'zonas': ['Zonas o rutas con días, horario y a quién contactar', 'Rutas y horarios, buscador del inicio'],
    'toneladas': ['Toneladas de cada mes (año, mes, aprovechadas y rechazo)', 'Toneladas aprovechadas, cifras del inicio'],
    'noticias': ['Noticias con foto', 'Noticias, inicio'],
  };

  let D = {};
  const vistos = new Set();
  const faltantes = () => Object.keys(CAMPOS).filter((k) => vacio(get(D, k)));
  const pend = (path, extra) => {
    const c = CAMPOS[path] || [path, ''];
    vistos.add(path);
    return `<div class="pendiente" role="note"><strong>Información pendiente</strong>${esc(c[0])}${extra ? ' — ' + esc(extra) : ''}</div>`;
  };

  const waLink = (msg) => {
    let n = String((D.empresa && D.empresa.whatsapp) || '').replace(/\D/g, '');
    if (!n) return null;
    if (n.length === 10 && n[0] === '3') n = '57' + n;
    return `https://wa.me/${n}?text=${encodeURIComponent(msg || '')}`;
  };
  const nombre = () => (D.empresa && D.empresa.nombre) || 'Nuestra asociación';
  const msgBase = () => `Hola, quiero información sobre el servicio de reciclaje de ${nombre()}.`;
  const msgRecoleccion = () => `Hola, quiero pedir una recolección de material reciclable. Mi barrio es: `;

  const fechaLarga = (iso) => {
    const d = new Date(iso + 'T00:00:00Z');
    if (isNaN(d)) return iso;
    return d.toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  };
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  /* ---------- Accesibilidad (tamaño de letra y contraste) ---------- */
  const NIVELES = ['Normal', 'Grande', 'Más grande', 'Muy grande'];
  function aplicarPrefs() {
    const t = store.get('tam'); if (t) ROOT.dataset.tam = t;
    ROOT.classList.toggle('alto-contraste', store.get('contraste') === '1');
  }
  function cambiarTam(delta) {
    let t = parseInt(ROOT.dataset.tam || '0', 10) + delta;
    t = Math.max(0, Math.min(3, t));
    ROOT.dataset.tam = String(t); store.set('tam', String(t));
    const n = $('#a11y-nivel'); if (n) n.textContent = NIVELES[t];
  }
  function ponerContraste(on) {
    ROOT.classList.toggle('alto-contraste', on); store.set('contraste', on ? '1' : '0');
    const b = $('[data-a11y="contraste"]'); if (b) b.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
  function restablecerA11y() {
    delete ROOT.dataset.tam; store.del('tam'); ponerContraste(false);
    const n = $('#a11y-nivel'); if (n) n.textContent = NIVELES[0];
  }

  /* ---------- Redes ---------- */
  function htmlRedes(grande, clase) {
    const r = D.redes || {};
    const lista = [['facebook', 'Facebook'], ['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['youtube', 'YouTube'], ['x', 'X']]
      .filter(([k]) => !vacio(r[k]));
    if (!lista.length) return '';
    return `<div class="${clase || 'redes'}${grande ? ' redes--grande' : ''}" role="list">${lista.map(([k, n]) =>
      `<a role="listitem" href="${esc(r[k])}" target="_blank" rel="noopener" aria-label="${n} de ${esc(nombre())}" title="${n}">${brand(k)}</a>`).join('')}</div>`;
  }

  /* ---------- Encabezado y pie ---------- */
  function renderCabecera(pagina) {
    const e = D.empresa || {};
    const wa = waLink(msgBase());
    const nav = paginasVisibles(pagina).map(([id, txt, href, corto]) => `<li><a href="${href}"${id === pagina ? ' aria-current="page"' : ''}>${corto || txt}</a></li>`).join('');
    const hoja = paginasVisibles(pagina).map(([id, txt, href]) => `<li><a href="${href}"${id === pagina ? ' aria-current="page"' : ''}>${txt}</a></li>`).join('');
    const botonWa = wa
      ? `<a class="btn btn--wa btn--chico cabecera__wa cab__wa" href="${esc(wa)}" target="_blank" rel="noopener" aria-label="Escribir por WhatsApp">${brand('whatsapp', '#fff')}<span>WhatsApp</span></a>`
      : `<span class="pend-chip cabecera__wa cab__wa">Falta WhatsApp</span>`;
    if (!wa) vistos.add('empresa.whatsapp');
    const contactoMini = [
      e.telefono ? `<li>${icon('phone')}<a href="tel:${esc(String(e.telefono).replace(/[^\d+]/g, ''))}">${esc(e.telefono)}</a></li>` : '',
      e.correo ? `<li>${icon('mail')}<a href="mailto:${esc(e.correo)}">${esc(e.correo)}</a></li>` : '',
      e.horario ? `<li>${icon('clock')}${esc(e.horario)}</li>` : '',
    ].join('');
    const cab = `
      <header class="cab" id="cabecera">
        <div class="cab__pill">
          <a class="marca" href="${url('index.html')}" aria-label="${esc(nombre())}, ir al inicio">
            <img src="${url('img/logo-sm.png')}?v=20261130" width="48" height="48" alt="">
            <span class="marca__texto"><strong>${esc(nombre())}</strong>${e.ciudad ? `<small>${esc(e.ciudad)}</small>` : ''}</span>
          </a>
          <nav class="nav" id="menu-principal" aria-label="Principal"><ul>${nav}</ul></nav>
          <div class="cab__der">
            ${htmlRedes(false, 'avatares')}
            ${botonWa}
            <button class="btn-menu" type="button" aria-expanded="false" aria-controls="hoja-menu" aria-label="Menú" title="Menú"><span class="burger" aria-hidden="true"><i></i><i></i><i></i></span></button>
          </div>
        </div>
      </header>
      <div class="hoja-menu" id="hoja-menu" role="dialog" aria-label="Menú principal">
        <nav aria-label="Menú principal"><ol>${hoja}</ol></nav>
        <div class="hoja-menu__pie">
          ${wa ? `<a class="btn btn--wa btn--grande" href="${esc(wa)}" target="_blank" rel="noopener">${brand('whatsapp', '#fff')}<span>Escríbenos por WhatsApp</span></a>` : ''}
          ${contactoMini ? `<ul class="contacto-mini">${contactoMini}</ul>` : ''}
          ${htmlRedes(false)}
        </div>
      </div>`;
    const saltar = `<a class="saltar" href="#contenido">Saltar al contenido</a>`;
    document.body.insertAdjacentHTML('afterbegin', saltar + cab);

    // menú móvil (hoja a pantalla completa)
    const btn = $('.btn-menu'); const hojaEl = $('#hoja-menu');
    const abrir = (v) => {
      hojaEl.classList.toggle('abierta', v); document.body.classList.toggle('menu-abierto', v);
      btn.setAttribute('aria-expanded', v ? 'true' : 'false'); btn.setAttribute('aria-label', v ? 'Cerrar menú' : 'Menú');
    };
    btn.addEventListener('click', () => abrir(!hojaEl.classList.contains('abierta')));
    document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && hojaEl.classList.contains('abierta')) { abrir(false); btn.focus(); } });
    $$('a', hojaEl).forEach((a) => a.addEventListener('click', () => abrir(false)));
    window.matchMedia('(min-width: 1161px)').addEventListener('change', (m) => { if (m.matches) abrir(false); });
  }

  /* Accesibilidad: botón flotante con panel (tamaño de letra y alto contraste) */
  function renderAccesibilidad() {
    const nivel = parseInt(ROOT.dataset.tam || '0', 10);
    document.body.insertAdjacentHTML('beforeend', `
      <div class="a11y-fab">
        <div class="a11y-panel" id="a11y-panel" role="group" aria-labelledby="a11y-titulo" hidden>
          <h2 id="a11y-titulo">Accesibilidad</h2>
          <div class="fila"><span id="a11y-lbl-letra">Tamaño del texto</span>
            <span class="pasos-letra" role="group" aria-labelledby="a11y-lbl-letra">
              <button type="button" class="mini" data-a11y="menos" aria-label="Reducir el texto">${icon('minus')}</button>
              <span class="nivel" id="a11y-nivel" aria-live="polite">${NIVELES[nivel] || NIVELES[0]}</span>
              <button type="button" class="mini" data-a11y="mas" aria-label="Aumentar el texto">${icon('plus')}</button>
            </span></div>
          <div class="fila"><span id="a11y-lbl-contraste">Alto contraste</span>
            <button type="button" class="interruptor" data-a11y="contraste" role="switch" aria-labelledby="a11y-lbl-contraste" aria-pressed="${ROOT.classList.contains('alto-contraste')}"></button></div>
          <button type="button" class="btn btn--borde btn--chico restablecer" data-a11y="reset">${icon('rotate-ccw')} Restablecer</button>
        </div>
        <button type="button" class="a11y-fab__btn" id="a11y-boton" aria-expanded="false" aria-controls="a11y-panel" aria-label="Opciones de accesibilidad" title="Accesibilidad">${icon('accessibility')}</button>
      </div>`);
    const boton = $('#a11y-boton'); const panel = $('#a11y-panel');
    const cerrar = () => { panel.hidden = true; boton.setAttribute('aria-expanded', 'false'); };
    boton.addEventListener('click', () => { const abre = panel.hidden; panel.hidden = !abre; boton.setAttribute('aria-expanded', abre ? 'true' : 'false'); });
    document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !panel.hidden) { cerrar(); boton.focus(); } });
    document.addEventListener('click', (ev) => { if (!panel.hidden && !ev.target.closest('.a11y-fab')) cerrar(); });
    $$('[data-a11y]', panel).forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.a11y;
      if (k === 'mas') cambiarTam(1); else if (k === 'menos') cambiarTam(-1);
      else if (k === 'reset') restablecerA11y();
      else ponerContraste(!ROOT.classList.contains('alto-contraste'));
    }));
  }

  function renderPie(pagina) {
    const e = D.empresa || {}; const l = D.legal || {};
    const contacto = [];
    if (e.telefono) contacto.push(`<li>${icon('phone')} <a href="tel:${esc(String(e.telefono).replace(/[^\d+]/g, ''))}">${esc(e.telefono)}</a></li>`);
    if (e.telefono2) contacto.push(`<li>${icon('phone')} <a href="tel:${esc(String(e.telefono2).replace(/[^\d+]/g, ''))}">${esc(e.telefono2)}</a></li>`);
    if (e.correo) contacto.push(`<li>${icon('mail')} <a href="mailto:${esc(e.correo)}">${esc(e.correo)}</a></li>`);
    if (e.direccion) contacto.push(`<li>${icon('map-pin')} ${esc(e.direccion)}${e.ciudad ? ', ' + esc(e.ciudad) : ''}</li>`);
    if (e.horario) contacto.push(`<li>${icon('clock')} ${esc(e.horario)}</li>`);
    const pendContacto = ['empresa.telefono', 'empresa.correo', 'empresa.direccion', 'empresa.horario'].filter((k) => vacio(get(D, k))).map((k) => pend(k)).join('');
    const redes = htmlRedes(true);
    const pendRedes = ['facebook', 'instagram', 'tiktok', 'youtube'].filter((k) => vacio((D.redes || {})[k])).map((k) => pend('redes.' + k)).join('');
    const politica = l.politicaDatosUrl
      ? `<a href="${esc(l.politicaDatosUrl)}" target="_blank" rel="noopener">Política de tratamiento de datos personales</a>`
      : pend('legal.politicaDatosUrl');
    const pie = `
      <footer class="pie">
        <div class="contenedor">
          <div class="pie__grid">
            <div>
              <div class="pie__marca"><img src="${url('img/logo-sm.png')}?v=20261130" width="66" height="66" alt="" loading="lazy"><strong>${esc(nombre())}</strong></div>
              <p>${e.lema ? esc(e.lema) : 'Reciclaje que cuida el ambiente y a las personas que lo hacen posible.'}</p>
            </div>
            <div>
              <h2>Páginas</h2>
              <ul>${paginasVisibles(pagina).map(([id, t, h]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul>
            </div>
            <div>
              <h2>Contacto</h2>
              ${contacto.length ? `<ul class="pie-contacto">${contacto.join('')}</ul>` : `<p><a href="${url('contacto.html')}">Escríbenos desde el formulario de contacto</a></p>`}
              ${pendContacto}
            </div>
            <div${redes ? '' : ' class="solo-admin"'}>
              <h2>Síguenos</h2>
              ${redes || ''}${pendRedes}
            </div>
          </div>
          <div class="pie__legal">
            <span>© ${new Date().getFullYear()} ${esc(l.razonSocial || nombre())}${l.nit ? ' · NIT ' + esc(l.nit) : ''}</span>
            <span>${politica}</span>
          </div>
          ${l.nit ? '' : pend('legal.nit')}
        </div>
      </footer>`;
    document.body.insertAdjacentHTML('beforeend', pie);
    $$('.pie-contacto svg').forEach((s) => { s.style.cssText = 'width:1em;height:1em;vertical-align:-.12em;margin-right:.3rem'; });
  }

  function renderWaFlotante() {
    const wa = waLink(msgBase());
    if (!wa) return;
    document.body.insertAdjacentHTML('beforeend',
      `<a class="wa-flota" href="${esc(wa)}" target="_blank" rel="noopener" aria-label="WhatsApp: ¿Dudas? Escríbenos">${brand('whatsapp', '#fff')}<span>¿Dudas? Escríbenos</span></a>`);
  }

  /* Botones que piden recolección: WhatsApp si hay número; si no, el formulario. */
  function enlazarRecoleccion() {
    const wa = waLink(msgRecoleccion());
    $$('[data-wa-recoleccion]').forEach((a) => {
      if (wa) { a.href = wa; a.target = '_blank'; a.rel = 'noopener'; }
      else { a.href = url('contacto.html') + '?asunto=solicitud#formulario'; }
    });
    $$('[data-wa-general]').forEach((a) => {
      const w = waLink(msgBase());
      if (w) { a.href = w; a.target = '_blank'; a.rel = 'noopener'; } else { a.href = url('contacto.html') + '#formulario'; }
    });
  }

  /* ---------- Textos con datos (data-bind) ---------- */
  function hidratar() {
    $$('[data-bind]').forEach((el) => {
      const v = get(D, el.dataset.bind);
      if (!vacio(v)) el.textContent = v;
    });
    $$('[data-icon]').forEach((el) => { el.innerHTML = icon(el.dataset.icon); });
    $$('[data-brand]').forEach((el) => { el.innerHTML = brand(el.dataset.brand, el.dataset.fill); });
  }

  /* ---------- Piezas reutilizables ---------- */
  const vaciaPublica = (ic, texto) => `<div class="vacio reveal">${icon(ic)}<p>${esc(texto)}</p></div>`;

  function htmlNoticia(n, i) {
    const foto = n.foto ? `<img class="noticia__foto" src="${esc(n.foto)}" alt="${esc(n.fotoAlt || '')}" loading="lazy" width="640" height="360">` : `<span class="noticia__foto" aria-hidden="true"></span>`;
    const parrafos = (n.texto || '').split(/\n{2,}|\n/).filter(Boolean).map((p) => `<p>${esc(p)}</p>`).join('');
    return `<article class="tarjeta noticia reveal" style="--d:${(i % 3) * .08}s">
      ${foto}
      <div class="noticia__cuerpo">
        <time datetime="${esc(n.fecha)}">${esc(fechaLarga(n.fecha))}</time>
        <h3>${esc(n.titulo)}</h3>
        <p>${esc(n.resumen || '')}</p>
        ${n.url ? `<a class="enlace-flecha" href="${esc(n.url)}">Leer la noticia completa ${icon('arrow-right')}</a>` : (parrafos ? `<details><summary>Leer la noticia completa</summary>${parrafos}</details>` : '')}
      </div></article>`;
  }
  const noticiasOrdenadas = () => (D.noticias || []).slice().sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));

  /* ---------- Páginas ---------- */
  const paginas = {};

  paginas.inicio = function () {
    // Buscador de zona
    const zonas = D.zonas || [];
    const dl = $('#lista-zonas');
    const campo = $('#buscar-zona'); const res = $('#buscar-res');
    const chips = $('#chips-zona');
    if (chips && zonas.length) {
      chips.innerHTML = '<span>Prueba con:</span>' + zonas.slice(0, 5).map((z) => `<button type="button" data-zona="${esc(z.nombre)}">${esc(z.nombre)}</button>`).join('');
      $$('[data-zona]', chips).forEach((b) => b.addEventListener('click', () => { campo.value = b.dataset.zona; buscar(); }));
    }
    if (dl) dl.innerHTML = zonas.flatMap((z) => [z.nombre].concat(z.barrios || [])).filter((v, i, a) => v && a.indexOf(v) === i).map((v) => `<option value="${esc(v)}">`).join('');
    const buscar = () => {
      const q = (campo.value || '').trim().toLowerCase();
      if (!zonas.length) {
        res.innerHTML = `<div class="resultado-ruta">Todavía no hay rutas publicadas. <a href="${url('contacto.html')}#formulario">Escríbenos tu barrio</a> y te contamos si llegamos.</div>` + pend('zonas');
        return;
      }
      if (!q) { res.innerHTML = ''; return; }
      const hit = zonas.filter((z) => [z.nombre].concat(z.barrios || []).some((x) => String(x).toLowerCase().includes(q)));
      res.innerHTML = hit.length
        ? hit.map((z) => `<div class="resultado-ruta"><strong>${esc(z.nombre)}</strong><br>${z.dias ? 'Días: ' + esc(z.dias) : ''}${z.horario ? ' · Horario: ' + esc(z.horario) : ''}<br><a href="${url('rutas-y-horarios.html')}?zona=${encodeURIComponent(z.nombre)}">Ver la ruta completa</a></div>`).join('')
        : `<div class="resultado-ruta">No encontramos «${esc(campo.value)}» en las rutas publicadas. <a href="${url('contacto.html')}#formulario">Escríbenos tu barrio</a>.</div>`;
    };
    $('#form-buscar').addEventListener('submit', (ev) => { ev.preventDefault(); buscar(); });
    campo.addEventListener('input', () => { if (zonas.length) buscar(); });
    if (!zonas.length) { res.innerHTML = pend('zonas'); }

    // Trabajo social (lo que casi nadie muestra): solo se publica si hay texto
    const ts = D.quienes && D.quienes.trabajoSocial;
    const sc = $('#social-caja');
    if (!vacio(ts)) {
      const primero = String(ts).split(/\n+/)[0];
      sc.innerHTML = `<div class="social-banda reveal"><div class="icono-caja">${icon('hand-heart')}</div><div><span class="etiqueta">Más que reciclaje</span><h2>Cuidamos a quienes reciclan</h2><p>${esc(primero)}</p><a class="btn btn--borde btn--chico" href="${url('quienes-somos.html')}#trabajo-social">Conoce nuestro trabajo social ${icon('arrow-right')}</a></div></div>`;
    } else { $('#sec-social').classList.add('solo-admin'); sc.innerHTML = pend('quienes.trabajoSocial', 'aparecerá aquí en el inicio'); }

    // Cifras
    const caja = $('#cifras');
    const cifras = [];
    const e = D.empresa || {};
    if (e.fundacion) cifras.push({ n: e.fundacion, t: 'Año de fundación', sep: false });
    if (e.recicladores) cifras.push({ n: e.recicladores, t: 'Recicladores asociados' });
    if ((D.zonas || []).length) cifras.push({ n: D.zonas.length, t: 'Zonas atendidas' });
    const total = (D.toneladas || []).reduce((s, r) => s + (Number(r.aprovechadas) || 0), 0);
    if (total > 0) cifras.push({ n: Math.round(total), t: 'Toneladas aprovechadas desde 2025', dec: 0 });
    const sec = $('#sec-cifras');
    if (cifras.length) {
      caja.innerHTML = `<div class="cifras">${cifras.map((c, i) => `<div class="tarjeta tarjeta--plana cifra reveal" style="--d:${i * .1}s"><div class="cifra__num" data-cuenta="${c.n}" data-dec="${c.dec || 0}" data-sep="${c.sep === false ? 0 : 1}">0</div><div class="cifra__txt">${esc(c.t)}</div></div>`).join('')}</div>`;
      sec.hidden = false;
    }
    const pc = ['empresa.fundacion', 'zonas', 'toneladas'].filter((k) => vacio(get(D, k))).map((k) => pend(k)).join('');
    if (pc) { caja.insertAdjacentHTML('beforeend', pc); sec.hidden = false; if (!cifras.length) sec.classList.add('solo-admin'); }

    // Galería y video
    const gal = (D.inicio && D.inicio.galeria) || [];
    const vid = D.inicio && D.inicio.video;
    const gcaja = $('#galeria');
    let g = '';
    if (gal.length) {
      const n = Math.min(gal.length, 8); const cols = n < 3 ? n : (n % 4 === 0 ? 4 : 3);
      g += `<div class="galeria" style="--cols:${cols}">${gal.slice(0, 8).map((f, i) => `<button type="button" class="reveal" style="--d:${(i % 4) * .06}s" data-foto="${esc(f.src)}" data-alt="${esc(f.alt || '')}" aria-label="Ampliar foto: ${esc(f.alt || 'galería')}"><img src="${esc(f.src)}" alt="${esc(f.alt || '')}" loading="lazy" width="480" height="360"></button>`).join('')}</div>`;
    }
    if (gal.length < 6) g += pend('inicio.galeria', gal.length ? `hay ${gal.length}, faltan ${6 - gal.length}` : '');
    const vcaja = $('#video-caja');
    let v = '';
    if (vid && vid.src) {
      v = `<video class="video-vertical" controls playsinline preload="metadata" ${vid.poster ? `poster="${esc(vid.poster)}"` : ''} aria-label="${esc(vid.titulo || 'Video de la asociación')}"><source src="${esc(vid.src)}" type="video/mp4"></video>`;
    } else { v = pend('inicio.video'); }
    if (gal.length || (vid && vid.src) || document.body.classList.contains('es-admin')) { $('#sec-galeria').hidden = false; }
    gcaja.innerHTML = g; vcaja.innerHTML = v;
    $('#galeria-wrap').classList.toggle('con-video', !!(vid && vid.src));
    if (!(gal.length || (vid && vid.src))) $('#sec-galeria').classList.add('solo-admin');
    $$('[data-foto]').forEach((b) => b.addEventListener('click', () => {
      const dlg = $('#visor'); $('img', dlg).src = b.dataset.foto; $('img', dlg).alt = b.dataset.alt; dlg.showModal();
    }));
    const dlg = $('#visor'); if (dlg) { dlg.addEventListener('click', (ev) => { if (ev.target === dlg || ev.target.closest('[data-cerrar]')) dlg.close(); }); }

    // Últimas noticias
    const ult = noticiasOrdenadas().slice(0, 3);
    const nc = $('#ultimas-noticias');
    if (ult.length) { nc.innerHTML = `<div class="rejilla rejilla--3">${ult.map(htmlNoticia).join('')}</div>`; }
    else { $('#sec-noticias').classList.add('solo-admin'); nc.innerHTML = pend('noticias'); }
  };

  paginas.quienes = function () {
    const q = D.quienes || {}; const l = D.legal || {}; const e = D.empresa || {};
    const parte = (clave, titulo, ic, extra = '') => {
      const v = q[clave];
      if (vacio(v)) return pend('quienes.' + clave);
      return `<article class="tarjeta tarjeta--plana cita-mv reveal"><div class="icono-caja">${icon(ic)}</div><h2>${titulo}</h2>${String(v).split(/\n+/).map((p) => `<p>${esc(p)}</p>`).join('')}${extra}</article>`;
    };
    const historia = vacio(q.historia) ? pend('quienes.historia') : `<div class="reveal"><span class="etiqueta">Nuestra historia</span><h2>Cómo empezamos</h2>${q.historia.split(/\n+/).map((p) => `<p class="lead">${esc(p)}</p>`).join('')}</div>`;
    $('#q-historia').innerHTML = historia + (e.fundacion ? `<p class="reveal"><strong>Fundada en ${esc(e.fundacion)}.</strong></p>` : pend('empresa.fundacion'));
    $('#q-mv').innerHTML = parte('mision', 'Misión', 'target') + parte('vision', 'Visión', 'eye');
    const oe = q.objetivos || [];
    $('#q-obj').innerHTML = (vacio(q.objetivoGeneral) && !oe.length)
      ? pend('quienes.objetivoGeneral') + pend('quienes.objetivos')
      : `<article class="tarjeta tarjeta--plana obj reveal"><div class="obj__general"><h2>Objetivo general</h2>${vacio(q.objetivoGeneral) ? pend('quienes.objetivoGeneral') : `<p>${esc(q.objetivoGeneral)}</p>`}</div><div class="obj__espec"><h2>Objetivos específicos</h2>${oe.length ? `<ul class="lista-chulos">${oe.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>` : pend('quienes.objetivos')}</div></article>`;
    $('#q-social').innerHTML = vacio(q.trabajoSocial)
      ? pend('quienes.trabajoSocial')
      : `<div class="reveal" style="max-width:70ch">${String(q.trabajoSocial).split(/\n+/).map((p) => `<p class="lead">${esc(p)}</p>`).join('')}</div>`;
    if (vacio(q.trabajoSocial)) $('#q-social-sec').classList.add('solo-admin');
    const eq = q.equipo || [];
    $('#q-equipo').innerHTML = eq.length
      ? `<div class="equipo">${eq.map((p, i) => `<div class="tarjeta persona reveal" style="--d:${i * .07}s">${p.foto ? `<img src="${esc(p.foto)}" alt="${esc(p.nombre)}" width="112" height="112" loading="lazy">` : `<span class="avatar" aria-hidden="true"></span>`}<h3>${esc(p.nombre)}</h3><small>${esc(p.cargo || '')}</small></div>`).join('')}</div>`
      : pend('quienes.equipo');
    const ce = q.certificaciones || [];
    $('#q-certs').innerHTML = ce.length
      ? `<ul class="lista-chulos">${ce.map((c) => `<li>${esc(typeof c === 'string' ? c : c.nombre)}${c.entidad ? ` — <small>${esc(c.entidad)}</small>` : ''}</li>`).join('')}</ul>`
      : pend('quienes.certificaciones');
    const datosLegales = [];
    if (l.razonSocial) datosLegales.push(`<li>${icon('building-2')}<div><b>Razón social</b>${esc(l.razonSocial)}</div></li>`);
    if (l.nit) datosLegales.push(`<li>${icon('badge-check')}<div><b>NIT</b>${esc(l.nit)}</div></li>`);
    if (l.representanteLegal) datosLegales.push(`<li>${icon('users')}<div><b>Representante legal</b>${esc(l.representanteLegal)}</div></li>`);
    $('#q-legal').innerHTML = (datosLegales.length ? `<ul class="datos-contacto">${datosLegales.join('')}</ul>` : '')
      + (l.nit ? '' : pend('legal.nit')) + (l.representanteLegal ? '' : pend('legal.representanteLegal'))
      + (l.politicaDatosUrl ? `<p><a href="${esc(l.politicaDatosUrl)}" target="_blank" rel="noopener">Política de tratamiento de datos personales</a></p>` : pend('legal.politicaDatosUrl'));
    $$('#q-legal .datos-contacto li').forEach((li) => { const s = li.querySelector('svg'); if (s) { const w = document.createElement('div'); w.className = 'icono-caja'; s.replaceWith(w); w.appendChild(s); } });
    const nor = q.normatividad || [];
    $('#q-norma').innerHTML = nor.length
      ? `<ul class="lista-chulos">${nor.map((n) => { const t = typeof n === 'string' ? n : n.nombre; const u = n && n.url; return `<li>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>` : esc(t)}</li>`; }).join('')}</ul>`
      : pend('quienes.normatividad');
    // el público no ve secciones vacías
    const oculta = (id, vacia) => { const el = $(id); if (el && vacia) el.classList.add('solo-admin'); };
    oculta('#q-sec-mv', vacio(q.mision) && vacio(q.vision) && vacio(q.objetivoGeneral) && !oe.length);
    oculta('#q-sec-equipo', !eq.length);
    oculta('#q-sec-norma', !nor.length);
    oculta('#q-col-certs', !ce.length);
    oculta('#q-col-legal', !l.razonSocial && !l.nit && !l.representanteLegal && !l.politicaDatosUrl);
    oculta('#q-sec-info', !ce.length && !l.razonSocial && !l.nit && !l.representanteLegal && !l.politicaDatosUrl);
    // si nada se publicó, mensaje para el público
    const hayAlgo = ['historia', 'mision', 'vision', 'objetivoGeneral', 'trabajoSocial'].some((k) => !vacio(q[k])) || oe.length || eq.length || ce.length || nor.length || l.razonSocial || l.nit || l.representanteLegal;
    if (!hayAlgo) $('#q-vacio').innerHTML = vaciaPublica('sprout', 'Estamos preparando esta página con nuestra historia, misión, visión y equipo.');
  };

  paginas.servicios = function () {
    const s = D.servicios || {};
    const lista = (arr, clase) => `<ul class="lista-chulos ${clase || ''}">${arr.map((x) => `<li>${esc(typeof x === 'string' ? x : x.nombre)}</li>`).join('')}</ul>`;
    $('#s-reciben').innerHTML = vacio(s.reciben) ? pend('servicios.reciben') : lista(s.reciben);
    $('#s-recolectan').innerHTML = vacio(s.recolectan) ? pend('servicios.recolectan') : lista(s.recolectan);
    const pasos = s.comoPedir || [];
    $('#s-como').innerHTML = pasos.length
      ? `<ol class="pasos">${pasos.map((p) => `<li><h3>${esc(p.titulo)}</h3><p>${esc(p.texto || '')}</p></li>`).join('')}</ol>`
      : pend('servicios.comoPedir');
    $('#s-tarifa').innerHTML = vacio(s.tarifa)
      ? pend('servicios.tarifa')
      : `<div class="tarjeta tarjeta--verde tarjeta--plana reveal"><h3>Costo y condiciones</h3>${String(s.tarifa).split(/\n+/).map((p) => `<p>${esc(p)}</p>`).join('')}</div>`;
    const bloque = (ic, titulo, cuerpo) => `<article class="tarjeta tarjeta--plana info-bloque reveal"><div class="icono-caja">${icon(ic)}</div><h3>${titulo}</h3>${cuerpo}</article>`;
    const parr = (t) => String(t).split(/\n+/).map((p) => `<p>${esc(p)}</p>`).join('');
    let info = '';
    info += vacio(s.certificados) ? pend('servicios.certificados') : bloque('file-check', 'Certificados de aprovechamiento', parr(s.certificados));
    info += vacio(s.contratoUrl) ? pend('servicios.contratoUrl') : bloque('scroll-text', 'Contrato de condiciones uniformes', `<p>Consulta las condiciones del servicio.</p><a class="enlace" href="${esc(s.contratoUrl)}" target="_blank" rel="noopener">Abrir el documento</a>`);
    info += vacio(s.bodega) ? pend('servicios.bodega') : bloque('warehouse', 'Estación de clasificación y aprovechamiento', parr(s.bodega));
    info += bloque('megaphone', 'Peticiones, quejas, reclamos y sugerencias', `<p>Cuéntanos qué pasó o qué podemos mejorar. Respondemos por el medio que elijas.</p><a class="enlace" href="${url('contacto.html')}?asunto=peticion#formulario">Presentar una PQRS</a>`);
    $('#s-info').innerHTML = info;
    const ocultaS = (id, vacia) => { const el = $(id); if (el && vacia) el.classList.add('solo-admin'); };
    ocultaS('#s-card-reciben', vacio(s.reciben)); ocultaS('#s-card-recolectan', vacio(s.recolectan));
    ocultaS('#s-rejilla', vacio(s.reciben) && vacio(s.recolectan)); ocultaS('#s-como-bloque', !pasos.length);
    if (vacio(s.reciben) && vacio(s.recolectan)) $('#s-vacio').innerHTML = vaciaPublica('truck', 'Pronto publicaremos aquí los materiales que recibimos y lo que recolectamos. Mientras tanto, escríbenos y te contamos.');
  };

  paginas.rutas = function () {
    const zonas = D.zonas || [];
    const verTel = D.mostrarTelefonosRecicladores === true;
    const sel = $('#sel-zona'); const tabla = $('#tabla-rutas'); const info = $('#rutas-info');
    if (!zonas.length) {
      $('#rutas-contenido').hidden = true;
      info.innerHTML = vaciaPublica('map-pin', 'Todavía no hay rutas publicadas. Escríbenos tu barrio y te decimos si llegamos y qué día.') + pend('zonas');
      return;
    }
    sel.innerHTML = `<option value="">Todas las zonas</option>` + zonas.map((z) => `<option value="${esc(z.nombre)}">${esc(z.nombre)}</option>`).join('');
    const contacto = (z) => {
      if (!z.reciclador) return '<span class="solo-admin-inline">—</span>';
      const t = verTel && z.publicarTelefono === true && z.telefono ? `<br><a href="tel:${esc(String(z.telefono).replace(/[^\d+]/g, ''))}">${esc(z.telefono)}</a>` : '';
      return `${esc(z.reciclador)}${t}`;
    };
    const pintar = () => {
      const f = sel.value;
      const lista = f ? zonas.filter((z) => z.nombre === f) : zonas;
      $('tbody', tabla).innerHTML = lista.map((z) => `<tr${f ? ' class="resaltada"' : ''}><th scope="row">${esc(z.nombre)}${z.barrios && z.barrios.length ? `<br><small>${esc(z.barrios.join(', '))}</small>` : ''}</th><td>${esc(z.dias || '—')}</td><td>${esc(z.horario || '—')}</td><td>${contacto(z)}</td></tr>`).join('');
    };
    sel.addEventListener('change', pintar);
    const pre = new URLSearchParams(location.search).get('zona'); if (pre) sel.value = pre;
    pintar();
    if (!verTel) info.innerHTML = '';
  };

  paginas.toneladas = function () {
    const datos = (D.toneladas || []).filter((r) => r && r.anio && r.mes);
    const cont = $('#t-contenido');
    if (!datos.length) {
      cont.hidden = true;
      $('#t-vacio').innerHTML = vaciaPublica('chart-column', 'Aún no hemos publicado las toneladas aprovechadas. Cuando tengamos los primeros meses, las verás aquí.') + pend('toneladas');
      return;
    }
    const MES = (i) => MESES[i][0].toUpperCase() + MESES[i].slice(1);
    const ABR = (i) => MESES[i].slice(0, 3);
    const nk = (v) => nf(v, Number.isInteger(v) ? 0 : 1);

    /* serie continua mes a mes (un mes sin dato queda en blanco, no en cero) */
    const mapa = new Map();
    datos.forEach((r) => { const k = Number(r.anio) * 12 + Number(r.mes) - 1; mapa.set(k, (mapa.get(k) || 0) + (Number(r.aprovechadas) || 0)); });
    const ks = [...mapa.keys()].sort((a, b) => a - b);
    const serie = [];
    for (let k = ks[0]; k <= ks[ks.length - 1]; k++) serie.push({ k, anio: Math.floor(k / 12), m: k % 12, v: mapa.has(k) ? mapa.get(k) : null });
    const con = serie.filter((s) => s.v != null);
    const prim = con[0]; const ult = con[con.length - 1];
    const sinDato = serie.filter((s) => s.v == null);

    /* escala con marcas "redondas": 4 intervalos iguales */
    const escala = (max) => {
      let paso = 1;
      outer: for (let k = -2; k <= 8; k++) { for (const m of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8]) { const c = m * Math.pow(10, k); if (c * 4 >= max) { paso = c; break outer; } } }
      const dec = paso < 1 ? (paso < 0.1 ? 2 : 1) : (Math.abs(paso - Math.round(paso)) > 1e-9 ? 1 : 0);
      return { paso, tope: paso * 4, dec };
    };

    /* globo de información al pasar el mouse, tocar o enfocar con teclado */
    let globo = $('#globo-datos');
    if (!globo) { document.body.insertAdjacentHTML('beforeend', '<div class="globo" id="globo-datos" role="status" aria-live="polite" hidden></div>'); globo = $('#globo-datos'); }
    const ocultar = () => { globo.hidden = true; };
    const mostrar = (el) => {
      const [t, v] = el.dataset.tip.split('|');
      globo.innerHTML = `<b>${esc(t)}</b><span>${esc(v || '')}</span>`;
      globo.hidden = false;
      const ref = (el.querySelector('.pt') || el).getBoundingClientRect();
      const w = globo.offsetWidth; const h = globo.offsetHeight;
      let x = ref.left + ref.width / 2 - w / 2; x = Math.max(8, Math.min(x, window.innerWidth - w - 8));
      let y = ref.top - h - 10; if (y < 8) y = ref.bottom + 10;
      globo.style.left = x + 'px'; globo.style.top = y + 'px';
    };
    cont.addEventListener('pointerover', (e) => { const t = e.target.closest('[data-tip]'); if (t) mostrar(t); });
    cont.addEventListener('pointerout', (e) => { if (e.target.closest('[data-tip]')) ocultar(); });
    cont.addEventListener('focusin', (e) => { const t = e.target.closest('[data-tip]'); if (t) mostrar(t); });
    cont.addEventListener('focusout', ocultar);
    window.addEventListener('scroll', ocultar, { passive: true });
    document.addEventListener('pointerdown', (e) => { if (!e.target.closest('[data-tip]')) ocultar(); });

    /* barras verticales (12 columnas): sirve para el año y para cada material */
    const barras = (vals, etiq, nombres, unidad, dec) => {
      const f = (v) => (dec === 'auto' ? nk(v) : nf(v, dec));
      const n = vals.length;
      const { paso, tope, dec: decEje } = escala(Math.max(...vals.map((v) => v || 0), 0));
      const ejes = [4, 3, 2, 1, 0].map((i) => `<span>${nf(paso * i, decEje)}</span>`).join('');
      const cols = vals.map((v, i) => {
        const hay = v != null;
        const h = hay ? (v / tope) * 100 : 0;
        const txt = hay ? `${nombres[i]}: ${f(v)} ${unidad}` : `${nombres[i]}: sin dato`;
        return `<div class="barra" role="img" aria-label="${esc(txt)}" tabindex="0" data-tip="${esc(nombres[i])}|${hay ? esc(f(v) + ' ' + unidad) : 'sin dato'}"><span class="rel" data-h="${h}"></span>${hay ? `<b style="--h:${h}%">${f(v)}</b>` : ''}</div>`;
      }).join('');
      return `<div class="barras" style="--n:${n};--eje:${unidad === 'kg' ? '62px' : '44px'}"><div class="barras__eje" aria-hidden="true">${ejes}</div><div class="barras__area">${cols}</div><div class="barras__meses" aria-hidden="true">${etiq.map((m) => `<span>${m}</span>`).join('')}</div></div>`;
    };

    /* ---------- cifras clave ---------- */
    const mats = (D.materiales && D.materiales.items) || [];
    const d0 = D.materiales && D.materiales.desde;
    const nm = mats.length ? mats[0].kg.length : 0;
    const mesesMat = nm ? Array.from({ length: nm }, (_, i) => { const k = d0.anio * 12 + d0.mes - 1 + i; return { anio: Math.floor(k / 12), m: k % 12 }; }) : [];
    const ult12 = con.slice(-12).reduce((s, x) => s + x.v, 0);
    const kpis = [
      { b: `${nf(ult.v, 1)} t`, s: `aprovechadas en ${MESES[ult.m]} de ${ult.anio}` },
      { b: `${nf(ult12, 0)} t`, s: `en los últimos ${Math.min(12, con.length)} meses` },
      { b: `${nf(ult.v / prim.v, 1)} veces`, s: `lo que recuperábamos en ${MESES[prim.m]} de ${prim.anio}` },
    ];
    if (nm) {
      const iU = mesesMat.findIndex((x) => x.anio === ult.anio && x.m === ult.m);
      if (iU >= 0) {
        const tot = mats.reduce((s, it) => s + (it.kg[iU] || 0), 0);
        const top = mats.slice().sort((a, b) => (b.kg[iU] || 0) - (a.kg[iU] || 0))[0];
        if (tot > 0) kpis.push({ b: `${nf(((top.kg[iU] || 0) / tot) * 100, 0)} %`, s: `de lo recuperado en ${MESES[ult.m]} fue ${top.nombre.toLowerCase()}` });
      }
    }
    $('#t-kpis').innerHTML = kpis.map((k) => `<div class="total"><b>${k.b}</b><span>${esc(k.s)}</span></div>`).join('');

    /* ---------- línea: crecimiento mes a mes ---------- */
    const dibujarLinea = () => {
      const caja = $('#t-linea');
      const W = Math.max(300, Math.floor(caja.clientWidth || 700)); const est = W < 520; const H = est ? 250 : 320;
      const mg = { l: est ? 40 : 46, r: 18, t: 28, b: 30 };
      const { paso, tope, dec } = escala(Math.max(...con.map((s) => s.v)));
      const n = serie.length; const iw = W - mg.l - mg.r; const ih = H - mg.t - mg.b;
      const X = (i) => mg.l + (n > 1 ? (i * iw) / (n - 1) : iw / 2); const Y = (v) => mg.t + ih - (v / tope) * ih;
      const paso_x = n > 1 ? iw / (n - 1) : iw;
      const rejilla = [0, 1, 2, 3, 4].map((i) => { const y = Y(paso * i); return `<line class="rej" x1="${mg.l}" x2="${W - mg.r}" y1="${y}" y2="${y}"/><text class="eje" x="${mg.l - 8}" y="${y + 4}" text-anchor="end">${nf(paso * i, dec)}</text>`; }).join('');
      const tramos = []; let cur = [];
      serie.forEach((s, i) => { if (s.v == null) { if (cur.length) tramos.push(cur); cur = []; } else cur.push(i); });
      if (cur.length) tramos.push(cur);
      const base = Y(0);
      const todos = tramos.flat().map((i) => `${X(i).toFixed(1)},${Y(serie[i].v).toFixed(1)}`);
      const area = todos.length ? `<path class="area" d="M${X(tramos[0][0]).toFixed(1)},${base} L${todos.join(' L')} L${X(tramos[tramos.length - 1].slice(-1)[0]).toFixed(1)},${base} Z"/>` : '';
      const lineas = area + tramos.map((t) => `<path class="linea" d="M${t.map((i) => `${X(i).toFixed(1)},${Y(serie[i].v).toFixed(1)}`).join(' L')}"/>`).join('');
      const puentes = tramos.slice(1).map((t, j) => { const a = tramos[j][tramos[j].length - 1]; const b = t[0]; return `<path class="puente" d="M${X(a).toFixed(1)},${Y(serie[a].v).toFixed(1)} L${X(b).toFixed(1)},${Y(serie[b].v).toFixed(1)}"/>`; }).join('');
      const eti = serie.map((s, i) => ((est ? s.m % 6 === 0 : s.m % 3 === 0) ? `<text class="eje" x="${X(i).toFixed(1)}" y="${H - 8}" text-anchor="middle">${ABR(s.m)} ${String(s.anio).slice(2)}</text>` : '')).join('');
      const cols = serie.map((s, i) => {
        const tip = `${MES(s.m)} de ${s.anio}|${s.v != null ? nf(s.v, 1) + ' toneladas' : 'sin dato'}`;
        return `<g class="col" tabindex="0" role="img" aria-label="${esc(tip.replace('|', ': '))}" data-tip="${esc(tip)}"><rect class="hit" x="${(X(i) - paso_x / 2).toFixed(1)}" y="${mg.t}" width="${paso_x.toFixed(1)}" height="${ih}"/><line class="cruz" x1="${X(i).toFixed(1)}" x2="${X(i).toFixed(1)}" y1="${mg.t}" y2="${base}"/>${s.v != null ? `<circle class="pt" cx="${X(i).toFixed(1)}" cy="${Y(s.v).toFixed(1)}" r="4.5"/>` : ''}</g>`;
      }).join('');
      const iP = serie.indexOf(con[0]); const iU = serie.indexOf(con[con.length - 1]);
      const dir = `<text class="dato" x="${X(iP).toFixed(1)}" y="${(Y(prim.v) - 12).toFixed(1)}" text-anchor="start">${nf(prim.v, 1)} t</text><text class="dato" x="${X(iU).toFixed(1)}" y="${(Y(ult.v) - 12).toFixed(1)}" text-anchor="end">${nf(ult.v, 1)} t</text>`;
      const resumen = `Toneladas aprovechadas por mes: de ${nf(prim.v, 1)} en ${MESES[prim.m]} de ${prim.anio} a ${nf(ult.v, 1)} en ${MESES[ult.m]} de ${ult.anio}.`;
      caja.innerHTML = `<svg class="linea-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="group" aria-label="${esc(resumen)}">${rejilla}${lineas}${puentes}${eti}${dir}${cols}</svg>`;
      if (!sinMovimiento) { $$('.linea', caja).forEach((p) => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p.getBoundingClientRect(); p.style.transition = 'stroke-dashoffset 1.6s cubic-bezier(.2,.7,.2,1)'; requestAnimationFrame(() => { p.style.strokeDashoffset = 0; }); }); }
    };
    $('#t-linea-nota').textContent = sinDato.length ? `${sinDato.map((s) => `${MES(s.m)} de ${s.anio}`).join(' y ')} ${sinDato.length > 1 ? 'no tienen' : 'no tiene'} dato todavía; la línea punteada une el mes anterior con el siguiente.` : '';
    dibujarLinea();
    let anchoPrev = $('#t-linea').clientWidth; let tmr;
    window.addEventListener('resize', () => { clearTimeout(tmr); tmr = setTimeout(() => { const w = $('#t-linea').clientWidth; if (Math.abs(w - anchoPrev) > 8) { anchoPrev = w; dibujarLinea(); } }, 160); });

    /* ---------- barras por año ---------- */
    const anios = Array.from(new Set(serie.map((s) => s.anio))).sort((a, b) => b - a);
    const selA = $('#sel-anio');
    selA.innerHTML = anios.map((a) => `<option value="${a}">${a}</option>`).join('');
    const pintarAnio = () => {
      const anio = Number(selA.value);
      const vals = Array.from({ length: 12 }, (_, i) => { const x = serie.find((s) => s.anio === anio && s.m === i); return x ? x.v : null; });
      $('#t-barras').innerHTML = barras(vals, MESES.map((m, i) => ABR(i)), MESES.map((m, i) => `${MES(i)} de ${anio}`), 't', 1);
      const rep = vals.filter((v) => v != null); const tot = rep.reduce((s, v) => s + v, 0);
      $('#t-anio-nota').innerHTML = `Total ${anio}: <b>${nf(tot, 1)} toneladas</b> en ${rep.length} ${rep.length === 1 ? 'mes' : 'meses'} con dato.`;
      $('#t-tabla tbody').innerHTML = serie.slice().reverse().filter((s) => s.v != null).map((s) => `<tr><th scope="row">${MES(s.m)} ${s.anio}</th><td class="num">${nf(s.v, 1)}</td></tr>`).join('');
      $('#t-tabla tfoot').innerHTML = `<tr><td>Total reportado</td><td class="num">${nf(con.reduce((s, x) => s + x.v, 0), 1)}</td></tr>`;
      animarBarras($('.barras', $('#t-barras')));
    };
    selA.addEventListener('change', pintarAnio);
    selA.value = String(ult.anio);
    pintarAnio();

    if (!nm) return;

    /* ---------- materiales: ranking ---------- */
    $('#t-mat').hidden = false; $('#t-evo').hidden = false; $('#t-tabla-mat-caja').hidden = false;
    const selP = $('#sel-periodo');
    selP.innerHTML = `<option value="todo">Los ${nm} meses juntos</option>` + mesesMat.map((x, i) => `<option value="${i}">${MES(x.m)} ${x.anio}</option>`).reverse().join('');
    selP.value = String(nm - 1);
    let verTodos = false;
    const btnMas = $('#t-rank-mas');
    const pintarRank = () => {
      const v = selP.value;
      const valor = (it) => (v === 'todo' ? it.kg.reduce((s, x) => s + (x || 0), 0) : (it.kg[Number(v)] || 0));
      const lista = mats.map((it) => ({ n: it.nombre, v: valor(it) })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v);
      const total = lista.reduce((s, x) => s + x.v, 0); const max = lista[0] ? lista[0].v : 1;
      const ver = verTodos ? lista : lista.slice(0, 10);
      const per = v === 'todo' ? `de ${MESES[mesesMat[0].m]} de ${mesesMat[0].anio} a ${MESES[mesesMat[nm - 1].m]} de ${mesesMat[nm - 1].anio}` : `en ${MESES[mesesMat[Number(v)].m]} de ${mesesMat[Number(v)].anio}`;
      $('#t-rank-sub').innerHTML = `Kilos recuperados ${per}: <b>${nf(total, 0)} kg</b> (${nf(total / 1000, 1)} toneladas).`;
      $('#t-rank').innerHTML = `<ol class="rank">${ver.map((x) => { const p = (x.v / total) * 100; return `<li><div class="rank__top"><span class="rank__n">${esc(x.n)}</span><span class="rank__v">${nk(x.v)} kg <small>· ${p < 1 ? 'menos de 1' : nf(p, 0)} %</small></span></div><div class="rank__bar" aria-hidden="true"><span style="--w:${((x.v / max) * 100).toFixed(1)}%"></span></div></li>`; }).join('')}</ol>`;
      btnMas.hidden = lista.length <= 10;
      btnMas.textContent = verTodos ? 'Ver solo los 10 principales' : `Ver los ${lista.length} materiales`;
      btnMas.setAttribute('aria-expanded', verTodos);
    };
    selP.addEventListener('change', pintarRank);
    btnMas.addEventListener('click', () => { verTodos = !verTodos; pintarRank(); });
    pintarRank();

    /* ---------- materiales: mes a mes ---------- */
    const suma = (it) => it.kg.reduce((s, x) => s + (x || 0), 0);
    const orden = mats.slice().sort((a, b) => suma(b) - suma(a));
    const selM = $('#sel-material');
    selM.innerHTML = orden.map((it) => `<option value="${esc(it.nombre)}">${esc(it.nombre)}</option>`).join('');
    const pintarEvo = () => {
      const it = mats.find((x) => x.nombre === selM.value) || orden[0];
      const etiq = mesesMat.map((x) => ABR(x.m)); const nombres = mesesMat.map((x) => `${MES(x.m)} de ${x.anio}`);
      $('#t-evo-sub').innerHTML = `Kilos de <b>${esc(it.nombre.toLowerCase())}</b> cada mes, de ${MESES[mesesMat[0].m]} de ${mesesMat[0].anio} a ${MESES[mesesMat[nm - 1].m]} de ${mesesMat[nm - 1].anio}.`;
      $('#t-evo-barras').innerHTML = barras(it.kg.map((x) => (x == null ? null : x)), etiq, nombres, 'kg', 'auto');
      animarBarras($('.barras', $('#t-evo-barras')));
    };
    selM.addEventListener('change', pintarEvo);
    pintarEvo();

    /* ---------- tabla de materiales ---------- */
    $('#t-tabla-mat thead').innerHTML = `<tr><th scope="col">Material</th>${mesesMat.map((x) => `<th scope="col" class="num">${ABR(x.m)} ${String(x.anio).slice(2)}</th>`).join('')}<th scope="col" class="num">Total</th></tr>`;
    $('#t-tabla-mat tbody').innerHTML = orden.map((it) => `<tr><th scope="row">${esc(it.nombre)}</th>${it.kg.map((x) => `<td class="num">${x == null ? '—' : nk(x)}</td>`).join('')}<td class="num"><b>${nk(suma(it))}</b></td></tr>`).join('');
    $('#t-tabla-mat tfoot').innerHTML = `<tr><td>Total</td>${mesesMat.map((x, i) => `<td class="num">${nk(mats.reduce((s, it) => s + (it.kg[i] || 0), 0))}</td>`).join('')}<td class="num">${nk(mats.reduce((s, it) => s + suma(it), 0))}</td></tr>`;
    observarReveal();
  };

  paginas.noticias = function () {
    const todas = noticiasOrdenadas();
    const cont = $('#n-lista');
    if (!todas.length) { cont.innerHTML = vaciaPublica('newspaper', 'Todavía no hay noticias. Aquí iremos publicando lo que hacemos: capacitaciones, jornadas y novedades.') + pend('noticias'); $('#n-filtro').hidden = true; return; }
    const anios = Array.from(new Set(todas.map((n) => String(n.fecha).slice(0, 4))));
    const sel = $('#n-anio');
    sel.innerHTML = `<option value="">Todos los años</option>` + anios.map((a) => `<option>${a}</option>`).join('');
    const pintar = () => {
      const lista = sel.value ? todas.filter((n) => String(n.fecha).startsWith(sel.value)) : todas;
      cont.innerHTML = `<div class="rejilla rejilla--3">${lista.map(htmlNoticia).join('')}</div>`;
      observarReveal();
    };
    sel.addEventListener('change', pintar); pintar();
  };

  paginas.contacto = function () {
    const e = D.empresa || {}; const l = D.legal || {};
    const items = [];
    const it = (ic, t, v) => `<li><div class="icono-caja">${icon(ic)}</div><div><b>${t}</b>${v}</div></li>`;
    const wa = waLink(msgBase());
    if (wa) items.push(it('message-circle', 'WhatsApp', `<a href="${esc(wa)}" target="_blank" rel="noopener">${esc(e.whatsappVisible || 'Escríbenos por WhatsApp')}</a>`));
    else items.push(`<li>${pend('empresa.whatsapp')}</li>`);
    items.push(e.telefono ? it('phone', 'Teléfono', `<a href="tel:${esc(String(e.telefono).replace(/[^\d+]/g, ''))}">${esc(e.telefono)}</a>`) : `<li>${pend('empresa.telefono')}</li>`);
    if (e.telefono2 && String(e.telefono2).replace(/\D/g, '') !== String(e.whatsapp || '').replace(/\D/g, '').slice(-10)) items.push(it('phone', 'Otro teléfono', `<a href="tel:${esc(String(e.telefono2).replace(/[^\d+]/g, ''))}">${esc(e.telefono2)}</a>`));
    items.push(e.correo ? it('mail', 'Correo', `<a href="mailto:${esc(e.correo)}">${esc(e.correo)}</a>`) : `<li>${pend('empresa.correo')}</li>`);
    items.push(e.direccion ? it('map-pin', 'Dirección', `${esc(e.direccion)}${e.ciudad ? ', ' + esc(e.ciudad) : ''}`) : `<li>${pend('empresa.direccion')}</li>`);
    items.push(e.horario ? it('clock', 'Horario', esc(e.horario)) : `<li>${pend('empresa.horario')}</li>`);
    $('#c-datos').innerHTML = items.join('');
    const r = htmlRedes(true);
    $('#c-redes').innerHTML = r ? `<h2 class="h3">Síguenos</h2>${r}` : ['facebook', 'instagram', 'tiktok', 'youtube'].map((k) => pend('redes.' + k)).join('');
    if (!e.mapaUrl) $('#c-sec-mapa').classList.add('solo-admin');
    $('#c-mapa').innerHTML = e.mapaUrl
      ? `<div class="tarjeta tarjeta--plana" style="padding:0;overflow:hidden"><iframe title="Mapa de ${esc(nombre())}" src="${esc(e.mapaUrl)}" width="100%" height="320" style="border:0;display:block" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>`
      : pend('empresa.mapaUrl');
    // consentimiento
    const pol = l.politicaDatosUrl ? `<a href="${esc(l.politicaDatosUrl)}" target="_blank" rel="noopener">política de tratamiento de datos personales</a>` : 'política de tratamiento de datos personales';
    $('#consent-texto').innerHTML = `Autorizo el tratamiento de mis datos personales para que me contacten sobre esta solicitud, según la ${pol} (Ley 1581 de 2012).`;
    if (!l.politicaDatosUrl) $('#consent-pend').innerHTML = pend('legal.politicaDatosUrl');
    // barrios
    const dl = $('#lista-barrios');
    if (dl) dl.innerHTML = (D.zonas || []).flatMap((z) => [z.nombre].concat(z.barrios || [])).filter((v, i, a) => v && a.indexOf(v) === i).map((v) => `<option value="${esc(v)}">`).join('');
    // asunto por URL
    const p = new URLSearchParams(location.search);
    const asunto = p.get('asunto'); if (asunto) { const s = $('#f-asunto'); if ([...s.options].some((o) => o.value === asunto)) s.value = asunto; }
    if (p.get('enviado') === '1') mostrarAviso('ok');
    iniciarFormulario();
  };

  function mostrarAviso(tipo) {
    const a = $('#f-aviso'); if (!a) return;
    a.className = 'aviso-form ' + (tipo === 'ok' ? 'aviso-form--ok' : 'aviso-form--mal');
    a.setAttribute('role', 'status'); a.tabIndex = -1;
    a.innerHTML = tipo === 'ok'
      ? '<strong>¡Recibido!</strong> Gracias por escribirnos. Revisaremos tu mensaje y te contactaremos pronto.'
      : '<strong>No pudimos enviar tu mensaje.</strong> Revisa tu conexión e inténtalo de nuevo. Si sigue fallando, escríbenos por WhatsApp o por correo.';
    a.hidden = false; a.focus({ preventScroll: false });
  }

  function iniciarFormulario() {
    const form = $('#formulario'); if (!form) return;
    const reglas = [
      ['nombre', (v) => v.trim().length >= 3, 'Escribe tu nombre completo.'],
      ['telefono', (v) => v.replace(/\D/g, '').length >= 7, 'Escribe un teléfono válido, con al menos 7 números.'],
      ['correo', (v) => v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Revisa el correo: debe tener la forma nombre@dominio.com.'],
      ['asunto', (v) => v !== '', 'Elige si es una solicitud, petición, queja, reclamo o sugerencia.'],
      ['mensaje', (v) => v.trim().length >= 10, 'Cuéntanos un poco más (mínimo 10 letras).'],
    ];
    const err = (campo, txt) => {
      const c = form.elements[campo]; const id = 'err-' + campo; let e = document.getElementById(id);
      if (!txt) { if (e) e.remove(); c.removeAttribute('aria-invalid'); return; }
      if (!e) { e = document.createElement('div'); e.id = id; e.className = 'error'; c.insertAdjacentElement('afterend', e); }
      e.textContent = txt; c.setAttribute('aria-invalid', 'true'); c.setAttribute('aria-describedby', id);
    };
    reglas.forEach(([c, ok, txt]) => form.elements[c].addEventListener('blur', () => err(c, ok(form.elements[c].value) ? '' : txt)));
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      let primero = null;
      reglas.forEach(([c, ok, txt]) => { const bien = ok(form.elements[c].value); err(c, bien ? '' : txt); if (!bien && !primero) primero = form.elements[c]; });
      if (!form.elements.consentimiento.checked) { err('consentimiento', 'Necesitamos tu autorización para poder contactarte.'); if (!primero) primero = form.elements.consentimiento; } else err('consentimiento', '');
      if (primero) { primero.focus(); return; }
      const btn = $('button[type=submit]', form); const txt = btn.querySelector('span').textContent;
      btn.disabled = true; btn.querySelector('span').textContent = 'Enviando…';
      try {
        const body = new URLSearchParams(new FormData(form)).toString();
        const enNetlify = /netlify\.app$/.test(location.hostname);
        const r = await fetch(CFG ? CFG.contacto : (enNetlify ? '/' : 'contacto.php'), { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        if (!enNetlify) { const j = await r.json().catch(() => ({})); if (!j.ok) throw new Error('no guardado'); }
        form.reset(); mostrarAviso('ok');
      } catch (e) { mostrarAviso('mal'); }
      btn.disabled = false; btn.querySelector('span').textContent = txt;
    });
  }

  /* ---------- Animaciones ---------- */
  const sinMovimiento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let io;
  function observarReveal() {
    if (!('IntersectionObserver' in window) || sinMovimiento) { $$('.reveal').forEach((e) => e.classList.add('visto')); activarCuentas(true); return; }
    if (!io) {
      io = new IntersectionObserver((entradas) => entradas.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('visto'); io.unobserve(en.target);
        $$('[data-cuenta]', en.target).forEach(contar);
        if (en.target.matches('[data-cuenta]')) contar(en.target);
      }), { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    }
    $$('.reveal:not(.visto)').forEach((e) => io.observe(e));
  }
  function contar(el) {
    if (el.dataset.hecho) return; el.dataset.hecho = '1';
    const fin = parseFloat(el.dataset.cuenta); const dec = parseInt(el.dataset.dec || '0', 10); const sep = el.dataset.sep !== '0';
    const fmt = (v) => sep ? nf(v, dec) : String(Math.round(v));
    if (sinMovimiento) { el.textContent = fmt(fin); return; }
    const t0 = performance.now(); const dur = 1600;
    const paso = (t) => { const p = Math.min(1, (t - t0) / dur); const e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(fin * e); if (p < 1) requestAnimationFrame(paso); else el.textContent = fmt(fin); };
    requestAnimationFrame(paso);
  }
  function activarCuentas(directo) { if (directo) $$('[data-cuenta]').forEach(contar); }
  function animarBarras(caja) {
    caja = caja || $('#barras-js'); if (!caja) return;
    const poner = () => { $$('.rel', caja).forEach((b, i) => { setTimeout(() => { b.style.height = b.dataset.h + '%'; }, sinMovimiento ? 0 : i * 60); }); caja.classList.add('dibujada'); };
    if (!('IntersectionObserver' in window) || sinMovimiento) { poner(); return; }
    const o = new IntersectionObserver((en) => { if (en[0].isIntersecting) { poner(); o.disconnect(); } }, { threshold: 0.3 });
    o.observe(caja);
  }

  /* ---------- Modo administrador ---------- */
  function modoAdmin() {
    const p = new URLSearchParams(location.search).get('admin');
    if (p === '1') store.set('admin', '1'); else if (p === '0') store.del('admin');
    const on = store.get('admin') === '1';
    document.body.classList.toggle('es-admin', on);
    return on;
  }
  function barraAdmin() {
    const todos = faltantes();
    const li = todos.map((k) => `<li><strong>${esc(CAMPOS[k][0])}</strong> <small>(${esc(CAMPOS[k][1])})</small></li>`).join('');
    document.body.insertAdjacentHTML('beforeend', `
      <div class="admin-lista" id="admin-lista" role="dialog" aria-label="Información pendiente"><h2>Información pendiente (${todos.length})</h2>${todos.length ? `<ul>${li}</ul>` : '<p>No falta nada.</p>'}<p><small>Edita estos datos en <code>datos.json</code>. Los recuadros solo se ven en modo administrador.</small></p></div>
      <div class="admin-barra"><span>Modo administrador: los recuadros «Información pendiente» solo los ves tú.</span>
        <button type="button" id="admin-ver" aria-expanded="false" aria-controls="admin-lista">Ver pendientes (${todos.length})</button>
        <a href="?admin=0">Salir del modo administrador</a></div>`);
    $('#admin-ver').addEventListener('click', (ev) => { const l = $('#admin-lista'); const a = l.classList.toggle('abierta'); ev.currentTarget.setAttribute('aria-expanded', a); });
  }

  /* ---------- Arranque ---------- */
  async function cargarDatos() {
    try {
      const r = await fetch(CFG ? CFG.datos : 'datos.json', { cache: 'no-cache' });
      if (!r.ok) throw new Error(r.status);
      return await r.json();
    } catch (e) {
      console.warn('No se pudo cargar datos.json (¿abriste el archivo sin servidor?).', e);
      return {};
    }
  }

  // Efectos ligados al scroll: barra de avance y cabecera compacta
  function efectosScroll() {
    const cab = $('#cabecera');
    const barra = document.createElement('div');
    barra.className = 'progreso'; barra.setAttribute('aria-hidden', 'true');
    document.body.appendChild(barra);
    let espera = false;
    const act = () => {
      espera = false;
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      barra.style.setProperty('--p', max > 0 ? Math.min(1, y / max).toFixed(4) : '0');
      if (cab) cab.classList.toggle('cab--scroll', y > 24);
    };
    window.addEventListener('scroll', () => { if (!espera) { espera = true; requestAnimationFrame(act); } }, { passive: true });
    window.addEventListener('resize', act);
    act();
  }

  async function iniciar() {
    ROOT.classList.add('con-js');
    aplicarPrefs();
    D = await cargarDatos();
    const pagina = document.body.dataset.page;
    const admin = modoAdmin();
    renderCabecera(pagina);
    hidratar();
    enlazarRecoleccion();
    if (paginas[pagina]) paginas[pagina]();
    renderPie(pagina);
    renderWaFlotante();
    renderAccesibilidad();
    if (admin) barraAdmin();
    // título con el nombre de la empresa
    const h1 = $('h1'); if (h1 && pagina !== 'inicio') document.title = `${h1.textContent.trim()} · ${nombre()}`;
    observarReveal();
    $$('.reveal').forEach((el, i) => { if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', ((i % 4) * 0.07) + 's'); });
    $$('.chips-material').forEach((c) => $$('.chip-material', c).forEach((el, i) => el.style.setProperty('--n', i)));
    $$('.etapas').forEach((c) => $$('.etapa', c).forEach((el, i) => el.style.setProperty('--n', i)));
    $$('.heroe__video').forEach((v) => { if (sinMovimiento) { v.removeAttribute('autoplay'); v.pause(); } });
    efectosScroll();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
