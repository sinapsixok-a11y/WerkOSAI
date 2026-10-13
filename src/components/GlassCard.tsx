import React, { ReactNode } from "react";

interface GlassCardProps {
  /** Optional header title */
  title?: string;
  /** Card content */
  children: ReactNode;
  /** Additional Tailwind CSS classes */
  className?: string;
}

/**
 * A reusable card component that applies a glass‑morphism effect.
 * Utilises Tailwind CSS utilities for backdrop blur, semi‑transparent
 * background, subtle border and shadow.
 */
export const GlassCard: React.FC<GlassCardProps> = ({ title, children, className = "" }) => {
  return (
    <div
      className={`
        bg-white/30 backdrop-blur-sm border border-white/20 rounded-xl shadow-lg p-6 
        ${className}`.trim()}
    >
      {title && (
        <h2 className="text-xl font-semibold mb-4 text-slate-800">{title}</h2>
      )}
      {children}
    </div>
  );
};

export default GlassCard;
