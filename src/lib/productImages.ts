export type CatalogueImage = { image: string; is_primary?: boolean; alt_text?: string; color_id?: number | null };

function filename(image: CatalogueImage) {
  const parts = image.image.split(/[/?#]/).filter(Boolean);
  return parts[parts.length - 1]?.toLowerCase() || '';
}

export function imageRole(image: CatalogueImage): 'hero' | 'top' | 'care' | 'pot' | 'other' {
  const name = filename(image);
  if (/self[-_ ]?watering|reservoir/.test(name)) return 'pot';
  if (/care[-_ ]?|benefits|infographic|guide|poster/.test(name)) return 'care';
  if (/top[-_ ]?view/.test(name)) return 'top';
  if (/lifestyle[-_ ]?hero|01[-_]lifestyle|01[-_]hero/.test(name)) return 'hero';
  return 'other';
}

// Keep curated product photos ahead of explanatory artwork, without changing the source assets.
export function productPhoto<T extends CatalogueImage>(images: T[]): T | undefined {
  const usable = images.filter(image => !!image?.image);
  const photographs = usable.filter(image => !['care', 'pot', 'top'].includes(imageRole(image)));
  return photographs.find(image => image.is_primary) || photographs.find(image => imageRole(image) === 'hero') || photographs[0] || usable.find(image => imageRole(image) === 'top') || usable[0];
}

export function productPhotos<T extends CatalogueImage>(images: T[]): T[] {
  const photo = productPhoto(images);
  if (!photo) return [];
  const candidates = [photo, ...images.filter(image => imageRole(image) === 'top' || imageRole(image) === 'hero')];
  return candidates.filter((image, index) => candidates.findIndex(other => other.image === image.image) === index);
}

export function productImageAlt(name: string, image: CatalogueImage | undefined, index = 0): string {
  if (!image) return name;
  if (image.alt_text?.trim()) return image.alt_text.trim();
  switch (imageRole(image)) {
    case 'hero': return `${name} in its Rastlina planter in a styled setting`;
    case 'top': return `Top view of ${name} foliage`;
    case 'care': return `${name} plant care guide`;
    case 'pot': return `${name} self-watering pot and reservoir guide`;
    default: return index === 0 ? `${name} product photo` : `${name} gallery image ${index + 1}`;
  }
}

export function publicCatalogueImage(value: string): string | undefined {
  try {
    const url = new URL(value, 'https://www.rastlina.com');
    return url.protocol === 'https:' && ['api.rastlina.com', 'www.rastlina.com', 'rastlina.com'].includes(url.hostname) ? url.href : undefined;
  } catch { return undefined; }
}
