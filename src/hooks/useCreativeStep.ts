'use client';

import { useEffect, useRef } from 'react';

export function revealCreative(target: HTMLElement | null) {
  if (!target) return;
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
  const header = document.querySelector('.store-header')?.getBoundingClientRect().height ?? 84;
  const builder = target.closest('.plate-builder,.digital-wizard');
  const sticky = builder?.querySelectorAll('.plate-builder__steps,.digital-wizard__steps,.plate-builder__preview-panel');
  let inset = 0;
  sticky?.forEach(element => {
    if (getComputedStyle(element).position === 'sticky' && element.getBoundingClientRect().width >= builder!.clientWidth * .8)
      inset += element.getBoundingClientRect().height;
  });
  window.scrollBy({ top: target.getBoundingClientRect().top - header - inset - 18, behavior: 'instant' });
}

// Focus the new question only on a deliberate step change. Leave a fresh
// page load, browser history and ordinary text edits at their current position.
export function useCreativeStep(id: string, step: number, question: string) {
  const previous = useRef(step);
  useEffect(() => {
    const root = document.getElementById(id);
    if (!root) return;
    const target = root.querySelector<HTMLElement>(question);
    const hint = target?.querySelector('legend,h3')?.textContent || '';
    root.dataset.museStep = hint;
    const notify = () => window.dispatchEvent(new CustomEvent('artzy:step', {detail: hint}));
    notify();
    if (previous.current !== step) {
      previous.current = step;
      revealCreative(target);
    }
    const controls = root.querySelector('.plate-builder__controls,.digital-wizard__controls');
    const bar = root.querySelector('.digital-mobile-bar,.plate-mobile-bar');
    if (!controls || !bar) return;
    const nav = controls.querySelector('.plate-builder__nav,.digital-wizard__nav');
    const update = () => {
      const box = controls.getBoundingClientRect();
      // Never remove an in-flow button between the input blur and its click.
      const belowFold = (nav || controls).getBoundingClientRect().bottom > innerHeight;
      const active = box.top < innerHeight - 110 && belowFold && !controls.querySelector('input:focus,textarea:focus');
      root.classList.toggle('show-creative-bar', active);
    };
    const resize = new ResizeObserver(update);
    resize.observe(controls);
    update();
    window.addEventListener('scroll', update, {passive: true});
    window.addEventListener('resize', update);
    controls.addEventListener('focusin', update);
    controls.addEventListener('focusout', update);
    return () => {
      resize.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      controls.removeEventListener('focusin', update);
      controls.removeEventListener('focusout', update);
    };
  }, [id, step, question]);
}
