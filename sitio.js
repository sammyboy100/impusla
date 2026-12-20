{
const D = window.IMPULSA || {};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
const soles = n => 'S/ ' + Number(n).toLocaleString('es-PE', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

let tToast;
function avisar(texto) {
  const t = $('#toast');
  t.textContent = texto;
  t.classList.add('ver');
  clearTimeout(tToast);
  tToast = setTimeout(() => t.classList.remove('ver'), 4000);
}

/* Menú en celular */
const btnMenu = $('.abrir-menu');
function menu(abrir) {
  document.documentElement.classList.toggle('menu-abierto', abrir);
  btnMenu.setAttribute('aria-expanded', abrir);
  btnMenu.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
}
btnMenu.onclick = () => menu(btnMenu.getAttribute('aria-expanded') !== 'true');
$$('#menu a').forEach(a => a.addEventListener('click', () => menu(false)));
addEventListener('keydown', e => e.key === 'Escape' && menu(false));

/* Los enlaces de ayuda dejan elegida la opción en el formulario */
$$('[data-modo]').forEach(a => a.addEventListener('click', () => { $('#modo').value = a.dataset.modo; }));

/* El relato se ilumina al bajar */
const relato = $('#relato');
if (!calma) {
  const palabras = relato.textContent.trim().split(/\s+/);
  relato.replaceChildren(...palabras.flatMap(p => {
    const s = document.createElement('span'); s.textContent = p; return [s, ' '];
  }));
  const spans = $$('span', relato);
  const pintar = () => {
    const r = relato.getBoundingClientRect();
    const av = (innerHeight * .92 - r.top) / (innerHeight * .42);
    spans.forEach((s, i) => s.classList.toggle('ya', i / spans.length < av));
  };
  addEventListener('scroll', pintar, { passive: true });
  pintar();
}

/* Carrusel */
const car = $('.carrusel'), tarjetas = $$('article', car), tabs = $('.pestanas');
let actual = 0;
const ir = i => {
  const t = tarjetas[Math.max(0, Math.min(tarjetas.length - 1, i))];
  car.scrollTo({ left: t.offsetLeft - (car.clientWidth - t.offsetWidth) / 2, behavior: calma ? 'auto' : 'smooth' });
};
tabs.append(...tarjetas.map((t, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = $('h3', t).textContent;
  b.setAttribute('aria-pressed', i === 0);
  b.onclick = () => ir(i);
  return b;
}));
car.addEventListener('scroll', () => {
  const c = car.scrollLeft + car.clientWidth / 2;
  const i = tarjetas.reduce((m, t, n) => Math.abs(t.offsetLeft + t.offsetWidth / 2 - c) < Math.abs(tarjetas[m].offsetLeft + tarjetas[m].offsetWidth / 2 - c) ? n : m, 0);
  if (i === actual) return;
  actual = i;
  [...tabs.children].forEach((b, n) => b.setAttribute('aria-pressed', n === i));
  const b = tabs.children[i];
  tabs.scrollTo({ left: b.offsetLeft - (tabs.clientWidth - b.offsetWidth) / 2, behavior: calma ? 'auto' : 'smooth' });
}, { passive: true });
$$('.flechas button').forEach(b => b.onclick = () => ir((actual + +b.dataset.dir + tarjetas.length) % tarjetas.length));
car.addEventListener('keydown', e => {
  const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (d) { e.preventDefault(); ir(actual + d); }
});

/* Donar */
const precio = Number(D.precioPlato) || 5;
const TAZON = '<path d="M8 18h64l-7 26a5 5 0 0 1-5 4H20a5 5 0 0 1-5-4z" fill="#d69143"/><path d="M12 18c3-9 10-9 14-6 3-8 13-9 17-3 6-5 14-1 15 4 5-1 9 1 10 5z" fill="#f3d9b4"/><g fill="#6f4330"><ellipse cx="40" cy="37" rx="5.5" ry="4.5"/><circle cx="32.500" cy="31" r="2.300"/><circle cx="37.500" cy="28" r="2.300"/><circle cx="43" cy="28" r="2.300"/><circle cx="48" cy="31" r="2.300"/></g>';
const cajaMontos = $('.montos');
function elegir(n) {
  const m = precio * n;
  $('#monto').textContent = m;
  $('#platos').textContent = n === 1 ? '1 plato' : n + ' platos';
  [...cajaMontos.children].forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === n));
  $('.tazones').innerHTML = Array.from({ length: n }, (_, i) => `<svg viewBox="0 0 80 50" style="--i:${i}">${TAZON}</svg>`).join('');
}
cajaMontos.append(...[1, 2, 5, 10].map(n => {
  const b = document.createElement('button');
  b.type = 'button'; b.dataset.n = n; b.textContent = soles(precio * n);
  b.onclick = () => elegir(n);
  return b;
}));
elegir(2);

const copiar = $('#copiar');
if (D.yape) {
  $('#numero').textContent = D.yape;
  $('#titular').textContent = D.titular ? 'A nombre de ' + D.titular : '';
  if (D.qr) { $('#qr').src = D.qr; $('#qr').hidden = false; }
  copiar.onclick = async () => {
    try { await navigator.clipboard.writeText(D.yape.replace(/\s/g, '')); avisar('Número copiado. Ábrelo en Yape o Plin.'); }
    catch { avisar('No se pudo copiar. El número es ' + D.yape); }
  };
} else {
  $('#numero').textContent = 'Número por publicar';
  $('#titular').textContent = 'Muy pronto estará aquí el número oficial.';
  copiar.disabled = true;
}

/* Mural de fotos */
const COLS = [
  ['gato-pista', 'perro-mirada', 'gatito-hojas'],
  ['cachorros', 'gato-acera', 'perros-playa'],
  ['perro-descansa', 'tres-gatos'],
  ['gatito-ladrillo', 'perro-portada', 'gato-comiendo'],
  ['perros-lima', 'gato-acera', 'cachorros']
];
const mural = $('.mural'), escena = $('.mural-escena');
escena.innerHTML = COLS.map(c => `<div class="mural-col">${c.map(f => `<img src="fotos/${f}.jpg" alt="" loading="lazy">`).join('')}</div>`).join('');
if (!calma) {
  const cols = $$('.mural-col');
  const mover = () => {
    const r = mural.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
    cols.forEach((c, i) => i !== 2 && c.style.setProperty('--y', (i % 2 ? -1 : 1) * p * 6.9 + 'rem'));
  };
  addEventListener('scroll', mover, { passive: true });
  mural.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = mural.getBoundingClientRect();
    escena.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 7 + 'deg');
    escena.style.setProperty('--rx', -((e.clientY - r.top) / r.height - .5) * 5 + 'deg');
  });
}

/* Formulario: arma el mensaje y abre WhatsApp */
const form = $('#formulario'), aviso = $('#aviso');
form.addEventListener('submit', e => {
  e.preventDefault();
  const faltan = [$('#nombre'), $('#zona')].filter(c => {
    const mal = !c.value.trim();
    c.setAttribute('aria-invalid', mal);
    return mal;
  });
  if (faltan.length) { aviso.textContent = 'Completa ' + faltan.map(c => c.id === 'nombre' ? 'tu nombre' : 'tu zona').join(' y ') + ' para enviar.'; faltan[0].focus(); return; }
  const num = String(D.whatsapp || '').replace(/\D/g, '');
  if (!num) { aviso.textContent = 'Todavía no hay un número de WhatsApp publicado. Vuelve pronto.'; return; }
  const msg = `Hola, soy ${$('#nombre').value.trim()}, vivo en ${$('#zona').value.trim()} y quiero ${$('#modo').value}.`;
  const url = `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
  aviso.textContent = 'Tu mensaje está listo. ';
  const a = document.createElement('a');
  a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Abrir WhatsApp';
  aviso.append(a);
  a.click();
});
form.addEventListener('input', e => e.target.removeAttribute('aria-invalid'));

/* Cuentas */
const libro = $('#libro'), mov = D.movimientos || [];
if (!mov.length) {
  const p = document.createElement('p');
  p.className = 'vacio';
  p.textContent = 'Aquí publicaremos lo que entra y lo que se gasta, con fecha y detalle. Todavía no hay movimientos registrados.';
  libro.append(p);
} else {
  const suma = t => mov.filter(m => m.tipo === t).reduce((s, m) => s + Number(m.monto), 0);
  const ing = suma('ingreso'), gas = suma('gasto');
  const tot = document.createElement('div'); tot.className = 'totales';
  for (const [n, v] of [['Recibido', ing], ['Gastado', gas], ['Disponible', ing - gas]]) {
    const d = document.createElement('div'), b = document.createElement('b');
    b.textContent = soles(v); d.append(n, b); tot.append(d);
  }
  const tabla = document.createElement('table');
  mov.forEach(m => {
    const f = tabla.insertRow();
    [m.fecha, m.detalle, (m.tipo === 'gasto' ? '− ' : '+ ') + soles(m.monto)].forEach(x => { f.insertCell().textContent = x; });
  });
  libro.append(tot, tabla);
}

/* Redes y créditos */
for (const [n, u] of [['Instagram', D.instagram], ['TikTok', D.tiktok], ['Facebook', D.facebook], ['WhatsApp', D.whatsapp && 'https://wa.me/' + String(D.whatsapp).replace(/\D/g, '')]]) {
  if (!u) continue;
  const a = document.createElement('a'); a.href = u; a.textContent = n; $('#redes').append(a);
}
const BY4 = 'https://creativecommons.org/licenses/by/4.0/', SA4 = 'https://creativecommons.org/licenses/by-sa/4.0/', SA3 = 'https://creativecommons.org/licenses/by-sa/3.0/', CC0 = 'https://creativecommons.org/publicdomain/zero/1.0/';
[
  ['Brown street dog 07.jpg', 'A S M Jobaer', 'CC BY-SA 4.0', SA4],
  ['Brown street dog 09.jpg', 'A S M Jobaer', 'CC BY-SA 4.0', SA4],
  ['Indian pariah street dog portrait resting on ground 02.jpg', 'Gkm563', 'CC0', CC0],
  ['Stray puppies.jpg', 'Gurnoor ghuman', 'CC0', CC0],
  ['Stray cat in Dubai UAE.jpg', 'Prakash Pancholi', 'CC BY-SA 3.0', SA3],
  ['Three stray cats in Japan street, August 2014.jpg', "torne (where's my lens cap?)", 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/'],
  ['Gato callejero en Madrid 23a.jpg', 'Luis García (Zaqarbal)', 'CC BY-SA 3.0 ES', 'https://creativecommons.org/licenses/by-sa/3.0/es/'],
  ['A small stray kitten with green eyes and brown tabby fur.jpg', 'Nodemo', 'CC BY-SA 4.0', SA4],
  ['Lima Peru- street dogs at the bus stop.jpg', 'Thayne Tuason', 'CC BY 4.0', BY4],
  ['Stray-cat-eating.jpg', 'Ninuc10', 'CC BY 4.0', BY4],
  ['Puppy Beach Party.jpg', 'Maia V Maia', 'CC BY-SA 4.0', SA4],
  ['Stray cat standing in the street.JPG', 'Tokumeigakarinoaoshima', 'CC0', CC0]
].forEach(([t, autor, lic, url]) => {
  const li = document.createElement('li'), a = document.createElement('a'), l = document.createElement('a');
  a.href = 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(t.replace(/ /g, '_'));
  a.textContent = t.replace(/\.jpg$/i, ''); l.href = url; l.textContent = lic;
  li.append(a, `, ${autor}, `, l);
  $('#creditos').append(li);
});

/* Huella de puntos: una esfera que se convierte en huella */
const lienzo = $('#huella'), cx = lienzo.getContext('2d');
const N = 1500, AU = Math.PI * (3 - Math.sqrt(5));
// Almohadillas: x, y, radio x, radio y, giro
const PADS = [[0, .34, .40, .33, 0], [-.60, -.02, .165, .235, -.45], [-.235, -.44, .175, .26, -.12], [.235, -.44, .175, .26, .12], [.60, -.02, .165, .235, .45]];
const areas = PADS.map(p => p[2] * p[3]), total = areas.reduce((a, b) => a + b);
const puntos = [];
PADS.forEach((p, k) => {
  const c = Math.round(N * areas[k] / total);
  for (let i = 0; i < c; i++) {
    const r = Math.sqrt((i + .5) / c), a = i * AU, x = r * Math.cos(a) * p[2], y = r * Math.sin(a) * p[3];
    puntos.push({ tx: p[0] + x * Math.cos(p[4]) - y * Math.sin(p[4]), ty: p[1] + x * Math.sin(p[4]) + y * Math.cos(p[4]), k });
  }
});
puntos.forEach((p, i) => {
  const j = (i * 617) % puntos.length, y = 1 - 2 * (j + .5) / puntos.length, r = Math.sqrt(1 - y * y), a = j * AU;
  Object.assign(p, { sx: Math.cos(a) * r, sy: y, sz: Math.sin(a) * r, ret: (j / puntos.length) * .35 });
});
let forma = 0, meta = 0, giro = 0, visible = false, ult = 0, raton = null;
function dibujar() {
  const dpr = Math.min(devicePixelRatio || 1, 2), w = lienzo.clientWidth, R = w * .43;
  if (lienzo.width !== Math.round(w * dpr)) lienzo.width = lienzo.height = Math.round(w * dpr);
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cx.clearRect(0, 0, w, w);
  const cg = Math.cos(giro), sg = Math.sin(giro);
  for (const p of puntos) {
    let t = Math.max(0, Math.min(1, (forma - p.ret) / .65)); t = t * t * (3 - 2 * t);
    const ex = p.sx * cg + p.sz * sg, ez = p.sz * cg - p.sx * sg;
    let x = w / 2 + R * (ex + (p.tx - ex) * t), y = w / 2 + R * (p.sy + (p.ty - p.sy) * t);
    if (raton) {
      const dx = x - raton.x, dy = y - raton.y, d = Math.hypot(dx, dy) || 1, f = Math.max(0, 1 - d / (w * .13));
      x += dx / d * f * w * .046; y += dy / d * f * w * .046;
    }
    cx.globalAlpha = (.35 + .65 * (ez + 1) / 2) * (1 - t) + t;
    cx.fillStyle = t > .5 ? '#d69143' : '#fdf6ec';
    const s = w * .0031 * (1 + t * .35);
    cx.beginPath(); cx.arc(x, y, s, 0, 6.2832); cx.fill();
  }
}
function cuadro(ahora) {
  if (!visible) return;
  const dt = Math.min(50, ahora - ult); ult = ahora;
  giro += dt * .00035;
  forma += Math.sign(meta - forma) * Math.min(Math.abs(meta - forma), dt / 2200);
  dibujar();
  requestAnimationFrame(cuadro);
}
if (calma) { forma = 1; dibujar(); addEventListener('resize', dibujar); }
else {
  const obsHuella = new IntersectionObserver(([e]) => {
    const antes = visible; visible = e.isIntersecting;
    meta = e.intersectionRatio > .6 ? 1 : visible ? meta : 0;
    if (!visible) forma = 0;
    if (visible && !antes) { ult = performance.now(); requestAnimationFrame(cuadro); }
  }, { threshold: [0, .3, .65, .9] });
  obsHuella.observe(lienzo);
  lienzo.addEventListener('pointermove', e => { const r = lienzo.getBoundingClientRect(); raton = { x: e.clientX - r.left, y: e.clientY - r.top }; });
  lienzo.addEventListener('pointerleave', () => { raton = null; });
}
}
