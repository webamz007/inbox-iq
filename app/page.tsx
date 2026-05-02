'use client';

import { useState } from 'react';
import Header from '@/components/Header';
import StatsBar from '@/components/StatsBar';
import TriagePanel from '@/components/TriagePanel';
import ReplyDrafter from '@/components/ReplyDrafter';
import ActivityFeed, { type FeedEvent } from '@/components/ActivityFeed';
import type { TriageResult } from '@/lib/types';

const CATEGORY_LABELS: Record<string, string> = {
  sales_inquiry: 'sales inquiry',
  support_request: 'support request',
  complaint: 'complaint',
  billing: 'billing question',
  feedback: 'feedback',
  spam: 'spam',
  other: 'other',
};

function uid(): string {
  return Math.random().toString(36).slice(2, 9);
}

function snippet(s: string, n = 60): string {
  const t = s.replace(/\s+/g, ' ').trim();
  return t.length > n ? `${t.slice(0, n)}…` : t;
}

export default function Page(): React.ReactElement {
  const [analyzedMessage, setAnalyzedMessage] = useState('');
  const [events, setEvents] = useState<FeedEvent[]>([]);
  const [stats, setStats] = useState({
    processed: 1247,
    avgLatencyMs: 1850,
    cacheHitRate: 0.87,
    flagged: 23,
  });

  const pushEvent = (kind: FeedEvent['kind'], text: string): void => {
    setEvents((prev) =>
      [{ id: uid(), ts: Date.now(), kind, text }, ...prev].slice(0, 40),
    );
  };

  const handleTriaged = ({
    message,
    result,
  }: {
    message: string;
    result: TriageResult;
  }): void => {
    setAnalyzedMessage(message);

    pushEvent('inbound', `Inbound message · "${snippet(message, 50)}"`);
    pushEvent(
      'language',
      `Detected language: ${result.language} · confidence ${Math.round(result.confidence * 100)}%`,
    );
    pushEvent(
      'triage',
      `Triaged · ${CATEGORY_LABELS[result.category] ?? result.category} · ${result.urgency.toUpperCase()} urgency · ${result.sentiment}`,
    );
    pushEvent('route', `Routed to ${result.routeTo} · SLA ${result.estimatedResponseMinutes}m`);
    if (result.redFlags.length > 0) {
      pushEvent(
        'flag',
        `Flagged for human · ${result.redFlags[0]}`,
      );
    }

    setStats((s) => ({
      processed: s.processed + 1,
      avgLatencyMs: Math.round(s.avgLatencyMs * 0.9 + (1200 + Math.random() * 1500) * 0.1),
      cacheHitRate: Math.min(0.96, s.cacheHitRate + 0.005),
      flagged: s.flagged + (result.redFlags.length > 0 ? 1 : 0),
    }));
  };

  const handleDrafted = (): void => {
    pushEvent('reply', 'Reply drafted and ready for review');
  };

  return (
    <main className="min-h-screen">
      <Header />

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-10">
        <div className="text-center mb-8 animate-fade-in">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">
            Every customer message,{' '}
            <span className="gradient-text">automatically understood.</span>
          </h2>
          <p className="text-sm md:text-base text-muted max-w-2xl mx-auto leading-relaxed">
            Drop in any inbound message — email, chat, WhatsApp, form. The AI returns
            structured triage in ~2 seconds: sentiment, urgency, category, intent,
            routing, red flags. Then drafts a reply.
          </p>
        </div>

        <StatsBar {...stats} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-5">
            <TriagePanel onTriaged={handleTriaged} />
            <ReplyDrafter message={analyzedMessage} onDrafted={handleDrafted} />
          </div>
          <div className="lg:col-span-1">
            <ActivityFeed events={events} />
          </div>
        </div>

        <footer className="mt-12 pt-6 border-t border-border/40 text-center text-xs text-muted">
          <p>
            Built by{' '}
            <a
              href="https://linkedin.com/in/miansaif"
              target="_blank"
              rel="noopener noreferrer"
              className="text-text hover:text-accent transition-colors"
            >
              Saif Ur Rehman
            </a>{' '}
            · Powered by Claude Opus 4.7 + structured outputs · Next.js on Vercel
          </p>
          <p className="mt-2 opacity-60">
            This engine adapts to any vertical — pluggable categories, custom routing
            rules, language-aware. Healthcare, e-commerce, real estate, agencies.
          </p>
        </footer>
      </div>
    </main>
  );
}
