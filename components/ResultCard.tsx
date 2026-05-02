'use client';

import type { TriageResult, Sentiment, Urgency, Category } from '@/lib/types';
import { AlertOctagon, Tag, Globe, Clock, Users, Target } from 'lucide-react';

const URGENCY_STYLES: Record<Urgency, string> = {
  low: 'bg-success/15 text-success border-success/30',
  medium: 'bg-warn/15 text-warn border-warn/30',
  high: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  critical: 'bg-danger/15 text-danger border-danger/40 animate-pulse-soft',
};

const SENTIMENT_STYLES: Record<Sentiment, string> = {
  positive: 'bg-success/15 text-success',
  neutral: 'bg-muted/15 text-muted',
  negative: 'bg-warn/15 text-warn',
  angry: 'bg-danger/15 text-danger',
};

const SENTIMENT_LABELS: Record<Sentiment, string> = {
  positive: '😊 Positive',
  neutral: '😐 Neutral',
  negative: '☹️ Negative',
  angry: '😡 Angry',
};

const CATEGORY_LABELS: Record<Category, string> = {
  sales_inquiry: 'Sales inquiry',
  support_request: 'Support request',
  complaint: 'Complaint',
  billing: 'Billing',
  feedback: 'Feedback',
  spam: 'Spam',
  other: 'Other',
};

function formatSla(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr`;
  const days = Math.round(hours / 24);
  return `${days} day${days > 1 ? 's' : ''}`;
}

export default function ResultCard({
  result,
}: {
  result: TriageResult;
}): React.ReactElement {
  return (
    <div className="mt-5 space-y-4 animate-fade-in">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div
          className={`rounded-xl border px-4 py-3 ${URGENCY_STYLES[result.urgency]}`}
        >
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider opacity-80">
            <Target className="w-3 h-3" />
            Urgency
          </div>
          <div className="text-sm font-bold mt-1 capitalize">{result.urgency}</div>
        </div>

        <div
          className={`rounded-xl px-4 py-3 ${SENTIMENT_STYLES[result.sentiment]}`}
        >
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider opacity-80">
            Sentiment
          </div>
          <div className="text-sm font-bold mt-1">{SENTIMENT_LABELS[result.sentiment]}</div>
        </div>

        <div className="rounded-xl bg-panel/70 border border-border/60 px-4 py-3">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted">
            <Tag className="w-3 h-3" />
            Category
          </div>
          <div className="text-sm font-semibold mt-1 text-text">
            {CATEGORY_LABELS[result.category]}
          </div>
        </div>

        <div className="rounded-xl bg-panel/70 border border-border/60 px-4 py-3">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted">
            <Clock className="w-3 h-3" />
            Suggested SLA
          </div>
          <div className="text-sm font-semibold mt-1 text-text">
            {formatSla(result.estimatedResponseMinutes)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="rounded-xl bg-panel/70 border border-border/60 px-4 py-3">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted mb-1.5">
            <Users className="w-3 h-3" />
            Route to
          </div>
          <div className="text-sm font-medium text-text">{result.routeTo}</div>
        </div>
        <div className="rounded-xl bg-panel/70 border border-border/60 px-4 py-3">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted mb-1.5">
            <Globe className="w-3 h-3" />
            Language · Confidence
          </div>
          <div className="text-sm font-medium text-text">
            {result.language} ·{' '}
            <span className="text-accent2">
              {Math.round(result.confidence * 100)}%
            </span>
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-panel/70 border border-border/60 px-4 py-3">
        <div className="text-[10px] uppercase tracking-wider text-muted mb-1.5">Intent</div>
        <div className="text-sm text-text leading-relaxed">{result.intent}</div>
      </div>

      {result.keyPoints.length > 0 && (
        <div className="rounded-xl bg-panel/70 border border-border/60 px-4 py-3">
          <div className="text-[10px] uppercase tracking-wider text-muted mb-2">
            Key points extracted
          </div>
          <ul className="space-y-1.5">
            {result.keyPoints.map((p, i) => (
              <li key={i} className="text-sm text-text flex gap-2">
                <span className="text-accent flex-shrink-0">▸</span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.redFlags.length > 0 && (
        <div className="rounded-xl bg-danger/5 border border-danger/30 px-4 py-3">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-danger mb-2">
            <AlertOctagon className="w-3 h-3" />
            Red flags for the human
          </div>
          <ul className="space-y-1.5">
            {result.redFlags.map((f, i) => (
              <li key={i} className="text-sm text-text flex gap-2">
                <span className="text-danger flex-shrink-0">⚠</span>
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
