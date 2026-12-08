import {
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  Material,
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
      const emerald = i % 2 === 0;
      const x = i * goreWidth;
      const shading = ctx.createLinearGradient(x, 0, x + goreWidth, 0);
      shading.addColorStop(0, emerald ? "#248667" : "#1d3848");
      shading.addColorStop(0.55, emerald ? "#44be92" : "#3e677a");
      shading.addColorStop(1, emerald ? "#2b9d78" : "#264455");
      ctx.fillStyle = shading;
      ctx.fillRect(x, 0, goreWidth, height);
      ctx.fillStyle = "#132b3259";
      ctx.fillRect(x, 0, 2, height);
      ctx.fillStyle = "#ffffff2b";
      ctx.fillRect(x + 2, 0, 1, height);
    }
    ctx.fillStyle = "#203a38";
    ctx.fillRect(0, height - 4, width, 4);
  });
}

function woodTexture(marked: boolean) {
  const size = 384;
  return texture(size, size, (ctx) => {
    let seed = 49;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    ["#a06b41", "#ae784b", "#98653d", "#aa7348"].forEach((color, index) => {
      const y = index * size / 4;
      ctx.fillStyle = color;
      ctx.fillRect(0, y, size, size / 4);
      ctx.fillStyle = "#4e2e22ad";
      ctx.fillRect(0, y, size, 3);
      ctx.fillStyle = "#f4cc8f55";
      ctx.fillRect(0, y + 3, size, 2);
    });

    for (let index = 0; index < 280; index++) {
      const x = random() * size;
      const y = random() * size;
      const length = 20 + random() * 114;
      ctx.strokeStyle = random() > 0.5 ? "#49291c33" : "#f4cc9d38";
      ctx.lineWidth = 0.5 + random() * 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + length * 0.3, y - 3, x + length * 0.66, y + 3, x + length, y);
      ctx.stroke();
    }

    ctx.strokeStyle = "#4a301f";
    ctx.lineWidth = 33;
    ctx.strokeRect(17, 17, size - 34, size - 34);
    ctx.strokeStyle = "#95643d";
    ctx.lineWidth = 27;
    ctx.strokeRect(16, 16, size - 32, size - 32);
    ctx.strokeStyle = "#dca47180";
    ctx.lineWidth = 2;
    ctx.strokeRect(5, 5, size - 10, size - 10);

    for (const x of [18, size - 18]) {
      for (const y of [18, size - 18]) {
        ctx.fillStyle = "#392b23";
        ctx.beginPath();
        ctx.arc(x, y, 4.5, 0, TAU);
        ctx.fill();
        ctx.fillStyle = "#ae9e89";
        ctx.beginPath();
        ctx.arc(x - 1, y - 1, 1.8, 0, TAU);
        ctx.fill();
      }
    }

    if (marked) {
      ctx.font = "800 254px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#5b4729";
      ctx.strokeText("?", size / 2, size * 0.56);
      ctx.fillStyle = "#f1e4a6";
      ctx.fillText("?", size / 2, size * 0.56);
    }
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

export function mountRealisticParachute(canvas: HTMLCanvasElement, reducedMotion: boolean, onContextLost: () => void) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 20);
  camera.position.set(1.7, 0.85, 6);
  camera.lookAt(0, -0.1, 0);

  const mainLight = new DirectionalLight(0xffefd7, 2.2);
  mainLight.position.set(-3, 5, 4);
  scene.add(mainLight, new HemisphereLight(0xecfffa, 0x76807d, 1.55));

  const fabric = fabricTexture();
  const wood = woodTexture(false);
  const paintedWood = woodTexture(true);
  const assembly = new Group();
  const canopy = new Mesh(makeCanopy(), new MeshStandardMaterial({ map: fabric, roughness: 0.87, side: DoubleSide }));
  const lines = new Mesh(makeSuspension(), new MeshStandardMaterial({ color: new Color("#637167"), roughness: 1 }));
  const timber = new MeshStandardMaterial({ map: wood, roughness: 0.91 });
  const markedTimber = new MeshStandardMaterial({ map: paintedWood, roughness: 0.88 });
  const crate = new Mesh(new RoundedBoxGeometry(1.03, 1.03, 1.03, 2, 0.035), [
    timber, timber, timber, timber, markedTimber, markedTimber,
  ]);
  crate.position.y = -1.01;
  crate.rotation.y = -0.24;
  assembly.add(canopy, lines, crate);
  scene.add(assembly);

  function render(now: number) {
    const phase = reducedMotion ? 0 : now * 0.001;
    assembly.rotation.y = -0.16 + 0.3 * Math.sin(phase * 0.75);
    assembly.rotation.x = 0.09 * Math.sin(phase * 0.65);
    renderer.render(scene, camera);
  }

  function resize() {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    const halfHeight = Math.max(1.8, 1.62 * clientHeight / clientWidth);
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
    [fabric, wood, paintedWood].forEach((map) => map.dispose());
    renderer.dispose();
  };
}
