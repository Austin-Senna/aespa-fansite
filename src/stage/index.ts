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
}
export interface Frame { t: number; dt: number; scroll: number; x: number; y: number; speed: number } // pointer in world units, speed 0..1
export type Piece = (stage: Stage) => (frame: Frame) => void;

export const HEIGHT = 10; // world units from the top to the bottom of the hero, at z = 0
const pieces = import.meta.glob<{ default: Piece }>('./pieces/*.ts');
let stop: (() => void) | null = null;

export async function mountStage() {
  stop?.(); stop = null;
  const canvas = document.querySelector<HTMLCanvasElement>('canvas[data-piece]');
  const load = canvas && pieces[`./pieces/${canvas.dataset.piece}.ts`];
  if (!canvas || !load || document.documentElement.classList.contains('no-webgl')) return;
  let gone = false; stop = () => { gone = true; };
  const [{ run }, { default: piece }] = await Promise.all([import('./run'), load()]);
  await document.fonts.ready; // the layout the piece is fitted to
  if (!gone) stop = run(canvas, piece);
}
export function unmountStage() { stop?.(); stop = null; }
