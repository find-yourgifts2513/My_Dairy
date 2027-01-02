import React, { useState, useEffect, useCallback } from 'react';
import {
  CalendarDays,
  BarChart3,
  Grid3X3,
  Users,
  Settings,
  Share2,
  LogOut,
  Lock,
  Sparkles,
  Heart,
  BookOpen,
  Moon,
  Wallet,
  Droplets,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { useToast } from './context/ToastContext';
import { api } from './api/client';
import { AuthPage } from './components/AuthPage';
import { OnboardingWizard } from './components/OnboardingWizard';
import { PixelGrid2027 } from './components/PixelGrid2027';
import { DayEntryModal } from './components/DayEntryModal';
import { CycleSummaryCard } from './components/CycleSummaryCard';
import { AnalyticsView } from './components/AnalyticsView';
import { BingoCardView } from './components/BingoCardView';
import { FriendsView } from './components/FriendsView';
import { SettingsView } from './components/SettingsView';
import { ShareSnapshotModal } from './components/ShareSnapshotModal';
import { PublicSharePage } from './components/PublicSharePage';
import { LegalPage } from './components/LegalPage';
import { NotFoundPage } from './components/NotFoundPage';
import { Footer } from './components/Footer';
import {
  buildNavGroups,
  DesktopSidebar,
  MobileBottomNav,
} from './components/AppNavigation';
import { WaterTrackerView } from './components/WaterTrackerView';
import { WorkoutTrackerView } from './components/WorkoutTrackerView';
import { FoodTrackerView } from './components/FoodTrackerView';
import { SleepTrackerView } from './components/SleepTrackerView';
import { CustomHabitsView } from './components/CustomHabitsView';
import { DailyDashboardView } from './components/DailyDashboardView';
import { MonthlyWrappedView } from './components/MonthlyWrappedView';
import { AchievementsView } from './components/AchievementsView';
import { DailyJournalView } from './components/DailyJournalView';

const TRACKER_ICONS = {
  heart: Heart,
  'book-open': BookOpen,
  moon: Moon,
  wallet: Wallet,
  droplets: Droplets,
};

const NAV_ITEMS = [
  { id: 'journal', path: '/journal', label: '2027 Grids', icon: CalendarDays },
  { id: 'analytics', path: '/analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'bingo', path: '/bingo', label: 'Bingo', icon: Grid3X3 },
  { id: 'friends', path: '/friends', label: 'Friends', icon: Users },
  { id: 'settings', path: '/settings', label: 'Settings', icon: Settings },
];

function parseRoute(pathname) {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';
  const shareMatch = clean.match(/^\/share\/([^/]+)$/);
  if (shareMatch) {
    return { view: 'share', token: decodeURIComponent(shareMatch[1]) };
  }
  if (clean === '/' || clean === '/journal') return { view: 'journal', token: null };
  if (clean === '/daily-journal') return { view: 'daily-journal', token: null };
  if (clean === '/stickers') return { view: 'stickers', token: null };
  if (clean === '/memories') return { view: 'memories', token: null };
  if (clean === '/dashboard') return { view: 'dashboard', token: null };
  if (clean === '/water') return { view: 'water', token: null };
  if (clean === '/fitness') return { view: 'fitness', token: null };
  if (clean === '/nutrition') return { view: 'nutrition', token: null };
  if (clean === '/sleep') return { view: 'sleep', token: null };
  if (clean === '/habits') return { view: 'habits', token: null };
  if (clean === '/wrapped') return { view: 'wrapped', token: null };
  if (clean === '/analytics') return { view: 'analytics', token: null };
  if (clean === '/achievements') return { view: 'achievements', token: null };
  if (clean === '/bingo') return { view: 'bingo', token: null };
  if (clean === '/friends') return { view: 'friends', token: null };
  if (clean === '/settings') return { view: 'settings', token: null };
  if (clean === '/settings-trackers') return { view: 'settings-trackers', token: null };
  if (clean === '/settings-privacy') return { view: 'settings-privacy', token: null };
  if (clean === '/settings-onboarding') return { view: 'settings-onboarding', token: null };
  if (clean === '/privacy') return { view: 'privacy', token: null };
  if (clean === '/terms') return { view: 'terms', token: null };
  return { view: 'not-found', token: null };
}

export default function App() {
  const { user, setUser, trackers, loading, logout } = useAuth();
  const { showSuccess, showError } = useToast();
  const [route, setRoute] = useState(() => parseRoute(window.location.pathname));
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTrackerId, setActiveTrackerId] = useState('');
  const [entries, setEntries] = useState([]);
  const [entriesLoading, setEntriesLoading] = useState(false);
  const [entriesError, setEntriesError] = useState('');
  const [modalState, setModalState] = useState({ open: false, month: 1, day: 1, entry: null });
  const [shareOpen, setShareOpen] = useState(false);

  const enabledTrackers = trackers.filter((t) => t.isEnabled);
  const activeTracker =
    enabledTrackers.find((t) => t._id === activeTrackerId) || enabledTrackers[0] || null;

  const navigate = useCallback((path) => {
    const next = parseRoute(path);
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(next);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPop = () => {
      setRoute(parseRoute(window.location.pathname));
      setMobileMenuOpen(false);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Close mobile menu on Escape key
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  // Dynamic page titles per route & auth state
  useEffect(() => {
    const base = '2027 Year in Pixels';
    if (route.view === 'share') {
      document.title = `Shared Snapshot • ${base}`;
    } else if (route.view === 'not-found') {
      document.title = `Page Not Found (404) • ${base}`;
    } else if (route.view === 'privacy') {
      document.title = `Privacy Policy • ${base}`;
    } else if (route.view === 'terms') {
      document.title = `Terms of Use • ${base}`;
    } else if (!user && !loading) {
      document.title = `Sign In • ${base}`;
    } else if (user && !user.hasCompletedOnboarding) {
      document.title = `Customize Your Journal • ${base}`;
    } else {
      const titles = {
        journal: `${activeTracker ? activeTracker.name : '2027 Grids'} • ${base}`,
        'daily-journal': `Daily Journal • ${base}`,
        stickers: `Stickers • ${base}`,
        memories: `Memories • ${base}`,
        dashboard: `Daily Dashboard • ${base}`,
        water: `Water Tracker • ${base}`,
        fitness: `Workout & Fitness • ${base}`,
        nutrition: `Food & Nutrition • ${base}`,
        sleep: `Sleep & Self-Care • ${base}`,
        habits: `Custom Habits • ${base}`,
        wrapped: `Monthly Wrapped • ${base}`,
        analytics: `Analytics • ${base}`,
        achievements: `Achievements • ${base}`,
        bingo: `2027 Bingo • ${base}`,
        friends: `Friend Circle • ${base}`,
        settings: `Settings • ${base}`,
        'settings-trackers': `Tracker Settings • ${base}`,
        'settings-privacy': `Privacy Settings • ${base}`,
        'settings-onboarding': `Onboarding Preferences • ${base}`,
      };
      document.title = titles[route.view] || `${base} — Digital Journal`;
    }
  }, [route.view, user, loading, activeTracker]);

  // Keep activeTrackerId pointing at a valid enabled tracker
  useEffect(() => {
    if (!activeTracker && enabledTrackers[0]?._id) {
      setActiveTrackerId(enabledTrackers[0]._id);
    } else if (activeTracker && activeTracker._id !== activeTrackerId) {
      setActiveTrackerId(activeTracker._id);
    }
  }, [activeTracker, activeTrackerId, enabledTrackers]);

  const loadEntries = useCallback(
    async (trackerId) => {
      if (!trackerId) {
        setEntries([]);
        setEntriesError('');
        return;
      }
      setEntriesLoading(true);
      setEntriesError('');
      try {
        const data = await api.getEntries(trackerId);
        setEntries(data.entries || []);
      } catch (err) {
        const msg = err.message || 'Could not load your pixel entries.';
        setEntries([]);
        setEntriesError(msg);
        showError(msg);
      } finally {
        setEntriesLoading(false);
      }
    },
    [showError]
  );

  useEffect(() => {
    if (user?.hasCompletedOnboarding && activeTracker?._id && route.view === 'journal') {
      loadEntries(activeTracker._id);
    }
  }, [user?.hasCompletedOnboarding, activeTracker?._id, route.view, loadEntries]);

  async function handleSaveEntry(payload) {
    const data = await api.upsertEntry(payload);
    setEntries((prev) => {
      const idx = prev.findIndex((e) => e.dateKey === data.entry.dateKey);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = data.entry;
        return next;
      }
      return [...prev, data.entry];
    });
    showSuccess(`Saved pixel for ${data.entry.dateKey}!`);
  }

  async function handleDeleteEntry(entryId) {
    await api.deleteEntry(entryId);
    setEntries((prev) => prev.filter((e) => e._id !== entryId));
    showSuccess('Day entry cleared.');
  }

  function handleLogout() {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
    showSuccess('Signed out safely.');
  }

  // Standalone public share link route
  if (route.view === 'share') {
    return (
      <PublicSharePage
        token={route.token}
        onBackHome={() => navigate(user ? '/journal' : '/')}
        onNavigate={navigate}
        isAuthenticated={Boolean(user)}
      />
    );
  }

  // Custom 404 Page
  if (route.view === 'not-found') {
    return (
      <NotFoundPage
        isAuthenticated={Boolean(user)}
        onGoHome={() => navigate(user ? '/journal' : '/')}
      />
    );
  }

  // Standalone Privacy / Terms for unauthenticated visitors
  if (!user && (route.view === 'privacy' || route.view === 'terms')) {
    return (
      <div className="min-h-screen flex flex-col paper-dotted-grid">
        <main className="flex-1 py-6">
          <LegalPage type={route.view} onBack={() => navigate('/')} />
        </main>
        <Footer onNavigate={navigate} isAuthenticated={false} />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen paper-dotted-grid flex items-center justify-center px-4">
        <div className="glass-panel rounded-2xl px-6 py-4 flex items-center gap-3 text-sm font-semibold text-app-text">
          <Sparkles className="w-5 h-5 text-app-accent animate-pulse shrink-0" />
          Opening your 2027 journal...
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="flex-1">
          <AuthPage onNavigate={navigate} />
        </div>
        <Footer onNavigate={navigate} isAuthenticated={false} />
      </div>
    );
  }

  if (!user.hasCompletedOnboarding) {
    return <OnboardingWizard />;
  }

  const paperClass = `paper-${user.paperTexture || 'dotted-grid'}`;
  const navGroups = buildNavGroups(user.enabledLifeTrackers);

  return (
    <div className={`min-h-screen flex flex-col ${paperClass} transition-colors duration-300 max-w-full overflow-x-clip`}>
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-app-border bg-app-surface/95 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          {/* Clickable Brand Logo */}
          <a
            href="/dashboard"
            onClick={(e) => {
              e.preventDefault();
              navigate('/dashboard');
            }}
            className="flex items-center gap-2.5 min-w-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-app-accent rounded-xl pr-1"
            aria-label="Go to 2027 Life in Pixels Dashboard"
          >
            <span
              className="w-9 h-9 rounded-xl bg-app-accent flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition"
              style={{ color: 'var(--accent-contrast)' }}
            >
              <Sparkles className="w-4 h-4" />
            </span>
            <div className="min-w-0 truncate">
              <div className="font-display text-base sm:text-lg font-bold text-app-text leading-none truncate">
                Life in Pixels <span className="text-app-accent">2027</span>
              </div>
              <div className="text-[11px] text-app-muted truncate">
                {user.displayName} (@{user.username})
              </div>
            </div>
          </a>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                route.view === 'dashboard'
                  ? 'bg-app-accentSoft border-app-accent text-app-accent'
                  : 'border-app-border bg-app-surfaceAlt text-app-text hover:border-app-accent'
              }`}
            >
              Today
            </button>

            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-app-accent hover:bg-app-accentHover transition shadow-sm"
              style={{ color: 'var(--accent-contrast)' }}
              aria-label="Share Snapshot"
            >
              <Share2 className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Share Snapshot</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
              className="inline-flex p-2 rounded-xl border border-app-border bg-app-surfaceAlt hover:border-app-danger/50 text-app-muted hover:text-app-danger transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Body with Collapsible Desktop Sidebar + Main Content */}
      <div className="flex-1 flex w-full max-w-[1440px] mx-auto min-w-0">
        <DesktopSidebar
          groups={navGroups}
          activeView={route.view}
          onNavigate={navigate}
          onOpenShare={() => setShareOpen(true)}
        />

        <main className="flex-1 min-w-0 px-3 sm:px-6 pt-5 sm:pt-6 pb-24 lg:pb-8 space-y-5">
        {route.view === 'journal' && (
          <>
            {/* Tracker Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              {enabledTrackers.map((t) => {
                const Icon = TRACKER_ICONS[t.icon] || Sparkles;
                const active = activeTracker?._id === t._id;
                return (
                  <button
                    key={t._id}
                    type="button"
                    onClick={() => setActiveTrackerId(t._id)}
                    className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-2xl text-xs sm:text-sm font-semibold border transition ${
                      active
                        ? 'bg-app-accent border-app-accent shadow-sm'
                        : 'bg-app-surface border-app-border text-app-text hover:border-app-accent/60'
                    }`}
                    style={active ? { color: 'var(--accent-contrast)' } : undefined}
                  >
                    <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                    <span className="truncate max-w-[180px] sm:max-w-none">{t.name}</span>
                    {t.isPrivate && (
                      <Lock
                        className={`w-3.5 h-3.5 shrink-0 ${
                          active ? 'opacity-90' : 'text-rose-500'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {entriesError && (
              <div
                role="alert"
                className="px-4 py-3 rounded-xl text-sm font-medium bg-red-500/10 text-app-danger border border-red-500/25 flex flex-wrap items-center justify-between gap-2"
              >
                <span>{entriesError}</span>
                <button
                  type="button"
                  onClick={() => loadEntries(activeTracker?._id)}
                  className="text-xs font-bold underline"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Period Cycle Summary Card (only when Period tracker tab is active) */}
            {activeTracker?.isPeriodTracker && (
              <CycleSummaryCard tracker={activeTracker} entries={entries} />
            )}

            {/* Main 2027 Grid */}
            {entriesLoading ? (
              <div className="glass-panel rounded-2xl p-12 text-center text-sm text-app-muted">
                Loading {activeTracker?.name || 'tracker'} pixels...
              </div>
            ) : activeTracker ? (
              <PixelGrid2027
                tracker={activeTracker}
                entries={entries}
                onSelectDay={(month, day, entry) =>
                  setModalState({ open: true, month, day, entry })
                }
              />
            ) : (
              <div className="glass-panel rounded-2xl p-10 text-center space-y-3">
                <p className="text-sm text-app-muted">No trackers are enabled yet.</p>
                <button
                  type="button"
                  onClick={() => navigate('/settings')}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-app-accent"
                  style={{ color: 'var(--accent-contrast)' }}
                >
                  Open Settings to Enable a Tracker
                </button>
              </div>
            )}
          </>
        )}

        {route.view === 'daily-journal' && (
          <DailyJournalView
            mode="journal"
            onOpenDay={(entry) => {
              setActiveTrackerId(entry.trackerId);
              setModalState({
                open: true,
                month: entry.month,
                day: entry.day,
                entry,
              });
            }}
          />
        )}

        {route.view === 'stickers' && <DailyJournalView mode="stickers" />}

        {route.view === 'memories' && (
          <DailyJournalView
            mode="memories"
            onOpenDay={(entry) => {
              setActiveTrackerId(entry.trackerId);
              setModalState({
                open: true,
                month: entry.month,
                day: entry.day,
                entry,
              });
            }}
          />
        )}

        {route.view === 'dashboard' && <DailyDashboardView onNavigate={navigate} />}

        {route.view === 'water' && <WaterTrackerView />}

        {route.view === 'fitness' && <WorkoutTrackerView />}

        {route.view === 'nutrition' && <FoodTrackerView />}

        {route.view === 'sleep' && <SleepTrackerView />}

        {route.view === 'habits' && <CustomHabitsView />}

        {route.view === 'wrapped' && <MonthlyWrappedView />}

        {route.view === 'analytics' && (
          <AnalyticsView trackers={trackers} initialTrackerId={activeTracker?._id} />
        )}

        {route.view === 'achievements' && <AchievementsView onNavigate={navigate} />}

        {route.view === 'bingo' && <BingoCardView />}

        {route.view === 'friends' && <FriendsView />}

        {(route.view === 'settings' ||
          route.view === 'settings-trackers' ||
          route.view === 'settings-privacy' ||
          route.view === 'settings-onboarding') && (
          <SettingsView
            onTrackersChanged={(nextTrackers) => {
              const firstEnabled = nextTrackers.find((t) => t.isEnabled);
              if (!nextTrackers.some((t) => t._id === activeTrackerId && t.isEnabled)) {
                setActiveTrackerId(firstEnabled?._id || '');
              }
            }}
          />
        )}

        {(route.view === 'privacy' || route.view === 'terms') && (
          <LegalPage type={route.view} onBack={() => navigate('/journal')} />
        )}
      </main>
      </div>

      <MobileBottomNav
        groups={navGroups}
        activeView={route.view}
        onNavigate={navigate}
        onOpenShare={() => setShareOpen(true)}
      />

      <Footer onNavigate={navigate} isAuthenticated />

      {/* Interactive Day Entry Modal */}
      <DayEntryModal
        isOpen={modalState.open}
        onClose={() => setModalState((prev) => ({ ...prev, open: false }))}
        tracker={activeTracker}
        month={modalState.month}
        day={modalState.day}
        entry={modalState.entry}
        stickerStyle={user.stickerStyle || 'vinyl'}
        userTheme={user.theme || 'cozy-cottagecore'}
        onSave={handleSaveEntry}
        onDelete={handleDeleteEntry}
        onLayoutAutoSaved={(updatedEntry) => {
          setEntries((prev) =>
            prev.map((e) => (e._id === updatedEntry._id ? updatedEntry : e))
          );
          setModalState((prev) =>
            prev.entry?._id === updatedEntry._id ? { ...prev, entry: updatedEntry } : prev
          );
        }}
      />

      {/* Share Snapshot & PNG Export Modal */}
      <ShareSnapshotModal
        isOpen={shareOpen}
        onClose={() => setShareOpen(false)}
        user={user}
        onUserUpdated={setUser}
      />
    </div>
  );
}
