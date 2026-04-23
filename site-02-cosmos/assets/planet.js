/*  NOIR & CO. — COSMOS
    Client planet scene — single large planet with rings/halo.
*/

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/OutputPass.js';

const CLIENT = window.__CLIENT__;
const canvasEl = document.getElementById('planet-canvas');

if (!CLIENT || !canvasEl) {
  console.warn('[planet] missing client or canvas; skipping scene', { CLIENT, canvasEl });
}

let scene, camera, renderer, controls, composer, bloomPass;
let planet, atmo, ring, moon1, moon2;
let starField;
const clock = new THREE.Clock();

function init() {
  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050510, 0.006);

  const w = window.innerWidth, h = window.innerHeight;
  camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 800);
  camera.position.set(0, 4, 32);
  camera.lookAt(0, 0, 0);

  renderer = new THREE.WebGLRenderer({
    canvas: canvasEl,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(w, h);
  renderer.setClearColor(0x050510, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  // PMREM
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(envScene(), 0.04).texture;

  scene.add(new THREE.AmbientLight(0x1a1a2a, 0.5));

  const color = new THREE.Color(CLIENT.color);

  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(8, 6, 10);
  scene.add(key);

  const rim = new THREE.PointLight(CLIENT.color, 2.4, 80, 2);
  rim.position.set(-10, -4, -6);
  scene.add(rim);

  const core = new THREE.PointLight(0xD4AF37, 1.2, 50, 2);
  core.position.set(0, 0, 12);
  scene.add(core);

  controls = new OrbitControls(camera, canvasEl);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.rotateSpeed = 0.35;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.4;
  controls.minDistance = 22;
  controls.maxDistance = 48;
  controls.minPolarAngle = Math.PI * 0.2;
  controls.maxPolarAngle = Math.PI * 0.85;

  // starfield
  buildStars();

  // planet
  const geo = new THREE.SphereGeometry(6, 64, 64);
  const mat = new THREE.MeshStandardMaterial({
    color: color,
    emissive: color,
    emissiveIntensity: 0.55,
    roughness: 0.4,
    metalness: 0.3
  });
  planet = new THREE.Mesh(geo, mat);
  scene.add(planet);

  // noise-style surface: layered transparent spheres with different alpha
  const detail = new THREE.Mesh(
    new THREE.SphereGeometry(6.04, 64, 64),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.07,
      roughness: 0.9,
      metalness: 0,
      wireframe: true
    })
  );
  planet.add(detail);

  // atmosphere glow (back-side shader)
  const atmoGeo = new THREE.SphereGeometry(7.2, 48, 48);
  const atmoMat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: color }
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
      varying vec3 vNormal;
      void main() {
        float fres = 1.0 - dot(vNormal, vec3(0.0, 0.0, 1.0));
        fres = pow(fres, 2.0);
        gl_FragColor = vec4(uColor, fres * 0.7);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.BackSide
  });
  atmo = new THREE.Mesh(atmoGeo, atmoMat);
  scene.add(atmo);

  // outer glow
  const haloGeo = new THREE.SphereGeometry(10, 32, 32);
  const haloMat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: color }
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
      varying vec3 vNormal;
      void main() {
        float fres = 1.0 - dot(vNormal, vec3(0.0, 0.0, 1.0));
        fres = pow(fres, 3.5);
        gl_FragColor = vec4(uColor, fres * 0.4);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.BackSide
  });
  const halo = new THREE.Mesh(haloGeo, haloMat);
  scene.add(halo);

  // ring
  const ringGeo = new THREE.RingGeometry(9.2, 12.5, 96);
  const ringMat = new THREE.MeshBasicMaterial({
    color: color, transparent: true, opacity: 0.35,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending
  });
  ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2.35;
  ring.rotation.z = 0.4;
  scene.add(ring);

  // thin inner ring
  const ring2Geo = new THREE.RingGeometry(8.5, 8.8, 96);
  const ring2Mat = new THREE.MeshBasicMaterial({
    color: 0xD4AF37, transparent: true, opacity: 0.3,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending
  });
  const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
  ring2.rotation.x = Math.PI / 2.35;
  ring2.rotation.z = 0.4;
  scene.add(ring2);

  // moons
  moon1 = new THREE.Mesh(
    new THREE.SphereGeometry(0.7, 24, 24),
    new THREE.MeshStandardMaterial({
      color: 0xe5e1d0, emissive: 0x333322, emissiveIntensity: 0.1,
      roughness: 0.7, metalness: 0.1
    })
  );
  scene.add(moon1);

  moon2 = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 24, 24),
    new THREE.MeshStandardMaterial({
      color: color, emissive: color, emissiveIntensity: 0.3,
      roughness: 0.6, metalness: 0.3
    })
  );
  scene.add(moon2);

  // composer (soft bloom)
  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  bloomPass = new UnrealBloomPass(
    new THREE.Vector2(w, h),
    0.85, 0.7, 0.1
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  window.addEventListener('resize', onResize);
  onResize();
}

function envScene() {
  const s = new THREE.Scene();
  const geo = new THREE.SphereGeometry(40, 12, 12);
  const mat = new THREE.MeshBasicMaterial({ color: 0x222240, side: THREE.BackSide });
  s.add(new THREE.Mesh(geo, mat));
  const l = new THREE.PointLight(0xD4AF37, 2, 40);
  s.add(l);
  return s;
}

function buildStars() {
  const count = 2000;
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const colors = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const r = 120 + Math.random() * 300;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
    sizes[i] = Math.random() * 1.4 + 0.3;
    const w = 0.85 + Math.random() * 0.15;
    if (Math.random() > 0.9) {
      colors[i * 3] = 0.83; colors[i * 3 + 1] = 0.68; colors[i * 3 + 2] = 0.22;
    } else {
      colors[i * 3] = w; colors[i * 3 + 1] = w; colors[i * 3 + 2] = w;
    }
  }
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPixel: { value: renderer.getPixelRatio() } },
    vertexShader: `
      attribute float size;
      varying vec3 vColor;
      uniform float uTime;
      uniform float uPixel;
      void main() {
        vColor = color;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        float tw = 0.7 + 0.3 * sin(uTime * 2.0 + position.x * 0.1);
        gl_PointSize = size * tw * 2.0 * uPixel * (150.0 / -mv.z);
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;
        float a = smoothstep(0.5, 0.0, d);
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

function onResize() {
  const w = window.innerWidth, h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  composer.setSize(w, h);
  bloomPass.setSize(w, h);
}

function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  if (planet) planet.rotation.y = t * 0.14;
  if (atmo) atmo.rotation.y = t * 0.1;
  if (ring) ring.rotation.z = t * 0.05;

  if (moon1) {
    moon1.position.set(
      Math.cos(t * 0.5) * 14,
      Math.sin(t * 0.3) * 2,
      Math.sin(t * 0.5) * 14
    );
    moon1.rotation.y = t * 0.2;
  }
  if (moon2) {
    moon2.position.set(
      Math.cos(t * 0.8 + 2) * 10,
      Math.sin(t * 0.6 + 1) * 3,
      Math.sin(t * 0.8 + 2) * 10
    );
    moon2.rotation.y = t * 0.3;
  }

  if (starField) {
    starField.material.uniforms.uTime.value = t;
    starField.rotation.y = t * 0.005;
  }

  controls.update();
  composer.render();
}

// warp-in effect
function warpIn() {
  const flash = document.getElementById('warp-in-flash');
  if (!flash) return;
  flash.style.setProperty('--warp-color', CLIENT.color);
  gsap.fromTo(flash,
    { opacity: 1 },
    { opacity: 0, duration: 1.3, ease: 'power2.out', onComplete: () => flash.remove() }
  );
  // camera pull-back from inside
  const startPos = new THREE.Vector3(0, 1, 12);
  const endPos = new THREE.Vector3(0, 4, 32);
  camera.position.copy(startPos);
  gsap.to(camera.position, {
    x: endPos.x, y: endPos.y, z: endPos.z,
    duration: 1.8, ease: 'power3.out'
  });
}

// warp-out on prev/next
function warpOut(targetUrl, targetColor) {
  const flash = document.createElement('div');
  flash.className = 'warp-flash';
  flash.style.setProperty('--warp-color', targetColor);
  flash.style.zIndex = 999;
  document.body.appendChild(flash);

  const startCam = camera.position.clone();
  const endCam = new THREE.Vector3(0, 1, 6);

  const obj = { t: 0 };
  gsap.to(obj, {
    t: 1,
    duration: 1.0,
    ease: 'power3.in',
    onUpdate: () => {
      camera.position.lerpVectors(startCam, endCam, obj.t);
      flash.style.opacity = obj.t;
      bloomPass.strength = 0.85 + obj.t * 1.8;
    },
    onComplete: () => {
      window.location.href = targetUrl;
    }
  });
}

// expose for planet-nav buttons
window.__warpOut = warpOut;

// return-to-galaxy warp
window.__warpToGalaxy = function() {
  const flash = document.createElement('div');
  flash.className = 'warp-flash';
  flash.style.setProperty('--warp-color', CLIENT.color);
  flash.style.zIndex = 999;
  document.body.appendChild(flash);

  const startCam = camera.position.clone();
  const endCam = new THREE.Vector3(0, 1, 3);

  const obj = { t: 0 };
  gsap.to(obj, {
    t: 1,
    duration: 1.1,
    ease: 'power3.in',
    onUpdate: () => {
      camera.position.lerpVectors(startCam, endCam, obj.t);
      flash.style.opacity = obj.t;
      bloomPass.strength = 0.85 + obj.t * 2;
    },
    onComplete: () => {
      sessionStorage.setItem('warp-return', '1');
      window.location.href = '../index.html';
    }
  });
};

if (CLIENT && canvasEl) {
  init();
  animate();
  warpIn();
}
