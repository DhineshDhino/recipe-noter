'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import { IngredientRegistry, Recipe, ScopedIngredient } from '@/lib/types';
import { calculateScaledQuantity } from '@/lib/utils';
import { formatLocalizedIngredient, SupportedLanguage, getConvertedIngredientDisplay } from '@/lib/conversions';
import { recipeLibrary } from '@/lib/mockRecipes';

interface GroceryListModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipe: Recipe | null;
  targetYield: number;
  baseYield: number;
  spiceMultiplier?: number;
  sweetMultiplier?: number;
  language?: SupportedLanguage;
}

type CriticalityFilter = 'all' | 'critical' | 'optional';

const EMPTY_RECIPES: Recipe[] = [];

export default function GroceryListModal({
  isOpen,
  onClose,
  recipe,
  targetYield,
  baseYield,
  spiceMultiplier = 1.0,
  sweetMultiplier = 1.0,
  language = 'en',
}: GroceryListModalProps) {
  const unitSystem = useSelector((state: Partial<RootState>) => state?.recipe?.unitSystem || 'metric');
  const customRecipes = useSelector((state: Partial<RootState>) => state?.recipe?.customRecipes ?? EMPTY_RECIPES);
  const userPantryIngredientIds = useSelector((state: Partial<RootState>) => state?.recipe?.userPantryIngredientIds || []);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);
  const [filterTier, setFilterTier] = useState<CriticalityFilter>('all');
  const [excludeInPantry, setExcludeInPantry] = useState(false);
  const [selectedPairedIds, setSelectedPairedIds] = useState<string[]>([]);

  useEffect(() => {
    setCheckedItems({});
    setFilterTier('all');
    setCopied(false);
    setSelectedPairedIds([]);
  }, [recipe?.id]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const availableLibraryRecipes = useMemo(() => {
    const byId = new Map<string, Recipe>();
    customRecipes.forEach(r => {
      if (r?.id) byId.set(r.id, r);
    });
    recipeLibrary.forEach(r => {
      if (r?.id && !byId.has(r.id)) byId.set(r.id, r);
    });
    return Array.from(byId.values());
  }, [customRecipes]);

  const matchedPairedRecipes = useMemo(() => {
    if (!recipe || !recipe.pairings || recipe.pairings.length === 0) return [];
    const normalizedPairings = recipe.pairings
      .map(p => p.trim().toLowerCase())
      .filter(p => p.length >= 2);
    if (normalizedPairings.length === 0) return [];

    return availableLibraryRecipes.filter(candidate => {
      if (!candidate || candidate.id === recipe.id) return false;
      const candName = (candidate.name || '').trim().toLowerCase();
      if (!candName) return false;
      return normalizedPairings.some(
        pairing => candName.includes(pairing) || pairing.includes(candName)
      );
    });
  }, [recipe, availableLibraryRecipes]);

  const activePairedRecipes = useMemo(
    () => matchedPairedRecipes.filter(r => selectedPairedIds.includes(r.id)),
    [matchedPairedRecipes, selectedPairedIds]
  );

  const togglePairedDish = (pairedId: string) => {
    setSelectedPairedIds(prev =>
      prev.includes(pairedId)
        ? prev.filter(id => id !== pairedId)
        : [...prev, pairedId]
    );
  };

  const combinedMasterIngredients = useMemo(() => {
    const byId = new Map<string, IngredientRegistry>();
    (recipe?.masterIngredients || []).forEach(m => byId.set(m.id, m));
    activePairedRecipes.forEach(paired => {
      (paired.masterIngredients || []).forEach(m => {
        if (!byId.has(m.id)) byId.set(m.id, m);
      });
    });
    return Array.from(byId.values());
  }, [recipe, activePairedRecipes]);

  const aggregatedIngredients = useMemo(() => {
    if (!recipe) return [];

    const map: Record<
      string,
      {
        ingredientId: string;
        totalQty: number;
        unit: string;
        tags: string[];
        isCritical: boolean;
        isOptional: boolean;
      }
    > = {};

    const processIngredients = (
      ingredients: ScopedIngredient[],
      dishBaseYield: number,
      dishTargetYield: number
    ) => {
      ingredients.forEach(i => {
        if (!i.ingredientId || i.ingredientId === 'ing_water') return;
        let mult = 1.0;
        if (i.tags?.includes('spice')) mult = spiceMultiplier;
        if (i.tags?.includes('sweet')) mult = sweetMultiplier;

        const scaled = calculateScaledQuantity(i.quantity, dishBaseYield, dishTargetYield, i.isOptional, mult);
        const normalizedUnit = (i.unit || '').trim().toLowerCase();
        const key = `${i.ingredientId}_${normalizedUnit}`;

        if (!map[key]) {
          map[key] = {
            ingredientId: i.ingredientId,
            totalQty: 0,
            unit: normalizedUnit || i.unit,
            tags: i.tags || [],
            isCritical: Boolean(i.isCritical),
            isOptional: Boolean(i.isOptional),
          };
        } else {
          if (i.isCritical) map[key].isCritical = true;
          if (!i.isOptional) map[key].isOptional = false;
        }
        map[key].totalQty += scaled;
      });
    };

    const mainBase = baseYield || 1;
    const yieldRatio = targetYield / mainBase;

    (recipe.prepBlocks || []).forEach(b => processIngredients(b.ingredients || [], mainBase, targetYield));
    (recipe.passiveBlocks || []).forEach(b => processIngredients(b.ingredients || [], mainBase, targetYield));
    (recipe.cookBlocks || []).forEach(b => processIngredients(b.ingredients || [], mainBase, targetYield));

    activePairedRecipes.forEach(paired => {
      const pairedBase = paired.baseYield || 1;
      const pairedTargetYield = pairedBase * yieldRatio;
      (paired.prepBlocks || []).forEach(b => processIngredients(b.ingredients || [], pairedBase, pairedTargetYield));
      (paired.passiveBlocks || []).forEach(b => processIngredients(b.ingredients || [], pairedBase, pairedTargetYield));
      (paired.cookBlocks || []).forEach(b => processIngredients(b.ingredients || [], pairedBase, pairedTargetYield));
    });

    return Object.values(map).map(item => {
      const loc = formatLocalizedIngredient(item.ingredientId, language, combinedMasterIngredients);

      // Categorize
      const id = item.ingredientId.toLowerCase();
      let category = '🍯 Pantry Staples';
      if (id.includes('rice') || id.includes('dal') || id.includes('flour') || id.includes('grain') || id.includes('rava') || id.includes('poha') || id.includes('aval')) {
        category = '🌾 Grains & Lentils';
      } else if (id.includes('chilli') || id.includes('pepper') || id.includes('turmeric') || id.includes('mustard') || id.includes('cumin') || id.includes('masala') || id.includes('salt') || id.includes('spice') || id.includes('asafoetida') || id.includes('chicory')) {
        category = '🌶️ Spices & Seasonings';
      } else if (id.includes('ghee') || id.includes('oil') || id.includes('milk') || id.includes('paneer') || id.includes('butter') || id.includes('cream')) {
        category = '🥛 Dairy & Oils';
      } else if (id.includes('onion') || id.includes('tomato') || id.includes('garlic') || id.includes('ginger') || id.includes('leaves') || id.includes('coriander') || id.includes('coconut')) {
        category = '🧅 Fresh Produce & Herbs';
      }

      return {
        ...item,
        name: loc.primary,
        subtitle: loc.secondary,
        category,
        totalQty: Math.round(item.totalQty * 100) / 100,
      };
    });
  }, [recipe, activePairedRecipes, combinedMasterIngredients, targetYield, baseYield, spiceMultiplier, sweetMultiplier, language]);

  // Filter by criticality tab
  const filteredIngredients = useMemo(() => {
    let list = aggregatedIngredients;
    if (filterTier === 'critical') {
      list = list.filter(i => i.isCritical);
    } else if (filterTier === 'optional') {
      list = list.filter(i => i.isOptional);
    }
    if (excludeInPantry && userPantryIngredientIds.length > 0) {
      list = list.filter(i => !userPantryIngredientIds.includes(i.ingredientId));
    }
    return list;
  }, [aggregatedIngredients, filterTier, excludeInPantry, userPantryIngredientIds]);

  // Group by category
  const categorized = useMemo(() => {
    const groups: Record<string, typeof filteredIngredients> = {};
    filteredIngredients.forEach(item => {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    });
    return groups;
  }, [filteredIngredients]);

  if (!isOpen || !recipe) return null;

  const combinedDishNames =
    activePairedRecipes.length > 0
      ? [recipe.name, ...activePairedRecipes.map(p => p.name)].join(' + ')
      : recipe.name;

  const toggleCheck = (key: string) => {
    setCheckedItems(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleCopy = async () => {
    let text =
      activePairedRecipes.length > 0
        ? `🛒 Shopping List: ${combinedDishNames} (${targetYield} Servings)\n`
        : `🛒 Grocery Checklist for ${recipe.name} (${targetYield} Servings)\n`;
    text += `Generated by What 2 Cook\n\n`;

    Object.entries(categorized).forEach(([cat, items]) => {
      text += `--- ${cat} ---\n`;
      items.forEach(i => {
        const check = checkedItems[`${i.ingredientId}_${i.unit}`] ? '[x]' : '[ ]';
        const tag = i.isCritical ? '[Critical] ' : i.isOptional ? '[Optional] ' : '';
        const sub = i.subtitle ? ` (${i.subtitle})` : '';
        const converted = getConvertedIngredientDisplay(i.totalQty, i.unit, i.ingredientId, unitSystem);
        text += `${check} ${tag}${converted.formattedQuantity} ${converted.unit} ${i.name}${sub}\n`;
      });
      text += '\n';
    });

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else if (typeof document !== 'undefined') {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') window.print();
  };

  const completedCount = aggregatedIngredients.filter(
    i => checkedItems[`${i.ingredientId}_${i.unit}`]
  ).length;
  const totalCount = aggregatedIngredients.length;
  const criticalCount = aggregatedIngredients.filter(i => i.isCritical).length;
  const optionalCount = aggregatedIngredients.filter(i => i.isOptional).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-[fadeIn_150ms_ease-out]"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-card-bg/95 backdrop-blur-2xl border border-white/10 rounded-2xl w-full max-w-2xl max-h-[88dvh] sm:max-h-[90vh] flex flex-col shadow-2xl overflow-hidden ring-1 ring-white/10">
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-white/[0.08] flex items-start justify-between gap-3 bg-card-bg/60 shrink-0">
          <div className="flex items-start gap-2.5 sm:gap-3 min-w-0 flex-1">
            <span className="text-2xl sm:text-3xl shrink-0">🛒</span>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold text-foreground">Smart Grocery List</h2>
              <p className="text-xs text-text-muted truncate" data-testid="grocery-subtitle">
                {activePairedRecipes.length > 0 ? (
                  <>
                    Shopping List: <strong className="text-accent">{combinedDishNames}</strong> ({targetYield} servings)
                  </>
                ) : (
                  <>
                    Aggregated for <strong className="text-accent">{recipe.name}</strong> ({targetYield} servings)
                  </>
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close grocery list modal"
            title="Close"
            className="w-11 h-11 min-w-[44px] min-h-[44px] shrink-0 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.12] hover:border-accent/50 text-foreground flex items-center justify-center text-base font-bold cursor-pointer transition-all"
          >
            ✕
          </button>
        </div>

        {/* Paired Dishes Combo Strip */}
        {matchedPairedRecipes.length > 0 && (
          <div
            aria-label="Add Paired Dish"
            className="px-4 sm:px-6 py-2.5 bg-card-elevated/70 border-b border-white/[0.08] flex items-center gap-2 overflow-x-auto shrink-0"
          >
            <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted whitespace-nowrap shrink-0">
              + Add Paired Dish
            </span>
            <div className="flex items-center gap-2">
              {matchedPairedRecipes.map(paired => {
                const isSelected = selectedPairedIds.includes(paired.id);
                return (
                  <button
                    key={paired.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => togglePairedDish(paired.id)}
                    className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-accent/15 border-accent text-accent shadow-xs'
                        : 'bg-card-bg/90 border-white/[0.08] hover:border-accent/50 text-foreground'
                    }`}
                  >
                    <span>{isSelected ? '✓' : '+'}</span>
                    <span>{paired.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Filter Segment Tabs */}
        <div className="px-4 sm:px-6 pt-3 pb-2.5 bg-background/50 border-b border-white/[0.06] flex items-center justify-between gap-2 flex-wrap shrink-0">
          <div className="flex items-center gap-1.5 bg-card-bg/90 p-1 rounded-xl border border-white/[0.08] shadow-xs overflow-x-auto max-w-full">
            <button
              type="button"
              onClick={() => setFilterTier('all')}
              className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                filterTier === 'all'
                  ? 'bg-accent text-background shadow-xs'
                  : 'text-text-muted hover:text-foreground'
              }`}
            >
              All Items ({totalCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterTier('critical')}
              className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0 ${
                filterTier === 'critical'
                  ? 'bg-amber-500/25 text-amber-300 border border-amber-500/50 shadow-xs'
                  : 'text-text-muted hover:text-foreground'
              }`}
            >
              <span>⚡ Critical Core</span>
              <span className="text-[10px] opacity-80">({criticalCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setFilterTier('optional')}
              className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0 ${
                filterTier === 'optional'
                  ? 'bg-blue-500/25 text-blue-300 border border-blue-500/50 shadow-xs'
                  : 'text-text-muted hover:text-foreground'
              }`}
            >
              <span>✨ Optional</span>
              <span className="text-[10px] opacity-80">({optionalCount})</span>
            </button>
          </div>

          <div className="text-xs text-text-muted">
            Bought: <strong className="text-foreground font-semibold">{completedCount} of {totalCount}</strong>
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="px-4 sm:px-6 py-2.5 border-b border-white/[0.06] bg-background/30 flex flex-wrap items-center justify-between gap-2 sm:gap-3 shrink-0">
          <div className="text-[11px] text-text-muted">
            Showing <span className="text-accent font-semibold">{filteredIngredients.length}</span> items in this view
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setExcludeInPantry(prev => !prev)}
              aria-pressed={excludeInPantry}
              className={`min-h-[40px] px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer flex items-center gap-1.5 ${
                excludeInPantry
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-xs'
                  : 'bg-card-bg/90 border-white/[0.08] text-text-muted hover:text-foreground hover:border-accent/40'
              }`}
            >
              <span>{excludeInPantry ? '✅' : '🥫'}</span>
              <span>Hide In-Pantry</span>
            </button>
            <button
              type="button"
              onClick={() => { void handleCopy(); }}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-card-bg/90 border border-white/[0.08] hover:border-accent/40 text-foreground text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all shadow-xs"
            >
              <span>{copied ? '✅' : '📋'}</span>
              <span>{copied ? 'Copied to Clipboard!' : 'Copy Checklist'}</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-accent text-background text-xs font-bold hover:bg-accent/85 flex items-center gap-1.5 cursor-pointer transition-all shadow-xs"
            >
              <span>🖨️</span>
              <span>Print / PDF</span>
            </button>
          </div>
        </div>

        {/* Items List Grouped by Aisle */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 min-h-0 space-y-5">
          {Object.entries(categorized).length === 0 ? (
            <div className="py-12 text-center text-text-muted text-xs">
              No items matching the selected criticality filter.
            </div>
          ) : (
            Object.entries(categorized).map(([categoryName, items]) => (
              <div key={categoryName} className="space-y-2.5">
                <h3 className="text-xs font-bold text-accent uppercase tracking-wider border-b border-white/[0.08] pb-1.5 flex items-center gap-2">
                  <span>{categoryName}</span>
                  <span className="text-[10px] text-text-muted font-normal">({items.length} items)</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {items.map(item => {
                    const key = `${item.ingredientId}_${item.unit}`;
                    const isChecked = Boolean(checkedItems[key]);

                    return (
                      <div
                        key={key}
                        onClick={() => toggleCheck(key)}
                        className={`flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer select-none shadow-xs ${
                          isChecked
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-text-muted opacity-60 shadow-inner'
                            : 'bg-card-bg/90 border-white/[0.08] hover:border-accent/40 text-foreground hover:bg-card-bg'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {}} // handled by parent div
                            className="w-4 h-4 rounded accent-emerald-500 cursor-pointer"
                          />
                          <div className="truncate">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className={`text-xs font-medium truncate ${isChecked ? 'line-through' : ''}`}>
                                {item.name}
                              </span>
                              {item.isCritical && (
                                <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                                  ⚡ Critical
                                </span>
                              )}
                              {item.isOptional && (
                                <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/40">
                                  ✨ Optional
                                </span>
                              )}
                            </div>
                            {item.subtitle && (
                              <span className="text-[10px] text-text-muted block truncate">
                                {item.subtitle}
                              </span>
                            )}
                          </div>
                        </div>
                        {(() => {
                          const converted = getConvertedIngredientDisplay(item.totalQty, item.unit, item.ingredientId, unitSystem);
                          return (
                            <span className="text-xs font-mono font-bold text-accent whitespace-nowrap ml-2">
                              {converted.formattedQuantity} {converted.unit}
                            </span>
                          );
                        })()}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
