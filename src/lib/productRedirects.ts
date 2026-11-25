// Verified SKU-preserving migrations from the October catalogue slug audit.
// A discontinued product without a live replacement remains a genuine 404.
export const legacyProductSlugs: Readonly<Record<string, string>> = Object.freeze({
  'aglaonema-lady-valentine-money-gold-snake-calathea': 'valentine-gold-snake-louisae-set-of-4',
  'philodendron-super-atom-money-gold-calathea-louisa': 'super-atom-gold-louisae-snake-set-of-4',
  'philodendron-super-atom-money-gold-jade': 'super-atom-gold-jade-louisae-set-of-4',
  'jade-aglaonema-lipstick-red-money-gold-calathea-lo': 'jade-lipstick-gold-louisae-set-of-4',
  'aglaonema-evergreen-lipstick-red-jade-money-gold-s': 'evergreen-lipstick-jade-gold-set-of-4',
  'pepperomia-aglaonema-suksom-syngonium-podophyllum': 'peperomia-suksom-syngonium-set-of-3',
  'philodendron-silver-aglaonema-suksom-pepperomia-se': 'njoy-ornata-syngonium-pink-set-of-3',
  'spathiphyllum-syngonium-pink-calathea-warscewiczii': 'peace-lily-lancifolia-ribbon-set-of-3',
  'aglaonema-peacock-rubber-syngonium-white-set-of-3': 'congo-red-allusion-rex-begonia-set-of-3',
  'philodendron-moonshine-pepperomia-syngonium-white': 'peacock-rubber-syngonium-white-set-of-3',
  'money-plant-enjoy-syngonium-white-pink-set-of-3': 'sleeping-pothos-cryptanthus-silver-sword-set-of-3',
  'aglaonema-lipstick-red-jade-set-0f-2': 'aglaonema-lipstick-red-jade-set-of-2',
  'snake-pepperomia-set-of-2': 'snake-peperomia-set-of-2',
  'syngonium-white-pepperomia-set-os-2': 'syngonium-white-peperomia-set-of-2',
  'aglaonema-snow-white-synogium-pink-set-of-2': 'aglaonema-snow-white-syngonium-pink-set-of-2',
  'aglaonem-evergreen-lipstick-red-set-of-2': 'aglaonema-evergreen-lipstick-red-set-of-2',
  'philodendron-sqamiferum': 'philodendron-squamiferum',
  'philodendron-billietiae': 'philodendron-bellavita',
  'pepperomia': 'peperomia',
  'Spathiphyllum-Variegated': 'spathiphyllum-variegated',
  'Aglaonema': 'aglaonema-chinese-evergreen',
});

export function replacementSlug(slug: string): string | undefined {
  return Object.prototype.hasOwnProperty.call(legacyProductSlugs, slug) ? legacyProductSlugs[slug] : undefined;
}
