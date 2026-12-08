import {
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  EquirectangularReflectionMapping,
  Group,
  HemisphereLight,
  Material,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  OrthographicCamera,
  QuadraticBezierCurve3,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { makeEngravedCrate } from "./engravedCrate";

const CLOTH_GORES = 10;
const TAU = Math.PI * 2;
const HEM = Math.PI / 2;

function texture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not create parachute textures.");
  draw(ctx);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  return map;
}

function fabricTexture() {
  const width = 640;
  const height = 128;
  return texture(width, height, (ctx) => {
    const goreWidth = width / CLOTH_GORES;
    for (let i = 0; i < CLOTH_GORES; i++) {
      const lightPanel = i % 2 === 0;
      const x = i * goreWidth;
      const shading = ctx.createLinearGradient(x, 0, x + goreWidth, 0);
      shading.addColorStop(0, lightPanel ? "#ababab" : "#909090");
      shading.addColorStop(0.55, lightPanel ? "#cecece" : "#b5b5b5");
      shading.addColorStop(1, lightPanel ? "#b9b9b9" : "#9f9f9f");
      ctx.fillStyle = shading;
      ctx.fillRect(x, 0, goreWidth, height);
      ctx.fillStyle = "#35353559";
      ctx.fillRect(x, 0, 2, height);
      ctx.fillStyle = "#ffffff2b";
      ctx.fillRect(x + 2, 0, 1, height);
    }
    ctx.fillStyle = "#777777";
    ctx.fillRect(0, height - 4, width, 4);
  });
}

function chromeEnvironment() {
  const width = 512;
  const height = 256;
  const map = texture(width, height, (ctx) => {
    // Reflected studio lights give the flat faces and rounded edges distinct highlights.
    const bands = ctx.createLinearGradient(0, 0, 0, height);
    bands.addColorStop(0, "#adb9c6");
    bands.addColorStop(0.31, "#e5edf5");
    bands.addColorStop(0.44, "#fafcff");
    bands.addColorStop(0.49, "#a9b5c5");
    bands.addColorStop(0.52, "#272d36");
    bands.addColorStop(0.65, "#525d6d");
    bands.addColorStop(0.8, "#c8d3df");
    bands.addColorStop(1, "#485361");
    ctx.fillStyle = bands;
    ctx.fillRect(0, 0, width, height);

    const strip = ctx.createLinearGradient(100, 0, 230, 0);
    strip.addColorStop(0, "#ffffff00");
    strip.addColorStop(0.2, "#ffffff");
    strip.addColorStop(0.65, "#ffffff");
    strip.addColorStop(1, "#ffffff00");
    ctx.fillStyle = strip;
    ctx.fillRect(100, 62, 130, 116);
  });
  map.mapping = EquirectangularReflectionMapping;
  return map;
}

function crateMarkTexture(emissive = false) {
  const size = 384;
  return texture(size, size, (ctx) => {
    ctx.fillStyle = emissive ? "#000000" : "#ffffff";
    ctx.fillRect(0, 0, size, size);
    ctx.font = "800 254px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = 9;
    ctx.strokeStyle = emissive ? "#000000" : "#28313b";
    ctx.strokeText("?", size / 2, size * 0.56);
    ctx.fillStyle = "#ebff9e";
    ctx.fillText("?", size / 2, size * 0.56);
  });
}

function canopyPoint(azimuth: number, polar: number) {
  const radius = Math.sin(polar);
  const seam = (1 - Math.cos(azimuth * CLOTH_GORES)) / 2;
  const inflation = 1 + 0.034 * seam * radius;
  return new Vector3(
    -1.5 * Math.cos(azimuth) * radius * inflation,
    0.62 + 0.78 * Math.cos(polar) + 0.048 * seam * radius ** 5,
    0.99 * Math.sin(azimuth) * radius * inflation,
  );
}

function makeCanopy() {
  const geometry = new SphereGeometry(1, 60, 18, 0, TAU, 0, HEM);
  const vertices = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let index = 0; index < vertices.count; index++) {
    // SphereGeometry offsets pole UVs by half a segment. All pole vertices meet at the crown.
    const polar = (1 - uv.getY(index)) * HEM;
    const point = canopyPoint(uv.getX(index) * TAU, polar);
    vertices.setXYZ(index, point.x, point.y, point.z);
  }
  geometry.computeVertexNormals();
  // Blend normals on the duplicated UV seam so the cloth lights continuously.
  const normals = geometry.attributes.normal;
  const average = new Vector3();
  for (let row = 1; row <= 18; row++) {
    const first = row * 61;
    const last = first + 60;
    average.fromBufferAttribute(normals, first).add(new Vector3().fromBufferAttribute(normals, last)).normalize();
    normals.setXYZ(first, average.x, average.y, average.z);
    normals.setXYZ(last, average.x, average.y, average.z);
  }
  for (let index = 0; index <= 60; index++) normals.setXYZ(index, 0, 1, 0);
  return geometry;
}

function makeSuspension() {
  const lines = Array.from({ length: CLOTH_GORES }, (_, index) => {
    const angle = TAU * index / CLOTH_GORES;
    const start = canopyPoint(angle, HEM);
    const end = new Vector3(-0.15 * Math.cos(angle), -0.5, 0.15 * Math.sin(angle));
    const middle = start.clone().lerp(end, 0.5);
    middle.y -= 0.022;
    return new TubeGeometry(new QuadraticBezierCurve3(start, middle, end), 6, 0.009, 4, false);
  });
  const geometry = mergeGeometries(lines);
  lines.forEach((line) => line.dispose());
  return geometry;
}

export function mountChromeCrate(
  canvas: HTMLCanvasElement,
  reducedMotion: boolean,
  onContextLost: () => void,
  standalone: boolean,
  getTurn: () => number,
) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 20);
  camera.position.set(standalone ? 0 : 1.7, standalone ? 0 : 0.85, 6);
  camera.lookAt(0, standalone ? 0 : -0.1, 0);

  const mainLight = new DirectionalLight(0xffffff, 2.2);
  mainLight.position.set(-3, 5, 4);
  scene.add(mainLight, new HemisphereLight(0xffffff, 0x7d7d7d, 1.55));

  const reflections = chromeEnvironment();
  const textures = [reflections];
  const assembly = new Group();
  const chrome = new MeshStandardMaterial({
    envMap: reflections,
    envMapIntensity: standalone ? 1.12 : 1,
    metalness: 1,
    roughness: 0.15,
  });

  if (standalone) {
    assembly.add(makeEngravedCrate(chrome));
  } else {
    const fabric = fabricTexture();
    const crateMark = crateMarkTexture();
    const crateMarkEmission = crateMarkTexture(true);
    textures.push(fabric, crateMark, crateMarkEmission);
    const markedChrome = chrome.clone();
    markedChrome.map = crateMark;
    markedChrome.emissive.set(0xffffff);
    markedChrome.emissiveMap = crateMarkEmission;
    markedChrome.emissiveIntensity = 0.32;
    const crate = new Mesh(new RoundedBoxGeometry(1.03, 1.03, 1.03, 2, 0.035), [
      chrome, chrome, chrome, chrome, markedChrome, markedChrome,
    ]);
    crate.position.y = -1.01;
    crate.rotation.y = -0.24;
    const canopy = new Mesh(makeCanopy(), new MeshStandardMaterial({ map: fabric, roughness: 0.87, side: DoubleSide }));
    const lines = new Mesh(makeSuspension(), new MeshStandardMaterial({ color: new Color("#717171"), roughness: 1 }));
    assembly.add(canopy, lines, crate);
  }
  scene.add(assembly);

  const startTime = performance.now();
  function render(now: number) {
    if (standalone) {
      const phase = reducedMotion ? 0 : (now - startTime) * 0.001;
      assembly.position.y = 0.065 * Math.sin(phase * 1.8);
      assembly.rotation.set(
        0.33 + 0.045 * Math.sin(phase * 1.4),
        -0.49 + 0.24 * Math.sin(phase * 0.9) + MathUtils.degToRad(getTurn()),
        -0.08,
      );
    } else {
      const phase = reducedMotion ? 0 : now * 0.001;
      assembly.rotation.y = -0.16 + 0.3 * Math.sin(phase * 0.75);
      assembly.rotation.x = 0.09 * Math.sin(phase * 0.65);
    }
    renderer.render(scene, camera);
  }

  function resize() {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    const halfHeight = standalone ? 0.98 : Math.max(1.8, 1.62 * clientHeight / clientWidth);
    const halfWidth = halfHeight * clientWidth / clientHeight;
    camera.left = -halfWidth;
    camera.right = halfWidth;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(clientWidth, clientHeight, false);
    render(performance.now());
  }

  let frame = 0;
  let lastFrame = 0;
  function tick(now: number) {
    if (now - lastFrame >= 1000 / 30 - 1) {
      lastFrame = now;
      render(now);
    }
    frame = window.requestAnimationFrame(tick);
  }

  function handleVisibility() {
    window.cancelAnimationFrame(frame);
    if (!reducedMotion && !document.hidden) frame = window.requestAnimationFrame(tick);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  canvas.addEventListener("webglcontextlost", onContextLost);
  document.addEventListener("visibilitychange", handleVisibility);
  resize();
  handleVisibility();

  return () => {
    observer.disconnect();
    canvas.removeEventListener("webglcontextlost", onContextLost);
    document.removeEventListener("visibilitychange", handleVisibility);
    window.cancelAnimationFrame(frame);
    const geometries = new Set<BufferGeometry>();
    const materials = new Set<Material>();
    assembly.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      geometries.add(object.geometry);
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
        materials.add(material);
      }
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    textures.forEach((map) => map.dispose());
    renderer.dispose();
  };
}
