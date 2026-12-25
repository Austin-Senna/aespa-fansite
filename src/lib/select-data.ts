// Build-time data for the select view and the top bar's member faces: every shown era with one photo per member.
import { getCollection } from 'astro:content';
import { SHOWN_ERAS } from '@/data/eras';
import cutoutData from '@/data/cutouts.json';
import { cropStyle, MEMBER_SLUGS, standStyle, standTogether, type HeadSquare, type MemberSlug } from '@/lib/era-select';
import { writtenDate } from '@/lib/date';
import { selectColours, type SelectColours } from '@/lib/era-theme';
import { isPin, pinVariant } from '@/lib/pin';

export interface SelectPhoto { kind: 'cutout' | 'portrait'; src: string; original?: string; width: number | null; height: number | null; cutBottom: boolean; stand?: string; credit: string; pageUrl: string | null; focus?: string; face: { src: string; crop: string } }
export interface SelectEra { slug: string; title: string; year: string; dateText: string; href: string; colours: SelectColours; photos: Record<MemberSlug, SelectPhoto | null> }
interface Cutout { src: string; face: string; width: number; height: number; cutBottom: boolean; head: HeadSquare | null; from: string; credit?: string | null; pageUrl?: string | null }

const base = import.meta.env.BASE_URL;
const { cutouts, heads } = cutoutData as unknown as { cutouts: Record<string, Partial<Record<MemberSlug, Cutout>>>; heads: Record<string, HeadSquare> };

function cutoutPhoto(c: Cutout, stand: string): SelectPhoto {
  return { kind: 'cutout', src: base + c.src, width: c.width, height: c.height, cutBottom: c.cutBottom, stand, credit: c.credit ?? 'source', pageUrl: c.pageUrl ?? null,
    face: { src: base + c.face, crop: 'width:100%' } };
}
function portraitPhoto(img: any): SelectPhoto {
  const at = (w: 474 | 736) => img.kind === 'local' ? base + (img.variants?.[w === 474 ? 'w480' : 'w960'] ?? img.src) : isPin(img.remote) ? pinVariant(img.remote, w) : img.remote;
  return { kind: 'portrait', src: at(736), original: img.kind === 'local' ? base + img.src : img.remote, width: img.width, height: img.height, cutBottom: false, credit: img.credit ?? 'source', pageUrl: img.pageUrl, focus: img.focus,
    face: { src: at(474), crop: cropStyle(heads[img.remote ?? img.src], img.width, img.height) } };
}

export async function selectEras(): Promise<SelectEra[]> {
  const entries = await getCollection('eras');
  return SHOWN_ERAS.map(era => {
    const featured = entries.find(e => e.data.slug === era.slug)?.data.featured;
    const cut = Object.values(cutouts[era.slug] ?? {}), stands = standTogether(cut).map(standStyle);
    const photo = (m: MemberSlug) => { const c = cutouts[era.slug]?.[m]; return c ? cutoutPhoto(c, stands[cut.indexOf(c)]) : featured?.[m] ? portraitPhoto(featured[m]) : null; };
    return {
      slug: era.slug, title: era.title, year: era.year,
      dateText: writtenDate(era.releaseDate),
      href: `${base}era/${era.slug}/`, colours: selectColours(era.theme),
      photos: Object.fromEntries(MEMBER_SLUGS.map(m => [m, photo(m)])) as SelectEra['photos'],
    };
  });
}

/** A member's face: from the given era, else the newest cut-out, else the newest portrait. */
export function faceFor(eras: SelectEra[], member: MemberSlug, slug?: string): SelectPhoto['face'] | null {
  const newest = [...eras].reverse().map(e => e.photos[member]);
  return (eras.find(e => e.slug === slug)?.photos[member] ?? newest.find(p => p?.kind === 'cutout') ?? newest.find(Boolean))?.face ?? null;
}
/** Where a member starts: their first era with a cut-out, else the first with any photo. */
export function firstEra(eras: SelectEra[], member: MemberSlug): SelectEra {
  return eras.find(e => e.photos[member]?.kind === 'cutout') ?? eras.find(e => e.photos[member]) ?? eras[0];
}
