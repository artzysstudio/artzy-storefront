'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { revealCreative } from '@/hooks/useCreativeStep';
import { previewAllowance, selectedVersion, versionHistory, type ConceptVersion } from '@/lib/creative-versions';
import { getCreativeUsage, createConsent, createCreativeJob, deleteCreativeAsset, uploadReference, waitForCreativeJob, type CreativeJobRequest, type CreativeState, type CreativeTool } from '@/lib/artzyai';

type Variant = 'personalised' | 'caricature' | 'namePlate' | 'digitalArt' | 'gift' | 'artzyWorld';
type Props = {
  variant: Variant;
  title: string;
  purpose: string;
  style: string;
  palette: string[];
  exactText?: string;
  secondaryText?: string;
  aspectRatio?: CreativeJobRequest['aspectRatio'];
  enabled?: boolean;
  disabledHint?: string;
  referenceFiles?: File[];
  referenceConsent?: boolean;
  studioMessage: string;
  maxGenerations?: number;
  quotaKey?: string;
  onSelection?: (version: ConceptVersion | null) => void;
};

const toolByVariant: Record<Variant, CreativeTool> = { personalised: 'custom_art', caricature: 'caricature', namePlate: 'name_plate', digitalArt: 'digital_art', gift: 'gift', artzyWorld: 'room_art' };
const approvedFallback: Record<Variant, string> = { personalised: 'botanical', caricature: 'watercolour', namePlate: 'botanical', digitalArt: 'abstract', gift: 'warm', artzyWorld: 'abstract' };

function approvedStyle(variant: Variant, style: string): string {
  const lowered = style.toLowerCase();
  const tokens = ['watercolour', 'cute cartoon', 'editorial', 'storybook', 'minimal line', 'festive indian', 'botanical', 'warli-inspired', 'madhubani-inspired', 'geometric', 'lotus', 'floral', 'rajasthani-inspired', 'abstract', 'landscape', 'still life', 'figurative', 'nature', 'animals', 'warm', 'festive', 'minimal', 'heritage', 'playful'];
  return tokens.find(token => lowered.includes(token)) || approvedFallback[variant];
}

export default function ArtzyAICreativeTool({ variant, title, purpose, style, palette, exactText = '', secondaryText = '', aspectRatio = '1:1', enabled = true, disabledHint = 'Complete the choices above first.', referenceFiles = [], referenceConsent = false, studioMessage, maxGenerations, quotaKey, onSelection }: Props) {
  const [state, setState] = useState<CreativeState>('introduction');
  const [progress, setProgress] = useState('');

  const [history, setHistory] = useState<ConceptVersion[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [allowance, setAllowance] = useState<number | null>(null);
  const [checking, setChecking] = useState(true);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState('');
  const [generationCount, setGenerationCount] = useState(0);
  const pending = useRef(false);
  const serial = useRef(0);
  const results = useRef<HTMLDivElement>(null);
  const tool = toolByVariant[variant];
  const storageKey = quotaKey ? 'artzyai-preview-count:' + quotaKey : '';
  const localLimit = typeof maxGenerations === 'number' ? Math.max(0, maxGenerations - generationCount) : null;
  const remaining = previewAllowance(localLimit, allowance);
  const busy = state === 'generating' || removing;
  const key = JSON.stringify([purpose, style, palette, exactText, secondaryText, aspectRatio,
    referenceFiles.map(file => [file.name, file.size, file.lastModified]), referenceConsent]);
  const selected = selectedVersion(history, selectedId, key);
  const refresh = useCallback(async () => {
    try {
      const usage = await getCreativeUsage();
      const guest = !localStorage.getItem('artzy_customer_access_token');
      if (guest && typeof usage.guestPreviewsRemaining === 'number') setAllowance(usage.guestPreviewsRemaining);
      else setAllowance(null);
    } catch { /* The service enforces its limits even if usage is unavailable. */ }
    finally { setChecking(false); }
  }, []);
  useEffect(() => {
    if (enabled) void refresh();
  }, [enabled, refresh]);
  useEffect(() => {
    const assetId = selected?.assetId || null;
    window.dispatchEvent(new CustomEvent('artzy:concept-asset', { detail: { tool, assetId } }));
    onSelection?.(selected || null);
  }, [selected, tool, onSelection]);

  useEffect(() => {
    if (!storageKey) return;
    const saved = Number(window.sessionStorage.getItem(storageKey) || 0);
    if (Number.isFinite(saved) && saved > 0) setGenerationCount(Math.min(saved, maxGenerations || saved));
  }, [maxGenerations, storageKey]);

  async function generate() {
    if (!enabled || remaining === 0 || pending.current || busy || checking) return;
    pending.current = true;
    let outOfCredits = false;
    setState('generating'); setProgress('Preparing your preview'); setError('');
    try {
      if (referenceFiles.length && !referenceConsent) throw new Error('Confirm reference-image processing consent before generating.');
      let consentId: string | undefined;
      let referenceAssetIds: string[] = [];
      if (referenceFiles.length) {
        const consent = await createConsent({ tool: toolByVariant[variant], imageProcessing: true, aiGeneration: true, temporaryStorage: true, studioHandoff: false, trainingOptIn: false });
        consentId = consent.consentId;
        referenceAssetIds = await Promise.all(referenceFiles.map(async file => (await uploadReference(file, consent.consentId)).assetId));
      }
      const queued = await createCreativeJob({ sourceApp: 'artzy-storefront', tool: toolByVariant[variant], mode: 'preview', purpose: purpose.slice(0, 500), style: approvedStyle(variant, style), palette: palette.slice(0, 6), outputFormat: 'jpeg', aspectRatio, referenceAssetIds, customerTextOverlay: exactText, storefrontContext: { page: window.location.pathname, variant, requestedPurpose: purpose.slice(0, 500) }, erpContext: {}, consentId });
      const completed = await waitForCreativeJob(queued.jobId, setProgress);
      if (completed.status === 'moderation_blocked') { setState('moderation_blocked'); setError(completed.customerMessage); return; }
      if (completed.status !== 'completed' || !completed.previewUrl || !completed.assetId) throw new Error(completed.customerMessage || 'The preview could not be created.');
      const next = {
        assetId: completed.assetId, previewUrl: completed.previewUrl, number: ++serial.current,
        primary: exactText, secondary: secondaryText, style, key, palette,
      };
      setHistory(current => versionHistory(current, next));
      setSelectedId(next.assetId);
      setState('completed');
      setAllowance(count => count === null ? null : Math.max(0, count - 1));
      requestAnimationFrame(() => revealCreative(results.current));

      if (typeof maxGenerations === 'number') {
        setGenerationCount(current => {
          const next = Math.min(maxGenerations, current + 1);
          if (storageKey) window.sessionStorage.setItem(storageKey, String(next));
          return next;
        });
      }
    } catch (reason) {
      const typed = reason as Error & { category?: string };
      setState(typed.category === 'credits_unavailable' ? 'credits_unavailable' : 'failed');
      setError(typed.message);
      outOfCredits = typed.category === 'credits_unavailable';
    } finally {
      if (outOfCredits) setAllowance(0);
      else await refresh();
      pending.current = false;
    }
  }

  async function remove(item: ConceptVersion) {
    if (busy || !window.confirm('Delete version ' + item.number + '? This cannot be undone.')) return;
    setRemoving(true);
    try {
      await deleteCreativeAsset(item.assetId);
      setHistory(list => list.filter(v => v.assetId !== item.assetId));
      if (selectedId === item.assetId) setSelectedId('');
      setError('');
    } catch { setError('Deletion failed. Your version is still here. Please try again.'); }
    finally { setRemoving(false); }
  }

  async function share(item: ConceptVersion) {
    try {
      const response = await fetch(item.previewUrl);
      if (!response.ok) throw Error();
      const blob = await response.blob();
      if (!blob.type.startsWith('image/')) throw Error();
      const file = new File([blob], 'artzyai-version-' + item.number + '.' + blob.type.split('/')[1].replace('jpeg','jpg'), {type:blob.type});
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ title, text: 'ArtzyAI concept for studio review', files: [file] });
      else {
        const href = URL.createObjectURL(file);
        const anchor = document.createElement('a');
        anchor.href = href; anchor.download = file.name; anchor.click();
        window.setTimeout(() => URL.revokeObjectURL(href), 1000);
      }
    } catch (reason) {
      if ((reason as Error).name !== 'AbortError') setError('Unable to save this image. Try again or ask the studio for help.');
    }
  }

  const whatsapp = 'https://wa.me/919158680722?text=' + encodeURIComponent(studioMessage.trim() +
    (selected ? '\nMy choice is ArtzyAI version ' + selected.number + ' (' + selected.style + '). I will attach the saved image.' : ''));
  return <section className="artzyai-tool creative-versions" aria-labelledby={'artzyai-' + variant + '-title'}>
    <header className="artzyai-tool__intro">
      <span>Artzy Muse · Powered by ArtzyAI</span>
      <h3 id={'artzyai-' + variant + '-title'}>{title}</h3>
      <p>Compare ideas here. Your artist will confirm the final design, price and delivery.</p>
      <small>Save your favourites before leaving this page. {variant === 'namePlate' && 'Lettering is a guide. The artist will confirm spelling before painting.'}</small>
    </header>
    <div className="artzyai-tool__stage" aria-busy={busy}>
      {history.length > 0 && <div className="version-list" ref={results} tabIndex={-1} aria-label="Compare your versions">
        {history.map(item => <article key={item.assetId} className={item === selected ? 'is-chosen' : ''}>
          <button type="button" aria-pressed={item === selected} disabled={busy || item.primary !== exactText || item.secondary !== secondaryText}
            onClick={() => {
              setHistory(items => items.map(v => v === item ? {...v, key} : v));
              setSelectedId(item.assetId);
            }} aria-label={'Choose version ' + item.number}>
            <figure className="artzyai-tool__result">
              <img src={item.previewUrl} alt={'ArtzyAI version ' + item.number + ' · ' + item.style}/>
              {item.primary && <div className="artzyai-tool__wording"><strong>{item.primary}</strong><small>{item.secondary}</small></div>}
            </figure>
            <b>Version {item.number} {item === selected ? '✓ Selected' : '· Choose'}</b>
            <span>{item.style}</span>
            {(item.primary !== exactText || item.secondary !== secondaryText) && <small>Different wording</small>}
          </button>
          <div><button type="button" onClick={() => void share(item)}>Save image</button>
            <button type="button" disabled={busy} onClick={() => void remove(item)}>Delete</button></div>
        </article>)}
      </div>}
      <div className="version-options">
        <div role="status" aria-live="polite">
          {state === 'generating' ? progress + '… Keep this page open.' : !enabled ? disabledHint :
            checking ? 'Checking your previews…' : remaining === 0 ? 'No previews left. You can still ask the studio for help.' :
            remaining === null ? 'Your ArtzyAI account allowance applies.' :
            remaining + (remaining === 1 ? ' preview remaining' : ' previews remaining')}
        </div>
        {history.length > 0 && !selected && <small>Choose a version to include it with your current brief, or create a new one.</small>}
        {error && <p className="artzyai-tool__error" role="alert">{error}</p>}
        {remaining !== 0 && <button className="creative-action" type="button" disabled={!enabled || busy || checking} onClick={generate}>
          {state === 'generating' ? 'Creating…' : history.length ? 'Create another version' : 'Imagine with ArtzyAI'}
        </button>}
        {variant === 'namePlate' && <a href="#name-plate-live-preview">Check the exact lettering</a>}
        {selected && <small>Save the image and attach it in WhatsApp. Your brief opens as editable text.</small>}
        <a href={whatsapp} target="_blank" rel="noreferrer">Ask the studio on WhatsApp</a>
      </div>
    </div>
  </section>;
}
