import {
  CanvasTexture, ExtrudeGeometry,
  Mesh, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Shape, Vector2, WebGLRenderer,
} from "three";

function cardGeometry(h: number) {
  const radius = 0.065;
  const x = 1 - radius;
  const y = h - radius;
  const outline = new Shape();
  outline.absarc(x, -y, radius, -Math.PI / 2, 0, false);
  outline.absarc(x, y, radius, 0, Math.PI / 2, false);
  outline.absarc(-x, y, radius, Math.PI / 2, Math.PI, false);
  outline.absarc(-x, -y, radius, Math.PI, Math.PI * 1.5, false);
  outline.closePath();
  return new ExtrudeGeometry(outline, {
    depth: 0.012, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 6, curveSegments: 14,
  }).translate(0, 0, -0.024);
}

// Evaluate the studio in reflected view space. Broad softboxes on the satin
// face become sharp specular bands on the polished rim.
const fragmentShader = `
  varying vec3 local;
  varying vec3 eye;
  varying vec3 surfaceNormal;
  uniform sampler2D details;
  uniform float halfHeight;
  uniform bool preview;

  float strip(float d, float width, float blur) {
    return 1.0 - smoothstep(width - blur, width + blur, abs(d));
  }

  vec3 studio(vec3 r, float blur) {
    float horizon = r.y + r.x * 0.22;
    float band = r.x - r.y * 0.48;
    vec3 light = mix(vec3(0.13, 0.15, 0.18), vec3(0.84, 0.87, 0.91),
      smoothstep(-0.06 - blur, 0.02 + blur, horizon));
    light += vec3(0.59, 0.57, 0.55) * strip(horizon + 0.37, 0.14, 0.14 + blur);
    light *= 1.0 - 0.76 * strip(band - 0.32, 0.09, 0.045 + blur);
    light *= 1.0 - 0.72 * strip(horizon - 0.71, 0.12, 0.045 + blur);
    light += vec3(1.0, 0.99, 0.97) * strip(band + 0.19, 0.085, 0.035 + blur);
    light += vec3(0.9, 0.94, 1.0) * strip(band - 0.62, 0.05, 0.03 + blur);
    light += vec3(0.9) * strip(horizon + 0.74, 0.035, 0.035 + blur);
    return light;
  }

  void main() {
    vec3 n = normalize(surfaceNormal);
    vec3 v = normalize(eye);
    bool face = local.z > -0.0001;
    if (face) {
      // A gently crowned surface bends the reflected light across the metal.
      n = normalize(n + vec3(local.x * 0.085, local.y * 0.13, 0.0));
    }
    vec3 reflected = reflect(-v, n);
    vec3 metal = studio(reflected, face ? 0.125 : 0.035);
    if (face) {
      vec2 uv = local.xy / vec2(2.0, halfHeight * 2.0) + 0.5;
      float brush = fract(sin(dot(floor(uv * vec2(18., 830.)), vec2(12.9898, 78.233))) * 43758.5453);
      metal = mix(vec3(0.66, 0.68, 0.71), metal, 0.72) + (brush - 0.5) * 0.04;
      // Roll off bright reflections before they disappear into the white sheet.
      vec3 peak = max(metal - 0.82, 0.0);
      metal += peak / (1.0 + 5.0 * peak) - peak;
      // Both surfaces use the same silver finish beneath their lettering.
      metal = mix(metal, vec3(0.98), 0.42);
      if (!preview) {
        vec4 ink = texture2D(details, uv);
        metal = mix(metal, ink.rgb, ink.a);
      }
    } else {
      metal *= 0.78;
    }
    gl_FragColor = vec4(metal, 1.0);
  }
`;

export function renderChromePass(canvas: HTMLCanvasElement, artwork: HTMLCanvasElement | null) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!context) return;
  const preview = !artwork;
  const halfHeight = artwork ? artwork.height / artwork.width : 1 / 1.86;
  const details = artwork ? new CanvasTexture(artwork) : null;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new PerspectiveCamera(25, 1, 0.1, 10);
  camera.position.z = preview ? 3.9 : 6.4;
  const material = new ShaderMaterial({
    uniforms: {
      details: { value: details },
      halfHeight: { value: halfHeight },
      preview: { value: preview },
    },
    vertexShader: `
      varying vec3 local;
      varying vec3 eye;
      varying vec3 surfaceNormal;
      uniform bool preview;
      uniform float halfHeight;
      void main() {
        local = position;
        vec4 view = modelViewMatrix * vec4(position, 1.0);
        eye = -view.xyz;
        surfaceNormal = normalMatrix * normal;
        // Keep the preview flush with its button while lighting follows the tilt.
        gl_Position = preview
          ? vec4(position.x, position.y / halfHeight, 0.0, 1.0)
          : projectionMatrix * view;
      }
    `,
    fragmentShader,
  });
  const surface = new Mesh(preview ? new PlaneGeometry(2, 2 * halfHeight) : cardGeometry(halfHeight), material);
  scene.add(surface);

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = new Vector2();
  const tilt = new Vector2();
  let frame = 0;
  let lastTime = 0;
  let phase = 0;
  function draw(time: number) {
    const dt = Math.min(0.05, (time - lastTime) / 1000);
    lastTime = time;
    if (!reduced.matches) phase += dt * 0.85;
    tilt.lerp(pointer, 1 - Math.exp(-dt * 9));
    surface.rotation.set(
      -0.045 + 0.095 * Math.sin(phase * 1.3) + tilt.y * 0.22,
      0.14 * Math.cos(phase) + tilt.x * 0.32,
      (preview ? 0.098 : 0.048) + 0.022 * Math.sin(phase),
    );
    surface.position.y = 0.02 + 0.025 * Math.sin(phase);
    renderer.render(scene, camera);
    if (!reduced.matches) frame = requestAnimationFrame(draw);
  }
  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height || context?.isContextLost()) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const visibleHeight = 2.55 * Math.max(halfHeight, 1 / camera.aspect);
    camera.fov = 2 * Math.atan(visibleHeight / (2 * camera.position.z)) * 180 / Math.PI;
    camera.updateProjectionMatrix();
    cancelAnimationFrame(frame);
    draw(performance.now());
    canvas.dataset.ready = "";
  }
  function point(event: PointerEvent) {
    if (reduced.matches) return;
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
    target.removeEventListener("pointerleave", reset);
    target.removeEventListener("pointercancel", reset);
    delete canvas.dataset.ready;
    surface.geometry.dispose();
    material.dispose();
    details?.dispose();
    renderer.dispose();
  }
  return {
    dispose,
    refreshArtwork() {
      if (details) details.needsUpdate = true;
      if (reduced.matches) renderer.render(scene, camera);
    },
  };
}
