import { unitPrice } from '@/lib/pricing';
import { isStorefrontInventoryProduct, type Product } from '@/lib/api';
import type {
  GiftCandidateProduct,
  GiftIntent,
  GiftPackagingOption,
  GiftRecommendation,
  GiftRecommendationKind,
  GiftRecommendationResult,
} from './types';

export const GIFT_PACKAGING: GiftPackagingOption[] = [
  { id: 'standard-wrap', name: 'Standard Gift Wrap', description: 'Neat studio wrapping with a message card.', unitPrice: 0, preparationDays: 0, availability: 'available', imageStyle: 'standard' },
  { id: 'premium-wrap', name: 'Premium Gift Wrap', description: 'Premium layered wrapping and handwritten Artzy card.', unitPrice: 500, preparationDays: 1, availability: 'available', imageStyle: 'premium' },
  { id: 'eco-packaging', name: 'Eco-Friendly Packaging', description: 'Low-plastic kraft presentation; studio confirmation required.', unitPrice: 0, preparationDays: 1, availability: 'confirmation-required', imageStyle: 'eco' },
  { id: 'wedding-packaging', name: 'Wedding Packaging', description: 'Celebration styling matched to the wedding palette.', unitPrice: 0, preparationDays: 2, availability: 'confirmation-required', imageStyle: 'wedding' },
  { id: 'festive-packaging', name: 'Festive Packaging', description: 'Festive presentation planned for the selected occasion.', unitPrice: 0, preparationDays: 2, availability: 'confirmation-required', imageStyle: 'festive' },
  { id: 'corporate-packaging', name: 'Corporate Packaging', description: 'Brand-aware presentation for business gifting.', unitPrice: 0, preparationDays: 2, availability: 'confirmation-required', imageStyle: 'corporate' },
];

const normalise = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const includesAny = (haystack: string, needles: string[]) => needles.some((needle) => haystack.includes(needle));
const unique = <T,>(values: T[]) => Array.from(new Set(values));

const OCCASION_RULES: Array<[string, string[]]> = [
  ['birthday', ['birthday', 'birth day']], ['anniversary', ['anniversary']], ['wedding', ['wedding', 'marriage', 'couple']],
  ['housewarming', ['housewarming', 'new home']], ['baby-shower', ['baby shower']], ['corporate', ['corporate', 'business']],
  ['employee', ['employee', 'staff', 'team']], ['client', ['client']], ['festival', ['diwali', 'festival', 'festive']],
  ['thank-you', ['thank you', 'gratitude']], ['farewell', ['farewell', 'retirement']], ['teacher', ['teacher']],
  ['friendship', ['friend', 'friendship']], ['return-gift', ['return gift']],
];

const RECIPIENT_RULES: Array<[string, string[]]> = [
  ['her', ['wife', 'sister', 'mother', 'mom', 'daughter', 'woman', 'her']], ['him', ['husband', 'brother', 'father', 'dad', 'son', 'man', 'him']],
  ['couple', ['couple', 'newlywed']], ['child', ['child', 'kid', 'boy', 'girl']], ['parents', ['parents']], ['friend', ['friend']],
  ['colleague', ['colleague', 'coworker']], ['employee', ['employee', 'staff', 'team']], ['client', ['client']], ['teacher', ['teacher']], ['family', ['family']],
];

const STYLE_WORDS = ['handmade', 'artistic', 'colourful', 'colorful', 'elegant', 'minimal', 'traditional', 'contemporary', 'premium', 'eco-friendly', 'cute', 'decorative', 'functional'];

export function parseGiftIntent(text: string, current: GiftIntent): GiftIntent {
  const source = normalise(text);
  const occasion = OCCASION_RULES.find(([, words]) => includesAny(source, words))?.[0] || current.occasion;
  const recipient = RECIPIENT_RULES.find(([, words]) => includesAny(source, words))?.[0] || current.recipient;
  const quantityMatch = source.match(/(?:need|for|quantity|qty)\s*(\d{1,4})\b|\b(\d{1,4})\s*(?:gifts|employees|clients|people|pieces)/);
  const quantity = Math.max(1, Number(quantityMatch?.[1] || quantityMatch?.[2] || current.quantity || 1));
  const moneyMatches = Array.from(text.matchAll(/(?:₹|rs\.?|inr)?\s*([\d,]{2,})/gi)).map((match) => Number(match[1].replace(/,/g, ''))).filter(Boolean);
  const budget = moneyMatches.find((value) => value !== quantity) || current.budget;
  const mentionsPerGift = /per\s*(gift|piece|employee|client)/i.test(text);
  const mentionsTotal = /\btotal\b|within\s+(?:₹|rs|inr)?/i.test(text) && !mentionsPerGift;
  const budgetMode = mentionsPerGift ? 'per-gift' : mentionsTotal || quantity === 1 ? 'total' : current.budgetMode;
  const styles = unique([
    ...current.styles,
    ...STYLE_WORDS.filter((style) => source.includes(normalise(style))).map((style) => style === 'colorful' ? 'colourful' : style),
  ]);
  const personalisation = includesAny(source, ['personalised', 'personalized', 'custom name', 'with name']) ? 'name' : current.personalisation;

  return { ...current, occasion, recipient, quantity, budget, budgetMode, styles, personalisation, naturalLanguage: text };
}

// Match the product title first. A rear-view mirror charm is not a wall mirror.
const ideas = [
  [/car charm/, 'birthday friendship return-gift', 'friend colleague', 'A little colour for everyday drives.'],
  [/key holder/, 'housewarming', 'family parents', 'Give everyone a place to leave their keys by the door.'],
  [/coaster|storage jar|spoon stand|tray/, 'housewarming thank-you corporate', 'family colleague client parents', 'Useful for serving guests and settling into a new home.'],
  [/pen stand|desk/, 'birthday corporate employee client teacher farewell', 'friend colleague employee client teacher', 'A hand-finished accent for a desk they use every day.'],
  [/mirror|jharokha|mughal frame/, 'wedding anniversary', 'couple parents', 'A decorative focal point for a shared room.'],
  [/lotus|elephant|wall hang/, 'festival wedding housewarming', 'family couple', 'A welcoming detail for an entrance or a favourite corner.'],
  [/dhup|dhoop|agarbatti|diwali|saraswati/, 'festival return-gift thank-you', 'family parents', 'A small accent for a festive display or prayer space.'],
  [/painting|artwork|artisanal/, 'wedding anniversary festival', 'couple parents', 'A piece to display together and remember the occasion.'],
  [/flower pot|keepsake|box/, 'birthday friendship thank-you', 'friend her him', 'A colourful detail to make a favourite corner feel personal.'],
] as const;

const ideaFor = (product: Product) => ideas.find(([pattern]) => pattern.test(normalise(product.name)));
const tags = (list?: string[]) => (list ?? []).map(value => normalise(value).replace(/ /g, '-'));

function derivedTags(product: Product): Pick<GiftCandidateProduct, 'occasionTags' | 'recipientTags' | 'styleTags'> {
  const idea = ideaFor(product);
  const source = normalise(product.name + ' ' + product.category);
  const styleTags = ['handmade', 'artistic', ...tags(product.style), ...tags(product.giftStyles)];
  if (/hand ?painted|colour|color|flower pot|charm/.test(source)) styleTags.push('colourful');
  if (/madhubani|warli|rajasthani|saraswati|traditional/.test(source)) styleTags.push('traditional');
  if (/mirror|frame|decorative|wall/.test(source) && !source.includes('car charm')) styleTags.push('decorative', 'elegant');
  if (/stand|holder|coaster|spoon|storage|utility/.test(source)) styleTags.push('functional');
  return {
    occasionTags: unique([...tags(product.giftOccasions), ...tags(product.occasion), ...(idea?.[1].split(' ') ?? [])]),
    recipientTags: unique([...tags(product.giftRecipients), ...(idea?.[2].split(' ') ?? [])]),
    styleTags: unique(styleTags),
  };
}

export function toGiftCandidate(product: Product, requiredQuantity = 1): GiftCandidateProduct | null {
  if (!isStorefrontInventoryProduct(product) || product.giftEligible === false) return null;
  const variants = (product.variants || []).map((variant, index) => ({ ...variant, key: String(variant.id || variant.sku || index) }));
  const selected = variants.filter(variant => variant.isAvailable !== false && Number(variant.quantity ?? product.quantity) >= requiredQuantity)
    .sort((a, b) => unitPrice(product, a) - unitPrice(product, b))[0];
  if (variants.length && !selected) return null;
  if (selected) product = { ...product, price: unitPrice(product, selected), salePrice: null, quantity: selected.quantity ?? product.quantity, images: selected.imageUrl ? [selected.imageUrl, ...product.images] : product.images };
  const explicitLead = Number.parseInt(product.leadTime || '', 10);
  return {
    product,
    variantId: selected?.key,
    variantLabel: selected?.name || selected?.title,
    ...derivedTags(product),
    personalisationOptions: product.personalizationOptions || [],
    productionDays: Number.isFinite(explicitLead) ? explicitLead : null,
    productionStatus: product.availability === 'made_to_order' ? 'made-to-order' : product.leadTime ? 'ready-stock' : 'confirmation-required',
  };
}

const perGiftBudget = (intent: GiftIntent) => intent.budgetMode === 'per-gift' ? intent.budget : Math.floor(intent.budget / Math.max(1, intent.quantity));
const totalBudget = (intent: GiftIntent) => intent.budgetMode === 'per-gift' ? intent.budget * intent.quantity : intent.budget;
const priceOf = (candidate: GiftCandidateProduct) => unitPrice(candidate.product);

function relevance(candidate: GiftCandidateProduct, intent: GiftIntent): number {
  let score = 10;
  if (intent.occasion && candidate.occasionTags.includes(intent.occasion)) score += 24;
  if (intent.recipient && candidate.recipientTags.includes(intent.recipient)) score += 16;
  score += intent.styles.filter((style) => candidate.styleTags.includes(style)).length * 10;
  if (tags(candidate.product.giftOccasions).includes(intent.occasion)) score += 20;
  if (tags(candidate.product.giftRecipients).includes(intent.recipient)) score += 12;
  if (intent.occasion === 'wedding' && candidate.product.name.toLowerCase().includes('mirror')) score += 14;
  if (intent.occasion === 'housewarming' && /key holder|coaster/i.test(candidate.product.name)) score += 16;
  return score;
}

function deliveryEligible(candidate: GiftCandidateProduct, intent: GiftIntent, packaging: GiftPackagingOption): boolean {
  if (intent.deliveryWindow === 'no-rush') return true;
  if (intent.deliveryWindow === 'two-days') return candidate.productionDays !== null && candidate.productionDays + packaging.preparationDays <= 1;
  if (intent.deliveryWindow === 'three-five-days') return candidate.productionDays !== null && candidate.productionDays + packaging.preparationDays <= 3;
  if (intent.deliveryWindow === 'one-week') return candidate.productionDays === null || candidate.productionDays + packaging.preparationDays <= 5;
  if (!intent.requiredDate) return true;
  const days = Math.ceil((new Date(intent.requiredDate).getTime() - Date.now()) / 86400000);
  return days >= 7 || (candidate.productionDays !== null && candidate.productionDays + packaging.preparationDays + 2 <= days);
}

function buildRecommendation(
  kind: GiftRecommendationKind,
  items: GiftCandidateProduct[],
  intent: GiftIntent,
  packaging: GiftPackagingOption,
  score: number,
): GiftRecommendation {
  const quantity = Math.max(1, intent.quantity);
  const productUnit = items.reduce((sum, item) => sum + priceOf(item), 0);
  const products = productUnit * quantity;
  const packagingTotal = packaging.unitPrice * quantity;
  const personalisation = 0;
  const total = products + packagingTotal + personalisation;
  const budget = totalBudget(intent);
  const labels: Record<GiftRecommendationKind, string> = { 'best-match': 'Best Match', 'best-value': 'Best Value', 'something-special': 'Something Special' };
  const uses = unique(items.map(item => ideaFor(item.product)?.[3]).filter((text): text is NonNullable<typeof text> => !!text));
  const reason = uses.join(' ') || 'Selected for your budget and the quantity you need.';
  return {
    id: `${kind}-${items.map((item) => item.product.id).join('-')}`,
    kind,
    label: labels[kind],
    items,
    quantity,
    reason,
    packaging,
    personalisation: intent.personalisation,
    dispatchMessage: items.every((item) => item.productionDays !== null) ? 'Estimated dispatch shown from catalogue lead time; delivery is confirmed at checkout.' : 'Studio dispatch confirmation required before an exact date is promised.',
    stockMessage: quantity > 1 ? `${quantity} matching units verified in current stock.` : 'Available in current studio stock.',
    score,
    pricing: { products, personalisation, packaging: packagingTotal, delivery: 0, tax: 0, total, budget, remaining: budget - total },
    additions: [],
  };
}

export function recommendGifts(products: Product[], intent: GiftIntent, packagingOptions = GIFT_PACKAGING): GiftRecommendationResult {
  const packaging = packagingOptions.find((item) => item.id === intent.packagingId && item.availability === 'available') || packagingOptions[0];
  const candidates = products.map(product => toGiftCandidate(product, intent.quantity)).filter((item): item is GiftCandidateProduct => Boolean(item));
  const excluded = { stock: products.length - candidates.length, budget: 0, personalisation: 0, delivery: 0, quantity: 0 };
  const budgetEach = perGiftBudget(intent);
  const needsPersonalisation = intent.personalisation !== 'none';

  const feasible = candidates.filter((candidate) => {
    if (Number(candidate.product.quantity || 0) < intent.quantity) { excluded.quantity += 1; return false; }
    if (['corporate', 'employee', 'client'].includes(intent.occasion) &&
        !candidate.occasionTags.includes(intent.occasion) && !candidate.product.bulkGiftEligible) return false;
    if (needsPersonalisation && !candidate.personalisationOptions.includes(intent.personalisation)) { excluded.personalisation += 1; return false; }
    if (!deliveryEligible(candidate, intent, packaging)) { excluded.delivery += 1; return false; }
    if (priceOf(candidate) + packaging.unitPrice > budgetEach) { excluded.budget += 1; return false; }
    return true;
  }).sort((a, b) => relevance(b, intent) - relevance(a, intent) || priceOf(a) - priceOf(b));

  // Variants and repeated ERP titles should not crowd out other kinds of gifts.
  const family = (item: GiftCandidateProduct) => /fish car charm/i.test(item.product.name) ? 'fish car charm'
    : normalise(item.product.name.replace(/ · (Blue|Green)$/, '').replace(/\s*(?:– Design \d+|\(\d+\))$/i, ''));
  const families = new Set<string>();
  const pool = feasible.filter(item => {
    const key = family(item);
    if (families.has(key)) return false;
    families.add(key);
    return true;
  }).slice(0, 28);
  const combos: Array<{ items: GiftCandidateProduct[]; score: number; unitTotal: number }> = [];
  for (const item of pool) combos.push({ items: [item], score: relevance(item, intent), unitTotal: priceOf(item) });
  if (intent.quantity === 1) {
    for (let a = 0; a < Math.min(pool.length, 18); a += 1) for (let b = a + 1; b < Math.min(pool.length, 18); b += 1) {
      const items = [pool[a], pool[b]];
      const unitTotal = items.reduce((sum, item) => sum + priceOf(item), 0);
      if (unitTotal + packaging.unitPrice <= budgetEach) combos.push({ items, unitTotal, score: relevance(pool[a], intent) + relevance(pool[b], intent) + 5 });
    }
    for (let a = 0; a < Math.min(pool.length, 10); a += 1) for (let b = a + 1; b < Math.min(pool.length, 10); b += 1) for (let c = b + 1; c < Math.min(pool.length, 10); c += 1) {
      const items = [pool[a], pool[b], pool[c]];
      const unitTotal = items.reduce((sum, item) => sum + priceOf(item), 0);
      if (unitTotal + packaging.unitPrice <= budgetEach) combos.push({ items, unitTotal, score: items.reduce((sum, item) => sum + relevance(item, intent), 0) + 8 });
    }
  }

  // Prefer related pieces and studio pairings over simply spending the full budget.
  for (const combo of combos) {
    const { items } = combo;
    const paired = items.some(a => items.some(b => a !== b && a.product.recommendedPairings?.includes(b.product.id)));
    const complementary = items.length > 1 && items.every(item => item.occasionTags.includes(intent.occasion))
      && new Set(items.map(item => ideaFor(item.product))).size === items.length;
    combo.score = combo.score / items.length + (paired ? 15 : complementary ? 9 : items.length > 1 ? -8 : 0);
  }
  const byMatch = [...combos].sort((a, b) => b.score - a.score || a.unitTotal - b.unitTotal);
  const best = byMatch[0];
  const overlaps = (combo: typeof combos[number], other?: typeof combo) =>
    combo.items.some(item => other?.items.includes(item));
  const byValue = [...combos].sort((a, b) => {
    const fits = (combo: typeof a) => combo.items.every(item => item.occasionTags.includes(intent.occasion));
    return Number(fits(b)) - Number(fits(a)) || a.unitTotal - b.unitTotal || b.score - a.score;
  });
  const value = byValue.find(combo => !overlaps(combo, best) && combo.items.every(item => item.occasionTags.includes(intent.occasion)))
    || byValue.find(combo => !overlaps(combo, best)) || byValue.find(combo => combo !== best);
  const alternatives = byMatch.filter(combo => combo !== best && combo !== value);
  const special = alternatives.find(combo => !overlaps(combo, best) && !overlaps(combo, value)) || alternatives[0];
  const chosen: Array<[GiftRecommendationKind, typeof combos[number] | undefined]> = [
    ['best-match', best], ['best-value', value], ['something-special', special],
  ];
  const seen = new Set<string>();
  const recommendations = chosen.flatMap(([kind, combo]) => {
    if (!combo) return [];
    const key = combo.items.map((item) => item.product.id).sort().join('|');
    if (seen.has(key)) return [];
    seen.add(key);
    return [buildRecommendation(kind, combo.items, intent, packaging, combo.score)];
  });
  for (const recommendation of recommendations) {
    recommendation.additions = pool.filter((candidate) => candidate.occasionTags.includes(intent.occasion) && !recommendation.items.some((item) => item.product.id === candidate.product.id) && priceOf(candidate) * intent.quantity <= recommendation.pricing.remaining).slice(0, 3);
  }

  const relaxations: GiftRecommendationResult['relaxations'] = [];
  if (!recommendations.length) {
    if (excluded.delivery) relaxations.push('delivery');
    if (excluded.personalisation) relaxations.push('personalisation');
    if (excluded.quantity) relaxations.push('quantity');
    if (excluded.budget) relaxations.push('budget');

  }
  const message = recommendations.length
    ? `${recommendations.length} validated gift plan${recommendations.length === 1 ? '' : 's'} found within ${intent.budgetMode === 'per-gift' ? 'the per-gift' : 'your total'} budget.`
    : !candidates.length
      ? 'No ready-stock gifts are currently available. Browse custom gifting or check back for new studio pieces.'
      : needsPersonalisation && excluded.personalisation
      ? 'No current studio product confirms the requested personalisation. Remove personalisation to see ready-stock gifts, or send the studio a custom brief.'
      : intent.quantity > 1 && excluded.quantity
        ? 'Current verified stock cannot fulfil that quantity as one repeated gift. Reduce the quantity or ask the studio to confirm made-to-order capacity.'
        : 'No verified gift exactly matches every requirement. Relax one option below to see the closest safe alternative.';
  return { intent, recommendations, eligibleProductCount: feasible.length, excluded, message, relaxations };
}
