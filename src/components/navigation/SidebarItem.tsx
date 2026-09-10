import React from 'react';
import { ActiveTab } from './TopBar';

export interface SidebarItemProps {
  id: ActiveTab;
  label: string;
  shortLabel?: string;
  icon: React.ElementType;
  description: string;
  category: 'ventas' | 'campo' | 'taller' | 'admin';
  badge?: string | number;
  badgeColor?: string;
  isActive: boolean;
  isCollapsed: boolean;
  onClick: () => void;
}

export const SidebarItem: React.FC<SidebarItemProps> = ({
  label,
  shortLabel,
  icon: Icon,
  description,
  category,
  badge,
  badgeColor = 'bg-indigo-600 text-white',
  isActive,
  isCollapsed,
  onClick,
}) => {
  const getCategoryColor = () => {
    if (isActive) {
      switch (category) {
        case 'campo':
          return 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20 font-bold';
        case 'taller':
          return 'bg-amber-600 text-white shadow-md shadow-amber-600/20 font-bold';
        case 'admin':
          return 'bg-slate-800 text-white shadow-md shadow-slate-800/20 font-bold';
        case 'ventas':
        default:
          return 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20 font-bold';
      }
    }
    return 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-medium';
  };

  return (
    <div className="relative group w-full">
      <button
        type="button"
        onClick={onClick}
        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs transition-all duration-200 cursor-pointer ${
          isCollapsed ? 'justify-center' : 'justify-between'
        } ${getCategoryColor()}`}
        title={isCollapsed ? label : undefined}
      >
        <div className="flex items-center gap-3 min-w-0">
          <Icon className={`w-4 h-4 shrink-0 transition-transform duration-200 ${isActive ? 'scale-110' : 'group-hover:scale-105'}`} />
          {!isCollapsed && (
            <span className="truncate text-xs tracking-tight">
              {shortLabel || label}
            </span>
          )}
        </div>

        {!isCollapsed && badge !== undefined && badge !== null && (
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider shrink-0 ${badgeColor}`}
          >
            {badge}
          </span>
        )}

        {isCollapsed && badge !== undefined && badge !== null && (
          <span
            className={`absolute top-1 right-1 h-2 w-2 rounded-full ring-2 ring-white ${
              typeof badgeColor === 'string' && badgeColor.includes('emerald')
                ? 'bg-emerald-500'
                : typeof badgeColor === 'string' && badgeColor.includes('rose')
                ? 'bg-rose-500'
                : 'bg-indigo-500'
            }`}
          />
        )}
      </button>

      {/* Floating Tooltip when Collapsed */}
      {isCollapsed && (
        <div className="fixed left-16 ml-3 px-3 py-2 bg-slate-900 text-white text-xs rounded-xl shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 z-50 min-w-[140px] max-w-[220px]">
          <div className="font-bold text-white flex items-center justify-between gap-2">
            <span>{label}</span>
            {badge !== undefined && badge !== null && (
              <span className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold ${badgeColor}`}>
                {badge}
              </span>
            )}
          </div>
          {description && (
            <p className="text-[10px] text-slate-300 font-normal leading-tight mt-0.5 line-clamp-2">
              {description}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
