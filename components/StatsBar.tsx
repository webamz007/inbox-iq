'use client';

import { TrendingUp, Zap, Layers, ShieldCheck } from 'lucide-react';

export interface StatsBarProps {
  processed: number;
  avgLatencyMs: number;
  cacheHitRate: number;
  flagged: number;
}

const ITEMS = [
  { key: 'processed', label: 'Messages processed', icon: Layers, accent: 'text-accent' },
  { key: 'avgLatencyMs', label: 'Avg AI latency', icon: Zap, accent: 'text-accent2' },
  { key: 'cacheHitRate', label: 'Prompt-cache hit rate', icon: TrendingUp, accent: 'text-success' },
  { key: 'flagged', label: 'Flagged for human', icon: ShieldCheck, accent: 'text-warn' },
] as const;

function fmt(key: keyof StatsBarProps, value: number): string {
  switch (key) {
    case 'processed':
      return value.toString();
    case 'avgLatencyMs':
      return `${(value / 1000).toFixed(1)}s`;
    case 'cacheHitRate':
      return `${Math.round(value * 100)}%`;
    case 'flagged':
      return value.toString();
  }
}

export default function StatsBar(props: StatsBarProps): React.ReactElement {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
      {ITEMS.map((item) => {
        const Icon = item.icon;
        const value = props[item.key];
        return (
          <div
            key={item.key}
            className="glass rounded-xl px-4 py-3 flex items-center gap-3 animate-fade-in"
          >
            <div className="w-9 h-9 rounded-lg bg-panel border border-border/60 flex items-center justify-center">
              <Icon className={`w-4 h-4 ${item.accent}`} />
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-wider text-muted">
                {item.label}
              </div>
              <div className="text-base font-semibold text-text font-mono">
                {fmt(item.key, value)}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
