import React, { useState } from 'react';
import {
  CalendarDays,
  BookHeart,
  Sparkles,
  Camera,
  Grid3X3,
  LayoutDashboard,
  Droplets,
  Dumbbell,
  Utensils,
  Moon,
  CheckSquare,
  BarChart3,
  Trophy,
  Gift,
  Users,
  Share2,
  Palette,
  Sliders,
  ShieldCheck,
  RotateCcw,
  ChevronDown,
  ChevronRight,
  BookOpen,
  HeartPulse,
  LineChart,
  Settings,
  X,
} from 'lucide-react';

export function buildNavGroups(enabledLifeTrackers) {
  const lifeSet = new Set(
    Array.isArray(enabledLifeTrackers)
      ? enabledLifeTrackers
      : ['water', 'workout', 'nutrition', 'sleep', 'selfcare', 'habits']
  );

  const lifeItems = [
    { id: 'dashboard', path: '/dashboard', label: 'Daily Dashboard', icon: LayoutDashboard },
  ];
  if (lifeSet.has('water')) {
    lifeItems.push({ id: 'water', path: '/water', label: 'Water', icon: Droplets });
  }
  if (lifeSet.has('workout')) {
    lifeItems.push({ id: 'fitness', path: '/fitness', label: 'Fitness', icon: Dumbbell });
  }
  if (lifeSet.has('nutrition')) {
    lifeItems.push({ id: 'nutrition', path: '/nutrition', label: 'Nutrition', icon: Utensils });
  }
  if (lifeSet.has('sleep')) {
    lifeItems.push({ id: 'sleep', path: '/sleep', label: 'Sleep', icon: Moon });
  }
  if (lifeSet.has('habits')) {
    lifeItems.push({ id: 'habits', path: '/habits', label: 'Custom Habits', icon: CheckSquare });
  }

  return [
    {
      id: 'diary',
      label: 'MY DIARY',
      shortLabel: 'Diary',
      icon: BookOpen,
      items: [
        { id: 'journal', path: '/journal', label: 'Year in Pixels', icon: CalendarDays },
        { id: 'daily-journal', path: '/daily-journal', label: 'Daily Journal', icon: BookHeart },
        { id: 'stickers', path: '/stickers', label: 'Stickers', icon: Sparkles },
        { id: 'memories', path: '/memories', label: 'Memories', icon: Camera },
        { id: 'bingo', path: '/bingo', label: 'Bingo', icon: Grid3X3 },
      ],
    },
    {
      id: 'life',
      label: 'MY LIFE',
      shortLabel: 'Life',
      icon: HeartPulse,
      items: lifeItems,
    },
    {
      id: 'insights',
      label: 'INSIGHTS',
      shortLabel: 'Insights',
      icon: LineChart,
      items: [
        { id: 'wrapped', path: '/wrapped', label: 'Monthly Wrapped', icon: Gift },
        { id: 'analytics', path: '/analytics', label: 'Analytics', icon: BarChart3 },
        { id: 'achievements', path: '/achievements', label: 'Achievements', icon: Trophy },
      ],
    },
    {
      id: 'social',
      label: 'SOCIAL',
      shortLabel: 'Social',
      icon: Users,
      items: [
        { id: 'friends', path: '/friends', label: 'Friends', icon: Users },
        { id: 'share-modal', path: '#share', label: 'Share Snapshot', icon: Share2, isShareModal: true },
      ],
    },
    {
      id: 'settings',
      label: 'SETTINGS',
      shortLabel: 'Settings',
      icon: Settings,
      items: [
        { id: 'settings', path: '/settings', label: 'Themes', icon: Palette },
        { id: 'settings-trackers', path: '/settings-trackers', label: 'Trackers', icon: Sliders },
        { id: 'settings-privacy', path: '/settings-privacy', label: 'Privacy', icon: ShieldCheck },
        { id: 'settings-onboarding', path: '/settings-onboarding', label: 'Onboarding Preferences', icon: RotateCcw },
      ],
    },
  ];
}

export function DesktopSidebar({ groups, activeView, onNavigate, onOpenShare }) {
  const [collapsed, setCollapsed] = useState({});

  function toggleGroup(id) {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <aside
      aria-label="Sidebar navigation"
      className="hidden lg:flex flex-col w-60 shrink-0 border-r border-app-border bg-app-surface/90 backdrop-blur-md p-3 space-y-2 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto"
    >
      {groups.map((group) => {
        const isClosed = Boolean(collapsed[group.id]);
        return (
          <div key={group.id} className="space-y-1">
            <button
              type="button"
              onClick={() => toggleGroup(group.id)}
              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[11px] font-bold tracking-wider text-app-muted hover:text-app-text transition"
            >
              <span>{group.label}</span>
              {isClosed ? (
                <ChevronRight className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>

            {!isClosed && (
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        item.isShareModal ? onOpenShare() : onNavigate(item.path)
                      }
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition text-left ${
                        active
                          ? 'bg-app-accent shadow-sm'
                          : 'text-app-text hover:bg-app-surfaceAlt'
                      }`}
                      style={active ? { color: 'var(--accent-contrast)' } : undefined}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </aside>
  );
}

export function MobileBottomNav({ groups, activeView, onNavigate, onOpenShare }) {
  const [openGroupId, setOpenGroupId] = useState(null);

  const openGroup = groups.find((g) => g.id === openGroupId) || null;

  return (
    <>
      {/* Grouped Menu Sheet above bottom bar */}
      {openGroup && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/30 backdrop-blur-[1px]"
          onClick={() => setOpenGroupId(null)}
        >
          <div
            className="fixed bottom-16 left-2 right-2 glass-panel rounded-2xl p-3 shadow-paper space-y-1.5 animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-2 py-1 border-b border-app-border">
              <span className="text-[11px] font-bold tracking-wider text-app-muted">
                {openGroup.label}
              </span>
              <button
                type="button"
                onClick={() => setOpenGroupId(null)}
                className="p-1 text-app-muted"
                aria-label="Close menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {openGroup.items.map((item) => {
                const Icon = item.icon;
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setOpenGroupId(null);
                      if (item.isShareModal) onOpenShare();
                      else onNavigate(item.path);
                    }}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition text-left ${
                      active
                        ? 'bg-app-accent'
                        : 'bg-app-surfaceAlt text-app-text'
                    }`}
                    style={active ? { color: 'var(--accent-contrast)' } : undefined}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Bar */}
      <nav
        aria-label="Mobile bottom navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-app-border bg-app-surface/95 backdrop-blur-md px-1 py-1.5 flex items-center justify-around"
      >
        {groups.map((group) => {
          const Icon = group.icon;
          const isGroupActive = group.items.some((i) => i.id === activeView);
          const isOpen = openGroupId === group.id;
          return (
            <button
              key={group.id}
              type="button"
              onClick={() =>
                setOpenGroupId((prev) => (prev === group.id ? null : group.id))
              }
              className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[10px] font-bold transition ${
                isGroupActive || isOpen
                  ? 'text-app-accent bg-app-accentSoft'
                  : 'text-app-muted'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{group.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
