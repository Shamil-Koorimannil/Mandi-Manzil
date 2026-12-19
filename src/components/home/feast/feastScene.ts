import {
  ACESFilmicToneMapping, AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture,
  DirectionalLight, Group, InstancedBufferAttribute, InstancedBufferGeometry, LatheGeometry, MathUtils, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Points,
  Scene, ShaderMaterial, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, TextureLoader, Vector2, Vector3,
  WebGLRenderer, type Texture,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export interface FeastScene {
  render(progress: number, time: number, delta: number): void;
  setPointer(x: number, y: number): void;
  /** Finger lifted: the grains drift back into place. */
  releasePointer(): void;
  dispose(): void;
}

const RICE_RADIUS = 1.78;
const MOUND = .42;
const PHOTO = "/images/feast/mandi-top.webp";

const ramp = (v: number, from: number, to: number) => MathUtils.smoothstep(v, from, to);
const moundHeight = (r: number) => MOUND * (1 - (r / RICE_RADIUS) ** 2);

/** Small deterministic generator, so the scene looks the same on every visit. */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NOISE = /* glsl */ `
float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash2(i), hash2(i + vec2(1, 0)), f.x), mix(hash2(i + vec2(0, 1)), hash2(i + 1.), f.x), f.y);
}
/* Reveal spreads out from the centre with a ragged edge. Positive = revealed. */
float revealEdge(vec2 xz, float amount) {
  return amount * 1.45 - length(xz) / ${RICE_RADIUS.toFixed(2)} - noise2(xz * 5.) * .35;
}`;

function createGrains(count: number) {
  const rnd = random(7);
  const grain = new SphereGeometry(1, 7, 5);
  grain.rotateZ(Math.PI / 2);
  grain.scale(.066, .0145, .0145);

  const geometry = new InstancedBufferGeometry();
  geometry.index = grain.index;
  geometry.setAttribute("position", grain.attributes.position);
  geometry.setAttribute("normal", grain.attributes.normal);
  geometry.setAttribute("uv", grain.attributes.uv);
  const seeds = new Float32Array(count * 4);
  const targets = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    seeds.set([rnd(), rnd(), rnd(), rnd()], i * 4);
    const r = Math.sqrt(rnd()) * RICE_RADIUS * .99;
    const a = rnd() * Math.PI * 2;
    targets.set([Math.cos(a) * r, moundHeight(r) + (rnd() - .25) * .05, Math.sin(a) * r], i * 3);
  }
  geometry.setAttribute("aSeed", new InstancedBufferAttribute(seeds, 4));
  geometry.setAttribute("aTarget", new InstancedBufferAttribute(targets, 3));
  geometry.instanceCount = count;

  const uniforms = {
    uTime: { value: 0 }, uPour: { value: 0 }, uReveal: { value: 0 }, uEnter: { value: 0 },
    uPointer: { value: new Vector3(99, 99, 0) }, uDepth: { value: 9 }, uPush: { value: 0 },
  };
  const material = new MeshStandardMaterial({ color: 0xffffff, roughness: .52, envMapIntensity: .75 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>
attribute vec4 aSeed; attribute vec3 aTarget;
uniform float uTime, uPour, uReveal, uEnter, uDepth, uPush; uniform vec3 uPointer;
varying vec3 vTint;
${NOISE}
mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1,0,0, 0,c,s, 0,-s,c); }
mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c,0,-s, 0,1,0, s,0,c); }
mat3 rotZ(float a) { float c = cos(a), s = sin(a); return mat3(c,s,0, -s,c,0, 0,0,1); }`)
      .replace("#include <beginnormal_vertex>", `
/* Swarm: a wide tilted ring that leaves room for the headline. */
float ringR = 2.55 + 5. * pow(aSeed.y, 1.25);
float ringA = aSeed.x * 6.28318 + uTime * .34 / (ringR * .45) + (1. - uEnter) * 2.2;
vec3 swarm = vec3(cos(ringA) * ringR, (aSeed.z - .5) * (1.2 + aSeed.y * 5.) + sin(ringA * 3. + uTime * .5) * .25, sin(ringA) * ringR);
swarm = rotZ(-.32) * rotX(1.02) * swarm;
swarm *= mix(1.7, 1., uEnter);
vec3 away = swarm - uPointer; away.z *= .35;
swarm += normalize(away + .0001) * exp(-dot(away, away) * .9) * .85 * uPush;

/* Each grain leaves on its own beat, gathers above the tray, then drops. */
float start = aSeed.w * .58;
float k = clamp((uPour - start) / .42, 0., 1.);
float lift = 1. - pow(1. - min(1., k * 1.6), 3.);
float gather = smoothstep(.12, .72, k);
float fall = pow(smoothstep(.45, 1., k), 1.6);
vec3 grainPos = vec3(mix(swarm.xz, aTarget.xz, gather), 0.).xzy;
grainPos.xz = (rotY(sin(k * 3.14159) * 1.3) * vec3(grainPos.x, 0., grainPos.z)).xz;
grainPos.y = mix(mix(swarm.y, 2.1 + aSeed.z * 1.6, lift), aTarget.y, fall);

float loose = 1. - smoothstep(.75, 1., k);
float tumble = uTime * (.35 + aSeed.y) + aSeed.z * 20.;
mat3 grainRot = rotY(aSeed.x * 40. + tumble * .4 * loose) * rotZ(mix((aSeed.y - .5) * .5, tumble, loose)) * rotX(tumble * loose);

/* Most grains give way to the dish photo; a few stay so the surface keeps real depth. */
float stay = step(.9, aSeed.z) * step(1.35, length(aTarget.xz));
float shrink = mix(1. - smoothstep(-.12, .05, revealEdge(aTarget.xz, uReveal)), .8, stay * step(.6, uReveal));
/* Part of the rice only appears once the pour begins, so the opening stays airy. */
float present = mix(step(.45, fract(aSeed.y * 61.7)), 1., smoothstep(0., .25, k));
float grainScale = present * (.78 + aSeed.x * .5) * mix(1.25, 1., k) * shrink * smoothstep(aSeed.w * .5, aSeed.w * .5 + .5, uEnter);

vTint = mix(vec3(.86, .66, .4), vec3(.95, .83, .62), fract(aSeed.x * 91.7));
vTint = mix(vTint, vec3(.95, .42, .05), step(.9, fract(aSeed.x * 37.3)));
float far = -(modelViewMatrix * vec4(grainPos, 1.)).z;
vTint *= mix(1., .12, smoothstep(uDepth - .5, uDepth + 4.5, far) * (1. - fall));
/* Cheap occlusion: lower grains in the heap sit in shade. */
vTint *= mix(1., .5 + .5 * fract(aSeed.w * 53.1), fall);
vec3 objectNormal = grainRot * normalize(normal);`)
      .replace("#include <begin_vertex>", "vec3 transformed = grainRot * position * grainScale + grainPos;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vTint;")
      .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb *= vTint;");
  };
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  return { mesh, uniforms, geometry, count };
}

/** Domed disc used for the rice bed and, slightly above it, the dish photo. */
function createDome(lift: number) {
  const rings = 24, around = 96;
  const pos: number[] = [], uv: number[] = [], index: number[] = [];
  for (let i = 0; i <= rings; i++) {
    const r = (i / rings) * RICE_RADIUS;
    for (let j = 0; j <= around; j++) {
      const a = (j / around) * Math.PI * 2;
      const x = Math.cos(a), z = Math.sin(a);
      pos.push(x * r, moundHeight(r) + lift, z * r);
      uv.push(.5 + x * (i / rings) * .485, .5 - z * (i / rings) * .485);
      if (i < rings && j < around) {
        const c = i * (around + 1) + j, d = c + around + 1;
        index.push(c, c + 1, d, d, c + 1, d + 1);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

function createTray() {
  const profile = [
    [0, -.16], [1.5, -.16], [1.74, -.13], [1.83, -.03], [1.87, .09], [1.93, .13], [2.02, .13],
    [2.12, .17], [2.24, .2], [2.34, .18], [2.38, .13], [2.35, .1], [2.2, .1], [1.95, .03], [1.8, -.2], [0, -.22],
  ].map(([x, y]) => new Vector2(x, y));
  const geometry = new LatheGeometry(profile, 288);
  const pos = geometry.attributes.position;
  // Hammered flutes around the rim.
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), r = Math.hypot(x, z);
    const onRim = MathUtils.smoothstep(r, 2.02, 2.14) * (1 - MathUtils.smoothstep(r, 2.3, 2.38));
    pos.setY(i, pos.getY(i) + Math.sin(Math.atan2(z, x) * 72) * .022 * onRim);
  }
  geometry.computeVertexNormals();
  return new Mesh(geometry, new MeshStandardMaterial({ color: 0xc8954a, metalness: 1, roughness: .27, side: 2 }));
}

function createGlow() {
  const el = document.createElement("canvas");
  el.width = el.height = 128;
  const ctx = el.getContext("2d")!;
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(.45, "rgba(255,255,255,.35)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  return new CanvasTexture(el);
}

function createEmbers(count: number) {
  const rnd = random(21);
  const seeds = new Float32Array(count * 3).map(() => rnd());
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(seeds, 3));
  const material = new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPixel: { value: 1 } },
    vertexShader: /* glsl */ `uniform float uTime, uPixel; varying float vA;
void main() {
  float y = fract(position.y + uTime * (.015 + position.x * .03));
  vec3 p = vec3((position.x - .5) * 13. + sin(uTime * .4 + position.z * 30.) * .4, y * 9. - 4., (position.z - .5) * 9.);
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  vA = sin(y * 3.14159) * (.5 + .5 * sin(uTime * 2. + position.x * 60.));
  gl_PointSize = (10. + position.z * 22.) * uPixel / -mv.z;
  gl_Position = projectionMatrix * mv;
}`,
    fragmentShader: /* glsl */ `varying float vA;
void main() { float d = length(gl_PointCoord - .5); gl_FragColor = vec4(1., .72, .28, smoothstep(.5, 0., d) * vA * .8); }`,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  return { points, uniforms: material.uniforms };
}

export async function createFeastScene(canvas: HTMLCanvasElement): Promise<FeastScene> {
  const small = window.innerWidth <= 760;
  const renderer = new WebGLRenderer({
    canvas, alpha: true, antialias: !small && window.devicePixelRatio < 2, powerPreference: "high-performance",
  });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, .1, 60);
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, .04);
  scene.environment = environment.texture;
  scene.environmentIntensity = .55;
  room.dispose();
  pmrem.dispose();

  const key = new DirectionalLight(0xffe2b0, 2.1);
  key.position.set(4, 7, 4);
  const rim = new DirectionalLight(0x8fd6c4, 1.1);
  rim.position.set(-6, 2, -5);
  scene.add(key, rim);

  const grains = createGrains(small ? 4200 : 15000);
  scene.add(grains.mesh);
  const embers = createEmbers(small ? 36 : 110);
  scene.add(embers.points);

  // Tray, rice bed and photo move together.
  const table = new Group();
  const glow = createGlow();
  const shadow = new Mesh(
    new PlaneGeometry(8.4, 8.4),
    new MeshBasicMaterial({ map: glow, color: 0x030b09, transparent: true, opacity: .8, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -.3;
  const tray = createTray();
  const bed = new Mesh(createDome(-.035), new MeshStandardMaterial({ color: 0xb98d52, roughness: .95, envMapIntensity: .4 }));

  const revealUniform = { value: 0 };
  const photoMaterial = new MeshStandardMaterial({ color: 0xd2d2d2, roughness: .7, envMapIntensity: .45 });
  photoMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.uReveal = revealUniform;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vDisc;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvDisc = position.xz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform float uReveal; varying vec2 vDisc;\n${NOISE}`)
      .replace("#include <color_fragment>", `#include <color_fragment>
float edge = revealEdge(vDisc, uReveal);
if (edge < 0.) discard;`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
totalEmissiveRadiance += vec3(1., .5, .1) * (1. - smoothstep(0., .07, edge)) * 1.6;`);
  };
  const photo = new Mesh(createDome(.03), photoMaterial);
  photo.visible = false;
  table.add(shadow, tray, bed, photo);
  scene.add(table);

  const steam = Array.from({ length: small ? 4 : 7 }, (_, i) => {
    const sprite = new Sprite(new SpriteMaterial({ map: glow, color: 0xfff1d8, transparent: true, opacity: 0, depthWrite: false }));
    sprite.userData.offset = i / (small ? 4 : 7);
    scene.add(sprite);
    return sprite;
  });

  let photoTexture: Texture | null = null;
  let photoReady = 0;
  let disposed = false;
  new TextureLoader().load(PHOTO, (texture) => {
    if (disposed) { texture.dispose(); return; }
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    photoTexture = texture;
    photoMaterial.map = texture;
    photoMaterial.needsUpdate = true;
    renderer.initTexture(texture);
  });

  // Resolution adapts: start sharp, step down if the device cannot hold the frame rate.
  // Phones: high-density screens are already sharp at 1.3x, and fill rate is the main cost.
  let ratio = Math.min(window.devicePixelRatio, small ? 1.3 : 1.75);
  const minRatio = small ? 1 : .8;
  let width = 0, height = 0;
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || (w === width && h === height)) return;
    width = w;
    height = h;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    embers.uniforms.uPixel.value = ratio;
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  const pointer = new Vector2(), eased = new Vector2(), ray = new Vector3(), look = new Vector3();
  let pointerSeen = false, pushTarget = 0, enter = 0, frames = 0, spent = 0;

  const adapt = (delta: number) => {
    frames++;
    spent += delta;
    if (frames < 45) return;
    const average = spent / frames;
    frames = spent = 0;
    if (average < 1 / 42) return;
    if (ratio > minRatio) {
      ratio = Math.max(minRatio, ratio * .8);
      width = 0;
      resize();
    } else if (grains.geometry.instanceCount > grains.count * .4) {
      grains.geometry.instanceCount = Math.floor(grains.geometry.instanceCount * .75);
    }
  };

  const render = (p: number, time: number, delta: number) => {
    if (disposed) return;
    adapt(delta);
    enter = Math.min(1, enter + delta / 2.2);
    photoReady = photoTexture ? Math.min(1, photoReady + delta * 1.5) : 0;
    eased.lerp(pointer, 1 - Math.exp(-delta * 5));

    const pour = MathUtils.clamp((p - .1) / .46, 0, 1);
    const reveal = ramp(p, .58, .78) * photoReady;
    const arrive = ramp(p, .08, .3);
    const top = ramp(p, .5, .8);
    const aspect = camera.aspect;
    const wide = width > 760;
    // Pull back on narrow screens so the whole tray fits.
    const fit = wide ? Math.max(1, 1.45 / aspect) : Math.max(1, .84 / aspect);

    const distance = MathUtils.lerp(MathUtils.lerp(8.8, 8.6, arrive), 9.6, top);
    const pitch = MathUtils.lerp(MathUtils.lerp(.05, .5, arrive), 1.36, top) + eased.y * -.05;
    const yaw = eased.x * .16 + (1 - arrive) * Math.sin(time * .15) * .06;
    const d = distance * fit;
    look.set(0, MathUtils.lerp(0, .45, arrive) * (1 - top), 0);
    camera.position.set(Math.sin(yaw) * Math.cos(pitch) * d, Math.sin(pitch) * d + look.y, Math.cos(yaw) * Math.cos(pitch) * d);
    camera.lookAt(look);
    // Slide the tray off-centre to make room for the copy.
    camera.setViewOffset(width, height, wide ? -width * .17 * arrive : 0, (wide ? -.035 : -.1) * height * arrive, width, height);
    camera.updateMatrixWorld();

    table.position.y = (1 - arrive) * -6;
    table.visible = arrive > .001;
    table.rotation.y = -.6 * (1 - top);
    bed.visible = pour > .35;
    bed.scale.set(1, MathUtils.clamp((pour - .35) / .6, .01, 1), 1);
    photo.visible = reveal > .001;

    if (pointerSeen && pour < 1) {
      ray.set(eased.x, eased.y, .5).unproject(camera).sub(camera.position).normalize();
      const t = -camera.position.z / ray.z;
      grains.uniforms.uPointer.value.copy(camera.position).addScaledVector(ray, t);
    }
    // Ease the push in and out, so a lifted finger lets the grains settle back softly.
    const push = grains.uniforms.uPush;
    push.value += (pushTarget - push.value) * (1 - Math.exp(-delta * 6));
    grains.uniforms.uTime.value = time;
    grains.uniforms.uEnter.value = 1 - (1 - enter) ** 3;
    grains.uniforms.uPour.value = pour;
    grains.uniforms.uReveal.value = reveal;
    grains.uniforms.uDepth.value = d;
    revealUniform.value = reveal;
    embers.uniforms.uTime.value = time;

    const steamy = ramp(p, .5, .64);
    for (const sprite of steam) {
      const life = (time * .11 + sprite.userData.offset) % 1;
      const s = sprite.userData.offset * 40;
      sprite.position.set(Math.sin(s) * .9 + Math.sin(time * .5 + s) * .2, .5 + life * 2.4, Math.cos(s) * .7);
      sprite.scale.setScalar(.8 + life * 2.2);
      sprite.material.opacity = Math.sin(life * Math.PI) * .13 * steamy;
      sprite.visible = steamy > 0;
    }
    renderer.render(scene, camera);
  };

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    observer.disconnect();
    scene.traverse((object) => {
      if (object instanceof Mesh || object instanceof Points) {
        object.geometry.dispose();
        (object.material as MeshStandardMaterial).dispose();
      } else if (object instanceof Sprite) object.material.dispose();
    });
    photoTexture?.dispose();
    glow.dispose();
    environment.dispose();
    renderer.dispose();
  };

  // Compile every shader up front (without blocking) so the first scroll does not hitch.
  try {
    photo.visible = true;
    await renderer.compileAsync(scene, camera);
  } catch (error) {
    dispose();
    throw error;
  }

  return {
    render,
    setPointer: (x, y) => { pointer.set(x, y); if (!pointerSeen || pushTarget === 0) eased.copy(pointer); pointerSeen = true; pushTarget = 1; },
    releasePointer: () => { pushTarget = 0; },
    dispose,
  };
}
