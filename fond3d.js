// Fond 3D des pages d'accueil : le module principal du robot en nuage de points, comme un relevé LiDAR
// posé sur la photo du prototype. Il suit le pointeur, les points s'écartent sous le curseur, et au défilement
// ils coulent vers une surface d'eau derrière la page (le robot passe du sol à l'eau).
// Même fichier dans les deux sites ; données : fond3d.bin, produites par outils/nuage.py.
import * as THREE from 'three';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = matchMedia('(max-width: 767px)').matches;

const vertex = /* glsl */`
uniform float uTime, uMorph, uPush, uSize, uPR, uOpacity, uAspect, uHeight, uScanOn, uTextFade;
uniform vec2 uPointer;
uniform mat3 uSpin;
uniform vec4 uRobot;          // x, y, échelle, inutilisé
uniform vec3 uWaveScale, uWaveOffset;
attribute vec3 aWave;
attribute vec2 aInfo;         // hasard, arête vive
varying float vGlow, vAlpha;
float waves(vec2 p, float t) {
  return sin(p.x * 3.1 + t * .9) * .07 + sin(p.y * 4.3 - t * 1.2) * .06 + sin((p.x + p.y) * 7. + t * 1.7) * .025;
}
void main() {
  float rnd = aInfo.x, edge = aInfo.y;
  float m = smoothstep(0., 1., clamp(uMorph * 1.6 - rnd * .6, 0., 1.));
  vec3 r = uSpin * position * uRobot.z;
  r.xy += uRobot.xy;
  vec3 w = vec3(aWave.x, waves(aWave.xz, uTime), aWave.z) * uWaveScale + uWaveOffset;
  vec3 p = mix(r, w, m);
  p.y += sin(m * 3.14159) * .4 * (rnd - .3);
  p += .003 * vec3(sin(uTime * 1.3 + rnd * 40.), cos(uTime * 1.1 + rnd * 30.), sin(uTime * .9 + rnd * 20.));
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  vec4 clip = projectionMatrix * mv;
  vec2 ndc = clip.xy / clip.w;
  vec2 d = ndc - uPointer;
  d.x *= uAspect;
  float dist = length(d);
  float f = uPush * smoothstep(.3, 0., dist);
  vec2 dir = dist > 1e-4 ? d / dist : vec2(0.);
  dir.x /= uAspect;
  clip.xy += dir * f * .14 * clip.w * (.6 + rnd * .8);
  gl_Position = clip;
  // Balayage du capteur : une bande lumineuse qui remonte le long du robot.
  float band = (fract(uTime * .11) * 1.5 - .25 - (position.y / uHeight * .5 + .5)) * 16.;
  float scan = uScanOn * exp(-band * band) * (1. - m);
  vGlow = scan + f * .7;
  float under = mix(1., mix(.3, 1., smoothstep(-.55, .15, ndc.x)), uTextFade);   // moins de points sous le texte
  float depth = mix(smoothstep(6.4, 4.2, -mv.z), 1., m);                          // l'arrière du robot s'efface
  float kind = mix(mix(.28, 1., edge), .9, m);                                     // les arêtes dessinent la forme
  vAlpha = uOpacity * (.75 + .25 * rnd) * kind * depth * under;
  gl_PointSize = uSize * uPR * mix(.8, 1.15, edge) * (1. + scan * 1.4 + f * .8) / -mv.z;
}`;

const fragment = /* glsl */`
uniform vec3 uColA, uColB;
varying float vGlow, vAlpha;
void main() {
  float d = length(gl_PointCoord - .5);
  if (d > .5) discard;
  float a = smoothstep(.5, 0., d);
  gl_FragColor = vec4(mix(uColA, uColB, clamp(vGlow, 0., 1.)), a * vAlpha * (1. + vGlow * 1.6));
}`;

async function start() {
  const canvas = document.createElement('canvas');
  canvas.className = 'fond3d';
  canvas.setAttribute('aria-hidden', 'true');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
  } catch {
    return; // pas de WebGL : la page reste telle quelle
  }
  const data = new Int16Array(await (await fetch(new URL('fond3d.bin', import.meta.url))).arrayBuffer());
  const count = Math.min(data.length / 4, small ? 6000 : 12000);

  const robot = new Float32Array(count * 3), info = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    for (let k = 0; k < 3; k++) robot[i * 3 + k] = data[i * 4 + k] / 32767;
    info[i * 2] = Math.random();
    info[i * 2 + 1] = data[i * 4 + 3];
  }
  // Chaque point du robot rejoint le point de la surface au même rang sur l'axe x : le flot reste lisible.
  const cols = Math.round(Math.sqrt(count * 2.2)), rows = Math.ceil(count / cols);
  const grid = Array.from({ length: count }, (_, i) => [(i % cols) / (cols - 1) * 2 - 1, Math.floor(i / cols) / (rows - 1) * 2 - 1]);
  grid.sort((a, b) => a[0] - b[0]);
  const order = [...Array(count).keys()].sort((a, b) => robot[a * 3] - robot[b * 3]);
  const wave = new Float32Array(count * 3);
  order.forEach((p, k) => { wave[p * 3] = grid[k][0]; wave[p * 3 + 2] = grid[k][1]; });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(robot, 3));
  geometry.setAttribute('aWave', new THREE.BufferAttribute(wave, 3));
  geometry.setAttribute('aInfo', new THREE.BufferAttribute(info, 2));
  const u = {
    uTime: { value: 0 }, uMorph: { value: 0 }, uPush: { value: 0 }, uPointer: { value: new THREE.Vector2(9, 9) },
    uSize: { value: small ? 10 : 12 }, uPR: { value: 1 }, uOpacity: { value: small ? .75 : .9 }, uAspect: { value: 1 },
    uHeight: { value: .7 }, uScanOn: { value: reduce ? 0 : 1 }, uTextFade: { value: small ? 0 : 1 },
    uSpin: { value: new THREE.Matrix3() }, uRobot: { value: new THREE.Vector4() },
    uWaveScale: { value: new THREE.Vector3(5.2, 1.9, 2.6) }, uWaveOffset: { value: new THREE.Vector3(0, -1.05, .2) },
    uColA: { value: new THREE.Color('#d8ccb8') }, uColB: { value: new THREE.Color('#f0d9aa') },
  };
  const material = new THREE.ShaderMaterial({ uniforms: u, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const scene = new THREE.Scene();
  scene.add(new THREE.Points(geometry, material));
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 50);
  camera.position.set(0, .25, 5);
  camera.lookAt(0, 0, 0);
  const halfHeight = 5 * Math.tan(THREE.MathUtils.degToRad(17.5));
  const photo = document.querySelector('.hero-photo img');

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    u.uAspect.value = w / h;
    u.uPR.value = renderer.getPixelRatio() * h / 900;
  }
  // Le relevé se pose sur la photo du prototype et la suit ; sans photo, il reste centré.
  function place(rect) {
    if (!rect || !rect.width) return u.uRobot.value.set(0, .45, 1.05, 0);
    const toX = x => (x / innerWidth * 2 - 1) * halfHeight * camera.aspect, toY = y => -(y / innerHeight * 2 - 1) * halfHeight;
    u.uRobot.value.set(toX(rect.left + rect.width / 2), toY(rect.top + rect.height / 2) + .15, (toX(rect.right) - toX(rect.left)) * .62, 0);
  }
  resize();
  addEventListener('resize', resize);

  const pointer = new THREE.Vector2(9, 9), tilt = new THREE.Vector2(), centre = new THREE.Vector2();
  let lastMove = -1e9;
  addEventListener('pointermove', e => {
    pointer.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight * 2 - 1));
    lastMove = performance.now();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { lastMove = -1e9; });

  const spin = new THREE.Matrix4(), rx = new THREE.Matrix4();
  let previous = performance.now(), time = 2.2;
  function frame(now) {
    const dt = Math.min((now - previous) / 1000, .05);
    previous = now;
    const rect = photo?.getBoundingClientRect();
    place(rect);
    // Téléphone : la photo est plus bas, la transformation commence quand elle quitte l'écran.
    const target = Math.max(0, Math.min(small && rect ? -rect.top / rect.height : scrollY / (innerHeight * .8), 1));
    if (reduce) {
      u.uMorph.value = 0;
      canvas.style.opacity = String(1 - target);
    } else {
      time += dt;
      u.uMorph.value += (target - u.uMorph.value) * Math.min(dt * 3, 1);
      const active = now - lastMove < 1400 ? 1 : 0;
      u.uPush.value += (active - u.uPush.value) * Math.min(dt * (active ? 6 : 1.6), 1);
      if (active) u.uPointer.value.lerp(pointer, Math.min(dt * 10, 1));
      tilt.lerp(lastMove > 0 ? pointer : centre, Math.min(dt * 2, 1));
    }
    // Devant la photo tant que c'est un robot, derrière le contenu une fois devenu surface d'eau.
    const behind = u.uMorph.value > .5;
    if (canvas.classList.contains('derriere') !== behind) canvas.classList.toggle('derriere', behind);
    u.uTime.value = time;
    spin.makeRotationY(time * .14 + tilt.x * .6);
    rx.makeRotationX(.32 - tilt.y * .3);
    u.uSpin.value.setFromMatrix4(rx.multiply(spin));
    renderer.render(scene, camera);
    if (!reduce) requestAnimationFrame(frame);
  }
  document.body.prepend(canvas);
  requestAnimationFrame(now => { previous = now; frame(now); canvas.classList.add('pret'); });
  if (reduce) {
    addEventListener('scroll', () => requestAnimationFrame(frame), { passive: true });
    addEventListener('resize', () => requestAnimationFrame(frame));
  }
}

start().catch(() => document.querySelector('canvas.fond3d')?.remove());
