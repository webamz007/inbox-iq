'use client';

import { useState } from 'react';
import { Loader2, MessageSquareReply, Copy, Check } from 'lucide-react';

const TONES = [
  { value: 'friendly', label: 'Friendly' },
  { value: 'formal', label: 'Formal' },
  { value: 'apologetic', label: 'Apologetic' },
] as const;

const LENGTHS = [
  { value: 'short', label: 'Short' },
  { value: 'medium', label: 'Medium' },
  { value: 'long', label: 'Long' },
] as const;

export interface ReplyDrafterProps {
  message: string;
  onDrafted: () => void;
}

export default function ReplyDrafter({
  message,
  onDrafted,
}: ReplyDrafterProps): React.ReactElement {
  const [tone, setTone] = useState<'friendly' | 'formal' | 'apologetic'>('friendly');
  const [length, setLength] = useState<'short' | 'medium' | 'long'>('medium');
  const [reply, setReply] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const draft = async (): Promise<void> => {
    if (!message.trim()) return;
    setStreaming(true);
    setError(null);
    setReply('');
    setCopied(false);
    try {
      const res = await fetch('/api/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, tone, length }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error((data as { error?: string }).error ?? 'Failed to draft reply');
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = '';
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setReply(acc);
      }
      onDrafted();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setStreaming(false);
    }
  };

  const copy = async (): Promise<void> => {
    await navigator.clipboard.writeText(reply);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <section className="glass rounded-2xl p-6 animate-fade-in">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-md bg-accent2/20 flex items-center justify-center">
            <MessageSquareReply className="w-4 h-4 text-accent2" />
          </div>
          <div>
            <h2 className="text-base font-semibold">Auto Reply Drafter</h2>
            <p className="text-xs text-muted">
              Stream a polished, on-brand reply in seconds.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <div>
          <div className="text-[10px] uppercase tracking-wider text-muted mb-1">Tone</div>
          <div className="inline-flex bg-panel rounded-lg p-1 border border-border/60">
            {TONES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setTone(t.value)}
                className={`px-3 py-1 text-xs rounded-md transition-colors ${
                  tone === t.value
                    ? 'bg-accent text-white'
                    : 'text-muted hover:text-text'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wider text-muted mb-1">Length</div>
          <div className="inline-flex bg-panel rounded-lg p-1 border border-border/60">
            {LENGTHS.map((l) => (
              <button
                key={l.value}
                type="button"
                onClick={() => setLength(l.value)}
                className={`px-3 py-1 text-xs rounded-md transition-colors ${
                  length === l.value
                    ? 'bg-accent text-white'
                    : 'text-muted hover:text-text'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button
        type="button"
        disabled={streaming || !message.trim()}
        onClick={draft}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-panel border border-accent2/40 text-accent2 text-sm font-medium hover:bg-accent2/10 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {streaming ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Drafting...
          </>
        ) : (
          <>
            <MessageSquareReply className="w-4 h-4" />
            {reply ? 'Re-draft' : 'Draft Reply'}
          </>
        )}
      </button>

      {error && (
        <div className="mt-4 text-xs text-danger bg-danger/10 border border-danger/30 rounded-lg p-3">
          {error}
        </div>
      )}

      {(reply || streaming) && (
        <div className="mt-4 rounded-xl bg-bg/60 border border-border p-4 relative animate-fade-in">
          {!streaming && reply && (
            <button
              type="button"
              onClick={copy}
              className="absolute top-3 right-3 p-1.5 rounded-md bg-panel border border-border/60 text-muted hover:text-text transition-colors"
              title="Copy reply"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-success" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          )}
          <div className="text-sm leading-relaxed text-text whitespace-pre-wrap pr-10">
            {reply}
            {streaming && (
              <span className="inline-block w-2 h-4 bg-accent2 ml-0.5 animate-pulse" />
            )}
          </div>
        </div>
      )}

      {!message && (
        <p className="mt-4 text-xs text-muted italic">
          Run triage first — the message you analyzed will be used to draft a reply.
        </p>
      )}
    </section>
  );
}
