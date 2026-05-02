'use client';

import { useEffect, useRef, useState } from 'react';
import { Activity, CheckCircle2, AlertCircle, Send, Tag, Languages } from 'lucide-react';

export interface FeedEvent {
  id: string;
  ts: number;
  kind: 'inbound' | 'triage' | 'route' | 'reply' | 'flag' | 'language';
  text: string;
}

export interface ActivityFeedProps {
  events: FeedEvent[];
}

const ICONS: Record<FeedEvent['kind'], React.ReactElement> = {
  inbound: <Send className="w-3 h-3 text-accent2" />,
  triage: <CheckCircle2 className="w-3 h-3 text-success" />,
  route: <Tag className="w-3 h-3 text-accent" />,
  reply: <Send className="w-3 h-3 text-accent2" />,
  flag: <AlertCircle className="w-3 h-3 text-danger" />,
  language: <Languages className="w-3 h-3 text-muted" />,
};

function ago(ts: number, now: number): string {
  const sec = Math.max(0, Math.floor((now - ts) / 1000));
  if (sec < 5) return 'just now';
  if (sec < 60) return `${sec}s ago`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  return `${hr}h ago`;
}

export default function ActivityFeed({ events }: ActivityFeedProps): React.ReactElement {
  const [now, setNow] = useState(() => Date.now());
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
    }
  }, [events.length]);

  return (
    <aside className="glass rounded-2xl p-5 animate-fade-in h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-success/20 flex items-center justify-center">
            <Activity className="w-3.5 h-3.5 text-success animate-pulse-soft" />
          </div>
          <div>
            <h2 className="text-sm font-semibold">Activity</h2>
            <p className="text-[10px] text-muted">Real-time automation events</p>
          </div>
        </div>
        <span className="text-[10px] text-success bg-success/10 border border-success/30 px-2 py-0.5 rounded-full">
          LIVE
        </span>
      </div>

      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto scrollbar-thin space-y-2 pr-1 max-h-[560px]"
      >
        {events.length === 0 ? (
          <div className="text-xs text-muted py-8 text-center italic">
            Run triage on a message to see activity here.
          </div>
        ) : (
          events.map((e) => (
            <div
              key={e.id}
              className="flex gap-2.5 items-start text-xs p-2.5 rounded-lg bg-panel/40 border border-border/40 animate-fade-in"
            >
              <div className="mt-0.5 flex-shrink-0">{ICONS[e.kind]}</div>
              <div className="flex-1 min-w-0">
                <div className="text-text leading-relaxed break-words">{e.text}</div>
                <div className="text-[10px] text-muted mt-0.5">{ago(e.ts, now)}</div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-3 pt-3 border-t border-border/40 text-[10px] text-muted">
        Events stream from the AI pipeline as messages are processed.
      </div>
    </aside>
  );
}
