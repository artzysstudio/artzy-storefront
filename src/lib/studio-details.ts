import type { Product } from './api';

// Fallbacks transcribed from individual studio gallery cards. Do not extend
// a measurement to similar-looking products or infer units from photographs.
const guides: Record<string, Partial<Product>> = {
  'BLK-E79F8EEE578E': { dimensions: '4 in high · 3.2 in diameter' }, // image 5
  'ART-MUR0F46P': { dimensions: '3.5 in high · 2.5 × 2.5 in base' }, // image 3
  'ART-MSFUCV26': { dimensions: '2 in high · 2 in wide' }, // image 5
  'ART-MU121PW8': { dimensions: '45 in long' }, // image 3
  'ART-MUL6Y4M2': { dimensions: 'Small jar 6.5 × 4 in · Large jar 8 × 5 in (height × width)' }, // image 3
  'BLK-D49952080715': { frameDimensions: '18 in high · 9 in wide', hanging: 'Rear hanger shown in the gallery' }, // image 2
  'BLK-2646': { material: 'Wood', contents: '2 coasters' },
};

// Colour and motif from the studio cover photos. Keep separate ERP stock lines.
const designs: Record<string, string> = {
  'BLK-162705EAC82C': 'Red & Ivory',
  'BLK-B7EBD3575D5B': 'Red & Green',
  'ART-MS2WQRQM': 'Turquoise & Red',
  'BLK-589228FCC2F7': 'Blue',
  'BLK-377EB3F12EBD': 'Green',
};

export function studioDetails(product: Product, name: string) {
  const sku = product.sku || '';
  const guide = guides[sku];
  const mirror = /wooden mirror frame/i.test(product.category);
  const wood = /\bwooden\b/i.test(name + ' ' + product.category) || sku === 'BLK-E79F8EEE578E';
  const design = designs[sku];
  const fish = name === 'Hand-Painted Wooden Fish Car Charm';
  const display = fish && design ? design + ' Fish Car Charm'
    : name === 'Rang Mahal Mirror' && design ? name + ' · ' + design : name;
  return {
    name: display,
    material: product.material || guide?.material || (mirror ? 'Hand-painted wooden frame' : wood ? 'Wood' : undefined),
    dimensions: product.dimensions || guide?.dimensions,
    frameDimensions: product.frameDimensions || guide?.frameDimensions,
    hanging: product.hanging || guide?.hanging,
    contents: product.contents || guide?.contents,
    colorPalette: product.colorPalette?.length ? product.colorPalette : design?.split(' & '),
    careInstructions: product.careInstructions || (mirror ? 'Dust the painted frame gently with a soft, dry cloth. Avoid spraying cleaner directly onto the frame.' : undefined),
  };
}
