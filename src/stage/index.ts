// The hero's 3D layer. Loads three.js and one set piece on demand, and runs it only while the hero is on screen.
import type * as THREE from 'three';

export interface Rect { x: number; y: number; w: number; h: number } // centre and size
export interface Stage {
  scene: THREE.Scene; camera: THREE.PerspectiveCamera;
  view: { w: number; h: number };
  photo: Rect; // the hero photo
  room: Rect; // the largest gap the lettering leaves free
  colors: { a: string; b: string; glow: string; ink: string };
  lite: boolean; // phones: fewer pieces, simpler geometry
  px: number; hud: number; // world units per CSS pixel, and the height of the top bar in world units
  renderer: THREE.WebGLRenderer;
}
// Pointer in world units, speed 0..1. idle: it has not moved for a few seconds. pressed: true for the one frame after a press on empty hero space.
// pressX: where that press landed, in world units (x and y ease towards the pointer, so they lag a quick tap).
// drag: CSS pixels moved sideways since the last frame while held down.
export interface Frame { t: number; dt: number; scroll: number; x: number; y: number; speed: number; idle: boolean; down: boolean; pressed: boolean; pressX: number; drag: number }
export type Piece = (stage: Stage) => (frame: Frame) => void;

// A piece that exports `behind = true` is drawn under the photo as well as under the lettering; the others lie over it.
export const HEIGHT = 10; // world units from the top to the bottom of the hero, at z = 0
const pieces = import.meta.glob<{ default: Piece; behind?: boolean }>('./pieces/*.ts');
let stop: (() => void) | null = null;

export async function mountStage() {
  stop?.(); stop = null;
  const canvas = document.querySelector<HTMLCanvasElement>('canvas[data-piece]');
  const load = canvas && pieces[`./pieces/${canvas.dataset.piece}.ts`];
  if (!canvas || !load || document.documentElement.classList.contains('no-webgl')) return;
  let gone = false; stop = () => { gone = true; };
  const [{ run }, { default: piece, behind = false }] = await Promise.all([import('./run'), load()]);
  await document.fonts.ready; // the layout the piece is fitted to
  canvas.classList.toggle('behind', behind);
  if (!gone) stop = run(canvas, piece, behind);
}
export function unmountStage() { stop?.(); stop = null; }
