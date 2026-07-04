import React from "react";
import { Play, Minimize2, RefreshCw, Sparkles, CheckCircle2, ChevronRight } from "lucide-react";
import { KickstartPlan, KickstartInput } from "../types";

interface PlanScreenProps {
  input: KickstartInput;
  plan: KickstartPlan;
  onStartTimer: () => void;
  onMakeSmaller: () => void;
  onRegenerate: () => void;
  isActionLoading: "make_smaller" | "regenerate" | null;
  makeSmallerCount: number;
  regenerateCount: number;
}

export default function PlanScreen({
  input,
  plan,
  onStartTimer,
  onMakeSmaller,
  onRegenerate,
  isActionLoading,
  makeSmallerCount,
  regenerateCount,
}: PlanScreenProps) {
  const isLoading = isActionLoading !== null;

  return (
    <div className="max-w-xl mx-auto py-4 px-1" id="plan-screen">
      
      {/* Context Badge Row */}
      <div className="mb-6 p-4 bg-clay-surface-soft border border-clay-hairline rounded-2xl flex items-center justify-between gap-3 shadow-xs">
        <div className="min-w-0">
          <span className="text-[10px] font-mono uppercase tracking-widest text-clay-muted block">Target task</span>
          <strong className="text-sm font-sans font-bold text-clay-ink block truncate">
            "{input.task}"
          </strong>
        </div>
        <div className="flex-shrink-0">
          <span className="inline-block px-3 py-1 bg-clay-brand-mint text-clay-ink text-xs font-mono font-semibold rounded-full border border-clay-brand-mint/30 uppercase tracking-wider">
            {input.durationMinutes}m sprint
          </span>
        </div>
      </div>

      {/* Main Playful Plan Card */}
      <div className="bg-clay-surface-card border border-clay-hairline rounded-3xl shadow-sm overflow-hidden mb-6">
        <div className="p-6 sm:p-8">
          
          {/* Header Title with Rounded Display font */}
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 rounded-lg bg-clay-brand-teal text-white flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-clay-ink">
              {plan.title || "Your Momentum Sprint"}
            </h1>
          </div>

          {plan.isFallback && (
            <div className="mb-5 p-3 bg-clay-brand-ochre/15 border border-clay-brand-ochre/25 rounded-xl text-[11px] text-clay-body font-sans flex items-start gap-2.5">
              <span className="w-2 h-2 rounded-full bg-clay-brand-ochre animate-pulse mt-1 flex-shrink-0" />
              <span>
                {plan.fallbackReason === "missing_api_key" ? (
                  <>
                    <strong>Offline blueprint:</strong> The live AI coach is not connected on the server yet. You're seeing a built-in starting plan so you can still begin your sprint.
                  </>
                ) : (
                  <>
                    <strong>High-Demand Mode:</strong> The Live AI Coach is temporarily unavailable. We've activated your offline starting blueprint so your sprint can begin without delay.
                  </>
                )}
              </span>
            </div>
          )}

          {/* First Physical Action Box (Vibrant Saturated Clay Brand Pink Card!) */}
          <div className="bg-clay-brand-pink text-white rounded-2xl p-6 mb-6 shadow-sm relative overflow-hidden transform hover:-rotate-1 transition-transform">
            <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-white/10 rounded-full blur-xl" />
            
            <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-white/90 mb-2.5 flex items-center gap-1.5">
              <span className="inline-block w-2 h-2 rounded-full bg-white animate-ping" />
              <span>Step 1: First Physical Action (Do this now)</span>
            </div>
            
            <p className="text-lg sm:text-xl font-sans font-bold leading-snug">
              {plan.firstAction}
            </p>
            
            <p className="text-xs text-white/80 font-sans mt-3 border-t border-white/20 pt-2.5">
              Do not worry about completing the whole task. Just make this immediate 20-second physical motion.
            </p>
          </div>

          {/* Chronological Steps */}
          <div className="space-y-4 mb-6" id="plan-steps-container">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-clay-muted border-b border-clay-hairline pb-2">
              Orchestrated Momentum Progression
            </h3>
            <div className="space-y-3.5">
              {plan.steps && plan.steps.map((step, idx) => (
                <div key={idx} className="flex gap-3 items-start" id={`step-item-${idx}`}>
                  {/* Lavender/Ochre alternating list bullets */}
                  <div className={`w-6 h-6 rounded-lg text-xs font-mono font-bold flex items-center justify-center flex-shrink-0 mt-0.5 ${
                    idx % 2 === 0 ? "bg-clay-brand-lavender text-clay-ink" : "bg-clay-brand-peach text-clay-ink"
                  }`}>
                    {idx + 2}
                  </div>
                  <p className="text-sm sm:text-base text-clay-ink/90 font-sans pt-0.5 leading-relaxed">
                    {step}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Done For Now Milestone Card (Saturated Lavender Card) */}
          <div className="bg-clay-brand-lavender text-clay-ink rounded-2xl p-5 border border-clay-brand-lavender shadow-2xs">
            <div className="flex items-start gap-3">
              <div className="p-1.5 bg-white/40 rounded-lg text-clay-ink mt-0.5">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="block text-[10px] font-mono font-bold tracking-widest uppercase text-clay-ink/75 mb-1">
                  Done-For-Now Definition
                </span>
                <p className="text-sm font-sans font-bold leading-snug">
                  {plan.doneForNow}
                </p>
                <p className="text-xs text-clay-ink/70 font-sans mt-1.5">
                  When you reach this point, your sprint is officially complete. You have full, judgment-free permission to stop and rest.
                </p>
              </div>
            </div>
          </div>

          {/* Supportive Encouragement Coach Voice */}
          {plan.encouragement && (
            <div className="border-t border-clay-hairline mt-6 pt-4 text-center">
              <p className="text-xs sm:text-sm font-medium italic text-clay-brand-coral font-sans px-2">
                "{plan.encouragement}"
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Refinement counter pills */}
      {(makeSmallerCount > 0 || regenerateCount > 0) && (
        <div className="flex gap-2 justify-center mb-5 flex-wrap">
          {makeSmallerCount > 0 && (
            <span className="text-[10px] font-mono bg-clay-surface-strong text-clay-ink px-3 py-1 rounded-full border border-clay-hairline shadow-2xs font-semibold">
              🎁 Effort threshold halved {makeSmallerCount}x
            </span>
          )}
          {regenerateCount > 0 && (
            <span className="text-[10px] font-mono bg-clay-surface-strong text-clay-ink px-3 py-1 rounded-full border border-clay-hairline shadow-2xs font-semibold">
              🔄 Alternate paths generated {regenerateCount}x
            </span>
          )}
        </div>
      )}

      {/* Primary CTA and Refinement Controls Grid */}
      <div className="space-y-3">
        {/* Navy Primary CTA */}
        <button
          onClick={onStartTimer}
          disabled={isLoading}
          id="btn-start-timer"
          className={`w-full py-4 px-6 rounded-xl text-white font-sans font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all duration-200 ${
            isLoading
              ? "bg-clay-primary/50 cursor-not-allowed"
              : "bg-clay-primary hover:bg-clay-primary-active transform hover:-translate-y-0.5 active:translate-y-0"
          }`}
        >
          <Play className="w-4 h-4 fill-current text-clay-brand-peach" />
          Start {input.durationMinutes}-minute sprint countdown
        </button>

        {/* Refinement Controls Grid */}
        <div className="grid grid-cols-2 gap-3">
          
          {/* Make smaller button (Ochre highlights) */}
          <button
            onClick={onMakeSmaller}
            disabled={isLoading}
            id="btn-make-smaller"
            className={`py-3 px-4 rounded-xl border border-clay-hairline bg-white text-xs font-mono font-bold text-clay-ink flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer hover:bg-clay-brand-peach/20 hover:border-clay-brand-peach ${
              isLoading ? "opacity-50 cursor-not-allowed" : "transform active:scale-95"
            }`}
          >
            <Minimize2 className="w-3.5 h-3.5 text-clay-brand-coral" />
            {isActionLoading === "make_smaller" ? "HALVING EFFORT..." : "MAKE SMALLER"}
          </button>

          {/* Regenerate button (Mint highlights) */}
          <button
            onClick={onRegenerate}
            disabled={isLoading}
            id="btn-regenerate"
            className={`py-3 px-4 rounded-xl border border-clay-hairline bg-white text-xs font-mono font-bold text-clay-ink flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer hover:bg-clay-brand-mint/20 hover:border-clay-brand-mint ${
              isLoading ? "opacity-50 cursor-not-allowed" : "transform active:scale-95"
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 text-clay-brand-teal ${isActionLoading === "regenerate" ? "animate-spin" : ""}`} />
            {isActionLoading === "regenerate" ? "RE-ORCHESTRATING..." : "REGENERATE PLAN"}
          </button>
        </div>
      </div>
    </div>
  );
}
