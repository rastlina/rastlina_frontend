import { canonicalUrl } from './seoUrls.js';

export const collectionFilters = new Set(['main_category', 'category', 'space', 'size', 'color', 'search', 'ordering', 'care_level', 'pet_friendly', 'air_purifying', 'min_price', 'max_price', 'is_new_arrival', 'is_best_seller', 'is_best_deal', 'is_trending']);

export const roomCollections: Record<string, { heading: string; intro: string; description: string }> = {
  'living-room': { heading: 'Indoor Plants for the Living Room', intro: 'Bring colour and texture to living-room shelves, side tables and bright corners. Choose a compact plant for the available light, and match watering to its individual care guide.', description: 'Shop indoor plants for your living room, from colourful foliage to compact greenery in self-watering pots, delivered across India.' },
  bedroom: { heading: 'Indoor Plants for the Bedroom', intro: 'Create a calm bedroom plant display with compact foliage for a bedside table, shelf or suitably lit window. Check each plant’s light and watering needs before choosing its position.', description: 'Discover compact bedroom plants in self-watering pots. Compare foliage, light requirements and care needs, with delivery across India.' },
  office: { heading: 'Indoor Plants for the Office', intro: 'Find compact indoor plants for desks, workspaces and reception areas. Choose one suited to available daylight and keep it away from direct air-conditioning drafts.', description: 'Shop indoor plants for office desks, workspaces and corporate gifts, with self-watering planters and delivery across India.' },
};

export function roomCollection(slug: string) {
  return Object.prototype.hasOwnProperty.call(roomCollections, slug) ? roomCollections[slug] : undefined;
}

const introductions: Record<string, string> = {
  'exotic-beauties': 'Explore unusual foliage and distinctive plant forms in Rastlina’s Exotic Plants collection. Compare the individual light and watering needs before choosing a plant for your space.',
  aglaonema: 'Compare the colours and leaf patterns in Rastlina’s Aglaonema collection. Check each listing for its named variety, size and care guidance.',
  calathea: 'Discover patterned foliage in Rastlina’s Calathea collection. Read the individual plant guides and choose a position suited to the variety you select.',
  'money-plant': 'Browse Rastlina’s named money-plant selections and compare their foliage, sizes and care requirements. Check the current listing for the variety included.',
  philodendron: 'Explore Rastlina’s Philodendron selections, from colourful foliage to distinctive leaf shapes. Compare the named varieties and their growing requirements.',
  syngonium: 'Browse the current Syngonium collection and compare the named foliage selections. Availability and the individual care requirements are shown on each product page.',
  'combos-of-2': 'Choose a two-plant combo for a paired display or living gift. Check the exact plants listed in each set and care for each pot according to its own needs.',
  'combos-of-3': 'Compare three-plant combos for a varied foliage display or a living gift. Each product listing identifies the current set and the plants included.',
  'combos-of-4': 'Discover four-plant combos for a coordinated living gift or plant collection. Review the current members of each set and choose suitable positions for all four plants.',
  'best-sellers': 'Browse the products currently included in Rastlina’s Best-Selling Plants collection. Compare plant sizes, current prices and care requirements before choosing.',
  'favourite-collection': 'Explore Rastlina Favourites and choose a plant that suits your space. Compare the current selections and read their individual care instructions.',
  'fast-grown': 'Browse the Fast-Growing Plants collection and check each plant’s individual growing needs. Growth varies with light, temperature, care and season.',
  'air-purifying-plants': 'Browse this named foliage collection and compare the plants by their appearance and growing requirements. Choose a position using each product’s light and watering guide.',
};

export function collectionSeo(path: string, heading: string, empty = false) {
  const url = new URL(path, 'https://www.rastlina.com');
  const alias = url.pathname.match(/^\/shop\/([^/]+)\/?$/)?.[1];
  if (alias && !url.searchParams.get('category')) url.searchParams.set('category', decodeURIComponent(alias));
  for (const key of [...url.searchParams.keys()]) if (!collectionFilters.has(key)) url.searchParams.delete(key);
  const params = url.searchParams;
  const room = roomCollection(params.get('space') || '');
  const isCombo = params.get('main_category') === 'combos-bundles' && !params.get('category');
  const facets = ['category', 'space', 'main_category', 'is_new_arrival', 'is_best_seller', 'is_best_deal', 'is_trending'].filter(key => Boolean(params.get(key)) && !(key === 'main_category' && params.get(key) === 'plants'));
  const roomLanding = facets.length === 1 && !!room && !!params.get('space');
  const intro = roomLanding ? room.intro : isCombo ? 'Explore two-, three- and four-plant combos for birthdays, housewarmings, corporate gifts and your own indoor plant collection. Compare the plants included in each set.' : introductions[params.get('category') || ''];
  const description = roomLanding ? room.description : isCombo ? 'Shop indoor plant gift combos in sets of 2, 3 or 4, supplied with self-watering pots and soil mix. Delivery across India.' : `Browse ${heading.toLowerCase()} at Rastlina. Shop ready-to-gift plants with a self-watering pot and soil mix, delivered across India.`;
  // Utility/search facets remain usable without creating unlimited search landing pages.
  const noIndex = empty || facets.length > 1 || (Boolean(params.get('space')) && !roomLanding) || ['search', 'size', 'color', 'min_price', 'max_price', 'care_level', 'pet_friendly', 'air_purifying'].some(key => Boolean(params.get(key)));
  const title = roomLanding ? `${room.heading} | Rastlina` : isCombo ? 'Indoor Plant Gift Combos: Sets of 2, 3 & 4 | Rastlina' : heading === 'All Products' ? 'Shop Indoor Plants & Plant Combos Online | Rastlina' : `${heading} | Buy Indoor Plants Online | Rastlina`;
  return { title, description,
    path: canonicalUrl(`${url.pathname}${url.search}`), noIndex,
    intro: intro || `Explore ${heading.toLowerCase()} and compare the current plants, sizes and prices. Read each product’s care guide to choose a suitable position.`,
  };
}
