type SpaceTag = { slug: string; name?: string };
const spaces: Record<string, string> = { home: 'home', 'living-room': 'living room', bedroom: 'bedroom', office: 'office or workspace' };

export function productLocations(product: { space_tags?: SpaceTag[] }): string {
  const locations = [...new Set((product.space_tags || []).map(tag => Object.prototype.hasOwnProperty.call(spaces, tag.slug) ? spaces[tag.slug] : '').filter(Boolean))];
  if (!locations.length) return '';
  return `Suggested placement: ${locations.join(', ')}. Choose a spot that meets the plant’s light requirements.`;
}
