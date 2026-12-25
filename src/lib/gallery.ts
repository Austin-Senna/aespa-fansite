// How many photos one gallery tab shows. The only place these numbers live: scripts/apply-audit.mjs and scripts/build-content.mjs trim the data with them.
export const GALLERY_CAP = { member: 8, group: 6 } as const;
export const capFor = (tab: string): number => (tab === 'group' ? GALLERY_CAP.group : GALLERY_CAP.member);

type Sized = { width: number | null; height: number | null };
// A landscape photo takes two grid columns, everything else one.
export const isWide = (img: Sized): boolean => !!img.width && !!img.height && img.width / img.height >= 1.2;
// A tab that is mostly landscape (usually the group tab) uses a six-column grid so three wide photos fit a row; otherwise four.
export const columnsFor = (imgs: Sized[]): 4 | 6 => (imgs.filter(isWide).length * 2 >= imgs.length && imgs.length > 0 ? 6 : 4);
