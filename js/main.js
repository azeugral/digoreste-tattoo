(function () {
  var d = document, WA = '5565996115177';
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hero: da tela para a pele ----------
     Pinceladas grossas, médias e finas pintam a obra numa tela esticada (WebGL),
     alternando pinturas do Marcelo e tatuagens. Primeiro o linho cobre a obra anterior, depois as pinceladas pintam a nova (1,95 s), ciclo de 5 s. */
  var hero = d.getElementById('inicio');
  var OB = [{"n": "preto-velho", "o": "Na tela", "t": "Preto Velho", "e": "Spray sobre tela", "alt": "Pintura em spray de um Preto Velho de chapéu e cachimbo"}, {"n": "onca", "o": "Na pele", "t": "Mulher e onça", "e": "Realismo preto e cinza", "alt": "Rosto de mulher sob a cabeça de uma onça, tatuado em preto e cinza"}, {"n": "irineu", "o": "Na tela", "t": "Mestre Irineu", "e": "Óleo pastel", "alt": "Retrato do Mestre Irineu em óleo pastel azul"}, {"n": "tigre", "o": "Na pele", "t": "Tigre", "e": "Realismo no peito", "alt": "Tigre rugindo tatuado no peito em preto e cinza"}, {"n": "ibejis", "o": "Na tela", "t": "Ibejis", "e": "Spray sobre tela, 150 x 120 cm", "alt": "Pintura dos Ibejis, os orixás gêmeos"}, {"n": "leao", "o": "Na pele", "t": "Leão e guerreiro", "e": "Realismo preto e cinza", "alt": "Meio rosto de leão e meio guerreiro tatuado no ombro"}, {"n": "mestres", "o": "Na tela", "t": "Mestres da ayahuasca", "e": "Desenho sobre tela", "alt": "Desenho em preto e branco de três mestres da ayahuasca"}, {"n": "gueixa", "o": "Na pele", "t": "Gueixa", "e": "Realismo preto e cinza", "alt": "Gueixa tatuada no antebraço em preto e cinza"}];
  var CICLO = 5000, PINTA = 1950;
  var img = d.getElementById('hImg'), cv = d.getElementById('hTela');
  var fI = d.getElementById('hFicha'), hT = d.getElementById('hT'), hE = d.getElementById('hE'), hO = d.getElementById('hOnde');
  var gl = !reduz && cv.getContext('webgl', { premultipliedAlpha: true, antialias: false });
  var FS = 'precision highp float;uniform sampler2D A,B;uniform float P,temA,sd;varying vec2 v;' +
    'float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}' +
    'float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
    'vec3 borra(vec2 u,float r){vec3 c=texture2D(B,u).rgb*.2;c+=texture2D(B,u+vec2(r,0)).rgb*.2;c+=texture2D(B,u-vec2(r,0)).rgb*.2;' +
    'c+=texture2D(B,u+vec2(0,r)).rgb*.2;c+=texture2D(B,u-vec2(0,r)).rgb*.2;return c;}' +
    // uma camada de pinceladas: células alongadas em ângulo, cada uma pintada da ponta ao fim, com cerdas
    'vec2 pinc1(vec2 u,float p,float cs,float an,float s,float off){float c=cos(an),si=sin(an);vec2 q=mat2(c,-si,si,c)*(vec2(u.x,u.y*1.25)-.5)/cs;' +
    'q+=vec2(n(q*.42+s)-.5,n(q*.37+s+9.)-.5)*vec2(1.8,1.2);q.y=q.y*2.2+off;float row=floor(q.y);q.x+=h(vec2(row,s))*4.;vec2 id=floor(q),f=fract(q);' +
    'float t0=h(id+s)*.5;float lp=clamp((p-t0)/.5,0.,1.);lp=1.-pow(1.-lp,2.);' +
    'float br=n(vec2(q.x*1.5+s,f.y*17.));float lado=abs(f.y-.5)*2.;' +
    'float corpo=1.-smoothstep(.72-.32*br,1.,lado);float ponta=smoothstep(lp*1.15,lp*1.15-.07-.12*br,f.x+lado*lado*.14);' +
    'float ini=smoothstep(0.,.07,f.x-lado*lado*.08+.06*(br-.5));return vec2(corpo*ponta*ini,br);}' +
    'vec2 pinc(vec2 u,float p,float cs,float an,float s){vec2 a=pinc1(u,p,cs,an,s,0.),b=pinc1(u,p,cs,an+.12,s+2.3,.5);return a.x>b.x?a:b;}' +
    'void main(){vec2 u=v;' +
    'float tr=n(vec2(u.x*420.,u.y*6.))*.5+n(vec2(u.x*6.,u.y*520.))*.5;vec3 linho=vec3(.95,.93,.88)-tr*.05;' +
    'vec3 c=temA>.5?texture2D(A,u).rgb:linho;' +
    // fase 1: um pincel largo de linho cobre a obra anterior até a tela ficar em branco
    'float pr=clamp(P/.3,0.,1.);if(temA>.5){vec2 s0=pinc(u,pr,.15,-.85+sd,sd+11.);c=mix(c,linho*(.97+.05*s0.y),s0.x);c=mix(c,linho,smoothstep(.7,1.,pr));}' +
    // fase 2: as três camadas pintam a obra nova
    'float Q=temA>.5?clamp((P-.3)/.7,0.,1.):P;' +
    'float p1=clamp(Q/.5,0.,1.),p2=clamp((Q-.25)/.5,0.,1.),p3=clamp((Q-.5)/.48,0.,1.);' +
    'vec2 s1=pinc(u,p1,.17,.62+sd,sd);c=mix(c,borra(u,.022)*(.9+.18*s1.y),s1.x);' +
    'vec2 s2=pinc(u,p2,.075,-.35+sd,sd+3.);c=mix(c,borra(u,.007)*(.93+.12*s2.y),s2.x);' +
    'vec2 s3=pinc(u,p3,.032,1.15-sd,sd+7.);c=mix(c,texture2D(B,u).rgb*(.95+.08*s3.y),s3.x);' +
    'c=mix(c,texture2D(B,u).rgb,smoothstep(.86,1.,Q));' +
    'gl_FragColor=vec4(c,1.);}';
  var uP, uTemA, uSd, texA, texB, temA = 0, atual = -1;
  function textura(im) {
    var tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); });
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return tx;
  }
  function prepGL() {
    var sh = function (tp, s) { var o = gl.createShader(tp); gl.shaderSource(o, s); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; };
    var vs = sh(gl.VERTEX_SHADER, 'attribute vec2 q;varying vec2 v;void main(){v=q*.5+.5;gl_Position=vec4(q,0.,1.);}'), fs = sh(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return false;
    var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var l = gl.getAttribLocation(pr, 'q'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    uP = gl.getUniformLocation(pr, 'P'); uTemA = gl.getUniformLocation(pr, 'temA'); uSd = gl.getUniformLocation(pr, 'sd');
    gl.uniform1i(gl.getUniformLocation(pr, 'A'), 0); gl.uniform1i(gl.getUniformLocation(pr, 'B'), 1);
    return true;
  }
  function desenha(p) {
    var k = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * k), h = Math.round(cv.clientHeight * k);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    gl.viewport(0, 0, w, h);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texA || texB);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texB);
    gl.uniform1f(uP, p); gl.uniform1f(uTemA, temA);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function carrega(o, cb) { if (o.im && o.im.complete && o.im.naturalWidth) return cb(o.im); var im = o.im || new Image(); o.im = im; im.addEventListener('load', function () { cb(im); }, { once: true }); if (!im.src) im.src = 'img/h/' + o.n + '.webp'; }
  function proxima(i) {
    var o = OB[i];
    carrega(o, function (im) {
      if (texA && texA !== texB) gl.deleteTexture(texA);
      texA = texB; temA = texA ? 1 : 0; texB = textura(im);
      gl.uniform1f(uSd, (i * .37) % 1);
      if (atual >= 0) {
        fI.classList.add('troca'); hO.classList.add('troca');
        setTimeout(function () { hT.textContent = o.t; hE.textContent = o.e; hO.textContent = o.o; fI.classList.remove('troca'); hO.classList.remove('troca'); }, 260);
      }
      atual = i; img.alt = o.alt;
      var s = performance.now();
      (function q(agora) { var p = Math.min((agora - s) / PINTA, 1); desenha(p); if (p < 1) requestAnimationFrame(q); })(s);
    });
  }
  if (gl && prepGL()) {
    hero.classList.add('gl');
    OB.forEach(function (o, i) { if (i) carrega(o, function () {}); });
    var vis = true; new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(cv);
    setTimeout(function () { proxima(0); }, 150);
    setInterval(function () { if (!vis || d.hidden) return; proxima((atual + 1) % OB.length); }, CICLO);
    addEventListener('resize', function () { if (texB) desenha(1); });
  } else {
    /* sem WebGL: a obra troca com esmaecimento, o hero nunca fica parado */
    var j = 0;
    setInterval(function () {
      if (d.hidden) return; j = (j + 1) % OB.length; var o = OB[j];
      img.style.transition = 'opacity .35s'; img.style.opacity = 0; fI.classList.add('troca'); hO.classList.add('troca');
      setTimeout(function () { img.src = 'img/h/' + o.n + '.webp'; img.alt = o.alt; hT.textContent = o.t; hE.textContent = o.e; hO.textContent = o.o;
        img.style.opacity = 1; fI.classList.remove('troca'); hO.classList.remove('troca'); }, 360);
    }, CICLO);
  }
  requestAnimationFrame(function () { setTimeout(function () { hero.classList.add('pronto'); }, 30); });

  /* ---------- topo e gaveta ---------- */
  var topo = d.getElementById('topo'), gav = d.getElementById('gaveta'), burger = d.getElementById('burger');
  function rolar() { topo.classList.toggle('solido', scrollY > 30); }
  addEventListener('scroll', rolar, { passive: true }); rolar();
  function gaveta(a) { gav.hidden = !a; burger.setAttribute('aria-expanded', a); burger.setAttribute('aria-label', a ? 'Fechar menu' : 'Abrir menu'); d.body.style.overflow = a ? 'hidden' : ''; }
  burger.addEventListener('click', function () { gaveta(gav.hidden); });
  gav.addEventListener('click', function (e) { if (e.target.closest('a')) gaveta(false); });

  /* ---------- entrada ao rolar ---------- */
  var io = new IntersectionObserver(function (es) {
    var meio = innerWidth / 2; es.forEach(function (e) { if (!e.isIntersecting) return; var r = e.boundingClientRect, dist = Math.abs(r.left + r.width / 2 - meio) / meio; e.target.style.transitionDelay = Math.round(Math.min(1, dist) * 240) + 'ms'; e.target.classList.add('vis'); io.unobserve(e.target); });
  }, { rootMargin: '0px 0px -6% 0px' });
  function observar() { d.querySelectorAll('.rev:not(.vis),.item:not(.vis)').forEach(function (el) { io.observe(el); }); }

  /* ---------- portfólio ---------- */
  var grade = d.getElementById('grade'), mais = d.getElementById('mais'), filtro = 'todos';
  var passoN = matchMedia('(max-width:640px)').matches ? 12 : 24, limite = passoN;
  OBRAS.forEach(function (p, i) {
    var f = d.createElement('figure'); f.className = 'item'; f.tabIndex = 0; f.dataset.i = i;
    f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'Ampliar: ' + p.t);
    f.innerHTML = '<div class="fr"><img src="img/p/' + p.c + '.webp" alt="' + p.t + ', tatuagem de Digoreste Tattoo" width="720" height="900"></div>';
    grade.appendChild(f);
  });
  var itens = [].slice.call(grade.children);
  function visiveis() { return itens.filter(function (el) { return filtro === 'todos' || OBRAS[el.dataset.i].f === filtro; }); }
  function aplicar() {
    var v = visiveis();
    itens.forEach(function (el) { el.classList.add('sai'); });
    v.forEach(function (el, k) { if (k < limite) el.classList.remove('sai'); });
    mais.hidden = v.length <= limite;
    observar();
  }
  aplicar(); observar();
  mais.addEventListener('click', function () { limite += passoN; aplicar(); });

  /* lightbox */
  var lb = d.getElementById('lb'), lbImg = d.getElementById('lbImg'), lbCap = d.getElementById('lbCap'), at = 0, lista = [];
  function abrirLb(i) { lista = visiveis().map(function (el) { return +el.dataset.i; }); at = Math.max(0, lista.indexOf(i)); mostrar(); lb.hidden = false; d.body.style.overflow = 'hidden'; }
  function mostrar() { var p = OBRAS[lista[at]]; lbImg.src = 'img/g/' + p.c + '.webp'; lbImg.alt = p.t + ', tatuagem de Digoreste Tattoo'; lbCap.textContent = p.t; }
  function passo(n) { at = (at + n + lista.length) % lista.length; mostrar(); }
  function fechar() { lb.hidden = true; d.body.style.overflow = ''; }
  grade.addEventListener('click', function (e) { var f = e.target.closest('.item'); if (f) abrirLb(+f.dataset.i); });
  grade.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { var f = e.target.closest('.item'); if (f) { e.preventDefault(); abrirLb(+f.dataset.i); } } });
  d.getElementById('lbX').onclick = fechar;
  d.getElementById('lbP').onclick = function () { passo(-1); };
  d.getElementById('lbS').onclick = function () { passo(1); };
  lb.addEventListener('click', function (e) { if (e.target === lb) fechar(); });
  addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') fechar(); if (e.key === 'ArrowLeft') passo(-1); if (e.key === 'ArrowRight') passo(1);
  });
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 45) passo(dx < 0 ? 1 : -1); tx = null; });

  /* "Quero uma assim": preenche a ideia e leva ao formulário */
  var form = d.getElementById('form'), erro = d.getElementById('erro'), ideia = d.getElementById('ideia');
  d.getElementById('lbQuero').addEventListener('click', function () {
    var p = OBRAS[lista[at]];
    ideia.value = 'Quero uma tatuagem parecida com "' + p.t + '", que vi no seu portfólio. ';
    var mapa = {"pb": "Realismo preto e cinza", "cor": "Colorido", "os": "Old school"};
    var r = form.querySelector('input[name=estilo][value="' + mapa[p.f] + '"]'); if (r) r.checked = true;
    fechar();
    form.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { form.nome.focus({ preventScroll: true }); }, 700);
  });

  d.querySelectorAll('[data-quero]').forEach(function (b) {
    b.addEventListener('click', function () {
      ideia.value = b.getAttribute('data-quero') + ' ';
      var v = b.getAttribute('data-estilo'); if (v) { var r = form.querySelector('input[name=estilo][value="' + v + '"]'); if (r) r.checked = true; }
      form.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
      setTimeout(function () { form.nome.focus({ preventScroll: true }); }, 700);
    });
  });

  /* ---------- pedido pelo WhatsApp ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form), nome = (f.get('nome') || '').trim();
    if (!nome) { erro.hidden = false; form.nome.focus(); return; }
    erro.hidden = true;
    var l = ['Olá, Marcelo! Sou *' + nome + '* e quero um orçamento.', '',
      '*Estilo:* ' + f.get('estilo'),
      '*Cobertura:* ' + f.get('cob'),
      '*Local:* ' + ((f.get('local') || '').trim() || 'a definir'),
      '*Tamanho:* ' + f.get('tamanho'),
      '*Disponibilidade:* ' + f.get('quando')];
    var txt = (f.get('ideia') || '').trim();
    if (txt) l.push('', '*Ideia:* ' + txt);
    l.push('', '(pedido enviado pelo site)');
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(l.join('\n')), '_blank', 'noopener');
  });
})();
