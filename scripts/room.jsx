import { render } from 'preact';
import { useCallback, useState } from 'preact/hooks';
import ArtzyAICreativeTool from '@/components/ArtzyAICreativeTool';
import '@/app/creative.css';
import './room.css';

// Keep the existing room picker, controls, stock path and photo processing.
// Only explicitly selected sample artwork may receive a concept overlay.
const versions = new Map();
const host = document.createElement('div');
host.className = 'room-ideas';
const imageSelector = '.wall-art img, .final-selection-card > img, .room-preview-dialog img';
const samplePath = '/concepts/muse-samples/';
const sample = image => image?.getAttribute('src')?.startsWith(samplePath);
function paint() {
  document.querySelectorAll(imageSelector).forEach(image => {
    const version = sample(image) && versions.get(image.getAttribute('src'));
    if (version) {
      if (image.getAttribute('srcset') !== version.previewUrl) image.setAttribute('srcset', version.previewUrl);
      image.dataset.artzyVersion = String(version.number);
    } else if (image.dataset.artzyVersion) {
      image.removeAttribute('srcset');
      delete image.dataset.artzyVersion;
    }
  });
}
function Direction({ artwork, active }) {
  const [colours, setColours] = useState('Warm terracotta, ivory and olive');
  const [selected, setSelected] = useState(null);
  const select = useCallback(item => {
    setSelected(item);
    if (item) versions.set(artwork.src, item);
    else versions.delete(artwork.src);
    paint();
  }, [artwork.src]);
  return <details hidden={!active} className="room-generator">
    <summary>Create artwork for this wall with Artzy Muse</summary>
    <p>Use {artwork.name} as inspiration. Only the design description and palette go to ArtzyAI. Your room photo stays on this device.</p>
    <label>Choose your colours
      <select value={colours} onChange={event => setColours(event.currentTarget.value)}>
        {['Warm terracotta, ivory and olive', 'Indigo, gold and ivory', 'Sage, sand and cream', 'Charcoal, linen and white'].map(label => <option key={label}>{label}</option>)}
      </select>
    </label>
    <ArtzyAICreativeTool variant="artzyWorld" enabled={active} title={artwork.name}
      purpose={'Create an individual wall art print inspired by ' + artwork.name + '. Artwork only, without a room, frame or lettering.'}
      style={artwork.name} palette={colours.split(', ')} aspectRatio="4:5"
      studioMessage={'I would like a custom artwork inspired by ' + artwork.name + ' in ' + colours + '.'}
      onSelection={select} />
    {selected && <button type="button" className="creative-action" onClick={() =>
      document.querySelector('.interactive-room')?.scrollIntoView({block:'center'})}>See version {selected.number} on the wall</button>}
  </details>;
}
const visited = new Map();
let current = '';
let finalText;
function sync() {
  const panel = document.querySelector('[data-workflow-step="3"]');
  const stage = document.querySelector('.interactive-room');
  const image = stage?.querySelector('.wall-art img');
  const src = sample(image) ? image.getAttribute('src') : '';
  const active = panel && !panel.hidden && src;
  if (panel && host.parentNode !== panel) {
    const anchor = panel.querySelector('.preview-source-actions') || panel.querySelector('header');
    anchor?.after(host);
  }
  if (host.hidden !== !active) host.hidden = !active;
  if (active && src !== current) {
    current = src;
    visited.set(src, {src, name:image.alt});
    render(<>{Array.from(visited.values(), artwork =>
      <Direction key={artwork.src} artwork={artwork} active={artwork.src === src} />)}</>, host);
  }
  const summary = document.querySelector('[data-workflow-step="4"] header p');
  const finalImage = document.querySelector('.final-selection-card > img');
  if (summary && finalImage) {
    finalText ??= summary.textContent;
    const version = versions.get(finalImage.getAttribute('src'));
    // Carry only non-sensitive direction details into the editable brief in this tab.
    try {
      const key = 'artzy-world-direction';
      if (version) sessionStorage.setItem(key, JSON.stringify({
        inspiration: version.style, number: version.number, palette: version.palette, time: Date.now(),
      }));
      else sessionStorage.removeItem(key);
    } catch { /* The URL still carries the original room choices. */ }
    const text = !sample(finalImage) ? finalText : version
      ? 'Version ' + version.number + ' is a custom concept. Save it before leaving and attach it to your studio enquiry.'
      : 'This is a sample for custom artwork. Continue with your plan or ask the studio for a quote.';
    if (summary.textContent !== text) summary.textContent = text;
  }
  paint();
}
new MutationObserver(sync).observe(document.body, { childList:true, subtree:true, attributes:true, attributeFilter:['hidden','src'] });
sync();
