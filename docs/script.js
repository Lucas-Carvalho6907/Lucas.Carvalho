// Lucas Carvalho — os 5 efeitos premium do vídeo
const reduzMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ehToque = matchMedia('(pointer: coarse)').matches;

/* 1) Smooth scroll com inércia (desliza com peso e desacelera macio) */
(function smoothScroll() {
  if (reduzMovimento || ehToque) return;
  let alvo = scrollY, atual = scrollY, rodando = false;
  addEventListener('wheel', (e) => {
    if (e.ctrlKey || false) return;
    e.preventDefault();
    const max = document.documentElement.scrollHeight - innerHeight;
    alvo = Math.min(max, Math.max(0, alvo + e.deltaY * (e.deltaMode === 1 ? 33 : 1)));
    if (!rodando) { rodando = true; requestAnimationFrame(passo); }
  }, { passive: false });
  function passo() {
    atual += (alvo - atual) * 0.085;
    if (Math.abs(alvo - atual) < 0.4) { atual = alvo; scrollTo(0, atual); rodando = false; return; }
    scrollTo(0, atual);
    requestAnimationFrame(passo);
  }
  // âncoras deslizam até a seção com a mesma inércia
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', (e) => {
    const destino = document.querySelector(a.getAttribute('href'));
    if (!destino) return;
    e.preventDefault();
    alvo = destino.getBoundingClientRect().top + scrollY;
    if (!rodando) { rodando = true; requestAnimationFrame(passo); }
  }));
  addEventListener('resize', () => { alvo = atual = scrollY; });
})();

/* 2) Texto revelado por máscara + reveals ao entrar na tela */
const observador = new IntersectionObserver((entradas) => {
  entradas.forEach(en => { if (en.isIntersecting) { en.target.classList.add('visivel'); observador.unobserve(en.target); } });
}, { threshold: 0.25 });
document.querySelectorAll('.titulo-mascara, .reveal').forEach(el => observador.observe(el));
// hero entra logo ao abrir, sem depender do observador
requestAnimationFrame(() => document.querySelectorAll('.hero .titulo-mascara, .hero .reveal')
  .forEach(el => el.classList.add('visivel')));

/* 3) Foto viva: parallax suave conforme rola (a foto se descola do fundo) */
const heroImg = document.getElementById('hero-img');
if (!reduzMovimento) {
  addEventListener('scroll', () => {
    const y = scrollY;
    if (y < innerHeight) heroImg.style.translate = `0 ${y * 0.22}px`;
  }, { passive: true });
}

/* 4) Scrollytelling com pin: a seção gruda e os serviços se montam um a um */
(function scrollytelling() {
  const secao = document.getElementById('services');
  const passos = [...document.querySelectorAll('.passo')];
  const icones = [...document.querySelectorAll('.palco-icone')];
  const num = document.getElementById('scrolly-num');
  const barra = document.getElementById('palco-progresso');
  let atual = -1;
  function atualizar() {
    const r = secao.getBoundingClientRect();
    const total = secao.offsetHeight - innerHeight;
    const progresso = Math.min(1, Math.max(0, -r.top / total));
    const indice = Math.min(passos.length - 1, Math.floor(progresso * passos.length));
    if (indice !== atual) {
      atual = indice;
      passos.forEach((p, i) => p.classList.toggle('ativo', i === indice));
      icones.forEach((p, i) => p.classList.toggle('ativo', i === indice));
      num.textContent = String(indice + 1).padStart(2, '0');
      barra.style.width = ((indice + 1) / passos.length * 100) + '%';
    }
  }
  addEventListener('scroll', atualizar, { passive: true });
  atualizar();
})();

/* Menu mobile */
const sidebar = document.getElementById('sidebar');
const btnMenu=document.getElementById('open-menu');
btnMenu.addEventListener('click', () => { sidebar.classList.add('aberta'); btnMenu.setAttribute('aria-expanded','true'); });
document.getElementById('close-menu').addEventListener('click', () => { sidebar.classList.remove('aberta'); btnMenu.setAttribute('aria-expanded','false'); });
sidebar.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { sidebar.classList.remove('aberta'); btnMenu.setAttribute('aria-expanded','false'); }));

document.getElementById('ano').textContent = new Date().getFullYear();
