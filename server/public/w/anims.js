// KZStream — анимации алертов: «Новогодний подарок», «Письмо», «Сундук с сокровищами», «Салют».
// Всё нарисовано кодом (CSS + SVG + canvas), звуки — синтез WebAudio, без чужих файлов.
(() => {
  const css = `
  .an-root{position:relative;width:100vw;height:100vh;display:flex;align-items:center;justify-content:center;overflow:hidden}
  .an-root.hide{opacity:0;transition:.45s}
  .an-cv{position:absolute;inset:0;pointer-events:none;z-index:3}
  .an-scene{position:relative;z-index:4;width:560px;height:520px;display:flex;align-items:flex-end;justify-content:center}
  .an-note{position:absolute;left:50%;bottom:170px;width:min(540px,86vw);transform:translate(-50%,0) scale(.12);opacity:0;z-index:6;
    border-radius:18px;padding:26px 34px 26px;text-align:center;box-shadow:0 26px 60px rgba(0,0,0,.5)}
  .an-note.up{animation:anUp .9s cubic-bezier(.2,1.25,.35,1) forwards}
  @keyframes anUp{0%{opacity:0;transform:translate(-50%,40px) scale(.12) rotate(-12deg)}35%{opacity:1}100%{opacity:1;transform:translate(-50%,-120px) scale(1) rotate(-2deg)}}
  .an-note .lb{font:800 15px Montserrat,sans-serif;letter-spacing:.22em;text-transform:uppercase;opacity:.7}
  .an-note .fr{margin-top:6px;font:700 40px/1.1 Caveat,Montserrat,sans-serif}
  .an-note .fr b{font-weight:700}
  .an-note .sm{margin:6px 0 2px;font:900 66px/1 'Montserrat Alternates',Montserrat,sans-serif;letter-spacing:-.01em}
  .an-note .tx{margin-top:12px;font:700 25px/1.38 Montserrat,sans-serif;word-wrap:break-word}

  /* ---------- ПОДАРОК ---------- */
  .gf-snow i{position:absolute;top:-20px;width:10px;height:10px;border-radius:50%;background:#fff;opacity:.9;will-change:transform;animation:gfSnow linear infinite}
  @keyframes gfSnow{to{transform:translate3d(var(--sx),110vh,0)}}
  .gf-box{position:absolute;bottom:40px;left:50%;width:280px;margin-left:-140px;z-index:4;transform:translateY(-120vh)}
  .gf-box.drop{animation:gfDrop .95s cubic-bezier(.5,0,.75,0) forwards,gfLand .5s .95s ease-out}
  @keyframes gfDrop{to{transform:translateY(0)}}
  @keyframes gfLand{0%{transform:scale(1.18,.78)}45%{transform:scale(.92,1.1) translateY(-26px)}100%{transform:none}}
  .gf-box.shake{animation:gfShake .7s ease-in-out}
  @keyframes gfShake{0%,100%{transform:none}15%{transform:rotate(-7deg)}30%{transform:rotate(6deg)}45%{transform:rotate(-5deg) translateY(-6px)}60%{transform:rotate(4deg)}80%{transform:rotate(-2deg)}}
  .gf-box.low{transition:.7s;transform:translateY(40px) scale(.86);filter:brightness(.85)}
  .gf-lid{position:absolute;left:-14px;top:-80px;width:308px;z-index:2;transform-origin:50% 100%}
  .gf-lid.pop{animation:gfPop 1.1s cubic-bezier(.2,.8,.3,1) forwards}
  @keyframes gfPop{0%{transform:none}25%{transform:translateY(-140px) rotate(-14deg)}100%{transform:translate(-260px,-90px) rotate(-62deg);opacity:0}}
  .gf-rays{position:absolute;left:50%;bottom:150px;width:900px;height:900px;margin-left:-450px;margin-bottom:-450px;z-index:1;opacity:0;background-size:100% 100%;pointer-events:none}
  .gf-rays.on{will-change:transform;animation:gfRays 6s linear infinite,anFade .6s forwards}
  @keyframes gfRays{to{transform:rotate(360deg)}}
  @keyframes anFade{to{opacity:1}}
  .gf-note{background:repeating-linear-gradient(#fffaf0 0 37px,#e9dcc6 37px 39px);color:#3a2a1a;border:1px solid #ead9b8}
  .gf-note::before{content:"";position:absolute;left:50%;top:-16px;width:130px;height:34px;margin-left:-65px;background:rgba(255,255,255,.55);border:1px solid rgba(0,0,0,.06);transform:rotate(-3deg);box-shadow:0 2px 6px rgba(0,0,0,.12)}
  .gf-note .lb{color:#b0261e}.gf-note .fr{color:#8a1c1c}
  .gf-note .sm{background:linear-gradient(180deg,#e8253a,#a1101f);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 0 rgba(255,210,120,.9))}

  /* ---------- ПИСЬМО ---------- */
  .lt-env{position:absolute;bottom:60px;left:50%;width:380px;height:250px;margin-left:-190px;z-index:4;perspective:900px;transform:translate(-80vw,-40vh) rotate(-35deg) scale(.6)}
  .lt-env.fly{animation:ltFly 1.05s cubic-bezier(.25,.9,.3,1.1) forwards}
  @keyframes ltFly{60%{transform:translate(4vw,-6vh) rotate(8deg) scale(1.05)}100%{transform:none}}
  .lt-env.away{transition:.8s cubic-bezier(.5,0,.8,.4);transform:translateY(70vh) rotate(8deg)}
  .lt-back{position:absolute;inset:0;border-radius:14px;background:linear-gradient(160deg,#f7e5c6,#e7c99c)}
  .lt-pocket{position:absolute;inset:0;border-radius:14px;z-index:3;background:linear-gradient(160deg,#fbecd2,#efd2a6);clip-path:polygon(0 0,50% 58%,100% 0,100% 100%,0 100%);box-shadow:inset 0 -6px 0 rgba(0,0,0,.05)}
  .lt-flap{position:absolute;left:0;right:0;top:0;height:62%;z-index:4;transform-origin:50% 0;background:linear-gradient(180deg,#f2d6a8,#e4c08a);clip-path:polygon(0 0,100% 0,50% 100%);transition:transform .55s cubic-bezier(.4,0,.2,1)}
  .lt-flap.open{transform:rotateX(180deg);z-index:1}
  .lt-seal{position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-40px 0 0 -32px;z-index:5;border-radius:50%;display:grid;place-items:center;font-size:30px;
    background:radial-gradient(circle at 35% 30%,#ff6b7f,#c4122d 70%);box-shadow:0 4px 10px rgba(0,0,0,.3),inset 0 0 0 5px rgba(0,0,0,.12)}
  .lt-seal.pop{animation:ltSeal .5s ease-in forwards}
  @keyframes ltSeal{30%{transform:scale(1.3)}100%{transform:translateY(-60px) scale(0);opacity:0}}
  .lt-paper{position:absolute;left:22px;right:22px;top:16px;height:200px;z-index:2;border-radius:8px;background:#fffdf8;box-shadow:0 4px 14px rgba(0,0,0,.15);transition:transform .8s cubic-bezier(.3,1.2,.4,1)}
  .lt-paper.out{transform:translateY(-150px)}
  .lt-paper::after{content:"";position:absolute;left:30px;right:30px;top:40px;height:90px;background:repeating-linear-gradient(#e7dccb 0 2px,transparent 2px 24px)}
  .lt-hearts i{position:absolute;bottom:-40px;font-style:normal;animation:ltHeart linear infinite;opacity:0}
  @keyframes ltHeart{10%{opacity:.95}100%{transform:translate(var(--hx),-110vh) rotate(var(--hr));opacity:0}}
  .lt-note{background:linear-gradient(180deg,#fffdf8,#fff3f4);color:#3b2430;border:2px solid #ffd0d8}
  .lt-note .lb{color:#d61f52}.lt-note .fr{color:#b3123f}
  .lt-note .sm{background:linear-gradient(180deg,#ff4f7b,#c4122d);-webkit-background-clip:text;background-clip:text;color:transparent}

  /* ---------- СУНДУК ---------- */
  .ch-box{position:absolute;bottom:40px;left:50%;width:320px;height:270px;margin-left:-160px;z-index:4;perspective:700px;transform:translateY(-120vh)}
  .ch-box.drop{animation:gfDrop .8s cubic-bezier(.55,0,.8,.2) forwards,chLand .45s .8s ease-out}
  @keyframes chLand{0%{transform:scale(1.12,.86)}60%{transform:scale(.97,1.04)}100%{transform:none}}
  .ch-box.rattle{animation:chRattle .9s linear}
  @keyframes chRattle{0%,100%{transform:none}10%,50%,90%{transform:translateX(-5px) rotate(-1.5deg)}30%,70%{transform:translateX(5px) rotate(1.5deg)}}
  .ch-base{position:absolute;left:0;right:0;bottom:0;height:160px;z-index:3}
  .ch-lid{position:absolute;left:0;right:0;bottom:150px;height:120px;z-index:4;transform-origin:50% 100%;transition:transform .7s cubic-bezier(.3,1.5,.5,1)}
  .ch-lid.open{transform:rotateX(-118deg)}
  .ch-glow{position:absolute;left:30px;right:30px;bottom:150px;height:24px;z-index:3;border-radius:50%;background:#fff2b0;filter:blur(14px);opacity:0;transition:.3s}
  .ch-glow.on{opacity:1}.ch-glow.big{left:-120px;right:-120px;height:140px;bottom:120px;filter:blur(40px);opacity:.9}
  
  .ch-dust i{position:absolute;bottom:30px;width:60px;height:60px;border-radius:50%;background:rgba(220,200,170,.55);filter:blur(6px);animation:chDust .9s ease-out forwards}
  @keyframes chDust{from{transform:translate(0,0) scale(.3);opacity:.9}to{transform:translate(var(--dx),-30px) scale(1.6);opacity:0}}
  .ch-note{background:linear-gradient(180deg,#2a1a0c,#160d05);color:#ffeec4;border:3px solid #ffcf4a;box-shadow:0 26px 60px rgba(0,0,0,.6),0 0 40px rgba(255,207,74,.45),inset 0 0 0 6px rgba(255,207,74,.18)}
  .ch-note .lb{color:#ffcf4a}.ch-note .fr{color:#ffe6a6}
  .ch-note .sm{background:linear-gradient(180deg,#fff6c8,#ffc84a 45%,#e08a00);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 #7a4a00)}
  .ch-note .tx{color:#fff3d6}

  /* ---------- САЛЮТ ---------- */
  .fw-note{bottom:auto;top:50%;background:rgba(10,6,30,.82);color:#fff;border:3px solid #ff5ec8;backdrop-filter:blur(6px);
    box-shadow:0 0 18px #ff5ec8,0 0 60px rgba(255,94,200,.55),inset 0 0 22px rgba(255,94,200,.35)}
  .fw-note.up{animation:fwOn 1.1s steps(1) forwards,fwHue 4s 1.1s linear infinite}
  @keyframes fwOn{0%{opacity:0;transform:translate(-50%,-50%)}10%{opacity:1}14%{opacity:.2}22%{opacity:1}28%{opacity:.4}36%,100%{opacity:1;transform:translate(-50%,-50%)}}
  @keyframes fwHue{0%{filter:hue-rotate(0)}100%{filter:hue-rotate(360deg)}}
  .fw-note .lb{color:#7ff6ff;text-shadow:0 0 10px #00e5ff}.fw-note .fr{color:#fff;text-shadow:0 0 12px #ff5ec8}
  .fw-note .sm{color:#fff;text-shadow:0 0 8px #fff,0 0 22px #ff5ec8,0 0 44px #ff5ec8}
  .fw-note .tx{color:#f3e9ff}
  /* ---------- КЕЙС ---------- */
  .cs-case{position:absolute;left:50%;top:50%;width:340px;height:240px;margin:-120px 0 0 -170px;z-index:4;transform:translateY(-110vh)}
  .cs-case.drop{animation:gfDrop .7s cubic-bezier(.55,0,.8,.2) forwards,chLand .4s .7s ease-out}
  .cs-case.rattle{animation:chRattle .7s linear}
  .cs-case.open{transition:.45s cubic-bezier(.5,0,.75,0);transform:scale(1.6);opacity:0;filter:brightness(2.5)}
  .cs-case .gl{position:absolute;inset:0;border-radius:18px;overflow:hidden}
  .cs-case .gl::after{content:"";position:absolute;top:0;bottom:0;width:70px;left:-90px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);transform:skewX(-20deg);animation:csGl 1.4s .7s ease-in-out}
  @keyframes csGl{to{left:120%}}
  .cs-win{position:absolute;left:50%;top:50%;width:min(1240px,94vw);height:250px;transform:translate(-50%,-50%) scaleY(0);opacity:0;z-index:4;border-radius:18px;overflow:hidden;
    background:linear-gradient(180deg,#14171f,#0b0d12);border:2px solid rgba(255,255,255,.08);box-shadow:0 30px 80px rgba(0,0,0,.6);transition:transform .35s cubic-bezier(.3,1.4,.5,1),opacity .2s}
  .cs-win.on{transform:translate(-50%,-50%) scaleY(1);opacity:1}
  .cs-win.out{transition:.5s;transform:translate(-50%,-90%) scale(.9);opacity:0}
  .cs-strip{position:absolute;left:0;top:25px;display:flex;gap:10px;will-change:transform;transform:translate3d(0,0,0);backface-visibility:hidden}
  .cs-win::before,.cs-win::after{content:"";position:absolute;top:0;bottom:0;width:18%;z-index:2;pointer-events:none}
  .cs-win::before{left:0;background:linear-gradient(90deg,#0b0d12,transparent)}.cs-win::after{right:0;background:linear-gradient(270deg,#0b0d12,transparent)}
  .cs-mark{position:absolute;left:50%;top:0;bottom:0;width:4px;margin-left:-2px;background:#ffcf4a;z-index:3;box-shadow:0 0 14px #ffcf4a}
  .cs-mark::before,.cs-mark::after{content:"";position:absolute;left:-10px;border:12px solid transparent}
  .cs-mark::before{top:-2px;border-top-color:#ffcf4a}.cs-mark::after{bottom:-2px;border-bottom-color:#ffcf4a}
  .cs-it{flex:none;width:180px;height:200px;border-radius:12px;position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;
    background:radial-gradient(circle at 50% 38%,color-mix(in srgb,var(--rc) 45%,#1d2130),#151821 70%);border:1px solid rgba(255,255,255,.06);transition:opacity .4s,transform .4s}
  .cs-it::after{content:"";position:absolute;left:0;right:0;bottom:0;height:7px;background:var(--rc)}
  .cs-it .ic{height:96px;display:flex;align-items:center;justify-content:center}.cs-it .ic img{max-width:156px;max-height:96px;transform:rotate(-8deg)}
  .cs-it .am{font:900 26px Montserrat,sans-serif;color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.7)}
  .cs-it .nm{font:700 15px Montserrat,sans-serif;color:rgba(255,255,255,.75);max-width:160px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .cs-win.done .cs-it{opacity:.3;transition:opacity .4s}
  .cs-win.done .cs-it.w{opacity:1;transform:scale(1.08);box-shadow:0 0 0 3px var(--rc),0 0 40px var(--rc);z-index:2}
  .cs-rar{position:absolute;left:50%;top:50%;margin-top:-205px;transform:translate(-50%,0) scale(.3);opacity:0;z-index:5;font:900 44px 'Montserrat Alternates',Montserrat,sans-serif;letter-spacing:.06em;color:var(--rc);text-shadow:0 0 24px var(--rc),0 3px 0 rgba(0,0,0,.6);white-space:nowrap;transition:.45s cubic-bezier(.2,1.6,.4,1)}
  .cs-rar.on{transform:translate(-50%,0) scale(1);opacity:1}
  .cs-note{bottom:auto;top:50%;background:linear-gradient(180deg,#1a1e29,#0f1218);color:#fff;border:3px solid var(--rc);box-shadow:0 0 0 1px rgba(0,0,0,.4),0 0 50px color-mix(in srgb,var(--rc) 60%,transparent),0 26px 60px rgba(0,0,0,.6)}
  .cs-note.up{animation:csUp .7s cubic-bezier(.2,1.4,.4,1) forwards}
  @keyframes csUp{0%{opacity:0;transform:translate(-50%,-50%) scale(.4)}100%{opacity:1;transform:translate(-50%,-50%) scale(1)}}
  .cs-note .lb{color:var(--rc)}.cs-note .fr{color:#fff}.cs-note .sm{color:#fff;text-shadow:0 0 22px var(--rc)}
  .cs-note::after{content:"";position:absolute;left:0;right:0;bottom:0;height:8px;border-radius:0 0 14px 14px;background:var(--rc)}
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  // рукописный шрифт для «От кого» (в OBS есть интернет; если не загрузится — запасной)
  try { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Caveat:wght@700&display=swap'; document.head.appendChild(l); } catch { }

  // ---------- частицы на canvas ----------
  function particles(root) {
    const cv = document.createElement('canvas'); cv.className = 'an-cv'; root.appendChild(cv);
    const c = cv.getContext('2d', { alpha: true, desynchronized: true }); let P = [], run = true, emitters = [], raf = 0, last = 0, dirty = false;
    cv.width = innerWidth; cv.height = innerHeight;
    function loop(now) {
      raf = 0; if (!run) return;
      // шаг по реальному времени: на 30/60/144 Гц скорость одинаковая, рывки при просадке кадров сглаживаются
      const k = last ? Math.min(2.5, (now - last) / 16.667) : 1; last = now;
      if (dirty) c.clearRect(0, 0, cv.width, cv.height);
      for (const e of emitters) e(k);
      let n = 0;
      for (let i = 0; i < P.length; i++) {
        const p = P[i];
        p.vy += p.g * k; const dr = Math.pow(p.drag, k); p.vx *= dr; p.vy *= dr; p.x += p.vx * k; p.y += p.vy * k; p.r += p.vr * k; p.life -= k;
        if (p.life <= 0 || p.y > cv.height + 80) { if (p.onDie && p.life <= 0) p.onDie(p); continue; }
        P[n++] = p;
        const a = Math.min(1, p.life / (p.fade || 30));
        c.globalAlpha = a;
        if (p.trail) { c.fillStyle = p.col; c.globalAlpha = a * .45; c.fillRect(p.x - p.vx * 2 - p.s * .3, p.y - p.vy * 2 - p.s * .3, p.s * .6, p.s * .6); c.globalAlpha = a; }
        c.setTransform(1, 0, 0, 1, p.x, p.y); if (p.r) c.rotate(p.r); p.draw(c, p); c.setTransform(1, 0, 0, 1, 0, 0);
      }
      P.length = n; c.globalAlpha = 1; dirty = n > 0;
      if (n || emitters.length) raf = requestAnimationFrame(loop); else last = 0;
    }
    const wake = () => { if (!raf && run) raf = requestAnimationFrame(loop); };
    const add = o => { P.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, g: .25, drag: .995, r: 0, vr: 0, life: 120, s: 8, col: '#fff', draw: rect }, o)); wake(); };
    return { cv, add, emit: f => { emitters.push(f); wake(); }, unemit: () => { emitters = []; }, stop: () => { run = false; if (raf) cancelAnimationFrame(raf); }, get n() { return P.length; } };
  }
  function rect(c, p) { c.fillStyle = p.col; c.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); }
  function dot(c, p) { c.fillStyle = p.col; c.beginPath(); c.arc(0, 0, p.s / 2, 0, 7); c.fill(); }
  const COIN = (() => { const S = 64, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d');
    const g = c.createLinearGradient(0, 0, S, S); g.addColorStop(0, '#fff3b0'); g.addColorStop(.5, '#ffc84a'); g.addColorStop(1, '#b06e00');
    c.fillStyle = g; c.beginPath(); c.arc(S / 2, S / 2, S / 2 - 3, 0, 7); c.fill(); c.strokeStyle = 'rgba(122,67,0,.7)'; c.lineWidth = 4; c.stroke();
    c.fillStyle = '#8a5200'; c.font = '900 34px Montserrat,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('₸', S / 2, S / 2 + 2); return cv; })();
  function coin(c, p) { const w = p.s * Math.max(.12, Math.abs(Math.cos(p.r * 2))); c.rotate(-p.r); c.drawImage(COIN, -w, -p.s, w * 2, p.s * 2); }
  function gem(c, p) { c.fillStyle = p.col; c.beginPath(); c.moveTo(0, -p.s); c.lineTo(p.s * .8, 0); c.lineTo(0, p.s); c.lineTo(-p.s * .8, 0); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(0, -p.s); c.lineTo(p.s * .3, -p.s * .2); c.lineTo(-p.s * .3, -p.s * .2); c.fill(); }
  function star(c, p) { c.fillStyle = p.col; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? p.s * .42 : p.s; c.lineTo(Math.cos(i * Math.PI / 5 - Math.PI / 2) * r, Math.sin(i * Math.PI / 5 - Math.PI / 2) * r); } c.closePath(); c.fill(); }
  const CONF = ['#ff3b5c', '#ffcf4a', '#3ee6c4', '#7c4dff', '#ff7a45', '#ffffff', '#4fc3ff'];
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function confetti(px, x, y, n = 90, spread = 1) {
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.2 * spread, v = 8 + Math.random() * 13;
      px.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: .32, drag: .985, vr: (Math.random() - .5) * .4, s: 10 + Math.random() * 10, col: pick(CONF), life: 160 + Math.random() * 60, fade: 50, draw: Math.random() < .25 ? star : rect }); }
  }

  // ---------- синтез звуков ----------
  function audio(ctx) {
    const { S, MUTE } = ctx;
    let AC = null; const ac = () => AC || (AC = new (window.AudioContext || window.webkitAudioContext)());
    const vol = v => MUTE() ? 0.0001 : Math.max(0.0001, v * (S().volume ?? 1));
    function tone(f, t0, dur, type = 'sine', v = .2, f2) {
      try { const c = ac(), o = c.createOscillator(), g = c.createGain(), T = c.currentTime + t0;
        o.type = type; o.frequency.setValueAtTime(f, T); if (f2) o.frequency.exponentialRampToValueAtTime(f2, T + dur);
        g.gain.setValueAtTime(0.0001, T); g.gain.exponentialRampToValueAtTime(vol(v), T + .012); g.gain.exponentialRampToValueAtTime(.0001, T + dur);
        o.connect(g).connect(c.destination); o.start(T); o.stop(T + dur + .05); } catch { }
    }
    function noise(t0, dur, freq = 1200, type = 'bandpass', v = .3, f2) {
      try { const c = ac(), n = c.sampleRate * dur | 0, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
        const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(), T = c.currentTime + t0;
        s.buffer = b; fl.type = type; fl.frequency.setValueAtTime(freq, T); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, T + dur); fl.Q.value = 1.2;
        g.gain.setValueAtTime(vol(v), T); g.gain.exponentialRampToValueAtTime(.0001, T + dur);
        s.connect(fl).connect(g).connect(c.destination); s.start(T); } catch { }
    }
    const bell = (f, t, v = .14) => { tone(f, t, 1.1, 'sine', v); tone(f * 2.76, t, .5, 'sine', v * .35); tone(f * 5.4, t, .25, 'sine', v * .15); };
    const chime = (t = 0) => [1568, 1976, 2349, 3136].forEach((f, i) => bell(f, t + i * .07, .09));
    return {
      gift() { // колокольчики: «Jingle Bells» (народная мелодия 1857 г.) + хлопок крышки
        const E = 659, G = 784, C = 523, D = 587, seq = [E, E, E, 0, E, E, E, 0, E, G, C, D, E];
        seq.forEach((f, i) => f && bell(f * 2, i * .13, .12));
        for (let i = 0; i < 14; i++) tone(5200 + Math.random() * 2400, i * .13 + .03, .05, 'triangle', .03);
        tone(140, .95, .25, 'sine', .35, 60);
      },
      giftOpen() { noise(0, .18, 900, 'bandpass', .5); tone(240, 0, .2, 'triangle', .25, 520); chime(.15); },
      letter() { noise(0, .9, 400, 'bandpass', .22, 3200); },
      letterOpen() { tone(900, 0, .08, 'square', .06, 600); noise(.05, .35, 3000, 'highpass', .12); chime(.5); },
      chest() { tone(90, .8, .45, 'sine', .55, 38); noise(.8, .3, 300, 'lowpass', .5); for (let i = 0; i < 6; i++) tone(1600 + Math.random() * 900, 1.35 + i * .12, .06, 'triangle', .06); },
      chestOpen() { tone(180, 0, .5, 'sawtooth', .05, 420); for (let i = 0; i < 18; i++) tone(2000 + Math.random() * 2200, .25 + i * .06, .08, 'triangle', .06);
        [523, 659, 784, 1047].forEach((f, i) => { tone(f, .3 + i * .09, 1.2, 'triangle', .09); tone(f * 2, .3 + i * .09, .9, 'sine', .04); }); },
      launch(t = 0) { tone(500, t, .7, 'sine', .06, 1900); noise(t, .6, 2500, 'highpass', .05); },
      boom(t = 0) { noise(t, .9, 160, 'lowpass', .7, 60); tone(70, t, .6, 'sine', .4, 35); for (let i = 0; i < 10; i++) noise(t + .25 + Math.random() * .6, .04, 4000, 'highpass', .12); },
      sparkle: chime,
      caseDrop() { tone(110, .68, .35, 'sine', .5, 45); noise(.68, .2, 500, 'lowpass', .4); },
      caseRattle() { for (let i = 0; i < 6; i++) { tone(2400, i * .1, .03, 'square', .05, 1800); noise(i * .1, .05, 3000, 'bandpass', .12); } },
      caseOpen() { tone(1200, 0, .04, 'square', .08); tone(1600, .06, .04, 'square', .08); noise(.08, .5, 600, 'bandpass', .25, 4000); },
      tick() { tone(2200, 0, .025, 'square', .05, 1400); },
      win0() { [523, 659].forEach((f, i) => tone(f, i * .1, .5, 'triangle', .12)); },
      win1() { [523, 659, 784].forEach((f, i) => tone(f, i * .09, .6, 'triangle', .12)); },
      win2() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .08, .7, 'triangle', .12)); chime(.35); },
      win3() { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, i * .08, .9, 'sawtooth', .05)); [523, 659, 784].forEach(f => tone(f, .45, 1.2, 'triangle', .1)); chime(.5); },
      win4() { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .07, 1, 'sawtooth', .05)); [523, 659, 784, 1047].forEach(f => tone(f, .45, 1.6, 'triangle', .1)); chime(.5); chime(.9); },
    };
  }

  // лучи рисуем один раз в картинку и потом только вращаем — это дёшево (без маски и пересчёта градиента каждый кадр)
  const RAYS = {};
  function raysURL(col, n) {
    const key = col + n; if (RAYS[key]) return RAYS[key];
    const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'), R = S / 2;
    c.translate(R, R); c.fillStyle = col;
    for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n, w = Math.PI * 2 / n * .38; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, a, a + w); c.closePath(); c.fill(); }
    c.globalCompositeOperation = 'destination-in';
    const g = c.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.15, 'rgba(0,0,0,1)'); g.addColorStop(.62, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(-R, -R, S, S);
    return RAYS[key] = cv.toDataURL();
  }
  function rays(root) { root.querySelectorAll('.gf-rays').forEach(r => { r.style.backgroundImage = `url(${r.classList.contains('ch-rays') ? raysURL('rgba(255,207,74,.55)', 20) : raysURL('rgba(255,236,160,.5)', 16)})`; }); }
  // записка вылетает — и сразу начинает печататься сообщение
  let onNote = null;
  function up(root) { const n = root.querySelector('.an-note'); if (!n) return; n.classList.add('up'); if (onNote) onNote(n); }
  // подгоняем сцену под размер виджета (720p, 1080p, узкое окно)
  function fit(root) { const k = Math.min(1, innerHeight / 860, innerWidth / 640); const sc = root.querySelector('.an-scene'); if (sc && k < 1 && !sc.style.height) sc.style.transform = `scale(${k})`; }
  // ---------- общий конструктор записки ----------
  function note(cls, d, h, label) {
    if (h.noNote) return '';
    const msg = h.prettyMsg(d.message);
    return `<div class="an-note ${cls}"><div class="lb">${label}</div><div class="fr">от <b>${h.esc(d.name)}</b></div><div class="sm">+${h.fmt(d.amount)}</div>${msg ? `<div class="tx">${h.esc(msg)}</div>` : ''}</div>`;
  }
  const svgGiftBox = `<svg viewBox="0 0 280 250" width="280" height="250" style="display:block;filter:drop-shadow(0 18px 24px rgba(0,0,0,.45))"><defs>
    <linearGradient id="gfW" x1="0" x2="1"><stop offset="0" stop-color="#f6f3ee"/><stop offset=".6" stop-color="#ffffff"/><stop offset="1" stop-color="#ddd7cc"/></linearGradient>
    <linearGradient id="gfR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3283a"/><stop offset="1" stop-color="#a50e1f"/></linearGradient>
    <linearGradient id="gfS" x1="0" x2="1"><stop offset="0" stop-color="#a50e1f"/><stop offset=".45" stop-color="#ff4a55"/><stop offset="1" stop-color="#9c0c1c"/></linearGradient>
    <clipPath id="gfC"><rect x="6" y="4" width="268" height="244" rx="6"/></clipPath></defs>
    <rect x="6" y="4" width="268" height="244" rx="6" fill="url(#gfW)"/>
    <g clip-path="url(#gfC)"><g fill="none" stroke="#b9b2a6" stroke-width="1" opacity=".5"><circle cx="70" cy="40" r="26"/><circle cx="230" cy="220" r="22"/><path d="M110 20 h60 M120 30 h40 M20 170 h40"/></g><g transform="translate(70 140) scale(1.05)"><path d="M0 -60 L22 -22 L12 -22 L30 6 L16 6 L36 36 L-36 36 L-16 6 L-30 6 L-12 -22 L-22 -22Z" fill="#c4122d"/><path d="M-30 10 Q0 22 30 8 M-20 -18 Q0 -8 20 -20" stroke="#ffd86b" stroke-width="3" fill="none"/><g fill="#fff"><circle cx="-8" cy="-30" r="2.5"/><circle cx="10" cy="-4" r="2.5"/><circle cx="-14" cy="20" r="2.5"/><circle cx="16" cy="26" r="2.5"/></g><rect x="-5" y="36" width="10" height="9" fill="#7a3b1a"/></g><g transform="translate(185 120) scale(1.35)"><path d="M0 -60 L22 -22 L12 -22 L30 6 L16 6 L36 36 L-36 36 L-16 6 L-30 6 L-12 -22 L-22 -22Z" fill="#b0101f"/><path d="M-30 10 Q0 22 30 8 M-20 -18 Q0 -8 20 -20" stroke="#fff" stroke-width="3" fill="none"/><g fill="#fff"><circle cx="-8" cy="-30" r="2.5"/><circle cx="10" cy="-4" r="2.5"/><circle cx="-14" cy="20" r="2.5"/><circle cx="16" cy="26" r="2.5"/></g><rect x="-5" y="36" width="10" height="9" fill="#7a3b1a"/></g><g transform="translate(232 190) scale(0.8)"><path d="M0 -60 L22 -22 L12 -22 L30 6 L16 6 L36 36 L-36 36 L-16 6 L-30 6 L-12 -22 L-22 -22Z" fill="#d9a43a"/><path d="M-30 10 Q0 22 30 8 M-20 -18 Q0 -8 20 -20" stroke="#fff3c4" stroke-width="3" fill="none"/><g fill="#fff"><circle cx="-8" cy="-30" r="2.5"/><circle cx="10" cy="-4" r="2.5"/><circle cx="-14" cy="20" r="2.5"/><circle cx="16" cy="26" r="2.5"/></g><rect x="-5" y="36" width="10" height="9" fill="#7a3b1a"/></g><g transform="translate(40 215) scale(0.7)"><path d="M0 -60 L22 -22 L12 -22 L30 6 L16 6 L36 36 L-36 36 L-16 6 L-30 6 L-12 -22 L-22 -22Z" fill="#e0b04a"/><path d="M-30 10 Q0 22 30 8 M-20 -18 Q0 -8 20 -20" stroke="#fff3c4" stroke-width="3" fill="none"/><g fill="#fff"><circle cx="-8" cy="-30" r="2.5"/><circle cx="10" cy="-4" r="2.5"/><circle cx="-14" cy="20" r="2.5"/><circle cx="16" cy="26" r="2.5"/></g><rect x="-5" y="36" width="10" height="9" fill="#7a3b1a"/></g><path transform="translate(220 70)" d="M-0.0 -20.0 L5.3 -7.3 L19.0 -6.2 L8.6 2.8 L11.8 16.2 L0.0 9.0 L-11.8 16.2 L-8.6 2.8 L-19.0 -6.2 L-5.3 -7.3Z" fill="#c4122d" stroke="#7a1010" stroke-width="1.5"/><path transform="translate(115 62)" d="M-0.0 -12.0 L3.2 -4.4 L11.4 -3.7 L5.1 1.7 L7.1 9.7 L0.0 5.4 L-7.1 9.7 L-5.1 1.7 L-11.4 -3.7 L-3.2 -4.4Z" fill="#e0b04a" stroke="#7a1010" stroke-width="1.5"/><g transform="translate(28 95)"><line x1="0" y1="-45" x2="0" y2="-15" stroke="#b89a5a" stroke-width="1.5"/><rect x="-5" y="-21" width="10" height="8" rx="2" fill="#d9b44a"/><circle r="15" fill="#b0101f"/><path d="M-15 0 H15" stroke="#fff" stroke-width="3" opacity=".8"/><circle cx="-5.25" cy="-5.25" r="3.75" fill="#fff" opacity=".55"/></g><g transform="translate(248 130)"><line x1="0" y1="-43" x2="0" y2="-13" stroke="#b89a5a" stroke-width="1.5"/><rect x="-5" y="-19" width="10" height="8" rx="2" fill="#d9b44a"/><circle r="13" fill="#c4122d"/><path d="M-13 0 H13" stroke="#fff" stroke-width="3" opacity=".8"/><circle cx="-4.55" cy="-4.55" r="3.25" fill="#fff" opacity=".55"/></g><g transform="translate(130 210)"><line x1="0" y1="-40" x2="0" y2="-10" stroke="#b89a5a" stroke-width="1.5"/><rect x="-5" y="-16" width="10" height="8" rx="2" fill="#d9b44a"/><circle r="10" fill="#d9a43a"/><path d="M-10 0 H10" stroke="#fff" stroke-width="3" opacity=".8"/><circle cx="-3.5" cy="-3.5" r="2.5" fill="#fff" opacity=".55"/></g><g transform="translate(150 110)" stroke="#c9302c" stroke-width="2" opacity=".55"><path d="M-9 0H9M0 -9V9M-6.3 -6.3L6.3 6.3M-6.3 6.3L6.3 -6.3"/></g><g transform="translate(95 190)" stroke="#c9302c" stroke-width="2" opacity=".55"><path d="M-8 0H8M0 -8V8M-5.6 -5.6L5.6 5.6M-5.6 5.6L5.6 -5.6"/></g><g transform="translate(250 230)" stroke="#c9302c" stroke-width="2" opacity=".55"><path d="M-7 0H7M0 -7V7M-4.8999999999999995 -4.8999999999999995L4.8999999999999995 4.8999999999999995M-4.8999999999999995 4.8999999999999995L4.8999999999999995 -4.8999999999999995"/></g><g transform="translate(30 40)" stroke="#c9302c" stroke-width="2" opacity=".55"><path d="M-7 0H7M0 -7V7M-4.8999999999999995 -4.8999999999999995L4.8999999999999995 4.8999999999999995M-4.8999999999999995 4.8999999999999995L4.8999999999999995 -4.8999999999999995"/></g><g transform="translate(175 215)" stroke="#c9302c" stroke-width="2" opacity=".55"><path d="M-7 0H7M0 -7V7M-4.8999999999999995 -4.8999999999999995L4.8999999999999995 4.8999999999999995M-4.8999999999999995 4.8999999999999995L4.8999999999999995 -4.8999999999999995"/></g></g>
    <rect x="6" y="4" width="268" height="18" fill="rgba(0,0,0,.12)"/><rect x="240" y="4" width="34" height="244" fill="rgba(0,0,0,.06)"/></svg>`;
  const svgGiftLid = `<svg viewBox="0 0 308 140" width="308" height="140" style="display:block;overflow:visible;filter:drop-shadow(0 8px 10px rgba(0,0,0,.35))">
    <rect x="0" y="72" width="308" height="66" rx="6" fill="url(#gfR)"/><rect x="0" y="72" width="308" height="12" fill="rgba(255,255,255,.12)"/>
    <path d="M0 108 L7 10 L21 2 L35 10 L49 2 L63 10 L77 2 L91 10 L105 2 L119 10 L133 2 L147 10 L161 2 L175 10 L189 2 L203 10 L217 2 L231 10 L245 2 L259 10 L273 2 L287 10 L301 2 L308 108" transform="translate(0 0)" fill="none" stroke="#fff" stroke-width="3"/>
    <g fill="#fff"><circle cx="14" cy="126" r="3"/><circle cx="42" cy="126" r="3"/><circle cx="70" cy="126" r="3"/><circle cx="98" cy="126" r="3"/><circle cx="126" cy="126" r="3"/><circle cx="154" cy="126" r="3"/><circle cx="182" cy="126" r="3"/><circle cx="210" cy="126" r="3"/><circle cx="238" cy="126" r="3"/><circle cx="266" cy="126" r="3"/><circle cx="294" cy="126" r="3"/></g>
    <rect x="0" y="130" width="308" height="8" rx="3" fill="rgba(0,0,0,.25)"/>
    <path d="M148 140 L138 84 L170 84 L160 140Z" fill="url(#gfS)" opacity=".95"/>
    <g stroke="#7a0a14" stroke-width="2"><path d="M154 74 C120 22 70 30 82 62 C92 86 132 82 154 74Z" fill="url(#gfS)"/><path d="M154 74 C188 22 238 30 226 62 C216 86 176 82 154 74Z" fill="url(#gfS)"/>
    <path d="M150 78 C130 96 110 118 96 132 L114 128 L118 142 C134 120 146 100 156 82Z" fill="url(#gfS)"/><path d="M158 78 C178 96 198 118 212 132 L194 128 L190 142 C174 120 162 100 152 82Z" fill="url(#gfS)"/>
    <ellipse cx="154" cy="74" rx="17" ry="13" fill="url(#gfS)"/></g>
    <path d="M100 52 C112 40 130 44 140 58" stroke="#fff" stroke-opacity=".45" stroke-width="4" fill="none"/><path d="M208 52 C196 40 178 44 168 58" stroke="#fff" stroke-opacity=".3" stroke-width="4" fill="none"/></svg>`;
  const svgChestBase = `<svg viewBox="0 0 320 160" width="320" height="160" style="display:block;filter:drop-shadow(0 18px 22px rgba(0,0,0,.5))"><defs>
    <linearGradient id="chW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a5a2c"/><stop offset="1" stop-color="#5a3014"/></linearGradient>
    <linearGradient id="chG" x1="0" x2="1"><stop offset="0" stop-color="#b9820f"/><stop offset=".5" stop-color="#ffe17a"/><stop offset="1" stop-color="#b9820f"/></linearGradient></defs>
    <rect x="6" y="0" width="308" height="156" rx="12" fill="url(#chW)"/>
    <g stroke="rgba(0,0,0,.22)" stroke-width="3"><path d="M10 52H310M10 104H310"/></g>
    <rect x="6" y="0" width="308" height="16" fill="url(#chG)"/><rect x="34" y="0" width="26" height="156" fill="url(#chG)"/><rect x="260" y="0" width="26" height="156" fill="url(#chG)"/>
    <rect x="128" y="8" width="64" height="72" rx="10" fill="url(#chG)" stroke="#8a5d00" stroke-width="3"/><circle cx="160" cy="38" r="9" fill="#3a2208"/><rect x="156" y="40" width="8" height="22" rx="3" fill="#3a2208"/>
    <g fill="#ffe17a"><circle cx="47" cy="30" r="4"/><circle cx="47" cy="130" r="4"/><circle cx="273" cy="30" r="4"/><circle cx="273" cy="130" r="4"/></g></svg>`;
  const svgChestLid = `<svg viewBox="0 0 320 120" width="320" height="120" style="display:block;overflow:visible;filter:drop-shadow(0 -4px 10px rgba(0,0,0,.25))">
    <path d="M6 120 V60 C6 14 60 0 160 0 C260 0 314 14 314 60 V120Z" fill="url(#chW)"/>
    <path d="M6 120 V60 C6 14 60 0 160 0 C260 0 314 14 314 60 V120" fill="none" stroke="#3a2208" stroke-opacity=".3" stroke-width="3"/>
    <path d="M34 120 V30 Q40 18 60 12 V120Z M260 120 V12 Q280 18 286 30 V120Z" fill="url(#chG)"/>
    <rect x="6" y="104" width="308" height="16" fill="url(#chG)"/><rect x="138" y="88" width="44" height="32" rx="6" fill="url(#chG)" stroke="#8a5d00" stroke-width="3"/></svg>`;

  const svgCase = `<svg viewBox="0 0 340 240" width="340" height="240" style="display:block;filter:drop-shadow(0 20px 26px rgba(0,0,0,.55))"><defs>
    <linearGradient id="csB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a5368"/><stop offset="1" stop-color="#232838"/></linearGradient>
    <pattern id="csH" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="28" fill="#ffcf4a"/><rect x="14" width="14" height="28" fill="#1b1e27"/></pattern></defs>
    <rect x="4" y="30" width="332" height="206" rx="18" fill="url(#csB)"/><rect x="4" y="30" width="332" height="40" rx="18" fill="#5a6580"/>
    <rect x="4" y="176" width="332" height="26" fill="url(#csH)"/><rect x="4" y="66" width="332" height="6" fill="rgba(0,0,0,.35)"/>
    <rect x="120" y="0" width="100" height="44" rx="14" fill="none" stroke="#2a3040" stroke-width="12"/>
    <rect x="130" y="92" width="80" height="62" rx="12" fill="#1b1e27" stroke="#ffcf4a" stroke-width="4"/>
    <text x="170" y="134" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="30" fill="#ffcf4a">KZ</text>
    <g fill="#8a93a8"><circle cx="26" cy="52" r="5"/><circle cx="314" cy="52" r="5"/><circle cx="26" cy="216" r="5"/><circle cx="314" cy="216" r="5"/></g></svg>`;
  const A = {
    // 🎁 Новогодний подарок: падает с неба, трясётся, крышка с бантом слетает, из коробки вылетает записка
    async gift(root, d, h, snd) {
      root.innerHTML = `<div class="gf-snow" style="position:absolute;inset:0">${Array.from({ length: 70 }, () => { const s = 4 + Math.random() * 9; return `<i style="left:${Math.random() * 100}%;width:${s}px;height:${s}px;opacity:${.4 + Math.random() * .6};--sx:${(Math.random() - .5) * 160}px;animation-duration:${5 + Math.random() * 7}s;animation-delay:${-Math.random() * 10}s"></i>`; }).join('')}</div>
        <div class="an-scene"><div class="gf-rays"></div><div class="gf-box"><div class="gf-lid">${svgGiftLid}</div>${svgGiftBox}</div>${note('gf-note', d, h, '🎁 Тебе подарок')}</div>`;
      fit(root); rays(root); const px = particles(root), box = root.querySelector('.gf-box');
      snd('gift'); box.classList.add('drop'); await h.wait(1500);
      box.classList.remove('drop'); box.style.transform = 'none'; box.classList.add('shake'); await h.wait(720);
      box.classList.remove('shake'); snd('giftOpen');
      root.querySelector('.gf-lid').classList.add('pop'); root.querySelector('.gf-rays').classList.add('on');
      const r = box.getBoundingClientRect(); confetti(px, r.left + r.width / 2, r.top + 10, 120, .8);
      await h.wait(250); up(root); box.classList.add('low');
      await h.wait(900);
      return () => px.stop();
    },
    // 💌 Письмо: конверт прилетает, печать отскакивает, клапан открывается, письмо выезжает и раскрывается
    async letter(root, d, h, snd) {
      root.innerHTML = `<div class="lt-hearts" style="position:absolute;inset:0"></div><div class="an-scene"><div class="lt-env"><div class="lt-back"></div><div class="lt-paper"></div><div class="lt-pocket"></div><div class="lt-flap"></div><div class="lt-seal">♥</div></div>${note('lt-note', d, h, '💌 Тебе письмо')}</div>`;
      fit(root); const env = root.querySelector('.lt-env'), hearts = root.querySelector('.lt-hearts');
      snd('letter'); env.classList.add('fly'); await h.wait(1150);
      snd('letterOpen'); root.querySelector('.lt-seal').classList.add('pop'); await h.wait(260);
      root.querySelector('.lt-flap').classList.add('open'); await h.wait(450);
      root.querySelector('.lt-paper').classList.add('out'); await h.wait(500);
      hearts.innerHTML = Array.from({ length: 26 }, () => `<i style="left:${Math.random() * 100}%;font-size:${22 + Math.random() * 34}px;--hx:${(Math.random() - .5) * 200}px;--hr:${(Math.random() - .5) * 90}deg;animation-duration:${4 + Math.random() * 4}s;animation-delay:${Math.random() * 3}s">${pick(['💖', '💗', '💕', '❤️', '💌', '✨'])}</i>`).join('');
      env.classList.remove('fly'); env.style.transform = 'none'; env.offsetWidth; env.style.transition = 'transform .8s cubic-bezier(.5,0,.8,.4), opacity .8s'; env.style.transform = 'translateY(60vh) rotate(8deg)'; env.style.opacity = 0; up(root);
      await h.wait(900);
      return () => { };
    },
    // 💰 Сундук: падает с пылью, гремит, крышка распахивается — лучи и фонтан монет
    async chest(root, d, h, snd) {
      root.innerHTML = `<div class="an-scene"><div class="gf-rays ch-rays"></div><div class="ch-dust" style="position:absolute;inset:0"></div><div class="ch-box"><div class="ch-glow"></div><div class="ch-lid">${svgChestLid}</div><div class="ch-base">${svgChestBase}</div></div>${note('ch-note', d, h, '💰 Сокровище')}</div>`;
      fit(root); rays(root); const px = particles(root), box = root.querySelector('.ch-box'), glow = root.querySelector('.ch-glow');
      snd('chest'); box.classList.add('drop'); await h.wait(820);
      root.querySelector('.ch-dust').innerHTML = [-160, -90, 90, 160, -40, 40].map(x => `<i style="left:calc(50% + ${x}px - 30px);--dx:${x * .8}px"></i>`).join('');
      await h.wait(500); box.classList.remove('drop'); box.style.transform = 'none'; box.classList.add('rattle'); glow.classList.add('on'); await h.wait(900);
      box.classList.remove('rattle'); snd('chestOpen');
      root.querySelector('.ch-lid').classList.add('open'); glow.classList.add('big'); root.querySelector('.ch-rays').classList.add('on');
      const r = box.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .45;
      let n = 0; px.emit(k => { n += k; if (n > 70) return px.unemit(); for (let i = 0; i < Math.round(3 * k); i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 1.3, v = 11 + Math.random() * 9;
        px.add({ x: cx + (Math.random() - .5) * 140, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: .42, drag: .992, vr: .15 + Math.random() * .2, s: 15 + Math.random() * 8, life: 170, fade: 40, draw: Math.random() < .18 ? gem : coin, col: pick(['#3ee6c4', '#ff3b5c', '#7c4dff', '#4fc3ff']) }); } });
      await h.wait(350); up(root);
      await h.wait(900);
      return () => px.stop();
    },
    // 🎰 Кейс: кейс падает и открывается, лента предметов крутится и останавливается на донате зрителя
    async case(root, d, h, snd) {
      const I = n => `<img src="/w/cs/${n}.png" alt="">`;
      const T = [[0, '#4b69ff', 'Армейское', [I('glock')]], [500, '#8847ff', 'Запрещённое', [I('deagle'), I('glock')]], [1000, '#d32ce6', 'Засекреченное', [I('awp'), I('deagle')]], [5000, '#eb4b4b', 'Тайное', [I('m9'), I('awp')]], [20000, '#e4ae39', '★ Редкий предмет', [I('butterfly')]]];
      const tierOf = a => { let t = T[0]; for (const x of T) if (a >= x[0]) t = x; return t; };
      const W = tierOf(d.amount), rc = W[1];
      const fill = () => { const r = Math.random(), t = r < .55 ? T[0] : r < .8 ? T[1] : r < .93 ? T[2] : r < .985 ? T[3] : T[4];
        const am = [100, 200, 300, 500, 700, 1000, 2000, 3000, 5000, 10000, 25000].filter(v => tierOf(v) === t); return [t, pick(am.length ? am : [t[0] || 100])]; };
      const N = 42, WI = 34, items = [];
      for (let i = 0; i < N; i++) {
        if (i === WI) items.push(`<div class="cs-it w" style="--rc:${rc}"><div class="ic">${W[3][W[3].length - 1]}</div><div class="am">+${h.fmt(d.amount)}</div><div class="nm">${h.esc(d.name)}</div></div>`);
        else { const [t, am] = fill(); items.push(`<div class="cs-it" style="--rc:${t[1]}"><div class="ic">${pick(t[3])}</div><div class="am">${h.fmt(am)}</div></div>`); }
      }
      root.innerHTML = `<div class="an-scene" style="height:100vh;width:100vw"><div class="gf-rays ch-rays" style="bottom:50%;margin-bottom:-450px"></div>
        <div class="cs-case"><div class="gl">${svgCase}</div></div>
        <div class="cs-win"><div class="cs-strip">${items.join('')}</div><div class="cs-mark"></div></div>
        <div class="cs-rar" style="--rc:${rc}">${W[2]}</div>${note('cs-note', d, h, '🎰 Выпало из кейса · ' + W[2])}</div>`;
      const nt = root.querySelector('.cs-note'); if (nt) { nt.style.setProperty('--rc', rc); nt.insertAdjacentHTML('afterbegin', `<div style="height:110px;display:flex;justify-content:center;align-items:center;margin:-6px 0 4px;filter:drop-shadow(0 0 18px ${rc})">${W[3][W[3].length - 1].replace('<img ', '<img style="max-height:110px;max-width:260px;transform:rotate(-8deg)" ')}</div>`); }
      rays(root); const px = particles(root), cs = root.querySelector('.cs-case'), win = root.querySelector('.cs-win'), strip = root.querySelector('.cs-strip');
      snd('caseDrop'); cs.classList.add('drop'); await h.wait(1150);
      cs.classList.remove('drop'); cs.style.transform = 'none'; cs.classList.add('rattle'); snd('caseRattle'); await h.wait(720);
      cs.classList.remove('rattle'); cs.offsetWidth; cs.classList.add('open'); snd('caseOpen'); await h.wait(300);
      win.classList.add('on'); await h.wait(350);
      // прокрутка ленты: быстро → медленно. Двигает сам браузер (WAAPI, на видеокарте) — без рывков;
      // JS только читает время, чтобы щёлкать на каждом предмете
      const CW = 190, ww = win.clientWidth, fix = WI * CW + 90 - ww / 2, target = fix + (Math.random() - .5) * 120, dur = 5200;
      const ease = p => 1 - Math.pow(1 - p, 4);
      let easing = 'cubic-bezier(.12,.72,.18,1)';
      try { const pts = Array.from({ length: 41 }, (_, i) => ease(i / 40).toFixed(4)).join(','); if (CSS.supports('animation-timing-function', `linear(${pts})`)) easing = `linear(${pts})`; } catch { }
      const an = strip.animate([{ transform: 'translate3d(0,0,0)' }, { transform: `translate3d(${-target}px,0,0)` }], { duration: dur, easing, fill: 'forwards' });
      let last = -1; const t0 = performance.now();
      await new Promise(res => {
        an.onfinish = res;
        (function tick() {
          if (h.isAborted()) { an.finish(); return; }
          const p = Math.min(1, (performance.now() - t0) / dur), x = target * ease(p), idx = Math.floor((x + ww / 2) / CW);
          if (idx !== last) { last = idx; snd('tick'); }
          if (p < 1) requestAnimationFrame(tick);
        })();
      });
      // мягкий «доводящий» сдвиг на центр предмета, как в настоящей рулетке
      strip.animate([{ transform: `translate3d(${-target}px,0,0)` }, { transform: `translate3d(${-fix}px,0,0)` }], { duration: 380, easing: 'ease-out', fill: 'forwards' });
      await h.wait(400);
      win.classList.add('done'); root.querySelector('.cs-rar').classList.add('on'); snd('win' + T.indexOf(W));
      root.querySelector('.ch-rays').classList.add('on'); 
      const r = win.getBoundingClientRect(); confetti(px, r.left + r.width / 2, r.top + r.height / 2, 60 + T.indexOf(W) * 30, 1.2);
      await h.wait(1500);
      if (!h.noNote) { win.classList.add('out'); root.querySelector('.cs-rar').style.opacity = 0; await h.wait(300); up(root); await h.wait(700); }
      return () => px.stop();
    },
    // 🎆 Салют: ракеты взлетают и взрываются, загорается неоновая табличка
    async fireworks(root, d, h, snd) {
      root.innerHTML = `<div class="an-scene" style="height:100vh;width:100vw">${note('fw-note', d, h, '🎆 Салют в твою честь')}</div>`;
      const px = particles(root), W = innerWidth, H = innerHeight;
      const COLS = [['#ff3b5c', '#ffcf4a'], ['#3ee6c4', '#ffffff'], ['#7c4dff', '#ff5ec8'], ['#ffcf4a', '#ff7a45'], ['#4fc3ff', '#ffffff'], ['#b8ff6a', '#3ee6c4']];
      let k = 0;
      const rocket = (x, ty) => {
        const cols = COLS[k++ % COLS.length], g = .22, vy = Math.sqrt(2 * g * (H - ty)), frames = Math.round(vy / g);
        snd('launch');
        px.add({ x, y: H + 10, vx: (Math.random() - .5) * 1.5, vy: -vy, g, drag: 1, s: 6, col: '#fff3c0', life: frames, fade: 1, trail: true, draw: dot,
          onDie(p) { // взрыв на вершине
            snd('boom'); const n = 110 + Math.random() * 40, big = 9 + Math.random() * 4;
            for (let i = 0; i < n; i++) { const a = Math.PI * 2 * i / n + Math.random() * .1, v = big * (.6 + Math.random() * .5);
              px.add({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: .07, drag: .975, s: 4 + Math.random() * 3, col: Math.random() < .7 ? cols[0] : cols[1], life: 70 + Math.random() * 40, fade: 40, draw: dot, trail: true }); }
            for (let i = 0; i < 26; i++) { const a = Math.random() * 7, v = Math.random() * 3; px.add({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: .05, drag: .97, s: 10, col: '#fff', life: 40 + Math.random() * 40, fade: 20, draw: star, vr: .2 }); }
          } });
      };
      const shots = [[.3, .32], [.7, .28], [.5, .2], [.18, .4], [.82, .38]];
      for (let i = 0; i < 3; i++) { const [fx, fy] = shots[i]; rocket(W * fx, H * fy); await h.wait(420); }
      await h.wait(700);
      up(root);
      let j = 3; const iv = setInterval(() => { const [fx, fy] = shots[j++ % shots.length]; rocket(W * (fx + (Math.random() - .5) * .1), H * fy); }, 1500);
      await h.wait(600);
      return () => { clearInterval(iv); px.stop(); };
    },
  };
  window.KZANIM = { A, audio, setOnNote: f => { onNote = f; } };
})();
