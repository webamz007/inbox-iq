'use client';

import { Sparkles, Activity, Github } from 'lucide-react';

export default function Header(): React.ReactElement {
  return (
    <header className="border-b border-border/40 backdrop-blur-md sticky top-0 z-30 bg-bg/70">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-accent to-accent2 flex items-center justify-center shadow-lg shadow-accent/30">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">
              <span className="gradient-text">InboxIQ</span>
            </h1>
            <p className="text-[11px] text-muted -mt-0.5">
              AI message triage · Claude Opus 4.7
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs text-muted">
          <span className="hidden md:flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-success animate-pulse-soft" />
            <span>Live</span>
          </span>
          <a
            href="#"
            className="flex items-center gap-1.5 hover:text-text transition-colors"
          >
            <Github className="w-4 h-4" />
            <span className="hidden sm:inline">View source</span>
          </a>
        </div>
      </div>
    </header>
  );
}
