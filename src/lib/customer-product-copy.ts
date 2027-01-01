/** Remove editorial instructions accidentally included in supplier descriptions. */
export function customerProductCopy(value: string | undefined): string | undefined {
  return value?.replace(/Please review the product image and confirm the material, dimensions and care instructions before publishing\.?/gi, '').trim() || undefined;
}

/** Presentation only. Keep ERP names and route identifiers available separately. */
export function customerProductName(name: string) {
  return name.trim()
    .replace(/Jewellary|Jewelry/gi, 'Jewellery')
    .replace(/Hanpainted/gi, 'Hand-Painted')
    .replace(/^Wooden Hand-painted (Warli|Lotus) design Round wall hager$/i, 'Hand-Painted $1 Round Wall Hanging')
    .replace(/^Hand-painted Wooden Fish Design Car Rear View Mirror Hanging$/i, 'Hand-Painted Wooden Fish Car Charm')
    .replace(/Multi\s*-\s*Purpose/gi, 'Multipurpose')
    .replace(/\bDesgin\b/g, 'Design')
    .replace(/\bHandpainted\b/gi, 'Hand-Painted')
    .replace(/\bHand-painted\b/g, 'Hand-Painted')
    .replace(/\bSet Of\b/g, 'Set of')
    .replace(/\bmadhubani painting\b/i, 'Madhubani Painting')
    .replace(/\s+\((\d+)\)$/, (_, number: string) => ' – Design ' + number.padStart(2, '0'));
}

/** Measurements printed in the studio's Lotus size guide (gallery image 5). */
export function lotusDimensions(productId: string, name?: string) {
  if (productId !== '01d6e373-a146-495e-836d-3977f323e3d0') return;
  const count = name?.match(/set of ([345])\b/i)?.[1];
  const lengths: Record<string, string> = { '3': '21.5', '4': '29', '5': '35' };
  if (count) return lengths[count] + ' in long · 3 in wide';
}
