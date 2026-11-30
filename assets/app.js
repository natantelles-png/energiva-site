(() => {
  const ZAP = '5514997355279';
  const zapUrl = (t) => `https://wa.me/${ZAP}?text=${encodeURIComponent(t)}`;
  const brl = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // Títulos palavra a palavra
  $$('.split').forEach((el) => {
    let i = 0;
    const walk = (n) => [...n.childNodes].forEach((c) => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) return frag.append(' ');
          const w = document.createElement('span'); w.className = 'w';
          const s = document.createElement('span'); s.textContent = p; s.style.setProperty('--i', i++);
          w.append(s); frag.append(w);
        });
        c.replaceWith(frag);
      } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
    });
    walk(el);
  });

  // Revelar ao entrar na tela
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  $$('.rv,.wipe,.split').forEach((el) => calm ? el.classList.add('in') : io.observe(el));

  // Fundo muda de cor conforme a seção (claro <-> escuro)
  const tones = $$('[data-tone]');
  const toneIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) document.body.classList.toggle('tone-dark', e.target.dataset.tone === 'dark');
  }), { rootMargin: '-50% 0px -50% 0px' });
  // tema fixo azul: sem troca de cor

  // Contadores
  const cIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.count, pre = el.dataset.pre || '', suf = el.dataset.suf || '';
    cIO.unobserve(el);
    if (calm) return;
    const t0 = performance.now();
    const step = (t) => { const p = clamp((t - t0) / 1600); el.textContent = pre + Math.round(to * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('[data-count]').forEach((el) => cIO.observe(el));

  // Rolagem: cabeçalho, capa, manifesto, processo
  const top = document.querySelector('.top');
  const heroBg = document.querySelector('.hero .bg');
  const man = document.querySelector('.manifesto'), words = man ? $$('.t', man) : [];
  
  const chap = document.querySelector('.chapters'), chImgs = chap ? $$('.ch-img', chap) : [], chTxt = chap ? $$('.ch', chap) : [], chCount = chap?.querySelector('.ch-count b');
  let chIdx = 0;
  chTxt.forEach((e, k) => { e.tabIndex = k === 0 ? 0 : -1; });
  
  let lastY = scrollY, ticking = false;
  const onScroll = () => {
    const y = scrollY, vh = innerHeight;
    top.classList.toggle('solid', y > 60);
    top.classList.toggle('hide', y > 400 && y > lastY && !document.body.classList.contains('menu-open'));
    lastY = y;
    if (calm) return;
    if (heroBg && y < vh * 1.2) heroBg.style.transform = `translate3d(0,${y * .28}px,0)`;
    if (man) {
      const r = man.getBoundingClientRect(), p = clamp((vh * .5 - r.top) / (r.height - vh * .2));
      const n = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < n));
    }
    if (chap) {
      const r = chap.getBoundingClientRect(), p = clamp(-r.top / (r.height - vh));
      const i = Math.min(chImgs.length - 1, Math.floor(p * chImgs.length * 0.999));
      if (i !== chIdx) {
        chIdx = i;
        chImgs.forEach((e, k) => e.classList.toggle('on', k === i));
        chTxt.forEach((e, k) => { e.classList.toggle('on', k === i); e.tabIndex = k === i ? 0 : -1; });
        if (chCount) chCount.textContent = String(i + 1).padStart(2, '0');
      }
    }
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { onScroll(); ticking = false; }); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  // Vídeos: só carregam e tocam quando aparecem na tela
  const vIO = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; if (!calm) v.play().catch(() => {}); }
    else v.pause();
  }), { rootMargin: '200px 0px' });
  $$('video[data-src]:not([data-ch])').forEach((v) => vIO.observe(v));

  // Vídeos dos capítulos: só o capítulo ativo toca
  const chVids = chImgs.map((e) => e.querySelector('video'));
  let chOn = false;
  const playCh = () => chVids.forEach((v, k) => {
    if (!v) return;
    if (chOn && k === chIdx) { if (!v.src) v.src = v.dataset.src; if (!calm) v.play().catch(() => {}); }
    else v.pause();
  });
  if (chap) new IntersectionObserver(([e]) => { chOn = e.isIntersecting; playCh(); }, { rootMargin: '200px 0px' }).observe(chap);
  addEventListener('scroll', () => requestAnimationFrame(() => chOn && playCh()), { passive: true });

  // Menu
  const mb = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  const setMenu = (o) => { nav.classList.toggle('open', o); document.body.classList.toggle('menu-open', o); mb.setAttribute('aria-expanded', o); mb.setAttribute('aria-label', o ? 'Fechar menu' : 'Abrir menu'); };
  mb?.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav?.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav?.classList.contains('open')) setMenu(false); });

  // Simulador
  const sim = document.getElementById('sim');
  if (sim) {
    const r = sim.querySelector('input[type=range]');
    const $ = (id) => document.getElementById(id);
    const upd = () => {
      const v = +r.value, tipo = sim.querySelector('input[name=tipo]:checked').value;
      const eco = Math.round(v * 0.9);
      r.style.setProperty('--p', ((v - r.min) / (r.max - r.min)) * 100 + '%');
      r.setAttribute('aria-valuetext', brl(v) + ' por mês');
      $('s-bill').textContent = brl(v);
      $('s-eco').textContent = brl(eco);
      $('s-new').textContent = brl(v - eco);
      $('s-ano').textContent = brl(eco * 12);
      $('s-cta').href = zapUrl(`Olá, Energiva! Fiz a simulação no site: a conta de energia é de cerca de ${brl(v)} por mês (${tipo}). Quero um estudo de viabilidade.`);
    };
    r.addEventListener('input', upd);
    $$('input[name=tipo]', sim).forEach((i) => i.addEventListener('change', upd));
    upd();
  }

  // Formulário -> WhatsApp (nada é guardado no site)
  $$('form[data-zap]').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!f.reportValidity()) return;
    const d = Object.fromEntries(new FormData(f));
    const msg = `Olá, Energiva! Quero um estudo de energia solar.\n\nNome: ${d.nome}\n${d.empresa ? `Empresa: ${d.empresa}\n` : ''}Cidade: ${d.cidade}\nTipo: ${d.imovel}\nConta de energia: ${d.conta}`;
    window.open(zapUrl(msg), '_blank', 'noopener');
  }));
})();
