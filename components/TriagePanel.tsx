'use client';

import { useState } from 'react';
import { Loader2, Send, Inbox, AlertTriangle } from 'lucide-react';
import type { TriageResult } from '@/lib/types';
import ResultCard from './ResultCard';

const SAMPLES: { label: string; text: string }[] = [
  {
    label: 'Angry customer',
    text:
      "This is the THIRD time I'm writing about my refund. I paid 1,499 AED on March 12 and it's still not back in my account. I've talked to Sara and Omar and nobody is helping. If this isn't sorted by tomorrow I'm filing a chargeback and going to social media.",
  },
  {
    label: 'Sales inquiry',
    text:
      "Hi — saw your platform on Product Hunt. We're a 30-person agency in Dubai looking for a tool that handles WhatsApp + email together. Do you offer team plans? What's pricing for ~50 seats? Would love a quick demo this week if possible.",
  },
  {
    label: 'Bug report',
    text:
      "Hey team, the export-to-CSV button on the Reports page does nothing when I click it on Safari (latest macOS). Works fine in Chrome. I tried both incognito and a different account, same issue. Not blocking but annoying for our weekly review. Thanks!",
  },
  {
    label: 'Arabic message',
    text:
      'السلام عليكم، أرسلت لكم بريد إلكتروني الأسبوع الماضي ولم يرد علي أحد. أحتاج فاتورة ضريبية للمشتريات الأخيرة لتقديمها للمحاسب قبل نهاية الشهر. شكراً.',
  },
];

export interface TriagePanelProps {
  onTriaged: (event: { message: string; result: TriageResult }) => void;
}

export default function TriagePanel({ onTriaged }: TriagePanelProps): React.ReactElement {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TriageResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const triage = async (): Promise<void> => {
    if (!message.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch('/api/triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      });
      const data = (await res.json()) as { result?: TriageResult; error?: string };
      if (!res.ok || !data.result) {
        throw new Error(data.error ?? 'Failed to triage');
      }
      setResult(data.result);
      onTriaged({ message, result: data.result });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="glass rounded-2xl p-6 animate-fade-in">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-md bg-accent/20 flex items-center justify-center">
            <Inbox className="w-4 h-4 text-accent" />
          </div>
          <div>
            <h2 className="text-base font-semibold">Smart Triage</h2>
            <p className="text-xs text-muted">
              Paste any customer message — get structured intelligence in seconds.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-3">
        {SAMPLES.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => setMessage(s.text)}
            className="text-[11px] px-2.5 py-1 rounded-full bg-panel border border-border/60 text-muted hover:text-text hover:border-accent/60 transition-colors"
          >
            {s.label}
          </button>
        ))}
      </div>

      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Paste an inbound customer message here..."
        className="w-full h-36 bg-bg/60 border border-border rounded-xl p-4 text-sm leading-relaxed text-text placeholder-muted/60 focus:outline-none focus:border-accent/60 focus:ring-2 focus:ring-accent/20 resize-none scrollbar-thin"
      />

      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="text-[11px] text-muted">{message.length} / 8000 chars</span>
        <button
          type="button"
          disabled={loading || !message.trim()}
          onClick={triage}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-accent to-accent2 text-white text-sm font-medium shadow-lg shadow-accent/25 hover:shadow-accent/40 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              Run AI Triage
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="mt-4 flex items-start gap-2 text-xs text-danger bg-danger/10 border border-danger/30 rounded-lg p-3">
          <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {result && <ResultCard result={result} />}
    </section>
  );
}
