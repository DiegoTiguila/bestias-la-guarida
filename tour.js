import * as THREE from './vendor/three.module.min.js';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const status = document.querySelector('#scene-status');
const canvas = document.querySelector('#fort');
const music = document.querySelector('#music');
const musicToggle = document.querySelector('#music-toggle');
const explore = document.querySelector('.cover-action');
const {gsap, ScrollTrigger} = window;
const core = explore.querySelector('.cover-core');
const rings = explore.querySelectorAll('.cover-ring');
const coverMotion = gsap.matchMedia();
coverMotion.add('(prefers-reduced-motion: no-preference)', () => {
  const ripple = gsap.fromTo(rings, {scale: 1, opacity: .56}, {
    scale: 2.1, opacity: 0, duration: 1.45, stagger: .38, repeat: -1, repeatDelay: .5,
    ease: 'power2.out',
  });
  const hover = () => gsap.to(core, {scale: 1.13, duration: .28, overwrite: 'auto'});
  const leave = () => gsap.to(core, {scale: 1, duration: .28, overwrite: 'auto'});
  const press = () => {
    ripple.restart();
    gsap.fromTo(core, {scale: .83}, {scale: 1, duration: .48, ease: 'back.out(2)', overwrite: 'auto'});
  };
  explore.addEventListener('pointerenter', hover);
  explore.addEventListener('pointerleave', leave);
  explore.addEventListener('click', press);
  return () => {
    explore.removeEventListener('pointerenter', hover);
    explore.removeEventListener('pointerleave', leave);
    explore.removeEventListener('click', press);
  };
});
const chapters = [...document.querySelectorAll('.cover, #recorrido > .stop')];
const entrance = document.querySelector('#puerta');
let navigationReadyAt = 0;

function goToChapter(chapter, {push = false} = {}) {
  const hash = '#' + chapter.id;
  if (push) history.pushState(null, '', hash);
  else history.replaceState(null, '', hash);
  navigationReadyAt = performance.now() + (chapter === entrance ? 950 : 600);
  chapter.scrollIntoView({behavior: reduceMotion.matches ? 'instant' : 'smooth'});
}

explore.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  entrance.focus({preventScroll: true});
  goToChapter(entrance, {push: true});
});
document.addEventListener('keydown', event => {
  const step = {ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1}[event.key];
  if (!step || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey ||
      event.shiftKey || event.target.closest?.('input, textarea, select, [contenteditable], audio')) return;
  event.preventDefault();
  if (event.repeat || performance.now() < navigationReadyAt) return;
  const current = Math.max(0, chapters.findLastIndex(chapter => chapter.getBoundingClientRect().top <= 2));
  const next = chapters[current + step];
  if (next) goToChapter(next);
});
music.volume = .32;
music.addEventListener('playing', () => {
  musicToggle.textContent = 'Pausar música';
});
music.addEventListener('pause', () => {
  musicToggle.textContent = 'Activar música';
});
musicToggle.addEventListener('click', async () => {
  if (music.paused) {
    try {
      await music.play();
    } catch {
      musicToggle.textContent = 'Reintentar música';
    }
  } else {
    music.pause();
  }
});

// Each section arrives on a framed subject, then drifts before the next transition.
const shots = [
  { id: 'puerta', eye: [.46, 1.27, 4.95], target: [.46, 1.12, -.52], drift: [.20, -.14, -2.60], fov: 49 },
  { id: 'mirar', eye: [.83, 1.00, .99], target: [.18, 1.47, -.09], drift: [-.16, .13, -.23], fov: 36 },
  { id: 'exploradores', eye: [.89, 1.05, 1.28], target: [.04, .81, -.76], drift: [-.13, .03, -.27], fov: 52 },
  { id: 'universo', eye: [.86, 1.02, .55], target: [-.08, .86, -.72], drift: [-.14, .1, -.18], fov: 52 },
  { id: 'puertas', eye: [.91, .48, .36], target: [1.04, .24, -.25], drift: [.09, -.05, -.24], fov: 40 },
  { id: 'transmedia', eye: [.88, 1.16, .48], target: [-.13, .88, -.88], drift: [-.12, .12, -.19], fov: 51 },
  { id: 'medios', eye: [.93, .84, -.62], target: [.29, .32, -1.27], drift: [-.15, .12, .08], fov: 53 },
  { id: 'ficcion', eye: [.51, 1.04, -.36], target: [-.60, 1.02, -1.58], drift: [-.17, .07, -.11], fov: 34 },
  { id: 'identidad', eye: [.66, 1.40, .51], target: [-.47, .60, -.06], drift: [-.14, .13, -.16], fov: 44 },
  { id: 'sistema-visual', eye: [.51, 1.04, -.36], target: [-.60, 1.02, -1.58], drift: [-.17, .07, -.11], fov: 41 },
  { id: 'marca', eye: [.62, 1.04, .10], target: [.26, 1.48, .02], drift: [.13, .04, .04], fov: 42 },
  { id: 'bienvenida', eye: [.67, 1.15, 2.25], target: [.18, .89, -.44], drift: [-.11, -.03, -.29], fov: 52 },
];

// Keep the house and its door together along the back wall.
const boxOffsets = {
  Puerta: [-.57, -.02, -1.34],
  'Caja 1': [1.32, -.04, -.61],
  'Caja 2': [.41, -.03, -1.37],
  'Caja 3': [-.57, -.03, -1.34],
  'Caja 4': [-1.49, -.02, -1.33],
  tubo: [-1.01, -.03, -1.30],
};
const lanterns = [[.27, 1.52, .01], [-.79, 1.49, -1.17], [.95, 1.44, -.88]];

function addLanterns(scene, model) {
  lanterns.forEach(position => {
    const lantern = model.clone();
    lantern.position.fromArray(position);
    lantern.scale.setScalar(.83);
    const bulb = new THREE.PointLight(0xff8753, .88, 2.4, 2);
    bulb.position.y = -.11;
    lantern.add(bulb);
    scene.add(lantern);
  });
}

// Positions are relative to the center of the tabletop.
const sketches = [
  { file: 'portada', x: -.29, z: -.16, size: .28, angle: .42 },
  { file: 'objetos', x: -.29, z: .17, size: .30, angle: .85 },
  { file: 'lobo', x: -.06, z: -.28, size: .26, angle: .58 },
  { file: 'tipografia', x: .19, z: -.20, size: .28, angle: 1.03 },
  { file: 'walkie', x: .25, z: .07, size: .29, angle: .62 },
  { file: 'objetos-2', x: .04, z: .27, size: .30, angle: .94 },
];

async function addSketches(table, textures, renderer) {
  await Promise.all(sketches.map(async ({file, x, z, size, angle}, index) => {
    const image = await textures.loadAsync('./assets/hojas/' + file + '.png');
    const print = document.createElement('canvas');
    const margin = 28;
    print.width = image.image.width + margin * 2;
    print.height = image.image.height + margin * 2;
    const ink = print.getContext('2d');
    ink.fillStyle = '#f2e7d0';
    ink.fillRect(0, 0, print.width, print.height);
    ink.globalCompositeOperation = 'multiply';
    ink.drawImage(image.image, margin, margin);
    image.dispose();
    const map = new THREE.CanvasTexture(print);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const scale = size / Math.max(print.width, print.height);
    const geometry = new THREE.PlaneGeometry(print.width * scale, print.height * scale, 12, 12);
    geometry.rotateX(-Math.PI / 2);
    const positions = geometry.attributes.position;
    const uv = geometry.attributes.uv;
    for (let i = 0; i < positions.count; i++) {
      const corner = Math.pow(uv.getX(i) * uv.getY(i), 5);
      positions.setY(i, corner * .009);
    }
    geometry.computeVertexNormals();
    const sheet = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
      map, roughness: .94, side: THREE.DoubleSide,
    }));
    sheet.position.set(x, .600 + index * .0008, z);
    sheet.rotation.y = angle;
    table.add(sheet);
  }));
}

function meshGeometry(bytes, count, vertices) {
  const data = new THREE.InterleavedBuffer(new Float32Array(bytes, 0, count * 8), 8);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.InterleavedBufferAttribute(data, 3, 0));
  geometry.setAttribute('normal', new THREE.InterleavedBufferAttribute(data, 3, 3));
  geometry.setAttribute('uv', new THREE.InterleavedBufferAttribute(data, 2, 6));
  geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(bytes, count * 32, vertices), 1));
  return geometry;
}

async function renderCoverBox() {
  const textures = new THREE.TextureLoader();
  const models = await readAsset('models.json').then(response => response.json());
  const {path, count, vertices} = models.cajas.find(part => part.name === 'Caja 4');
  const [bytes, map] = await Promise.all([
    readAsset(path).then(response => response.arrayBuffer()),
    textures.loadAsync('./assets/Caja-4-color.jpg'),
  ]);
  map.colorSpace = THREE.SRGBColorSpace;
  const geometry = meshGeometry(bytes, count, vertices);
  geometry.center();
  const material = new THREE.MeshStandardMaterial({map, roughness: .93, side: THREE.DoubleSide});
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(geometry, material));
  scene.add(new THREE.HemisphereLight(0xfff8ed, 0x9a7b69, 2.35));
  const light = new THREE.DirectionalLight(0xfff1dd, 2.2);
  light.position.set(-2, 4, 3);
  scene.add(light);
  const camera = new THREE.PerspectiveCamera(29, 1, .01, 8);
  camera.position.set(.25, .21, 1.03);
  camera.lookAt(0, 0, 0);
  const renderer = new THREE.WebGLRenderer({alpha: true, antialias: true});
  renderer.setSize(420, 420);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.render(scene, camera);
  const image = explore.querySelector('.cover-box');
  image.src = renderer.domElement.toDataURL('image/png');
  image.hidden = false;
  explore.querySelector('.cover-box-fallback').hidden = true;
  geometry.dispose();
  material.dispose();
  map.dispose();
  renderer.dispose();
  renderer.forceContextLoss();
}

async function loadScene() {
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true});
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(47, 1, .025, 36);
  const target = new THREE.Vector3();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .96;
  scene.background = new THREE.Color(0x0a0817);
  scene.fog = new THREE.FogExp2(0x0a0817, .10);

  scene.add(new THREE.HemisphereLight(0x817aff, 0x43263e, .67));
  const blueFill = new THREE.DirectionalLight(0x555cff, .53);
  blueFill.position.set(1, 2, 3);
  scene.add(blueFill);
  const canopy = new THREE.PointLight(0xf42775, 1.25, 2.8, 2);
  canopy.position.set(-.34, 1.48, -.73);
  const edge = new THREE.PointLight(0x486bff, .95, 2.8, 2);
  edge.position.set(.93, 1.03, -.18);
  const boxFill = new THREE.PointLight(0xffbe92, .16, 1.2, 2);
  boxFill.position.set(1.04, .54, .18);
  scene.add(canopy, edge, boxFill);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), new THREE.MeshStandardMaterial({color:0x171321}));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -.012;
  scene.add(ground);

  const textures = new THREE.TextureLoader();
  const manifest = await readAsset('models.json').then(response => response.json());
  const placements = {
    fort: [0, 0, 0],
    cajas: [0, 0, 0],
    mesa: [-.22, 0, -.29],
    lamp: [0, 0, 0],
  };
  await Promise.all(Object.entries(manifest).map(async ([key, parts]) => {
    const object = new THREE.Group();
    object.position.fromArray(placements[key]);
    if (key === 'fort') object.scale.set(1.35, 1.24, 1.4);
    await Promise.all(parts.map(async ({name, path, count, vertices}, index) => {
      const materialName = key === 'fort' ? 'fort-' + index : name.replaceAll(' ', '-');
      const [bytes, color, normal, roughness] = await Promise.all([
        readAsset(path).then(response => response.arrayBuffer()),
        textures.loadAsync('./assets/' + materialName + '-color.jpg'),
        key === 'fort' ? null : textures.loadAsync('./assets/' + materialName + '-normal.png'),
        textures.loadAsync('./assets/' + materialName + '-rough.png'),
      ]);
      color.colorSpace = THREE.SRGBColorSpace;
      for (const map of [color, normal, roughness].filter(Boolean)) {
        map.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy());
      }
      const geometry = meshGeometry(bytes, count, vertices);
      const material = new THREE.MeshStandardMaterial({
        map: color, normalMap: normal, roughnessMap: roughness, side: THREE.DoubleSide,
      });
      if (normal) material.normalScale.setScalar(.48);
      if (name === 'Luz') {
        material.emissive.setHex(0xffc16f);
        material.emissiveIntensity = 2.4;
      }
      if (name === 'Lamp') {
        material.emissiveMap = color;
        material.emissive.setHex(0xff6837);
        material.emissiveIntensity = 2.7;
      }
      const mesh = new THREE.Mesh(geometry, material);
      if (key === 'cajas') mesh.position.fromArray(boxOffsets[name]);
      object.add(mesh);
    }));
    if (key === 'mesa') await addSketches(object, textures, renderer);
    if (key === 'lamp') addLanterns(scene, object);
    else scene.add(object);
  }));

  const destinations = shots.map(({id, eye, target, drift, fov}) => ({
    section: document.getElementById(id),
    eye: new THREE.Vector3(...eye),
    target: new THREE.Vector3(...target),
    drift: new THREE.Vector3(...drift),
    fov,
  }));
  let stops = [];
  const playhead = {progress: 0};
  const scrubSeconds = .72;
  let scrollRange = 0;
  let scrollStart = 0;
  let mobile;

  function draw(scroll) {
    const first = Math.max(0, stops.findLastIndex(start => scroll >= start));
    const last = Math.min(first + 1, shots.length - 1);
    const start = stops[first];
    const end = stops[first + 1];
    const progress = THREE.MathUtils.clamp((scroll - start) / Math.max(1, end - start), 0, 1);
    const from = destinations[first];
    const to = destinations[last];
    const drift = THREE.MathUtils.smootherstep(progress, .04, first === last ? 1 : .68);
    const blend = reduceMotion.matches || first === last ? 0 : THREE.MathUtils.smootherstep(progress, first === 0 ? .68 : .48, 1);

    camera.position.copy(from.eye);
    if (!reduceMotion.matches) camera.position.addScaledVector(from.drift, drift);
    camera.position.lerp(to.eye, blend);
    target.lerpVectors(from.target, to.target, blend);
    const fromOffset = first === 0 ? (reduceMotion.matches ? 0 : drift) : 1 - 2 * (first % 2);
    const toOffset = 1 - 2 * (last % 2);
    const framingOffset = THREE.MathUtils.lerp(fromOffset, toOffset, blend);
    const offset = mobile ? 0 : -canvas.clientWidth * .19 * framingOffset;
    camera.view.offsetX = offset;
    camera.fov = THREE.MathUtils.lerp(from.fov, to.fov, blend) + (mobile ? 14 : 0);
    camera.updateProjectionMatrix();
    camera.lookAt(target);
    renderer.render(scene, camera);
  }

  function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    mobile = width <= 680;
    renderer.setSize(width, height, false);
    camera.setViewOffset(width, height, mobile ? 0 : -width * .17, mobile ? height * .17 : 0, width, height);
  }

  resize();
  gsap.registerPlugin(ScrollTrigger);
  if (!reduceMotion.matches) {
    for (const number of document.querySelectorAll('.chapter-number')) {
      gsap.to(number, {
        '--number-framing': 1,
        ease: 'none',
        scrollTrigger: {trigger: number.parentElement, start: 'top 28%', end: 'top top', scrub: true},
      });
    }
  }
  const cameraMotion = gsap.to(playhead, {
    progress: 1,
    ease: 'none',
    paused: true,
    onUpdate() {
      if (!reduceMotion.matches && stops.length) {
        draw(scrollStart + playhead.progress * scrollRange);
      }
    },
  });
  const tour = ScrollTrigger.create({
    trigger: '#recorrido',
    start: 'top top',
    end: 'bottom bottom',
    animation: cameraMotion,
    scrub: reduceMotion.matches ? true : scrubSeconds,
    onRefresh(self) {
      resize();
      scrollStart = self.start;
      scrollRange = self.end - self.start;
      const scroll = self.scroll();
      stops = destinations.map(({section}) => scroll + section.getBoundingClientRect().top);
      stops.push(self.end);
      document.documentElement.classList.toggle('has-scrolled', scroll - scrollStart > 55);
      draw(scroll);
    },
    onUpdate(self) {
      document.documentElement.classList.toggle('has-scrolled', self.scroll() - scrollStart > 55);
      if (reduceMotion.matches) draw(self.scroll());
    },
  });
  reduceMotion.addEventListener('change', () => {
    tour.scrubDuration(reduceMotion.matches ? 0 : scrubSeconds);
    cameraMotion.totalProgress(tour.progress);
    draw(tour.scroll());
  });
  document.documentElement.classList.add('ready');
  status.textContent = '';
}

async function readAsset(file) {
  const response = await fetch('./assets/' + file);
  if (!response.ok) throw new Error('No se pudo cargar ' + file);
  return response;
}
renderCoverBox().catch(error => console.warn('No se pudo dibujar la caja de portada.', error));
loadScene().catch(error => {
  status.dataset.error = '';
  status.textContent = 'La vista 3D no está disponible.';
  console.error(error);
});
