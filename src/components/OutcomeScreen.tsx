import React, { useState } from "react";
import { Check, Star, BarChart2, ArrowRight } from "lucide-react";
import { KickstartPlan, KickstartInput } from "../types";

interface OutcomeScreenProps {
  input: KickstartInput;
  plan: KickstartPlan;
  onSaveOutcome: (outcome: "started" | "continued" | "stopped") => void;
  onViewHistory: () => void;
  onStartAnother: () => void;
  currentOutcome: "started" | "continued" | "stopped" | undefined;
}

const OUTCOME_OPTIONS = [
  {
    value: "started",
    label: "I Made the First Move",
    desc: "I took action during the sprint and made the first physical starting move.",
    colorClass: "border-clay-brand-mint bg-clay-brand-mint/20 text-clay-ink hover:bg-clay-brand-mint/30",
    badgeColor: "bg-clay-brand-mint text-clay-ink",
  },
  {
    value: "continued",
    label: "I Found Flow & Continued Working",
    desc: "I broke through the starting resistance and kept working past the sprint!",
    colorClass: "border-clay-brand-pink bg-clay-brand-pink/15 text-clay-ink hover:bg-clay-brand-pink/25",
    badgeColor: "bg-clay-brand-pink text-white",
  },
  {
    value: "stopped",
    label: "I Stopped After the Sprint",
    desc: "I completed the starting action safely, but decided to rest now.",
    colorClass: "border-clay-brand-ochre bg-clay-brand-ochre/20 text-clay-ink hover:bg-clay-brand-ochre/30",
    badgeColor: "bg-clay-brand-ochre text-clay-ink",
  },
] as const;

export default function OutcomeScreen({
  input,
  plan,
  onSaveOutcome,
  onViewHistory,
  onStartAnother,
  currentOutcome,
}: OutcomeScreenProps) {
  const [selected, setSelected] = useState<"started" | "continued" | "stopped" | null>(currentOutcome || null);

  const handleSelectOutcome = (val: "started" | "continued" | "stopped") => {
    setSelected(val);
    onSaveOutcome(val);
  };

  return (
    <div className="max-w-xl mx-auto py-4 px-1" id="outcome-screen">
      {/* Session Header Card */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-clay-brand-pink/15 text-clay-brand-pink text-xs font-mono font-bold mb-3 border border-clay-brand-pink/25">
          <Star className="w-3.5 h-3.5 fill-current animate-spin" />
          MOMENTUM LOGGED
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-clay-ink mb-2">
          How did it go?
        </h1>
        <p className="text-clay-body/80 font-sans text-sm max-w-sm mx-auto">
          Take 5 seconds to log your progress. Every started motion is an absolute victory against procrastination!
        </p>
      </div>

      {/* Task Details Display */}
      <div className="bg-clay-surface-card border border-clay-hairline rounded-2xl p-6 shadow-sm mb-6 text-center">
        <span className="text-[10px] font-mono tracking-widest font-bold text-clay-muted uppercase">Sprinted Task:</span>
        <h2 className="text-lg sm:text-xl font-sans font-extrabold text-clay-ink mt-1.5">
          "{input.task}"
        </h2>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <span className="text-[11px] font-mono font-bold px-3 py-1 bg-white border border-clay-hairline rounded-lg text-clay-muted">
            Blocker: {input.blocker.replace("_", " ")}
          </span>
          <span className="text-[11px] font-mono font-bold px-3 py-1 bg-white border border-clay-hairline rounded-lg text-clay-muted">
            Energy: {input.energy}
          </span>
          <span className="text-[11px] font-mono font-bold px-3 py-1 bg-white border border-clay-hairline rounded-lg text-clay-muted">
            Sprint: {input.durationMinutes}m
          </span>
        </div>
      </div>

      {/* Outcome Selectors in soft clay background */}
      <div className="space-y-3.5 mb-8">
        <h3 className="text-xs font-mono font-extrabold uppercase tracking-wide text-clay-ink">
          Select Your Current Status:
        </h3>
        {OUTCOME_OPTIONS.map((opt) => {
          const isSelected = selected === opt.value;
          return (
            <button
              key={opt.value}
              id={`outcome-btn-${opt.value}`}
              onClick={() => handleSelectOutcome(opt.value)}
              className={`w-full p-5 rounded-2xl border text-left transition-all duration-200 flex items-start gap-4 cursor-pointer relative overflow-hidden ${
                isSelected
                  ? "border-clay-ink bg-clay-surface-strong ring-4 ring-clay-primary/20 scale-[1.01] shadow-xs"
                  : opt.colorClass
              }`}
            >
              <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${
                isSelected ? "border-clay-ink bg-clay-ink text-white" : "border-clay-hairline bg-white"
              }`}>
                {isSelected && <Check className="w-4 h-4 stroke-[3]" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm sm:text-base text-clay-ink leading-none">{opt.label}</span>
                  {isSelected && (
                    <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${opt.badgeColor}`}>
                      Recorded
                    </span>
                  )}
                </div>
                <p className="text-xs opacity-90 text-clay-body mt-1 leading-relaxed">
                  {opt.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Primary Action Button Grid */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            onClick={onViewHistory}
            id="btn-view-history"
            disabled={!selected}
            className={`py-3.5 px-5 rounded-xl border font-sans font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer ${
              !selected 
                ? "border-clay-hairline text-clay-muted-soft opacity-40 cursor-not-allowed" 
                : "border-clay-hairline bg-white hover:bg-clay-surface-soft text-clay-ink active:scale-95 transition-all shadow-xs"
            }`}
          >
            <BarChart2 className="w-4 h-4 text-clay-brand-pink" />
            <span>My Patterns Dashboard</span>
          </button>

          <button
            onClick={onStartAnother}
            id="btn-start-another"
            disabled={!selected}
            className={`py-3.5 px-5 rounded-xl font-sans font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer ${
              !selected 
                ? "bg-clay-primary-disabled text-clay-muted opacity-40 cursor-not-allowed" 
                : "bg-clay-primary hover:bg-clay-primary-active text-white active:scale-95 transition-all shadow-md"
            }`}
          >
            <span>Start Another Task</span>
            <ArrowRight className="w-4 h-4 text-clay-brand-mint" />
          </button>
        </div>

        {!selected && (
          <p className="text-center text-[11px] font-sans text-clay-brand-coral font-bold mt-2 animate-bounce">
            ⚠️ Please log your choice to unlock history analytics and record this started block.
          </p>
        )}
      </div>
    </div>
  );
}
