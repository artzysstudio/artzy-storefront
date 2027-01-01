'use client';

import { useState } from 'react';
import { deliveryPrice } from '@/lib/pricing';
import { api } from '@/lib/api';

export default function ProductDelivery({ productId, variantId, price }: { productId: string; variantId?: string; price: number }) {
  const [pin, setPin] = useState('');
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const fallback = 'Please ask the studio to confirm courier availability and timing for this PIN code.';

  async function checkDelivery() {
    setPending(true);
    setMessage('');
    try {
      const item = { productId, quantity: 1, variantId };
      const quote = await api.commerce.calculateShipping([item], pin);
      const option = quote.options.find(item => item.service === 'economical') || quote.options[0];
      if (quote.requiresStudioConfirmation || !option) {
        setMessage(fallback);
        return;
      }
      const timing = option.etd || (option.estimatedDays ? option.estimatedDays + ' days' : '');
      const fee = deliveryPrice(option.rate, price);
      setMessage(['Delivery to ' + pin, timing, fee].filter(Boolean).join(' · ') + '. Estimate for one item. Final charges confirmed at checkout.');
    } catch {
      setMessage(fallback);
    } finally {
      setPending(false);
    }
  }

  return <form className="delivery-check" onSubmit={event => { event.preventDefault(); if (!pending) void checkDelivery(); }}>
    <label>
      Check delivery by PIN code
      <input type="text" inputMode="numeric" autoComplete="postal-code" placeholder="6-digit PIN" required
        pattern="[1-9][0-9]{5}" maxLength={6} value={pin} disabled={pending}
        onChange={event => { setPin(event.target.value.replace(/[^0-9]/g, '')); setMessage(''); }} />
    </label>
    <button type="submit" disabled={pending}>{pending ? 'Checking…' : 'Check'}</button>
    <small role="status">{message}</small>
  </form>;
}
