// Where a cropped photo sits in its frame. The audit gives a featured portrait its own `focus` when the default would cut the face.
export const DEFAULT_FOCUS = '50% 22%';
interface Photo { src?: string; remote?: string; focus?: string }

export const objectPosition = (img: Photo): string => `object-position:${img.focus ?? DEFAULT_FOCUS}`;

/** The same photo is often both a featured portrait and a gallery card; this carries the featured one's focus over to the card. */
export function withFocus<T extends Photo>(images: Record<string, T[]>, featured: Record<string, Photo | boolean | null>): Record<string, T[]> {
  const focus = new Map(Object.values(featured).flatMap(f => f && typeof f === 'object' && f.focus ? [[f.src ?? f.remote, f.focus] as const] : []));
  return Object.fromEntries(Object.entries(images).map(([m, list]) => [m, list.map(i => { const f = focus.get(i.src ?? i.remote); return f ? { ...i, focus: f } : i; })]));
}
