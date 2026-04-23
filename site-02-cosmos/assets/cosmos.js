/*  NOIR & CO. — COSMOS
    Full Three.js orbital solar system with 32 client planets.
*/

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/OutputPass.js';

/* ========================================================================
   STATE
   ======================================================================== */
let scene, camera, renderer, controls, composer, bloomPass;
let starField, dustField;
let planets = [];
let centerGlow;
let hovered = null;
let isWarping = false;

const mouse = new THREE.Vector2();
const raycaster = new THREE.Raycaster();
const clock = new THREE.Clock();

const tooltipEl = document.getElementById('planet-tooltip');
const tooltipName = document.getElementById('tooltip-name');
const tooltipMeta = document.getElementById('tooltip-meta');
const tooltipId = document.getElementById('tooltip-id');

const canvasEl = document.getElementById('cosmos-canvas');
const brandMarkEl = document.querySelector('.brand-mark');

let CLIENTS = [];
const centerVec = new THREE.Vector3();

/* ========================================================================
   BOOT
   ======================================================================== */
async function boot() {
  // Use pre-baked global first (works via file://)
  if (window.__CLIENTS__ && window.__CLIENTS__.length) {
    CLIENTS = window.__CLIENTS__;
  } else {
    // Fallback to fetch (when served over http)
    try {
      const res = await fetch('../_shared/clients.json');
      const data = await res.json();
      CLIENTS = data.clients;
    } catch (err) {
      try {
        const res = await fetch('_shared/clients.json');
        const data = await res.json();
        CLIENTS = data.clients;
      } catch (err2) {
        console.error('Could not load clients.json', err2);
      }
    }
  }

  initScene();
  buildStars();
  buildDust();
  buildCenter();
  buildPlanets();
  buildLegend();
  initEvents();
  hideLoader();
  animate();
}

/* ========================================================================
   SCENE / CAMERA / RENDERER
   ======================================================================== */
function initScene() {
  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050510, 0.004);

  camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 2000);
  camera.position.set(0, 55, 160);
  camera.lookAt(0, 0, 0);

  renderer = new THREE.WebGLRenderer({
    canvas: canvasEl,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x050510, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  // PMREM environment for subtle reflections
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(buildEnvScene(), 0.04).texture;

  // ambient
  scene.add(new THREE.AmbientLight(0x4a3a1a, 0.35));

  // warm core point light
  const core = new THREE.PointLight(0xD4AF37, 2.2, 400, 2);
  core.position.set(0, 0, 0);
  scene.add(core);

  // far rim light
  const rim = new THREE.DirectionalLight(0xE6C869, 0.5);
  rim.position.set(-120, 80, 100);
  scene.add(rim);

  controls = new OrbitControls(camera, canvasEl);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.rotateSpeed = 0.35;
  controls.enablePan = false;
  controls.enableZoom = true;
  controls.minDistance = 60;
  controls.maxDistance = 240;
  controls.minPolarAngle = Math.PI * 0.15;
  controls.maxPolarAngle = Math.PI * 0.85;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.28;
  controls.target.set(0, 0, 0);

  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.78, 0.8, 0.12
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());
}

function buildEnvScene() {
  const s = new THREE.Scene();
  const geo = new THREE.SphereGeometry(100, 16, 16);
  const mat = new THREE.MeshBasicMaterial({
    color: 0x222244, side: THREE.BackSide
  });
  s.add(new THREE.Mesh(geo, mat));
  const l1 = new THREE.PointLight(0xD4AF37, 2, 100);
  l1.position.set(0, 0, 0);
  s.add(l1);
  return s;
}

/* ========================================================================
   STARFIELD — instanced points
   ======================================================================== */
function buildStars() {
  const count = 4200;
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const colors = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    // distribute on a sphere, but vary radius
    const r = 300 + Math.random() * 600;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    positions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);

    sizes[i] = Math.random() * 1.6 + 0.4;

    // most stars warm-white, a few gold
    const warm = Math.random();
    if (warm > 0.93) {
      colors[i * 3]     = 0.83;
      colors[i * 3 + 1] = 0.68;
      colors[i * 3 + 2] = 0.22;
    } else if (warm > 0.86) {
      colors[i * 3]     = 0.65;
      colors[i * 3 + 1] = 0.78;
      colors[i * 3 + 2] = 1.0;
    } else {
      const w = 0.85 + Math.random() * 0.15;
      colors[i * 3]     = w;
      colors[i * 3 + 1] = w;
      colors[i * 3 + 2] = w;
    }
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixel: { value: renderer.getPixelRatio() }
    },
    vertexShader: `
      attribute float size;
      varying vec3 vColor;
      uniform float uTime;
      uniform float uPixel;
      void main() {
        vColor = color;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        float t = uTime + position.x * 0.03 + position.y * 0.02;
        float tw = 0.7 + 0.3 * sin(t * 2.3);
        gl_PointSize = size * tw * 2.0 * uPixel * (200.0 / -mv.z);
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;
        float a = smoothstep(0.5, 0.0, d);
        a = pow(a, 2.0);
        gl_FragColor = vec4(vColor, a);
      }
    `,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  starField = new THREE.Points(geo, mat);
  scene.add(starField);
}

/* ========================================================================
   DUST — softer near-field particles
   ======================================================================== */
function buildDust() {
  const count = 900;
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const r = 60 + Math.random() * 180;
    const theta = Math.random() * Math.PI * 2;
    const phi = (Math.random() - 0.5) * 0.6;
    positions[i * 3]     = r * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * 30;
    positions[i * 3 + 2] = r * Math.sin(theta);
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    color: 0xD4AF37,
    size: 0.5,
    transparent: true,
    opacity: 0.18,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  dustField = new THREE.Points(geo, mat);
  scene.add(dustField);
}

/* ========================================================================
   CENTER GLOW (logo halo)
   ======================================================================== */
function buildCenter() {
  // subtle 3D halo behind the HTML wordmark
  const glowGeo = new THREE.SphereGeometry(6, 32, 32);
  const glowMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(0xD4AF37) }
    },
    vertexShader: `
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColor;
      varying vec3 vNormal;
      void main() {
        float fres = 1.0 - dot(vNormal, vec3(0.0, 0.0, 1.0));
        fres = pow(fres, 1.5);
        float pulse = 0.85 + 0.15 * sin(uTime * 1.2);
        vec3 c = uColor * fres * pulse;
        gl_FragColor = vec4(c, fres * 0.65);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.BackSide
  });
  centerGlow = new THREE.Mesh(glowGeo, glowMat);
  scene.add(centerGlow);

  // orbital rings (very subtle)
  for (let i = 0; i < 3; i++) {
    const r = 18 + i * 6;
    const ringGeo = new THREE.RingGeometry(r, r + 0.02, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xD4AF37,
      opacity: 0.08,
      transparent: true,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    scene.add(ring);
  }
}

/* ========================================================================
   PLANETS
   ======================================================================== */
function buildPlanets() {
  const baseRadii = [
    34, 40, 46, 52, 58, 64, 70, 76,
    38, 44, 50, 56, 62, 68, 74, 80,
    42, 48, 54, 60, 66, 72, 78, 84,
    46, 52, 58, 64, 70, 76, 82, 88
  ];

  CLIENTS.forEach((client, i) => {
    const group = new THREE.Group();

    // randomize inclination based on index, but deterministic
    const h = hash(client.slug);
    const inclination = (h.a - 0.5) * 0.6;
    const eccentricity = 0.88 + h.b * 0.22;
    const phase = h.c * Math.PI * 2;
    const speed = 0.035 + h.d * 0.055;
    const radius = baseRadii[i];

    // year → size (older = slightly smaller, newer = slightly larger)
    const year = parseInt(client.year, 10) || 2024;
    const size = 0.85 + (year - 2023) * 0.18 + h.b * 0.3;

    const color = new THREE.Color(client.color);

    // sphere geometry — keep poly count low
    const geo = new THREE.SphereGeometry(size, 32, 32);
    const mat = new THREE.MeshStandardMaterial({
      color: color,
      emissive: color,
      emissiveIntensity: 0.85,
      roughness: 0.45,
      metalness: 0.35
    });

    const mesh = new THREE.Mesh(geo, mat);

    // halo sprite
    const halo = buildHalo(color, size);
    mesh.add(halo);

    // optional ring for big planets
    if (size > 1.15 && h.a > 0.55) {
      const rg = new THREE.RingGeometry(size * 1.6, size * 2.3, 48);
      const rm = new THREE.MeshBasicMaterial({
        color: color, transparent: true, opacity: 0.35,
        side: THREE.DoubleSide
      });
      const ring = new THREE.Mesh(rg, rm);
      ring.rotation.x = Math.PI / 2.4;
      ring.rotation.z = h.c * 0.5;
      mesh.add(ring);
    }

    group.add(mesh);
    group.rotation.x = inclination;
    group.rotation.z = h.d * 0.3;
    scene.add(group);

    // draw orbit line
    const orbitLine = buildOrbitLine(radius, eccentricity, color);
    group.add(orbitLine);

    planets.push({
      client, mesh, group, halo,
      radius, eccentricity, phase, speed, inclination,
      baseSize: size,
      color,
      pausedAngle: null
    });
  });
}

function buildHalo(color, size) {
  const haloGeo = new THREE.SphereGeometry(size * 1.8, 24, 24);
  const haloMat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: color },
      uOpacity: { value: 0.5 }
    },
    vertexShader: `
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec3 vNormal;
      void main() {
        float fres = 1.0 - dot(vNormal, vec3(0.0, 0.0, 1.0));
        fres = pow(fres, 2.2);
        gl_FragColor = vec4(uColor, fres * uOpacity);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.BackSide
  });
  return new THREE.Mesh(haloGeo, haloMat);
}

function buildOrbitLine(radius, ecc, color) {
  const segs = 128;
  const points = [];
  for (let i = 0; i <= segs; i++) {
    const t = (i / segs) * Math.PI * 2;
    const x = Math.cos(t) * radius;
    const z = Math.sin(t) * radius * ecc;
    points.push(new THREE.Vector3(x, 0, z));
  }
  const geo = new THREE.BufferGeometry().setFromPoints(points);
  const mat = new THREE.LineBasicMaterial({
    color: color,
    transparent: true,
    opacity: 0.12,
    blending: THREE.AdditiveBlending
  });
  return new THREE.LineLoop(geo, mat);
}

function hash(str) {
  let x = 0, y = 0, z = 0, w = 0;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    x = (x + c * 17) % 1000;
    y = (y + c * 31) % 997;
    z = (z + c * 7) % 991;
    w = (w + c * 41) % 983;
  }
  return { a: x / 1000, b: y / 997, c: z / 991, d: w / 983 };
}

/* ========================================================================
   LEGEND (right-side list of clients)
   ======================================================================== */
function buildLegend() {
  const legend = document.getElementById('legend');
  if (!legend) return;
  const frag = document.createDocumentFragment();
  CLIENTS.forEach((c, i) => {
    const item = document.createElement('div');
    item.className = 'legend__item';
    item.innerHTML = `
      <span class="legend__dot" style="background:${c.color};color:${c.color};"></span>
      <span>${c.name}</span>
      <span class="legend__num">${c.id}</span>
    `;
    item.addEventListener('mouseenter', () => setHoverByIndex(i));
    item.addEventListener('mouseleave', () => clearHover());
    item.addEventListener('click', () => warpTo(i));
    frag.appendChild(item);
  });
  legend.appendChild(frag);
}

/* ========================================================================
   EVENTS
   ======================================================================== */
let pointerDownAt = null;
function initEvents() {
  window.addEventListener('resize', onResize);
  canvasEl.addEventListener('pointermove', onPointerMove);
  canvasEl.addEventListener('pointerdown', (e) => {
    pointerDownAt = { x: e.clientX, y: e.clientY, t: performance.now() };
  });
  canvasEl.addEventListener('pointerup', (e) => {
    if (!pointerDownAt) return;
    const dx = e.clientX - pointerDownAt.x;
    const dy = e.clientY - pointerDownAt.y;
    const dt = performance.now() - pointerDownAt.t;
    const dist = Math.sqrt(dx * dx + dy * dy);
    // consider it a tap if short + small movement
    if (dist < 8 && dt < 500) {
      onPointerMove(e);
      onPointerClick();
    }
    pointerDownAt = null;
  });
  canvasEl.addEventListener('touchstart', onPointerMove, { passive: true });
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
  bloomPass.setSize(window.innerWidth, window.innerHeight);
}

function onPointerMove(e) {
  const x = e.clientX ?? (e.touches && e.touches[0].clientX) ?? 0;
  const y = e.clientY ?? (e.touches && e.touches[0].clientY) ?? 0;
  mouse.x = (x / window.innerWidth) * 2 - 1;
  mouse.y = -(y / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const meshes = planets.map(p => p.mesh);
  const hits = raycaster.intersectObjects(meshes, false);

  if (hits.length > 0) {
    const idx = planets.findIndex(p => p.mesh === hits[0].object);
    setHoverByIndex(idx, x, y);
  } else {
    clearHover();
  }
}

function onPointerClick() {
  if (hovered !== null && !isWarping) {
    warpTo(hovered);
  }
}

function setHoverByIndex(idx, x, y) {
  if (idx < 0 || isWarping) return;
  if (hovered !== idx) {
    hovered = idx;
    controls.autoRotate = false;
    document.body.style.cursor = 'pointer';
    const p = planets[hovered];
    tooltipName.textContent = p.client.name;
    tooltipMeta.innerHTML = `<span>${p.client.industry}</span><span>${p.client.location}</span>`;
    tooltipId.textContent = `CLIENT #${p.client.id}`;
  }
  if (x !== undefined && y !== undefined) {
    tooltipEl.style.left = x + 'px';
    tooltipEl.style.top  = y + 'px';
  }
  tooltipEl.classList.add('is-visible');
}

function clearHover() {
  if (hovered === null) return;
  hovered = null;
  controls.autoRotate = true;
  document.body.style.cursor = 'default';
  tooltipEl.classList.remove('is-visible');
}

/* ========================================================================
   WARP
   ======================================================================== */
function warpTo(idx) {
  if (isWarping) return;
  isWarping = true;
  const p = planets[idx];

  // lock controls, stop autorotate
  controls.autoRotate = false;
  controls.enabled = false;

  // target world position of planet
  const worldPos = new THREE.Vector3();
  p.mesh.getWorldPosition(worldPos);

  const flash = document.getElementById('warp-flash');
  if (flash) flash.style.setProperty('--warp-color', p.client.color);

  // animate camera fly-in
  const start = { t: 0 };
  const startPos = camera.position.clone();
  const startTarget = controls.target.clone();
  const endTarget = worldPos.clone();
  const approachDir = worldPos.clone().sub(startPos).normalize();
  const endPos = worldPos.clone().sub(approachDir.multiplyScalar(p.baseSize * 2.4));

  gsap.to(start, {
    t: 1,
    duration: 1.35,
    ease: 'power3.in',
    onUpdate: () => {
      camera.position.lerpVectors(startPos, endPos, start.t);
      controls.target.lerpVectors(startTarget, endTarget, start.t);
      bloomPass.strength = 0.78 + start.t * 1.6;
      const k = start.t;
      if (flash) flash.style.opacity = k;
      document.getElementById('warp-blur').style.backdropFilter = `blur(${k * 20}px)`;
      document.getElementById('warp-blur').style.webkitBackdropFilter = `blur(${k * 20}px)`;
    },
    onComplete: () => {
      sessionStorage.setItem('warp-from', 'cosmos');
      sessionStorage.setItem('warp-color', p.client.color);
      window.location.href = `clients/${p.client.slug}.html`;
    }
  });
}

/* ========================================================================
   LOADER
   ======================================================================== */
function hideLoader() {
  const loader = document.getElementById('cosmos-loader');
  if (!loader) return;
  const fill = document.getElementById('loader-fill');
  const msg  = document.getElementById('loader-msg');

  const msgs = [
    'CALIBRATING ORBITS',
    'SEEDING STARFIELD',
    'WARMING CORE',
    'ALIGNING PLANETS',
    'SYSTEM ONLINE'
  ];
  let m = 0;
  const msgTimer = setInterval(() => {
    m = (m + 1) % msgs.length;
    if (msg) msg.textContent = msgs[m];
  }, 420);

  let pct = 0;
  const timer = setInterval(() => {
    pct += Math.random() * 15 + 5;
    if (pct >= 100) {
      pct = 100;
      clearInterval(timer);
      clearInterval(msgTimer);
      if (msg) msg.textContent = msgs[msgs.length - 1];
      setTimeout(() => {
        loader.classList.add('is-hidden');
        setTimeout(() => loader.remove(), 900);
      }, 220);
    }
    if (fill) fill.style.width = pct + '%';
  }, 110);
}

/* ========================================================================
   ANIMATE
   ======================================================================== */
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  // stars
  if (starField) {
    starField.material.uniforms.uTime.value = t;
    starField.rotation.y = t * 0.008;
  }
  if (dustField) {
    dustField.rotation.y = t * 0.015;
  }
  if (centerGlow) {
    centerGlow.material.uniforms.uTime.value = t;
    centerGlow.rotation.y = t * 0.1;
  }

  // planets orbit
  planets.forEach((p, i) => {
    const paused = (hovered === i);
    if (!paused || isWarping) {
      p.phase += p.speed * 0.015;
    }
    const angle = p.phase;
    const x = Math.cos(angle) * p.radius;
    const z = Math.sin(angle) * p.radius * p.eccentricity;
    p.mesh.position.set(x, 0, z);
    p.mesh.rotation.y += 0.01;

    // hover scaling + dimming
    if (hovered !== null && !isWarping) {
      if (hovered === i) {
        p.mesh.scale.lerp(new THREE.Vector3(1.4, 1.4, 1.4), 0.18);
        p.mesh.material.emissiveIntensity = THREE.MathUtils.lerp(
          p.mesh.material.emissiveIntensity, 1.7, 0.2
        );
      } else {
        p.mesh.scale.lerp(new THREE.Vector3(1, 1, 1), 0.15);
        p.mesh.material.emissiveIntensity = THREE.MathUtils.lerp(
          p.mesh.material.emissiveIntensity, 0.22, 0.15
        );
      }
    } else {
      p.mesh.scale.lerp(new THREE.Vector3(1, 1, 1), 0.12);
      p.mesh.material.emissiveIntensity = THREE.MathUtils.lerp(
        p.mesh.material.emissiveIntensity, 0.85, 0.08
      );
    }
  });

  controls.update();

  // project center (0,0,0) to screen to anchor HTML brand mark
  if (brandMarkEl) {
    centerVec.set(0, 0, 0);
    centerVec.project(camera);
    const x = (centerVec.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-centerVec.y * 0.5 + 0.5) * window.innerHeight;
    // scale slightly by z-depth so it feels attached to 3D space
    const dist = camera.position.length();
    const scale = Math.max(0.55, Math.min(1.2, 150 / dist));
    brandMarkEl.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${scale})`;
    brandMarkEl.style.left = '0';
    brandMarkEl.style.top = '0';
  }

  composer.render();
}

/* ========================================================================
   KICK
   ======================================================================== */
boot();
