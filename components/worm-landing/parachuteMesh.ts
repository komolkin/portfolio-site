type Point = readonly [number, number, number];

const SEGMENTS = 12;
const PANEL_SIZE = 64;
const CENTER_X = 73;
const CROWN: Point = [CENTER_X, 12, 0];

function panelTransform(a: Point, b: Point, c: Point) {
  // Map the three corners of a flat CSS triangle into the canopy's 3D space.
  const ux = (b[0] - a[0]) / PANEL_SIZE;
  const uy = (b[1] - a[1]) / PANEL_SIZE;
  const uz = (b[2] - a[2]) / PANEL_SIZE;
  const vx = (c[0] - a[0]) / PANEL_SIZE;
  const vy = (c[1] - a[1]) / PANEL_SIZE;
  const vz = (c[2] - a[2]) / PANEL_SIZE;
  const matrix = [
    ux, uy, uz, 0,
    vx, vy, vz, 0,
    uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx, 0,
    ...a, 1,
  ];
  return `matrix3d(${matrix.map((value) => value.toFixed(7)).join(", ")})`;
}

function angleAt(index: number) {
  return index * Math.PI * 2 / SEGMENTS;
}

function ringPoint(index: number, radius: number, y: number): Point {
  const angle = angleAt(index);
  return [CENTER_X + Math.cos(angle) * radius * 65, y, Math.sin(angle) * radius * 40];
}

function clothColor(index: number, shade: number) {
  const fabric = Math.floor(index / 2) % 2 === 0 ? [64, 224, 159] : [30, 78, 88];
  const lighting = shade + 0.15 * Math.cos(angleAt(index + 0.5) + 1.2);
  return `rgb(${fabric.map((channel) => Math.round(channel * lighting)).join(" ")})`;
}

const rim = Array.from({ length: SEGMENTS }, (_, index) => ringPoint(index, 1, index % 2 === 0 ? 57 : 54));
const shoulder = Array.from({ length: SEGMENTS }, (_, index) => ringPoint(index, 0.74, 26));

export const canopyPanels = shoulder.flatMap((inner, index) => {
  const next = (index + 1) % SEGMENTS;
  return [
    { transform: panelTransform(CROWN, inner, shoulder[next]), backgroundColor: clothColor(index, 0.97) },
    { transform: panelTransform(inner, rim[index], rim[next]), backgroundColor: clothColor(index, 0.77) },
    { transform: panelTransform(inner, rim[next], shoulder[next]), backgroundColor: clothColor(index, 0.84) },
  ];
});

export const suspensionLines = rim.flatMap((anchor, index) => {
  if (index % 2 !== 0) return [];
  const attachment = ringPoint(index, 0.13, 108);
  const dx = attachment[0] - anchor[0];
  const dy = attachment[1] - anchor[1];
  const scale = 1.1 / Math.hypot(dx, dy);
  const ropeEdge: Point = [anchor[0] - dy * scale, anchor[1] + dx * scale, anchor[2]];
  return [{ transform: panelTransform(anchor, attachment, ropeEdge) }];
});
