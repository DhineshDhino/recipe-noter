'use client';

import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import { addRecipeTry } from '@/store/recipeSlice';
import { generateId } from '@/lib/id';
import { uploadCompressedImage } from '@/lib/cloudinaryUpload';

interface RecipeTryModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipeId: string;
  recipeName: string;
  baseYield: number;
}

export default function RecipeTryModal({
  isOpen,
  onClose,
  recipeId,
  recipeName,
  baseYield,
}: RecipeTryModalProps) {
  const dispatch = useDispatch();
  const currentUser = useSelector((state: RootState) => state.recipe.currentUser);

  const [yieldCooked, setYieldCooked] = useState(baseYield);
  const [rating, setRating] = useState(5);
  const [tweaksSummary, setTweaksSummary] = useState('');
  const [tasteNotes, setTasteNotes] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [photoUploadStatus, setPhotoUploadStatus] = useState<string | null>(null);

  if (!isOpen) return null;

  const handlePhotoCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsUploadingPhoto(true);
    setPhotoUploadStatus(null);
    try {
      const uploaded = await uploadCompressedImage(file, 'tries');
      setPhotoUrl(uploaded.url);
      setPhotoUploadStatus(
        uploaded.mode === 'cloudinary'
          ? 'Uploaded compressed WebP to Cloudinary CDN.'
          : 'Compressed WebP attached locally.'
      );
    } catch {
      setPhotoUploadStatus('Photo upload failed. You can paste a URL instead.');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tweaksSummary.trim() && !tasteNotes.trim()) return;

    dispatch(
      addRecipeTry({
        id: generateId(),
        recipeId,
        timestamp: new Date().toISOString(),
        yieldCooked: Number(yieldCooked) || baseYield,
        tweaksSummary: tweaksSummary.trim(),
        tasteNotes: tasteNotes.trim(),
        rating,
        photos: photoUrl.trim() ? [photoUrl.trim()] : [],
        authorId: currentUser?.id,
        authorName: currentUser?.name || 'Chef',
      })
    );

    onClose();
    setTweaksSummary('');
    setTasteNotes('');
    setPhotoUrl('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-[fadeIn_150ms_ease-out]">
      <div className="bg-card-bg/95 backdrop-blur-2xl border border-white/10 rounded-2xl w-full max-w-lg max-h-[88dvh] sm:max-h-[90vh] flex flex-col shadow-2xl overflow-hidden ring-1 ring-white/10">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-white/[0.08] bg-card-bg/60 flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 shrink-0 rounded-xl bg-gradient-to-tr from-accent to-amber-500 text-background flex items-center justify-center text-xl font-bold shadow-[0_0_15px_rgba(255,109,0,0.3)]">
              📓
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-foreground">Log Cooking Attempt</h2>
              <p className="text-xs text-text-muted">
                Record tweaks &amp; taste outcome for <strong className="text-accent">{recipeName}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cooking attempt modal"
            title="Close"
            className="w-11 h-11 min-w-[44px] min-h-[44px] shrink-0 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.12] hover:border-accent/50 text-foreground flex items-center justify-center text-base font-bold cursor-pointer transition-all"
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 overflow-y-auto">
          {/* Star Rating & Yield */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-text-muted mb-1">
                Taste &amp; Outcome Rating
              </label>
              <div className="flex items-center gap-1.5 pt-1">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`text-2xl transition-transform hover:scale-125 cursor-pointer ${
                      star <= rating ? 'text-amber-400' : 'text-text-muted/40'
                    }`}
                  >
                    ★
                  </button>
                ))}
                <span className="text-xs font-bold text-foreground ml-1.5">{rating}/5</span>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-text-muted mb-1">
                Serving Yield Cooked
              </label>
              <input
                type="number"
                min="1"
                max="50"
                value={yieldCooked}
                onChange={e => setYieldCooked(Number(e.target.value))}
                className="w-full bg-background/80 border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-foreground outline-none focus:border-accent focus:ring-1 focus:ring-accent/40 font-mono shadow-inner transition-all"
              />
            </div>
          </div>

          {/* Micro Tweaks Summary */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-accent mb-1">
              ✨ What small tweak did you try?
            </label>
            <textarea
              rows={2}
              value={tweaksSummary}
              onChange={e => setTweaksSummary(e.target.value)}
              placeholder="e.g., Added +10g minced ginger, used cold-pressed gingelly oil, cooked on medium flame for 2 extra minutes."
              className="w-full bg-background/80 border border-white/[0.08] rounded-xl p-3 text-xs text-foreground outline-none focus:border-accent focus:ring-1 focus:ring-accent/40 resize-none placeholder:text-text-muted/60 shadow-inner transition-all"
              required
            />
          </div>

          {/* Taste Notes */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-accent mb-1">
              👅 Sensory Taste &amp; Texture Result
            </label>
            <textarea
              rows={2}
              value={tasteNotes}
              onChange={e => setTasteNotes(e.target.value)}
              placeholder="e.g., Extremely crispy honeycomb edges, ginger gave a refreshing kick, family rated it a 10/10."
              className="w-full bg-background/80 border border-white/[0.08] rounded-xl p-3 text-xs text-foreground outline-none focus:border-accent focus:ring-1 focus:ring-accent/40 resize-none placeholder:text-text-muted/60 shadow-inner transition-all"
            />
          </div>

          {/* Photo URL + Mobile Camera Upload (Story 83) */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-text-muted">
                📷 Optional Outcome Photo (URL or Camera)
              </label>
              <label className="min-h-[36px] px-3 py-1 rounded-xl bg-accent/15 border border-accent/40 text-accent text-[11px] font-bold hover:bg-accent/25 cursor-pointer inline-flex items-center gap-1.5">
                <span>{isUploadingPhoto ? 'Compressing...' : '📸 Snap / Upload Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handlePhotoCapture}
                  disabled={isUploadingPhoto}
                  className="hidden"
                />
              </label>
            </div>
            <input
              type="url"
              value={photoUrl}
              onChange={e => setPhotoUrl(e.target.value)}
              placeholder="https://res.cloudinary.com/... or https://images.unsplash.com/..."
              className="w-full bg-background/80 border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-foreground outline-none focus:border-accent focus:ring-1 focus:ring-accent/40 font-mono shadow-inner transition-all"
            />
            {photoUploadStatus && (
              <p className="text-[11px] text-emerald-400 font-medium">{photoUploadStatus}</p>
            )}
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-white/[0.08] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-text-muted hover:text-foreground cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!tweaksSummary.trim()}
              className="px-5 py-2 rounded-xl bg-accent text-background text-xs font-bold hover:bg-accent/85 disabled:opacity-40 transition-all shadow-[0_0_15px_rgba(255,109,0,0.3)] hover:scale-105 active:scale-95 cursor-pointer"
            >
              Save Try to Journal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
