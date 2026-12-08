/* ===== Helpers ===== */
const $ = s => document.querySelector(s);
const rnd = (a, b) => a + Math.random() * (b - a);
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ===== Twinkling stars ===== */
for (let i = 0; i < 70; i++) {
  const s = document.createElement('div');
  s.className = 'star';
  s.style.cssText = `left:${rnd(0,100)}%;top:${rnd(0,100)}%;--s:${rnd(2,4)}px;--d:${rnd(2,5)}s;animation-delay:-${rnd(0,5)}s`;
  $('#sky').appendChild(s);
}

/* ===== Floating balloons (endless loop, varied size/color/speed) ===== */
const colors = ['#2f5bff', '#ffc933', '#a45bff', '#ff5c8a', '#2fd0b5', '#ff8a3d'];
const small = innerWidth < 600;
for (let i = 0; i < (small ? 12 : 18); i++) {
  const b = document.createElement('div');
  const t = rnd(14, 28);
  b.className = 'balloon';
  b.style.cssText = `left:${rnd(0,94)}%;--t:${t}s;--dl:-${rnd(0,t)}s;`;
  b.innerHTML = `<i style="--c:${colors[i % colors.length]};--w:${(small?rnd(40,70):rnd(55,105)).toFixed(0)}px;--sw:${rnd(2.5,5).toFixed(1)}s"></i>`;
  $('#balloons').appendChild(b);
}

/* ===== Floating hearts ===== */
setInterval(() => {
  const h = document.createElement('span');
  h.className = 'heart';
  h.textContent = '♥';
  h.style.cssText = `left:${rnd(2,96)}%;font-size:${rnd(14,30)}px;--t:${rnd(5,9)}s;--x:${rnd(-60,60)}px`;
  $('#hearts').appendChild(h);
  setTimeout(() => h.remove(), 9500);
}, 800);

/* ===== Build the cake (drawn 3× for the cutting effect) ===== */
function cakeMarkup() {
  let s = '<ellipse cx="200" cy="342" rx="190" ry="13" fill="#000" opacity=".35"/>';
  // [x, width, y, height, gradient]
  const layers = [[120,160,118,66,'choc'], [75,250,180,75,'van'], [30,340,250,85,'choc']];
  layers.forEach(([x, w, y, h, g]) => {
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="url(#${g})"/>`;
    const drip = g === 'van' ? '#4a2312' : '#fff3e0';
    let n = 0;
    for (let cx = x + 14; cx < x + w - 8; cx += 26, n++) {
      const len = 12 + (n * 37) % 20;
      s += `<path d="M${cx-4} ${y+6}h8v${len}a4 4 0 0 1-8 0z" fill="${drip}"/>`;
    }
    for (let cx = x + 10; cx < x + w; cx += 18) s += `<circle cx="${cx}" cy="${y+3}" r="9" fill="#fff6e6"/>`;
  });
  for (let cx = 60; cx < 350; cx += 56) {
    s += `<circle cx="${cx}" cy="245" r="7" fill="#d6112b"/><circle cx="${cx-2}" cy="243" r="2" fill="#fff" opacity=".7"/>`;
  }
  s += '<text x="200" y="238" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="bold" font-size="17" fill="#6b3a22">Happy Birthday</text>';
  const cc = ['#4aa3ff', '#ff6fa5', '#ffd24a', '#7cf0b0'];
  [150, 178, 222, 250].forEach((cx, i) => {
    s += `<rect x="${cx-4}" y="90" width="8" height="30" rx="2" fill="${cc[i]}"/>
      <rect x="${cx-4}" y="98" width="8" height="4" fill="#fff" opacity=".5"/><rect x="${cx-4}" y="108" width="8" height="4" fill="#fff" opacity=".5"/>
      <g transform="translate(${cx} 90)">
        <circle class="glow" r="26" cy="-14" fill="url(#glow)" style="animation-delay:-${i*.17}s"/>
        <g class="flame" style="animation-delay:-${i*.06}s">
          <path d="M0-28C9-15 8-5 0 0C-8-5-9-15 0-28Z" fill="url(#fl)"/>
          <ellipse cy="-6" rx="3" ry="6" fill="#bfe6ff" opacity=".9"/>
        </g></g>`;
  });
  return s;
}
['.p-left', '.p-slice', '.p-right'].forEach(c => $(c).innerHTML = cakeMarkup());

/* ===== Canvas: confetti + fireworks ===== */
const cv = $('#fx'), ctx = cv.getContext('2d');
let W, H, P = [];
function resize() {
  const d = devicePixelRatio || 1;
  W = cv.width = innerWidth * d; H = cv.height = innerHeight * d;
  ctx.setTransform(d, 0, 0, d, 0, 0); W /= d; H /= d;
}
addEventListener('resize', resize); resize();
const gold = ['#ffd24a', '#ffb000', '#fff2a8', '#ff9f1c', '#ffe27a'];

const confetti = (x, y, vx, vy) => P.push({t:'c', x, y, vx, vy, g:.05, w:rnd(5,9), h:rnd(3,6), r:rnd(0,6), vr:rnd(-.2,.2), col:gold[Math.floor(rnd(0,5))], life:1, sway:rnd(0,6)});
function burst(x, y, hue) {
  for (let i = 0; i < 70; i++) {
    const a = rnd(0, Math.PI * 2), v = rnd(1.5, 6);
    P.push({t:'s', x, y, vx:Math.cos(a)*v, vy:Math.sin(a)*v, g:.06, life:1, hue:hue + rnd(-15,15)});
  }
}
const rocket = () => P.push({t:'r', x:rnd(.1,.9)*W, y:H, vy:-rnd(7,10), ty:rnd(.12,.45)*H, hue:rnd(0,360)});
function confettiBlast(n) {
  for (let i = 0; i < n; i++) confetti(W/2 + rnd(-40,40), H*.7, rnd(-7,7), -rnd(6,15));
}

let finalVisible = false, last = 0;
function frame(t) {
  ctx.clearRect(0, 0, W, H);
  if (Math.random() < .35) confetti(rnd(0, W), -10, rnd(-.5,.5), rnd(1.2,2.6)); // falling golden confetti
  P = P.filter(p => {
    if (p.t === 'r') {
      p.y += p.vy;
      ctx.fillStyle = `hsl(${p.hue},100%,75%)`; ctx.fillRect(p.x, p.y, 2, 12);
      if (p.y <= p.ty) { burst(p.x, p.y, p.hue); return false; }
      return true;
    }
    p.x += p.vx; p.y += p.vy; p.vy += p.g;
    if (p.t === 'c') {
      p.vx *= .985; p.r += p.vr; p.sway += .06; p.x += Math.sin(p.sway) * .6;
      if (p.vy > 3) p.vy = 3;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.col;
      ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h); ctx.restore();
      return p.y < H + 20;
    }
    p.life -= .014; p.vx *= .985;
    ctx.globalAlpha = Math.max(p.life, 0); ctx.fillStyle = `hsl(${p.hue},100%,65%)`;
    ctx.beginPath(); ctx.arc(p.x, p.y, 2.2, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    return p.life > 0;
  });
  if (t - last > (finalVisible ? 700 : 2200)) { rocket(); last = t; } // fireworks, faster at the end
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ===== Cake cutting ===== */
const cake = $('#cakeSvg'), knife = $('#knife'), btn = $('#cutBtn');
let isCut = false;
const kn = (x, y, ms = 700) => {
  knife.style.transition = `transform ${ms}ms ease-in-out, opacity .3s`;
  knife.style.transform = `translate(${x}px,${y}px)`;
  return wait(ms);
};
btn.addEventListener('click', async () => {
  btn.disabled = true;
  if (isCut) { // reset
    cake.classList.remove('cut'); isCut = false;
    await wait(900); btn.textContent = 'Cut the Cake'; btn.disabled = false; return;
  }
  knife.style.transition = 'none';
  knife.style.transform = 'translate(200px,-170px)';
  knife.getBoundingClientRect();           // force reflow
  knife.style.opacity = 1;
  await kn(200, 340);                       // first cut
  await kn(200, -170, 500);
  await kn(262, -170, 300);
  await kn(262, 340);                       // second cut
  await kn(262, -170, 500);
  knife.style.opacity = 0;
  cake.classList.add('cut'); isCut = true;  // pull the slices apart
  confettiBlast(240);
  for (let i = 0; i < 4; i++) setTimeout(rocket, i * 250);
  btn.textContent = 'Reset the Cake'; btn.disabled = false;
});

/* ===== Fade-in wishes (+ boost fireworks on final message) ===== */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) {
    setTimeout(() => e.target.classList.add('show'), 150);
    if (e.target.closest('#final')) { finalVisible = true; confettiBlast(120); }
  }
}), { threshold: .4 });
document.querySelectorAll('.wish').forEach((w, i) => { w.style.transitionDelay = (i % 2) * .15 + 's'; io.observe(w); });

/* ===== "Happy Birthday" music (synthesized with Web Audio, no audio files) ===== */
const musicBtn = $('#musicBtn');
let ac, musicOn = false, loopTimer;
const N = {G4:392, A4:440, B4:494, C5:523, D5:587, E5:659, F5:698, G5:784};
// [note, beats]
const tune = [
  ['G4',.75],['G4',.25],['A4',1],['G4',1],['C5',1],['B4',2],
  ['G4',.75],['G4',.25],['A4',1],['G4',1],['D5',1],['C5',2],
  ['G4',.75],['G4',.25],['G5',1],['E5',1],['C5',1],['B4',1],['A4',1],
  ['F5',.75],['F5',.25],['E5',1],['C5',1],['D5',1],['C5',2]
];
function playNote(freq, start, dur, master) {
  [[freq, 'triangle', .5], [freq * 2, 'sine', .15]].forEach(([f, type, vol]) => { // soft music-box tone
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(vol, start + .02);
    g.gain.exponentialRampToValueAtTime(.001, start + dur);
    o.connect(g); g.connect(master); o.start(start); o.stop(start + dur + .05);
  });
}
function playTune() {
  const beat = .55, master = ac.createGain();
  master.gain.value = .25; master.connect(ac.destination);
  let t = ac.currentTime + .1;
  tune.forEach(([n, b]) => { playNote(N[n], t, b * beat * .95, master); t += b * beat; });
  loopTimer = setTimeout(playTune, (t - ac.currentTime + 1.5) * 1000); // repeat after a short pause
}
function setMusic(on) {
  musicOn = on;
  musicBtn.classList.toggle('on', on);
  musicBtn.setAttribute('aria-pressed', on);
  musicBtn.textContent = on ? '🎵 Music: On' : '🎵 Music: Off';
  if (on) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    ac.resume(); playTune();
  } else {
    clearTimeout(loopTimer);
    if (ac) { ac.close(); ac = null; } // closing stops any notes already scheduled
  }
}
musicBtn.addEventListener('click', e => { e.stopPropagation(); musicTouched = true; setMusic(!musicOn); });
// Browsers block autoplay, so music starts on the first tap/click anywhere (unless toggled by the user)
let musicTouched = false;
addEventListener('pointerdown', () => { if (!musicTouched) { musicTouched = true; setMusic(true); } }, { once: true });
