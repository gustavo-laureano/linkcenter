/* ==========================================================
   CONFIGURAÇÃO DO WIDGET DO SPOTIFY
   Escolha UMA das fontes (ou as duas; o Lanyard tem prioridade):

   1) Lanyard (tempo real, com barra de progresso)
      - Conecte o Spotify na sua conta do Discord
        (Configurações > Conexões > Spotify, com "Exibir no perfil" ligado)
      - Entre no servidor do Lanyard: https://discord.gg/lanyard
      - Coloque seu ID de usuário do Discord abaixo

   2) Last.fm (mostra o que está tocando ou a última música)
      - Conecte o Spotify ao Last.fm (scrobbling)
      - Crie uma API key em https://www.last.fm/api/account/create
   ========================================================== */
const CONFIG = {
    discordId: '369634368945258497',          // ex.: '123456789012345678'
    lastfmUser: '',         // ex.: 'gustavolaureano'
    lastfmKey: '',          // sua API key do Last.fm
    perfilSpotify: 'https://open.spotify.com/user/14ykgnxksut8dnh2l0b0kisu7',
    intervalo: 15000,       // ms entre consultas
};

const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- curvas da marca em GSAP ---------- */
const EASE = {
    entrada: 'expo.out',        // ≈ cubic-bezier(.16,1,.3,1)
    saida: 'power3.in',         // ≈ cubic-bezier(.7,0,.84,0)
    mola: 'back.out(1.7)',      // ≈ cubic-bezier(.34,1.56,.64,1)
    idaVolta: 'power4.inOut',   // ≈ cubic-bezier(.83,0,.17,1)
};

/* ---------- tema ---------- */
const btnTema = document.getElementById('tema');
function rotuloTema() {
    const escuro = document.documentElement.dataset.theme === 'dark';
    btnTema.querySelector('.tema-txt').textContent = escuro ? 'Claro' : 'Escuro';
}
btnTema.addEventListener('click', () => {
    const novo = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = novo;
    localStorage.setItem('tema', novo);
    rotuloTema();
    if (window.gsap && !reduzir) {
        gsap.fromTo('.logo .bloco-g, .logo .bloco-l', { rotate: 0 },
            { rotate: 90, duration: .6, ease: EASE.idaVolta, stagger: .08, transformOrigin: '50% 50%', clearProps: 'transform' });
    }
});
rotuloTema();

/* ---------- texto cinético: monta as letras ---------- */
document.querySelectorAll('[data-kinetic]').forEach(el => {
    const palavra = el.dataset.kinetic;
    const italicos = (el.dataset.italic || '').split(',').filter(Boolean).map(Number);
    [...palavra].forEach((c, i) => {
        const s = document.createElement('span');
        s.className = 'ch' + (italicos.includes(i) ? ' ital' : '');
        s.textContent = c;
        s.setAttribute('aria-hidden', 'true');
        el.appendChild(s);
    });
    if (el.hasAttribute('data-pixel')) {
        const p = document.createElement('span');
        p.className = 'px pixel-nome';
        el.appendChild(p);
    }
});

/* ---------- entrada com GSAP ---------- */
function intro() {
    if (!window.gsap || reduzir) return;
    const r = gsap.utils.random;
    const anel = document.querySelector('.anel');
    const comp = anel.getTotalLength();

    const tl = gsap.timeline({ defaults: { ease: EASE.entrada } });

    // logo: blocos caem com mola, anel se desenha, L cresce, barra entra
    tl.from('.bloco-g', { y: -140, opacity: 0, duration: .7, ease: EASE.mola }, 0)
      .from('.bloco-l', { y: -140, opacity: 0, duration: .7, ease: EASE.mola }, .12)
      .fromTo(anel, { strokeDasharray: comp, strokeDashoffset: comp },
              { strokeDashoffset: 0, duration: .9, ease: EASE.idaVolta }, .35)
      .from('.haste-l', { scaleY: 0, transformOrigin: '50% 0%', duration: .6 }, .55)
      .from('.base-l', { scaleX: 0, transformOrigin: '0% 50%', duration: .6 }, .8)
      .from('.barra-g', { scaleX: 0, transformOrigin: '0% 50%', duration: .5 }, 1.05)
      .from('.foto', { clipPath: 'inset(100% 0 0 0)', duration: 1 }, .3);

    // letras vêm de posições e rotações aleatórias
    tl.from('.nome .ch', {
        x: () => r(-260, 260),
        y: () => r(-220, 160),
        rotate: () => r(-90, 90),
        opacity: 0,
        duration: .9,
        stagger: .045,
    }, .2)
      .from('.pixel-nome', { y: -160, opacity: 0, duration: .6, ease: 'bounce.out' }, '-=.3');

    // resto da página sobe em sequência
    tl.from('.frase', { y: 24, opacity: 0, duration: .8, stagger: .08 }, '-=.5')
      .from('.bloco > .rotulo', { y: 16, opacity: 0, duration: .7, stagger: .1 }, '-=.5')
      .from('.spotify', { clipPath: 'inset(0 100% 0 0)', duration: 1, ease: EASE.idaVolta }, '<')
      .from('.item', { y: 30, opacity: 0, duration: .8, stagger: .07 }, '-=.6')
      .from('.redes a', { scale: 0, duration: .5, ease: EASE.mola, stagger: .05 }, '-=.5')
      .from('.rodape, #tema', { opacity: 0, duration: .6 }, '-=.3');
}

/* ---------- ímã nos ícones e na foto ---------- */
function imas() {
    if (!window.gsap || reduzir || matchMedia('(hover: none)').matches) return;
    document.querySelectorAll('.redes a, .foto, .logo').forEach(el => {
        const xTo = gsap.quickTo(el, 'x', { duration: .5, ease: 'power3.out' });
        const yTo = gsap.quickTo(el, 'y', { duration: .5, ease: 'power3.out' });
        el.addEventListener('mousemove', e => {
            const b = el.getBoundingClientRect();
            xTo((e.clientX - b.left - b.width / 2) * .35);
            yTo((e.clientY - b.top - b.height / 2) * .35);
        });
        el.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
    });

    // letras do nome pulam quando o mouse passa
    document.querySelectorAll('.nome .ch').forEach(ch => {
        ch.addEventListener('mouseenter', () => {
            if (gsap.isTweening(ch)) return;
            gsap.fromTo(ch, { y: 0 }, { y: -18, rotate: gsap.utils.random(-12, 12), duration: .25, ease: 'power2.out', yoyo: true, repeat: 1 });
        });
    });
}

/* ---------- pixels em deriva (fundo) ---------- */
function pixels() {
    const cv = document.getElementById('pixels');
    const ctx = cv.getContext('2d');
    let w, h, dpr, lista = [];
    const mouse = { x: -999, y: -999 };

    function medir() {
        dpr = Math.min(devicePixelRatio || 1, 2);
        w = cv.width = innerWidth * dpr;
        h = cv.height = innerHeight * dpr;
        const qtd = Math.round((innerWidth * innerHeight) / 26000);
        lista = Array.from({ length: qtd }, () => novo(true));
    }
    function novo(qualquerY) {
        return {
            x: Math.random() * w,
            y: qualquerY ? Math.random() * h : h + 20,
            s: (4 + Math.random() * 14) * dpr,
            v: (.15 + Math.random() * .45) * dpr,
            faisca: Math.random() < .1,
            a: .08 + Math.random() * .14,
        };
    }
    function quadro() {
        ctx.clearRect(0, 0, w, h);
        const escuro = document.documentElement.dataset.theme === 'dark';
        for (const p of lista) {
            p.y -= p.v;
            const dx = p.x - mouse.x * dpr, dy = p.y - mouse.y * dpr;
            const d = Math.hypot(dx, dy);
            if (d < 120 * dpr) { p.x += dx / d * 1.5; p.y += dy / d * 1.5; }
            if (p.y < -p.s) Object.assign(p, novo(false));
            ctx.globalAlpha = p.faisca ? p.a + .25 : p.a;
            ctx.fillStyle = p.faisca ? '#29c2ff' : (escuro ? '#6e66ff' : '#3a2eff');
            ctx.fillRect(p.x, p.y, p.s, p.s);
        }
        requestAnimationFrame(quadro);
    }
    addEventListener('resize', medir);
    addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
    medir();
    if (reduzir) { quadroEstatico(); return; }
    requestAnimationFrame(quadro);

    function quadroEstatico() {
        for (const p of lista) {
            ctx.globalAlpha = p.a;
            ctx.fillStyle = p.faisca ? '#29c2ff' : '#3a2eff';
            ctx.fillRect(p.x, p.y, p.s, p.s);
        }
    }
}

/* ---------- relógio em timecode (30 fps) ---------- */
function relogio() {
    const el = document.getElementById('relogio');
    document.getElementById('ano').textContent = new Date().getFullYear();
    const z = n => String(n).padStart(2, '0');
    (function tick() {
        const d = new Date();
        el.textContent = `${z(d.getHours())}:${z(d.getMinutes())}:${z(d.getSeconds())}:${z(Math.floor(d.getMilliseconds() / 33.34))}`;
        requestAnimationFrame(tick);
    })();
}

/* ---------- Spotify ---------- */
const sp = {
    card: document.getElementById('spotify'),
    capa: document.getElementById('sp-capa'),
    status: document.getElementById('sp-status'),
    musica: document.getElementById('sp-musica'),
    artista: document.getElementById('sp-artista'),
    prog: document.getElementById('sp-progresso'),
    t0: document.getElementById('sp-t0'),
    t1: document.getElementById('sp-t1'),
    tempos: null,
    ultimaFaixa: null,
};

const mmss = ms => {
    const s = Math.max(0, Math.floor(ms / 1000));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

function mostrar({ estado, status, musica, artista, capa, link, tempos }) {
    const mudou = musica !== sp.ultimaFaixa;
    sp.ultimaFaixa = musica;
    sp.card.dataset.estado = estado;
    sp.status.textContent = status;
    sp.card.href = link || CONFIG.perfilSpotify;
    sp.tempos = tempos || null;

    const aplicar = () => {
        sp.musica.textContent = musica;
        sp.artista.textContent = artista;
        if (capa) { sp.capa.src = capa; sp.capa.hidden = false; }
        else { sp.capa.hidden = true; sp.capa.removeAttribute('src'); }
    };

    if (mudou && window.gsap && !reduzir) {
        gsap.timeline()
            .to('.sp-musica, .sp-artista, .capa', { y: -12, opacity: 0, duration: .25, ease: EASE.saida, stagger: .04 })
            .add(aplicar)
            .fromTo('.sp-musica, .sp-artista, .capa', { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: EASE.entrada, stagger: .06 });
    } else {
        aplicar();
    }
}

function progresso() {
    if (sp.tempos) {
        const { start, end } = sp.tempos;
        const total = end - start;
        const agora = Math.min(Date.now() - start, total);
        sp.prog.style.width = (agora / total * 100) + '%';
        sp.t0.textContent = mmss(agora);
        sp.t1.textContent = mmss(total);
    }
}
setInterval(progresso, 500);

function offline(msg = 'OFFLINE · ABRIR PERFIL') {
    mostrar({ estado: 'offline', status: msg, musica: 'Nada tocando agora', artista: 'veja minhas playlists no Spotify' });
}

async function viaLanyard() {
    const r = await fetch(`https://api.lanyard.rest/v1/users/${CONFIG.discordId}`);
    const j = await r.json();
    if (!j.success) throw new Error('lanyard');
    const d = j.data;
    if (d.listening_to_spotify && d.spotify) {
        const s = d.spotify;
        mostrar({
            estado: 'tocando',
            status: 'TOCANDO AGORA',
            musica: s.song,
            artista: s.artist.replace(/;/g, ','),
            capa: s.album_art_url,
            link: `https://open.spotify.com/track/${s.track_id}`,
            tempos: s.timestamps,
        });
        return true;
    }
    return false;
}

async function viaLastfm() {
    const url = `https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&user=${encodeURIComponent(CONFIG.lastfmUser)}&api_key=${CONFIG.lastfmKey}&format=json&limit=1`;
    const j = await (await fetch(url)).json();
    const t = j.recenttracks && j.recenttracks.track && j.recenttracks.track[0];
    if (!t) return false;
    const tocando = t['@attr'] && t['@attr'].nowplaying === 'true';
    const img = (t.image || []).map(i => i['#text']).filter(Boolean).pop();
    mostrar({
        estado: tocando ? 'tocando-sem-tempo' : 'ultima',
        status: tocando ? 'TOCANDO AGORA' : 'TOCOU POR ÚLTIMO',
        musica: t.name,
        artista: t.artist['#text'],
        capa: img,
        link: t.url,
    });
    return true;
}

async function atualizarSpotify() {
    try {
        if (CONFIG.discordId && await viaLanyard()) return;
        if (CONFIG.lastfmUser && CONFIG.lastfmKey && await viaLastfm()) return;
        offline();
    } catch (e) {
        offline();
    }
}

/* ---------- projetos do Behance ---------- */
// projects.js (window.PROJETOS) é gerado pela GitHub Action (scripts/behance.mjs)
function carregarImagem(src) {
    return new Promise(ok => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = img.onerror = () => ok(img);
        img.src = src;
    });
}

async function projetos() {
    const grade = document.getElementById('projetos');
    try {
        const lista = window.PROJETOS || [];
        if (!lista.length) throw new Error('vazio');

        // pré-carrega todas as capas antes de mostrar
        const imgs = await Promise.all(lista.map(p => carregarImagem(p.capa)));

        grade.innerHTML = '';
        lista.forEach((p, i) => {
            const a = document.createElement('a');
            a.className = 'proj';
            a.href = p.link;
            a.target = '_blank';
            a.rel = 'noopener';
            const img = imgs[i];
            img.alt = p.titulo;
            const info = document.createElement('span');
            info.className = 'proj-info';
            info.innerHTML = '<strong></strong><span class="rotulo"></span>';
            info.querySelector('strong').textContent = p.titulo;
            info.querySelector('.rotulo').textContent = 'Behance · ' + p.data.slice(0, 4);
            a.append(img, info);
            grade.appendChild(a);
        });
        grade.setAttribute('aria-busy', 'false');

        if (window.gsap && !reduzir) {
            gsap.from('#projetos .proj', {
                clipPath: 'inset(100% 0 0 0)', duration: 1, ease: EASE.idaVolta, stagger: .1,
            });
            gsap.from('#projetos .proj img', { scale: 1.3, duration: 1.4, ease: EASE.entrada, stagger: .1, clearProps: 'transform' });
        }
    } catch (e) {
        grade.closest('.bloco').hidden = true;
    }
}

/* ---------- cachorro aleatório (random.dog) ---------- */
const LIMITE_DOG = 4 * 1024 * 1024; // ignora arquivos acima de 4 MB

async function cachorro() {
    const box = document.getElementById('dog');
    box.classList.add('carregando');
    try {
        let item;
        for (let i = 0; i < 6; i++) { // tenta achar um leve
            const j = await (await fetch('https://random.dog/woof.json?include=gif,mp4,webm')).json();
            if (j.fileSizeBytes <= LIMITE_DOG) { item = j; break; }
        }
        if (!item) throw new Error('nenhum leve');

        const video = /\.(mp4|webm)$/i.test(item.url);
        const el = document.createElement(video ? 'video' : 'img');
        if (video) Object.assign(el, { muted: true, loop: true, autoplay: true, playsInline: true });
        else el.alt = 'Cachorro aleatório';

        await new Promise((ok, erro) => {
            el.addEventListener(video ? 'loadeddata' : 'load', ok, { once: true });
            el.addEventListener('error', erro, { once: true });
            el.src = item.url;
        });

        box.querySelectorAll('img, video').forEach(v => v.remove());
        box.appendChild(el);
        if (video) el.play().catch(() => {});
        if (window.gsap && !reduzir) gsap.from(el, { clipPath: 'inset(0 0 100% 0)', duration: .7, ease: EASE.entrada });
    } catch (e) {
        // fica o ícone de cachorro no bloco azul
    } finally {
        box.classList.remove('carregando');
    }
}
document.getElementById('dog').addEventListener('click', cachorro);

/* ---------- start ---------- */
intro();
imas();
pixels();
relogio();
cachorro();
projetos();
atualizarSpotify();
setInterval(atualizarSpotify, CONFIG.intervalo);
