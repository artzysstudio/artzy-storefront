export type ConceptVersion = {
  assetId: string;
  previewUrl: string;
  number: number;
  style: string;
  primary: string;
  secondary: string;
  palette?: string[];
  key: string;
};

export function versionHistory(history: ConceptVersion[], next: ConceptVersion) {
  return [...history.filter(item => item.assetId !== next.assetId), next];
}

// A concept can be reselected as inspiration, but editing the brief must
// never silently attach an old asset to the new order.
export function selectedVersion(history: ConceptVersion[], id: string, key: string) {
  return history.find(item => item.assetId === id && item.key === key);
}

export function previewAllowance(local: number | null, guest: number | null) {
  if (guest === null) return local;
  return Math.max(0, Math.min(local ?? guest, guest));
}

export function worldChoices(params: URLSearchParams, roomVersion?: {inspiration: string; palette: string[]; number: number; time: number}) {
  if (params.get('source') !== 'artzy-world') return null;
  const read = (name: string) => (params.get(name) || '').trim().slice(0, 90);
  const inspiration = read('inspiration');
  if (!inspiration) return null;
  const match = roomVersion?.inspiration === inspiration && Date.now() - roomVersion.time < 30 * 60 * 1000
    && Array.isArray(roomVersion.palette) && Number.isInteger(roomVersion.number) ? roomVersion : null;
  const palette = match ? match.palette.join(', ').slice(0,90) : read('palette');
  const finish = read('finish');
  const frame = read('frame');
  const output = /canvas/i.test(finish) ? 'Canvas' : /paint/i.test(finish) ? 'Hand-painted direction'
    : frame && frame !== 'none' ? 'Framed print' : 'Digital artwork';
  return {
    purpose: 'Home artwork', output,
    style: /abstract/i.test(inspiration) ? 'Modern abstract' : /floral|botanical|nature/i.test(inspiration)
      ? 'Botanical' : /folk|warli|madhubani|rajasthani/i.test(inspiration) ? 'Indian folk inspired'
      : /watercolou?r/i.test(inspiration) ? 'Watercolour' : inspiration,
    story: [inspiration, read('room'), read('size'), finish, frame && 'Frame ' + frame, palette,
      match && 'ArtzyAI version ' + match.number,
      read('vastu') !== 'not-requested' && read('vastu')].filter(Boolean).join(' · ').slice(0, 500),
    palette,
  };
}
