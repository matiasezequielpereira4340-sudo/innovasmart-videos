(() => {
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const WA = "5491160374306", quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
const ahorra = !!(navigator.connection && navigator.connection.saveData);
const enlace = (msg, n) => "https://wa.me/" + (n || WA) + "?text=" + encodeURIComponent(msg);
$$("[data-wa]").forEach(a => { a.href = enlace(a.dataset.wa, a.dataset.n); a.target = "_blank"; a.rel = "noopener"; });

/* cabecera y menú */
const cab = $("#cab"), nav = $("#nav"), menu = $("#menu"), mwa = $("#mwa"), contacto = $("#contacto");
const abrir = v => { nav.classList.toggle("abre", v); menu.setAttribute("aria-expanded", v); menu.textContent = v ? "Cerrar" : "Menú"; };
menu.onclick = () => abrir(!nav.classList.contains("abre"));
nav.onclick = e => { if (e.target.closest("a")) abrir(false); };
addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("abre")) { abrir(false); menu.focus(); } });

/* portada en movimiento */
const vp = $("#vp");
if (!quieto && !ahorra) {
  vp.src = matchMedia("(max-aspect-ratio:4/5)").matches ? "/video/portada-m.mp4" : "/video/portada.mp4";
  vp.addEventListener("playing", () => vp.classList.add("anda"), { once: true });
  const arranca = () => vp.play().catch(() => {});
  arranca();
  ["touchstart", "click", "scroll"].forEach(t => addEventListener(t, () => vp.paused && scrollY < innerHeight && arranca(), { once: true, passive: true }));
  new IntersectionObserver(([e]) => e.isIntersecting ? arranca() : vp.pause()).observe(vp);
}

/* alejamiento: cuadros de la toma según el avance */
const vuelo = $("#vuelo"), lienzo = $("#lienzo"), ctx = lienzo.getContext("2d");
const chico = matchMedia("(max-width:820px)").matches;
const N = chico ? 60 : 80, pre = chico ? "b" : "a", cuadros = [];
const mide = i => new Promise(ok => { const im = new Image(); im.onload = () => { cuadros[i] = im; ok(); pide(); }; im.onerror = ok; im.src = "/vuelo/" + pre + String(i + 1).padStart(2, "0") + ".webp"; });
let cargando = false;
const cargar = async () => {
  if (cargando) return; cargando = true;
  const orden = [0, N - 1]; for (const p of [8, 4, 2, 1]) for (let i = 0; i < N; i += p) if (!orden.includes(i)) orden.push(i);
  let k = 0; const hilo = async () => { while (k < orden.length) await mide(orden[k++]); };
  await Promise.all([hilo(), hilo(), hilo(), hilo(), hilo(), hilo()]);
};
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { cargar(); o.disconnect(); } }, { rootMargin: "120% 0px" }).observe(vuelo);
const cerca = i => { for (let d = 0; d < N; d++) { if (cuadros[i - d]) return cuadros[i - d]; if (cuadros[i + d]) return cuadros[i + d]; } };
const intro = $("#intro"), caja = $(".caja"), fin = $("#fin");
let ultimo = null, dib = -1;
const pinta = () => {
  pend = false;
  cab.classList.toggle("fija", scrollY > 24);
  const rc = contacto.getBoundingClientRect();
  const r = vuelo.getBoundingClientRect(), dentro = r.top < 60 && r.bottom > innerHeight * .9;
  mwa.classList.toggle("ve", scrollY > innerHeight * .8 && rc.top > innerHeight * .75 && !dentro && !$$(".visor video").some(v => !v.paused));
  if (r.top > innerHeight || r.bottom < 0) return;
  const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
  const im = cerca(Math.round(p * (N - 1)));
  if (im && (im !== ultimo || dib !== lienzo.width)) {
    const e = Math.max(lienzo.width / im.width, lienzo.height / im.height), w = im.width * e, h = im.height * e;
    ctx.drawImage(im, (lienzo.width - w) / 2, (lienzo.height - h) * .4, w, h); ultimo = im; dib = lienzo.width;
  }
  const op = Math.min(1, Math.max(0, 1 - (p - .22) / .2)); intro.style.opacity = op; caja.style.setProperty("--t", op);
  fin.style.opacity = Math.min(1, Math.max(0, (p - .74) / .14));
};
let pend = false; const pide = () => { if (!pend) { pend = true; requestAnimationFrame(pinta); } };
const talla = () => { const d = Math.min(devicePixelRatio || 1, 1.5); lienzo.width = lienzo.clientWidth * d; lienzo.height = lienzo.clientHeight * d; ultimo = null; pide(); };
addEventListener("resize", talla); addEventListener("scroll", pide, { passive: true }); talla();

/* reels */
$$("[data-play]").forEach(b => b.onclick = () => {
  const v = $("#" + b.dataset.play); $$(".visor video").forEach(o => o !== v && o.pause()); v.controls = true; b.parentElement.classList.add("anda-v"); v.play().catch(() => {}); v.focus({ preventScroll: true }); b.parentElement.scrollIntoView({ block: "center", behavior: quieto ? "auto" : "smooth" });
});
$$(".visor video").forEach(v => { v.onplay = v.onpause = pide; });
$$(".visor video").forEach(v => new IntersectionObserver(([e]) => { if (!e.isIntersecting) v.pause(); }).observe(v));

/* qué filmamos */
const lista = $("#lista"), pant = $("#pantalla"), rot = $("#rot"), hechos = {}; let actual, visible = false;
const muestra = b => {
  $$("button", lista).forEach(x => x.setAttribute("aria-expanded", x === b));
  const k = b.dataset.v || "padel";
  let el = hechos[k];
  if (!el) {
    if (!b.dataset.v) { el = new Image(); el.src = "/img/padel-ancho.webp"; el.alt = "Canchas de Air Padel Belvedere vistas desde el dron"; }
    else { el = document.createElement("video"); Object.assign(el, { muted: true, loop: true, playsInline: true, preload: "auto", poster: "/video/" + k + ".jpg", src: "/video/" + k + ".mp4" }); el.setAttribute("aria-hidden", "true"); }
    hechos[k] = el; pant.prepend(el); el.offsetWidth;
  }
  if (actual && actual !== el) { actual.classList.remove("ve"); if (actual.pause) actual.pause(); }
  el.classList.add("ve"); actual = el; rot.textContent = b.dataset.r;
  if (el.play && visible && !quieto) el.play().catch(() => {});
};
lista.onclick = e => { const b = e.target.closest("button"); if (b) muestra(b); };
new IntersectionObserver(([e]) => { if (e.isIntersecting && !actual) muestra($("[aria-expanded=true]", lista)); }, { rootMargin: "60% 0px" }).observe(pant);
new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (actual && actual.play) visible && !quieto ? actual.play().catch(() => {}) : actual.pause(); }).observe(pant);

/* presupuesto */
const PRE = { combo: ["Dron + cámara, 2 horas", 450000, true], dron: ["Solo dron, 2 horas", 300000], camara: ["Solo cámara, 2 horas", 250000], propiedad: ["Propiedad: dron, cámara y reel", 250000, true] };
const form = $("#pres"), reel = $("#reel"), resumen = $("#resumen"), seguro = $("#seguro"); let horas = 0, quiso = false;
const plata = n => "$" + String(n).replace(/\B(?=(\d{3})+$)/g, ".");
const cuenta = () => {
  const [nom, val, inc] = PRE[form.elements.base.value], it = [[nom, val]];
  reel.disabled = !!inc; reel.checked = inc || quiso; $("#p-reel").textContent = inc ? "Incluido" : "$80.000";
  if (horas) it.push([horas === 1 ? "1 hora extra" : horas + " horas extra", horas * 90000]);
  if (inc && form.elements.base.value === "combo") it.push(["Reel de 30 a 60 segundos", 0]); else if (!inc && quiso) it.push(["Reel de 30 a 60 segundos", 80000]);
  if (resumen.checked) it.push(["Video resumen de 2 a 3 minutos", 150000]);
  if (seguro.checked) it.push(["Seguro de responsabilidad civil", null]);
  const tot = it.reduce((a, x) => a + (x[1] || 0), 0);
  $("#det").innerHTML = it.map(([a, b]) => "<li><span>" + a + '</span><span class="dato">' + (b === null ? "A cotizar" : b === 0 ? "De regalo" : plata(b)) + "</span></li>").join("");
  $("#total").textContent = plata(tot); $("#horas").textContent = horas; $("#menos").disabled = !horas;
  $("#enviar").href = enlace("Hola Horizontes, armé este presupuesto en la web:\n" + it.map(([a, b]) => "- " + a + (b === null ? " (a cotizar)" : b === 0 ? " (de regalo)" : ": " + plata(b))).join("\n") + "\nTotal: " + plata(tot) + "\n¿Qué fecha tienen disponible?");
};
form.onsubmit = e => e.preventDefault();
form.onchange = e => { if (e.target === reel) quiso = reel.checked; cuenta(); };
$("#mas").onclick = () => { if (horas < 12) horas++; cuenta(); };
$("#menos").onclick = () => { if (horas) horas--; cuenta(); };
cuenta();

/* zona */
const mapa = $(".mapa");
const foco = z => { mapa.classList.toggle("foco", !!z); $$("g[data-z]", mapa).forEach(g => g.classList.toggle("si", g.dataset.z === z)); };
$$("#zonas li").forEach(li => { li.onpointerenter = () => foco(li.dataset.z); li.onpointerleave = () => foco(); });
})();
