export const cashOutBackgrounds = [
  { name: "Emerald", dark: "#071d27", light: "#298b76", headlineColor: "#baff54" },
  { name: "Amethyst", dark: "#180e30", light: "#754ba7", headlineColor: "#f6bbff" },
  { name: "Lagoon", dark: "#071a36", light: "#287fa2", headlineColor: "#9ff5ff" },
  { name: "Ember", dark: "#2d1021", light: "#a84c49", headlineColor: "#ffd0a1" },
  { name: "Dusk", dark: "#111e33", light: "#5265ab", headlineColor: "#c5ceff" },
] as const;

const rasterSize = { width: 288, height: 360 };
const rendered = new Map<number, HTMLCanvasElement>();

const vertexSource = `
  attribute vec2 position;
  varying vec2 uv;
  void main() {
    uv = position * 0.5 + 0.5;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const fragmentSource = `
  precision mediump float;
  varying vec2 uv;
  uniform vec3 dark;
  uniform vec3 light;
  uniform float pattern;

  void main() {
    float bands;
    if (pattern < 0.5) {
      bands = 0.5 + 0.5 * sin((uv.x + uv.y * 0.84 + 0.10 * sin(uv.y * 6.0)) * 29.0);
    } else if (pattern < 1.5) {
      float fold = uv.y + 0.32 * sin(uv.x * 4.3 + uv.y * 2.4);
      bands = 0.5 + 0.5 * sin(fold * 22.0);
    } else if (pattern < 2.5) {
      float ripple = length((uv - vec2(0.90, 0.16)) * vec2(0.85, 1.0));
      bands = 0.5 + 0.5 * cos(ripple * 31.0 - uv.x * 2.0);
    } else if (pattern < 3.5) {
      float arc = length((uv - vec2(-0.15, 0.28)) * vec2(1.0, 0.63));
      bands = 0.5 + 0.5 * cos(arc * 25.0 + uv.y * 3.0);
    } else {
      float wave = uv.x * 0.7 - uv.y + 0.17 * cos(uv.x * 6.0 + uv.y * 5.0);
      bands = 0.5 + 0.5 * sin(wave * 18.0);
    }
    float lightFalloff = 1.0 - smoothstep(0.22, 1.08, length(uv - vec2(0.58, 0.65)));
    float sheen = pow(bands, 2.4) * (0.18 + 0.43 * lightFalloff);
    gl_FragColor = vec4(mix(dark, light, 0.07 + 0.18 * lightFalloff + sheen), 1.0);
  }
`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

function rgb(hex: string) {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255] as const;
}

function paintShader(target: CanvasRenderingContext2D, index: number, background: typeof cashOutBackgrounds[number]) {
  const stage = document.createElement("canvas");
  stage.width = rasterSize.width;
  stage.height = rasterSize.height;
  const gl = stage.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl) return false;

  const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  try {
    if (!vertex || !fragment || !program || !buffer) return false;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;

    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.uniform3f(gl.getUniformLocation(program, "dark"), ...rgb(background.dark));
    gl.uniform3f(gl.getUniformLocation(program, "light"), ...rgb(background.light));
    gl.uniform1f(gl.getUniformLocation(program, "pattern"), index);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (gl.isContextLost()) return false;
    target.drawImage(stage, 0, 0);
    return true;
  } finally {
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}

export function getCashOutBackground(index: number) {
  const cached = rendered.get(index);
  if (cached) return cached;

  const background = cashOutBackgrounds[index];
  const canvas = document.createElement("canvas");
  canvas.width = rasterSize.width;
  canvas.height = rasterSize.height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not create the share background.");
  if (!paintShader(context, index, background)) {
    const gradient = context.createRadialGradient(canvas.width / 2, 0, 0, canvas.width / 2, 0, canvas.height);
    gradient.addColorStop(0, background.light);
    gradient.addColorStop(1, background.dark);
    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  rendered.set(index, canvas);
  return canvas;
}
