'use client';

import React, { useMemo, useState } from 'react';
import { Recipe } from '@/lib/types';
import {
  formatLocalizedIngredient,
  getConvertedIngredientDisplay,
  SupportedLanguage,
  UnitSystem,
} from '@/lib/conversions';
import {
  calculateScaledDuration,
  calculateScaledQuantity,
  formatTime,
  getGlobalIngredients,
} from '@/lib/utils';

export interface MiseEnPlacePrepPanelProps {
  recipe: Recipe;
  targetYield: number;
  spiceMultiplier: number;
  sweetMultiplier: number;
  unitSystem: UnitSystem;
  language: SupportedLanguage;
  ingredientOverrides: Record<string, number>;
  userPantryIngredientIds: string[];
}

export default function MiseEnPlacePrepPanel({
  recipe,
  targetYield,
  spiceMultiplier,
  sweetMultiplier,
  unitSystem,
  language,
  ingredientOverrides,
  userPantryIngredientIds,
}: MiseEnPlacePrepPanelProps) {
  const [checkedPrepKeys, setCheckedPrepKeys] = useState<Record<string, boolean>>({});

  const toggleItem = (key: string) => {
    setCheckedPrepKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const phaseTimes = useMemo(() => {
    const sumBlocks = (blocks: Recipe['prepBlocks']) =>
      blocks.reduce((sum, block) => {
        const hasTimedSteps = (block.steps || []).some((s) => Boolean(s.duration));
        if (!hasTimedSteps) return sum + (block.totalDurationInMinutes || 0);
        return (
          sum +
          (block.steps || []).reduce(
            (stepSum, s) =>
              stepSum +
              (s.duration
                ? calculateScaledDuration(
                    s.duration.value,
                    recipe.baseYield,
                    targetYield,
                    s.duration.isYieldDependent
                  )
                : 0),
            0
          )
        );
      }, 0);

    const prep = sumBlocks(recipe.prepBlocks || []);
    const passive = sumBlocks(recipe.passiveBlocks || []);
    const cook = sumBlocks(recipe.cookBlocks || []);
    return { prep, passive, cook, total: prep + passive + cook };
  }, [recipe, targetYield]);

  const generalTasks = useMemo(() => {
    const tasks: { key: string; label: string; badge?: string }[] = [];
    (recipe.prepBlocks || []).forEach((block, bi) => {
      (block.steps || []).forEach((step, si) => {
        if (step.text?.trim()) {
          tasks.push({
            key: `gen-prep-${bi}-${si}`,
            label: step.text.trim(),
            badge: step.duration
              ? formatTime(
                  calculateScaledDuration(
                    step.duration.value,
                    recipe.baseYield,
                    targetYield,
                    step.duration.isYieldDependent
                  )
                )
              : undefined,
          });
        }
      });
    });
    if ((recipe.passiveBlocks || []).length > 0) {
      tasks.push({
        key: 'gen-rest-reminder',
        label: `Plan ahead for ${formatTime(phaseTimes.passive)} passive rest / soak time.`,
        badge: formatTime(phaseTimes.passive),
      });
    }
    return tasks.length > 0
      ? tasks
      : [
          {
            key: 'gen-default',
            label: 'Clear counter space, measure dry ingredients first, and preheat cookware.',
          },
        ];
  }, [recipe, targetYield, phaseTimes.passive]);

  const scaledIngredients = useMemo(() => {
    const aggregated = getGlobalIngredients([
      ...(recipe.prepBlocks || []),
      ...(recipe.passiveBlocks || []),
      ...(recipe.cookBlocks || []),
    ]);

    return aggregated.map((item) => {
      const hasOverride = ingredientOverrides[item.ingredientId] !== undefined;
      let tasteMultiplier = 1.0;
      if (item.tags?.includes('spice')) tasteMultiplier *= spiceMultiplier;
      if (item.tags?.includes('sweet')) tasteMultiplier *= sweetMultiplier;

      const scaled = hasOverride
        ? ingredientOverrides[item.ingredientId]
        : calculateScaledQuantity(
            item.quantity,
            recipe.baseYield,
            targetYield,
            Boolean(item.isOptional),
            tasteMultiplier
          );

      const converted = getConvertedIngredientDisplay(
        scaled,
        item.unit,
        item.ingredientId,
        unitSystem
      );
      const label = formatLocalizedIngredient(
        item.ingredientId,
        language,
        recipe.masterIngredients
      );
      const inPantry = userPantryIngredientIds.includes(item.ingredientId);

      return {
        key: `ing-${item.ingredientId}-${item.unit}`,
        ingredientId: item.ingredientId,
        primaryName: label.primary,
        secondaryName: label.secondary,
        displayQty: converted.displayString,
        isOptional: Boolean(item.isOptional),
        inPantry,
      };
    });
  }, [
    recipe,
    targetYield,
    spiceMultiplier,
    sweetMultiplier,
    unitSystem,
    language,
    ingredientOverrides,
    userPantryIngredientIds,
  ]);

  const equipmentList = useMemo(() => {
    const items = (recipe.requiredEquipment || []).filter((e) => e && e.trim().length > 0);
    return items.length > 0 ? items : ['Standard Stove & Pan', 'Mixing Bowl', 'Measuring Cups/Scale'];
  }, [recipe.requiredEquipment]);

  const totalCheckable = generalTasks.length + scaledIngredients.length + equipmentList.length;
  const totalChecked = Object.values(checkedPrepKeys).filter(Boolean).length;

  return (
    <section
      aria-label="Mise en Place Prep Station"
      className="space-y-5 rounded-2xl border border-white/[0.08] bg-card-bg p-4 sm:p-6 shadow-xl"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-subtle pb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2">
            <span>🧺</span> Mise en Place
          </h2>
          <p className="text-sm sm:text-base text-text-muted mt-1">
            Set up your station once before turning on the stove.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3.5 py-1.5 text-sm font-semibold text-emerald-300 tabular-nums">
            {totalChecked}/{totalCheckable} ready
          </span>
          {totalChecked > 0 && (
            <button
              type="button"
              onClick={() => setCheckedPrepKeys({})}
              className="min-h-[44px] rounded-xl border border-white/[0.1] bg-card-elevated px-3.5 text-sm font-medium text-text-muted hover:text-foreground cursor-pointer transition-colors"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
        {/* GENERAL Card */}
        <div className="rounded-2xl border border-white/[0.08] bg-card-elevated p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-accent">
              General
            </h3>
            <span className="text-xs sm:text-sm font-semibold text-text-muted tabular-nums">
              {targetYield} servings · {formatTime(phaseTimes.total)}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-background/70 border border-white/[0.06] py-2 px-1">
              <div className="text-xs text-text-muted">Prep</div>
              <div className="text-sm sm:text-base font-bold text-foreground tabular-nums">
                {formatTime(phaseTimes.prep)}
              </div>
            </div>
            <div className="rounded-xl bg-background/70 border border-white/[0.06] py-2 px-1">
              <div className="text-xs text-text-muted">Rest</div>
              <div className="text-sm sm:text-base font-bold text-amber-300 tabular-nums">
                {formatTime(phaseTimes.passive)}
              </div>
            </div>
            <div className="rounded-xl bg-background/70 border border-white/[0.06] py-2 px-1">
              <div className="text-xs text-text-muted">Cook</div>
              <div className="text-sm sm:text-base font-bold text-accent tabular-nums">
                {formatTime(phaseTimes.cook)}
              </div>
            </div>
          </div>
          <ul className="space-y-2 pt-1">
            {generalTasks.map((task) => {
              const checked = Boolean(checkedPrepKeys[task.key]);
              return (
                <li key={task.key}>
                  <label className="flex items-start gap-3 min-h-[44px] rounded-xl p-2.5 cursor-pointer hover:bg-white/[0.04] transition-colors">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleItem(task.key)}
                      className="mt-0.5 h-5 w-5 shrink-0 accent-[#FF6D00] rounded cursor-pointer"
                    />
                    <span
                      className={`flex-1 text-sm sm:text-[15px] leading-relaxed ${
                        checked ? 'line-through text-text-dim' : 'text-foreground'
                      }`}
                    >
                      {task.label}
                    </span>
                    {task.badge && (
                      <span className="shrink-0 rounded-full bg-white/[0.06] px-2.5 py-0.5 text-xs font-semibold text-text-muted tabular-nums">
                        {task.badge}
                      </span>
                    )}
                  </label>
                </li>
              );
            })}
          </ul>
        </div>

        {/* INGREDIENTS Card */}
        <div className="rounded-2xl border border-white/[0.08] bg-card-elevated p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-400">
              Ingredients
            </h3>
            <span className="text-xs sm:text-sm font-semibold text-text-muted tabular-nums">
              {scaledIngredients.length} items
            </span>
          </div>
          <ul className="space-y-1.5">
            {scaledIngredients.map((item) => {
              const checked = Boolean(checkedPrepKeys[item.key]);
              return (
                <li key={item.key}>
                  <label className="flex items-center justify-between gap-3 min-h-[44px] rounded-xl px-2.5 py-2 cursor-pointer hover:bg-white/[0.04] transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleItem(item.key)}
                        className="h-5 w-5 shrink-0 accent-[#10B981] rounded cursor-pointer"
                      />
                      <div className="min-w-0">
                        <div
                          className={`text-sm sm:text-base font-medium leading-snug ${
                            checked ? 'line-through text-text-dim' : 'text-foreground'
                          }`}
                        >
                          {item.primaryName}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
                          {item.secondaryName && <span>{item.secondaryName}</span>}
                          <span
                            className={item.inPantry ? 'text-emerald-400' : 'text-amber-400'}
                          >
                            {item.inPantry ? '● In pantry' : '○ Need'}
                          </span>
                          {item.isOptional && <span>Optional</span>}
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 text-sm sm:text-base font-bold text-accent tabular-nums">
                      {item.displayQty}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>

        {/* EQUIPMENT Card */}
        <div className="rounded-2xl border border-white/[0.08] bg-card-elevated p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-sky-400">
              Equipment
            </h3>
            <span className="text-xs sm:text-sm font-semibold text-text-muted tabular-nums">
              {equipmentList.length} tools
            </span>
          </div>
          <ul className="space-y-1.5">
            {equipmentList.map((tool, idx) => {
              const key = `equip-${idx}-${tool}`;
              const checked = Boolean(checkedPrepKeys[key]);
              return (
                <li key={key}>
                  <label className="flex items-center gap-3 min-h-[44px] rounded-xl px-2.5 py-2 cursor-pointer hover:bg-white/[0.04] transition-colors">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleItem(key)}
                      className="h-5 w-5 shrink-0 accent-[#38BDF8] rounded cursor-pointer"
                    />
                    <span
                      className={`text-sm sm:text-base ${
                        checked ? 'line-through text-text-dim' : 'text-foreground'
                      }`}
                    >
                      {tool}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
