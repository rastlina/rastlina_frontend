import { roomCollection } from './collectionSeo.js';

type SpaceTag = { slug: string; name?: string };
const spaces: Record<string, string> = { home: 'home', 'living-room': 'living room', bedroom: 'bedroom', office: 'office or workspace' };

export function productLocations(product: { space_tags?: SpaceTag[] }): string {
  const locations = [...new Set((product.space_tags || []).map(tag => Object.prototype.hasOwnProperty.call(spaces, tag.slug) ? spaces[tag.slug] : '').filter(Boolean))];
  if (!locations.length) return '';
  return `Suggested placement: ${locations.join(', ')}. Choose a spot that meets the plant’s light requirements.`;
}

// Link only to existing editorial room collections supported by this product's
// catalogue tags. A generic "home" tag must not create an indexable facet.
export function productRoomLinks(product: { space_tags?: SpaceTag[] }) {
  return [...new Set((product.space_tags || []).map(tag => tag.slug))].flatMap(slug => {
    const room = roomCollection(slug);
    return room ? [{ href: `/shop?space=${encodeURIComponent(slug)}`, label: room.heading }] : [];
  });
}
