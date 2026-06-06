import React from "react";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
}

export default function GlassCard({ children, className = "" }: GlassCardProps) {
  return (
    <div className="relative w-full max-w-md px-4 sm:px-0 z-10 animate-slide-up">
      {/* Dynamic Mesh Background Glow Blobs */}
      <div className="absolute top-[-80px] left-[-80px] w-72 h-72 rounded-full glow-blob-1 animate-float blur-3xl opacity-60 dark:opacity-40" />
      <div className="absolute bottom-[-100px] right-[-80px] w-80 h-80 rounded-full glow-blob-2 animate-float-delayed blur-3xl opacity-50 dark:opacity-30" />

      {/* Main Glass Panel */}
      <div
        className={`w-full glass-panel rounded-3xl p-8 sm:p-10 shadow-2xl relative overflow-hidden transition-all duration-500 border border-slate-200/50 dark:border-blue-950/20 backdrop-blur-2xl ${className}`}
      >
        {/* Subtle Diagonal Overlay for Premium Finish */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/10 dark:via-blue-500/2 dark:to-indigo-500/5 pointer-events-none" />

        {/* Content Wrapper */}
        <div className="relative z-10">{children}</div>
      </div>
    </div>
  );
}
