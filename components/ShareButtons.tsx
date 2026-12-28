'use client';

import { X_USERNAME } from '@/lib/social';
import { useState, useEffect } from 'react';

interface Props {
  url: string;
  title: string;
}

export function ShareButtons({ url, title }: Props) {
  const [copied, setCopied] = useState<'no' | 'yes' | 'failed'>('no');
  const [hasNativeShare, setHasNativeShare] = useState(false);

  useEffect(() => {
    setHasNativeShare(typeof navigator !== 'undefined' && 'share' in navigator);
  }, []);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied('yes');
    } catch {
      // Blocked clipboard (an insecure origin, a denied permission): say so.
      setCopied('failed');
    }
    setTimeout(() => setCopied('no'), 2000);
  }

  async function nativeShare() {
    try {
      await navigator.share({ title, url });
    } catch {
      // user cancelled or share failed — silent
    }
  }

  const enc = encodeURIComponent;

  if (hasNativeShare) {
    return (
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={nativeShare}
          className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full font-sans border-2 border-[rgb(var(--ink-line))] text-ink-2 dark:text-parchment/75 hover:border-gold/40 hover:text-gold transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
          </svg>
          Share
        </button>
        <button
          type="button"
          onClick={copyLink}
          className="text-xs font-semibold px-3 py-1.5 rounded-full font-sans border-2 border-[rgb(var(--ink-line))] text-ink-2 dark:text-parchment/75 hover:border-gold/40 hover:text-gold transition-colors"
        >
          <span aria-live="polite">{copied === 'yes' ? '✓ Copied!' : copied === 'failed' ? 'Could not copy' : 'Copy link'}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <a
        href={`https://wa.me/?text=${enc(title)}%20${enc(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-xs font-semibold px-3 py-1.5 rounded-full font-sans border-2 border-[rgb(var(--ink-line))] text-ink-2 dark:text-parchment/75 hover:border-gold/40 hover:text-gold transition-colors"
      >
        WhatsApp
      </a>
      <a
        href={`https://twitter.com/intent/tweet?text=${enc(title)}&url=${enc(url)}&via=${X_USERNAME}`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-xs font-semibold px-3 py-1.5 rounded-full font-sans border-2 border-[rgb(var(--ink-line))] text-ink-2 dark:text-parchment/75 hover:border-gold/40 hover:text-gold transition-colors"
      >
        X / Twitter
      </a>
      <button
        type="button"
        onClick={copyLink}
        className="text-xs font-semibold px-3 py-1.5 rounded-full font-sans border-2 border-[rgb(var(--ink-line))] text-ink-2 dark:text-parchment/75 hover:border-gold/40 hover:text-gold transition-colors"
      >
        <span aria-live="polite">{copied === 'yes' ? '✓ Copied!' : copied === 'failed' ? 'Could not copy' : 'Copy link'}</span>
      </button>
    </div>
  );
}
