import {
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshStandardMaterial,
  Path,
  Shape,
  ShapeGeometry,
  ShapeUtils,
  Vector2,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const SIZE = 1.03;
const RADIUS = 0.064;
const FACE = SIZE / 2;
const FLAT_EDGE = FACE - RADIUS;

function contour(path: Path) {
  const points = path.getPoints(8);
  if (points[0].distanceToSquared(points[points.length - 1]) < 1e-12) points.pop();
  return ShapeUtils.isClockWise(points) ? points.reverse() : points;
}

function questionContours() {
  const hook = new Path();
  hook.moveTo(-0.174, 0.136);
  hook.bezierCurveTo(-0.166, 0.225, -0.092, 0.264, 0.005, 0.264);
  hook.bezierCurveTo(0.113, 0.264, 0.175, 0.211, 0.175, 0.137);
  hook.bezierCurveTo(0.175, 0.072, 0.139, 0.04, 0.076, 0.002);
  hook.bezierCurveTo(0.041, -0.019, 0.027, -0.033, 0.027, -0.07);
  hook.quadraticCurveTo(0.027, -0.096, 0.002, -0.096);
  hook.lineTo(-0.052, -0.096);
  hook.quadraticCurveTo(-0.077, -0.096, -0.077, -0.07);
  hook.bezierCurveTo(-0.077, -0.008, -0.057, 0.023, 0.003, 0.061);
  hook.bezierCurveTo(0.038, 0.084, 0.061, 0.101, 0.061, 0.133);
  hook.bezierCurveTo(0.061, 0.163, 0.039, 0.179, 0.003, 0.179);
  hook.bezierCurveTo(-0.03, 0.179, -0.054, 0.162, -0.061, 0.134);
  hook.quadraticCurveTo(-0.065, 0.116, -0.084, 0.116);
  hook.lineTo(-0.153, 0.116);
  hook.quadraticCurveTo(-0.176, 0.116, -0.174, 0.136);

  const dot = new Path();
  dot.absarc(-0.025, -0.183, 0.06, 0, Math.PI * 2);
  return [contour(hook), contour(dot)];
}

function trimContour() {
  const edge = 0.412;
  const corner = 0.035;
  const trim = new Path();
  trim.absarc(edge - corner, edge - corner, corner, 0, Math.PI / 2);
  trim.absarc(-edge + corner, edge - corner, corner, Math.PI / 2, Math.PI);
  trim.absarc(-edge + corner, -edge + corner, corner, Math.PI, 1.5 * Math.PI);
  trim.absarc(edge - corner, -edge + corner, corner, 1.5 * Math.PI, 2 * Math.PI);
  return contour(trim);
}

function inset(points: Vector2[], distance: number) {
  return points.map((point, index) => {
    const previous = points[(index + points.length - 1) % points.length];
    const next = points[(index + 1) % points.length];
    const incoming = point.clone().sub(previous).normalize();
    const outgoing = next.clone().sub(point).normalize();
    // Intersect the inward offsets of the two edges meeting at this vertex.
    const scale = distance / (1 + incoming.dot(outgoing));
    return new Vector2(
      point.x - (incoming.y + outgoing.y) * scale,
      point.y + (incoming.x + outgoing.x) * scale,
    );
  });
}

function surface(outline: Vector2[], height: number, holes: Vector2[][] = []) {
  const shape = new Shape(outline);
  shape.holes = holes.map((points) => new Path(points));
  const geometry = new ShapeGeometry(shape);
  geometry.deleteAttribute("uv");
  return geometry.translate(0, 0, height);
}

function recessWall(top: Vector2[], bottom: Vector2[], topZ: number, bottomZ: number) {
  const positions: number[] = [];
  const indices: number[] = [];
  top.forEach((point, index) => {
    const lower = bottom[index];
    positions.push(point.x, point.y, topZ, lower.x, lower.y, bottomZ);
    const start = index * 2;
    const next = ((index + 1) % top.length) * 2;
    indices.push(start, next, start + 1, next, next + 1, start + 1);
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function roundedShell() {
  const geometry = new RoundedBoxGeometry(SIZE, SIZE, SIZE, 4, RADIUS);
  const normals = geometry.getAttribute("normal");
  const normal = new Vector3();
  const corner = new Vector3();
  const indices: number[] = [];
  // The flat center of every face is replaced by a panel with actual cutouts.
  for (let vertex = 0; vertex < normals.count; vertex += 3) {
    normal.fromBufferAttribute(normals, vertex);
    const flat = Math.max(Math.abs(normal.x), Math.abs(normal.y), Math.abs(normal.z)) > 0.999999
      && normal.dot(corner.fromBufferAttribute(normals, vertex + 1)) > 0.999999
      && normal.dot(corner.fromBufferAttribute(normals, vertex + 2)) > 0.999999;
    if (!flat) indices.push(vertex, vertex + 1, vertex + 2);
  }
  geometry.setIndex(indices);
  geometry.clearGroups();
  return geometry;
}

export function makeEngravedCrate(chrome: MeshStandardMaterial) {
  const trim = trimContour();
  const panel = inset(trim, 0.008);
  const panelZ = FACE - 0.009;
  const bevelZ = panelZ - 0.015;
  const floorZ = panelZ - 0.052;
  const marks = questionContours();
  const floors = marks.map((mark) => inset(mark, 0.008));
  const flatOutline = [
    new Vector2(-FLAT_EDGE, -FLAT_EDGE),
    new Vector2(FLAT_EDGE, -FLAT_EDGE),
    new Vector2(FLAT_EDGE, FLAT_EDGE),
    new Vector2(-FLAT_EDGE, FLAT_EDGE),
  ];
  const faceParts = [
    surface(flatOutline, FACE, [trim]),
    recessWall(trim, panel, FACE, panelZ),
    surface(panel, panelZ, marks),
    ...marks.flatMap((mark, index) => [
      recessWall(mark, floors[index], panelZ, bevelZ),
      recessWall(floors[index], floors[index], bevelZ, floorZ),
    ]),
  ];
  const floorParts = floors.map((floor) => surface(floor, floorZ));
  const faceGeometry = mergeGeometries(faceParts);
  const floorGeometry = mergeGeometries(floorParts);
  [...faceParts, ...floorParts].forEach((geometry) => geometry.dispose());

  const cavityChrome = chrome.clone();
  cavityChrome.color.set(0xbfc6cf);
  cavityChrome.roughness = 0.24;

  const cube = new Group();
  cube.add(new Mesh(roundedShell(), chrome));
  const quarterTurn = Math.PI / 2;
  for (const [x, y] of [[0, 0], [0, quarterTurn], [0, Math.PI], [0, -quarterTurn], [-quarterTurn, 0], [quarterTurn, 0]]) {
    const face = new Mesh(faceGeometry, chrome);
    face.rotation.set(x, y, 0);
    const floor = new Mesh(floorGeometry, cavityChrome);
    face.add(floor);
    cube.add(face);
  }
  return cube;
}
