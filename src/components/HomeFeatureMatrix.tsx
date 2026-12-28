'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AUTOMATED_WORKAROUND_CHECKS,
  FEATURE_CATALOG,
  FeatureCategory,
  FeatureStatus,
  MANUAL_QA_CHECKLIST,
  PROJECT_MISSION_VISION,
} from '@/lib/featureCatalog';

const COLLAPSE_STORAGE_KEY = 'what2cook_home_overview_collapsed_v1';
const MANUAL_QA_STORAGE_KEY = 'what2cook_manual_qa_checked_v1';

interface HomeFeatureMatrixProps {
  onOpenFocusMode?: () => void;
  onOpenGroceryList?: () => void;
  onScrollToRecipe?: () => void;
  defaultCollapsed?: boolean;
}

const STATUS_BADGE_STYLES: Record<FeatureStatus, string> = {
  Live: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  New: 'bg-accent/15 text-accent border-accent/35',
  Planned: 'bg-white/[0.06] text-text-muted border-white/[0.12]',
};

type MatrixTabId = 'all' | FeatureCategory | 'manual_qa';

const CATEGORY_TABS: { id: MatrixTabId; label: string }[] = [
  { id: 'all', label: 'All Features' },
  { id: 'ai_voice', label: 'AI & Voice' },
  { id: 'cooking', label: 'Cooking' },
  { id: 'planning', label: 'Planning' },
  { id: 'manual_qa', label: `🧪 Manual QA (${MANUAL_QA_CHECKLIST.length})` },
];

export default function HomeFeatureMatrix({
  onOpenFocusMode,
  onOpenGroceryList,
  onScrollToRecipe,
  defaultCollapsed = false,
}: HomeFeatureMatrixProps) {
  const [mounted, setMounted] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
  const [activeCategory, setActiveCategory] = useState<MatrixTabId>('all');
  const [checkedManualIds, setCheckedManualIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setMounted(true);
    try {
      const saved = window.localStorage.getItem(COLLAPSE_STORAGE_KEY);
      if (saved === 'true') {
        setIsCollapsed(true);
      } else if (saved === 'false') {
        setIsCollapsed(false);
      } else if (defaultCollapsed) {
        setIsCollapsed(true);
      }
      const savedChecks = window.localStorage.getItem(MANUAL_QA_STORAGE_KEY);
      if (savedChecks) {
        const parsed = JSON.parse(savedChecks);
        if (parsed && typeof parsed === 'object') {
          setCheckedManualIds(parsed as Record<string, boolean>);
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }, [defaultCollapsed]);

  if (!mounted) return null;

  const toggleCollapsed = (next: boolean) => {
    setIsCollapsed(next);
    try {
      window.localStorage.setItem(COLLAPSE_STORAGE_KEY, String(next));
    } catch {
      // Ignore storage access errors
    }
  };

  const toggleManualCheck = (id: string) => {
    setCheckedManualIds((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      if (!next[id]) delete next[id];
      try {
        window.localStorage.setItem(MANUAL_QA_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const resetManualChecks = () => {
    setCheckedManualIds({});
    try {
      window.localStorage.removeItem(MANUAL_QA_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const checkedCount = MANUAL_QA_CHECKLIST.filter((i) => checkedManualIds[i.id]).length;

  const filteredFeatures =
    activeCategory === 'all'
      ? FEATURE_CATALOG
      : activeCategory === 'manual_qa'
      ? []
      : FEATURE_CATALOG.filter((f) => f.category === activeCategory);

  if (isCollapsed) {
    return (
      <section
        aria-label="Mission and Feature Matrix"
        className="bg-card-bg border border-white/[0.08] rounded-2xl px-3.5 sm:px-4 py-2 flex items-center justify-between gap-2"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-base shrink-0">🧭</span>
          <span className="text-xs font-bold text-foreground truncate">
            <span className="sm:hidden">Mission &amp; Features</span>
            <span className="hidden sm:inline">What 2 Cook — Mission, Vision &amp; Feature Matrix</span> ({FEATURE_CATALOG.length})
          </span>
        </div>
        <button
          type="button"
          onClick={() => toggleCollapsed(false)}
          className="min-h-[40px] px-3 py-1.5 rounded-xl bg-card-elevated border border-white/[0.08] hover:border-accent/40 text-xs font-bold text-accent cursor-pointer shrink-0 whitespace-nowrap"
        >
          Explore <span className="hidden sm:inline">Features </span>▾
        </button>
      </section>
    );
  }

  return (
    <section
      aria-label="Mission and Feature Matrix"
      className="bg-card-bg border border-white/[0.08] rounded-2xl p-4 sm:p-5 space-y-4"
    >
      {/* Mission & Vision Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pb-4 border-b border-white/[0.08]">
        <div className="space-y-2 max-w-3xl">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-accent/15 text-accent border border-accent/30">
            <span>✨</span>
            <span>{PROJECT_MISSION_VISION.tagline}</span>
          </span>
          <h2 className="text-base sm:text-lg font-extrabold text-foreground leading-snug">
            Why What 2 Cook Exists
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <div className="p-3 rounded-xl bg-card-elevated border border-white/[0.08]">
              <div className="text-[10px] font-bold uppercase tracking-wider text-accent">
                Our Mission
              </div>
              <p className="text-xs text-foreground/90 mt-1 leading-relaxed">
                {PROJECT_MISSION_VISION.mission}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-card-elevated border border-white/[0.08]">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                Our Vision
              </div>
              <p className="text-xs text-foreground/90 mt-1 leading-relaxed">
                {PROJECT_MISSION_VISION.vision}
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => toggleCollapsed(true)}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-card-elevated border border-white/[0.08] hover:border-white/[0.15] text-xs font-semibold text-text-muted hover:text-foreground cursor-pointer self-start shrink-0"
        >
          Hide Overview ▴
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-bold text-foreground">
          {activeCategory === 'manual_qa' ? (
            <>
              Manual Testing Checklist{' '}
              <span className="text-text-muted font-normal">
                (Items Playwright &amp; Jest cannot verify automatically)
              </span>
            </>
          ) : (
            <>
              Ranked Feature Matrix{' '}
              <span className="text-text-muted font-normal">(by Impact &amp; Time Saved)</span>
            </>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Feature categories">
          {CATEGORY_TABS.map((tab) => {
            const active = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(tab.id)}
                className={`min-h-[44px] px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-accent text-white border-accent'
                    : 'bg-card-elevated text-text-muted border-white/[0.08] hover:text-foreground'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {activeCategory === 'manual_qa' ? (
        <div className="space-y-3" aria-label="Manual Testing Checklist">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-card-elevated border border-white/[0.08] px-3.5 py-2.5 text-xs">
            <span className="font-semibold text-foreground">
              Real-Device QA Progress:{' '}
              <span className="text-accent font-mono">
                {checkedCount}/{MANUAL_QA_CHECKLIST.length} verified
              </span>
            </span>
            {checkedCount > 0 && (
              <button
                type="button"
                onClick={resetManualChecks}
                className="min-h-[36px] px-3 py-1 rounded-lg bg-card-surface border border-white/[0.08] text-text-muted hover:text-warning font-semibold cursor-pointer"
              >
                Reset Checks
              </button>
            )}
          </div>

          <div className="rounded-xl bg-emerald-950/20 border border-emerald-500/30 px-3.5 py-2.5 space-y-1.5">
            <div className="text-[11px] font-bold text-emerald-400">
              ✅ Automated via Playwright Workarounds ({AUTOMATED_WORKAROUND_CHECKS.length} suites — removed from manual list):
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-0.5 text-[10px] text-emerald-200/80 list-disc list-inside">
              {AUTOMATED_WORKAROUND_CHECKS.map((check) => (
                <li key={check}>{check}</li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {MANUAL_QA_CHECKLIST.map((item) => {
              const isChecked = Boolean(checkedManualIds[item.id]);
              return (
                <article
                  key={item.id}
                  className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-3 transition-colors ${
                    isChecked
                      ? 'bg-emerald-950/20 border-emerald-500/40'
                      : 'bg-card-elevated border-white/[0.08] hover:border-white/[0.15]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <label className="flex items-start gap-2.5 cursor-pointer min-w-0">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleManualCheck(item.id)}
                          className="mt-0.5 w-4 h-4 accent-emerald-500 rounded cursor-pointer shrink-0"
                        />
                        <span
                          className={`text-xs font-bold leading-snug ${
                            isChecked ? 'line-through text-text-muted' : 'text-foreground'
                          }`}
                        >
                          {item.title}
                        </span>
                      </label>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold border border-white/[0.12] bg-card-surface text-text-muted shrink-0 whitespace-nowrap">
                        {item.area}
                      </span>
                    </div>

                    <p className="text-[11px] text-amber-300/90 leading-relaxed">
                      <strong className="font-semibold">Why manual:</strong> {item.whyManual}
                    </p>
                    <p className="text-[11px] text-text-muted leading-relaxed">
                      <strong className="text-foreground/90 font-semibold">How to test:</strong>{' '}
                      {item.howToTest}
                    </p>
                  </div>

                  {item.action && (
                    <div className="pt-2 border-t border-white/[0.08]">
                      {item.action.type === 'route' && (
                        <Link
                          href={item.action.href}
                          className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-card-surface border border-white/[0.08] hover:border-accent/40 text-xs font-bold text-foreground flex items-center justify-center transition-colors"
                        >
                          {item.action.label}
                        </Link>
                      )}
                      {item.action.type === 'focus_mode' && onOpenFocusMode && (
                        <button
                          type="button"
                          onClick={onOpenFocusMode}
                          className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-card-surface border border-white/[0.08] hover:border-accent/40 text-xs font-bold text-foreground flex items-center justify-center cursor-pointer transition-colors"
                        >
                          {item.action.label}
                        </button>
                      )}
                      {item.action.type === 'grocery_list' && onOpenGroceryList && (
                        <button
                          type="button"
                          onClick={onOpenGroceryList}
                          className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-card-surface border border-white/[0.08] hover:border-accent/40 text-xs font-bold text-foreground flex items-center justify-center cursor-pointer transition-colors"
                        >
                          {item.action.label}
                        </button>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      ) : (
        /* Feature Matrix Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredFeatures.map((item) => (
            <article
              key={item.id}
              className="bg-card-elevated border border-white/[0.08] hover:border-white/[0.15] rounded-2xl p-3.5 flex flex-col justify-between gap-3 transition-colors"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xs font-extrabold text-accent shrink-0">
                      #{item.rank}
                    </span>
                    <h3 className="text-xs font-bold text-foreground leading-snug">
                      {item.title}
                    </h3>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                      STATUS_BADGE_STYLES[item.status]
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <p className="text-[11px] text-text-muted leading-relaxed">
                  {item.painPoint}
                </p>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-white/[0.08]">
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-text-muted">
                  <span className="px-2 py-0.5 rounded-full bg-card-surface border border-white/[0.08]">
                    Built {item.implPct}%
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-card-surface border border-white/[0.08]">
                    Jest {item.testPct}%
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-card-surface border border-white/[0.08]">
                    Mobile {item.mobileTestedPct}%
                  </span>
                </div>

                {item.action?.type === 'route' && (
                  <Link
                    href={item.action.href}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-card-surface border border-white/[0.08] hover:border-accent/40 text-xs font-bold text-foreground flex items-center justify-center transition-colors"
                  >
                    {item.action.label}
                  </Link>
                )}

                {item.action?.type === 'focus_mode' && onOpenFocusMode && (
                  <button
                    type="button"
                    onClick={onOpenFocusMode}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-card-surface border border-white/[0.08] hover:border-accent/40 text-xs font-bold text-foreground flex items-center justify-center cursor-pointer transition-colors"
                  >
                    {item.action.label}
                  </button>
                )}

                {item.action?.type === 'grocery_list' && onOpenGroceryList && (
                  <button
                    type="button"
                    onClick={onOpenGroceryList}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-card-surface border border-white/[0.08] hover:border-accent/40 text-xs font-bold text-foreground flex items-center justify-center cursor-pointer transition-colors"
                  >
                    {item.action.label}
                  </button>
                )}

                {item.action?.type === 'scroll_to_recipe' && onScrollToRecipe && (
                  <button
                    type="button"
                    onClick={onScrollToRecipe}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-card-surface border border-white/[0.08] hover:border-accent/40 text-xs font-bold text-foreground flex items-center justify-center cursor-pointer transition-colors"
                  >
                    {item.action.label}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
