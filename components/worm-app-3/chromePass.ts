import {
  ACESFilmicToneMapping, CanvasTexture, Euler, ExtrudeGeometry, Matrix4, Mesh, MeshPhysicalMaterial,
  PerspectiveCamera, PlaneGeometry, Scene, Shape, Vector2, WebGLRenderer,
} from "three";

function cardGeometry(h: number) {
  const radius = 0.16;
  const x = 1 - radius;
  const y = h - radius;
  const outline = new Shape();
  outline.absarc(x, -y, radius, -Math.PI / 2, 0, false);
  outline.absarc(x, y, radius, 0, Math.PI / 2, false);
  outline.absarc(-x, y, radius, Math.PI / 2, Math.PI, false);
  outline.absarc(-x, -y, radius, Math.PI, Math.PI * 1.5, false);
  outline.closePath();
  return new ExtrudeGeometry(outline, {
    depth: 0.012, bevelThickness: 0.011, bevelSize: 0.015, bevelSegments: 8, curveSegments: 14,
  }).translate(0, 0, -0.023);
}

// Evaluate the studio in the material's fragment shader. Sampling a prefiltered
// cube instead would magnify its low-resolution roughness levels on the flat face.
const studio = `
  uniform mat4 studioRotation;

  // A Gaussian light reflected in a rough surface broadens and loses peak
  // brightness. Include the pixel footprint to keep the narrow bevel antialiased.
  float softbox(float offset, float width, float variance) {
    float spread = width * width + variance;
    return width * inversesqrt(spread) * exp(-0.5 * offset * offset / spread);
  }

  vec3 studioLight(vec3 ray, float roughness) {
    vec3 d = mat3(studioRotation) * ray;
    vec2 p = mat2(.866, -.5, .5, .866) * vec2(-d.x, d.y);
    float blur = 3.2 * roughness * roughness;
    float variance = blur * blur + pow2(fwidth(p.x)) / 12.0;

    float room = .055 + .26 * smoothstep(-.7, .85, d.y);
    room += 2.8 * smoothstep(.75, .96, d.y);
    room += 1.6 * softbox(d.y + .58, .038, variance);

    float key = softbox(p.x + .32, .127, variance) * (1.25 + .95 * p.y);
    float fill = softbox(p.x - .39, .098, variance) * (1.05 - .86 * p.y);
    float lights = key + fill + .095;
    lights *= 1. - .74 * smoothstep(.08, .39, p.y - .28 * p.x);
    float strips = 3.1 * softbox(p.x - .155, .018, variance);
    strips += 1.8 * softbox(p.x - .48, .012, variance);
    strips += 2.4 * softbox(p.x + .54, .012, variance);
    strips += 1.65 * softbox(p.x + .22, .015, variance);
    strips += .85 * softbox(p.x + .082, .009, variance);
    #ifdef PASS_FOIL
      // The polished print catches narrow highlights while staying dark between them.
      strips += 1.65 * softbox(p.x - .335, .012, variance);
      strips += 1.55 * softbox(p.x + .365, .01, variance);
      // Roll off the brightest reflections so the fine badge strokes stay legible.
      lights = .36 * lights + 1.9 * strips / (1. + .24 * strips);
    #else
      lights += strips;
    #endif
    lights *= 1. - smoothstep(.48, .82, abs(p.y));
    return 1.55 * (vec3(.92, .96, 1.) * room + lights * smoothstep(.1, .52, d.z));
  }
`;

function applyStudio(material: MeshPhysicalMaterial, rotation: Matrix4) {
  material.dithering = true;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.studioRotation = { value: rotation };
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${studio}`)
      .replace("#include <lights_fragment_maps>", `
        vec3 studioRay = reflect(-geometryViewDir, geometryNormal);
        radiance += studioLight(studioRay, material.roughness);
      `);
  };
}

function passLettering(artwork: HTMLCanvasElement, halfHeight: number) {
  // Extract the artwork's silhouette so the light alone supplies its color.
  const mask = document.createElement("canvas");
  mask.width = artwork.width;
  mask.height = artwork.height;
  const ctx = mask.getContext("2d")!;
  const texture = new CanvasTexture(mask);
  function refresh() {
    ctx.globalCompositeOperation = "copy";
    ctx.drawImage(artwork, 0, 0);
    ctx.globalCompositeOperation = "source-in";
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, mask.width, mask.height);
    ctx.globalCompositeOperation = "destination-over";
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, mask.width, mask.height);
    texture.needsUpdate = true;
  }
  refresh();
  const material = new MeshPhysicalMaterial({
    color: 0x404348, metalness: 1, roughness: 0.053,
    alphaMap: texture,
    transparent: true, depthWrite: false,
  });
  material.defines = { ...material.defines, PASS_FOIL: 1 };
  const mesh = new Mesh(new PlaneGeometry(2, 2 * halfHeight), material);
  mesh.position.z = 0.0015;
  return {
    mesh,
    refresh,
    dispose() {
      texture.dispose();
      mesh.geometry.dispose();
      material.dispose();
    },
  };
}

export function renderChromePass(canvas: HTMLCanvasElement, artwork: HTMLCanvasElement | null) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!context) return;
  const preview = !artwork;
  const halfHeight = artwork ? artwork.height / artwork.width : 1;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  const scene = new Scene();
  const rotation = new Matrix4();
  const angles = new Euler();
  const camera = new PerspectiveCamera(34, 1, 0.1, 10);
  camera.position.z = 4.2;
  const face = new MeshPhysicalMaterial({ color: 0xb6b9bf, metalness: 1, roughness: 0.105 });
  const rim = new MeshPhysicalMaterial({ color: 0xa2a5ab, metalness: 1, roughness: 0.055 });
  const surface = preview
    ? new Mesh(new PlaneGeometry(2, 2), face)
    : new Mesh(cardGeometry(halfHeight), [face, rim]);
  const lettering = artwork ? passLettering(artwork, halfHeight) : null;
  applyStudio(face, rotation);
  applyStudio(rim, rotation);
  if (lettering) {
    applyStudio(lettering.mesh.material, rotation);
    surface.add(lettering.mesh);
  }
  scene.add(surface);

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = new Vector2();
  const tilt = new Vector2();
  const velocity = new Vector2();
  let frame = 0;
  let lastTime = 0;
  let phase = 0;
  function draw(time: number) {
    const dt = Math.min(0.05, (time - lastTime) / 1000);
    lastTime = time;
    if (!reduced.matches) phase += dt * 0.85;
    velocity.addScaledVector(pointer, 190 * dt).addScaledVector(tilt, -190 * dt);
    velocity.multiplyScalar(Math.exp(-18 * dt));
    tilt.addScaledVector(velocity, dt);
    const pitch = -0.045 + 0.085 * Math.sin(phase * 1.3) + tilt.y * 0.22;
    const yaw = 0.14 * Math.cos(phase) + tilt.x * 0.32;
    if (preview) {
      // Move only the reflected studio on the flat overview button.
      rotation.makeRotationFromEuler(angles.set(pitch, yaw, 0));
    } else {
      surface.rotation.set(pitch, yaw, 0.048 + 0.022 * Math.sin(phase));
      surface.position.y = 0.02 + 0.025 * Math.sin(phase);
    }
    renderer.render(scene, camera);
    if (!reduced.matches) frame = requestAnimationFrame(draw);
  }
  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height || context?.isContextLost()) return;
    const dpr = window.devicePixelRatio || 1;
    renderer.setPixelRatio(preview ? Math.min(dpr, 2) : Math.min(3, Math.max(2, dpr)));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    if (preview) surface.scale.x = camera.aspect;
    const visibleHeight = preview ? 2 : 2.55 * Math.max(halfHeight, 1 / camera.aspect);
    camera.fov = 2 * Math.atan(visibleHeight / (2 * camera.position.z)) * 180 / Math.PI;
    camera.updateProjectionMatrix();
    cancelAnimationFrame(frame);
    draw(performance.now());
    canvas.dataset.ready = "";
  }
  function point(event: PointerEvent) {
    if (reduced.matches) return;
    if (!preview && event.type === "pointerdown") canvas.setPointerCapture(event.pointerId);
    const rect = canvas.getBoundingClientRect();
    pointer.set(
      (event.clientX - rect.left) / rect.width * 2 - 1,
      (event.clientY - rect.top) / rect.height * 2 - 1,
    ).clampScalar(-1, 1);
  }
  function reset() { pointer.set(0, 0); }
  function lost(event: Event) {
    event.preventDefault();
    cancelAnimationFrame(frame);
    delete canvas.dataset.ready;
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  reduced.addEventListener("change", resize);
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", resize);
  const target = preview ? canvas.parentElement ?? canvas : canvas;
  target.addEventListener("pointerdown", point);
  target.addEventListener("pointermove", point);
  target.addEventListener("lostpointercapture", reset);
  target.addEventListener("pointerleave", reset);
  target.addEventListener("pointercancel", reset);
  function dispose() {
    observer.disconnect();
    cancelAnimationFrame(frame);
    reduced.removeEventListener("change", resize);
    canvas.removeEventListener("webglcontextlost", lost);
    canvas.removeEventListener("webglcontextrestored", resize);
    target.removeEventListener("pointerdown", point);
    target.removeEventListener("pointermove", point);
    target.removeEventListener("lostpointercapture", reset);
    target.removeEventListener("pointerleave", reset);
    target.removeEventListener("pointercancel", reset);
    delete canvas.dataset.ready;
    surface.geometry.dispose();
    face.dispose();
    rim.dispose();
    lettering?.dispose();
    renderer.dispose();
  }
  return {
    dispose,
    refreshArtwork() {
      lettering?.refresh();
      if (reduced.matches) renderer.render(scene, camera);
    },
  };
}
