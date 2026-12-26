import { useState } from 'react';

type SendState = 'idle' | 'copied' | 'error';

const LABELS: Record<SendState, string> = {
  idle: 'Send to my computer',
  copied: 'Link copied',
  error: 'Copy the address bar link',
};

/** Phones can't run Zendia, so the main action hands this page over to a computer instead. */
export function SendToComputer() {
  const [state, setState] = useState<SendState>('idle');

  const send = async () => {
    const url = window.location.href.split('#')[0];
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Zendia browser', url });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setState('copied');
    } catch {
      setState('error');
    }
    window.setTimeout(() => setState('idle'), 3000);
  };

  return (
    <button type="button" className="arch-btn-primary" onClick={send}>
      <span aria-live="polite">{LABELS[state]}</span>
    </button>
  );
}
