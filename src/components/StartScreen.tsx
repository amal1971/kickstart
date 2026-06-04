import React, { useState } from "react";
import { Sparkles, Brain, Zap, Clock, ArrowRight, CornerRightDown } from "lucide-react";
import { KickstartInput } from "../types";

interface StartScreenProps {
  onSubmit: (input: KickstartInput) => void;
  isLoading: boolean;
}

const EXAMPLE_TEMPLATES = [
  { text: "Clean my room", blocker: "too_big", energy: "low", duration: 10, color: "bg-clay-brand-peach text-clay-ink" },
  { text: "Prepare for an interview", blocker: "unknown_start", energy: "medium", duration: 15, color: "bg-clay-brand-lavender text-clay-ink" },
  { text: "Reply to an important email", blocker: "anxious", energy: "medium", duration: 5, color: "bg-clay-brand-pink text-white" },
  { text: "Start my portfolio case study", blocker: "too_big", energy: "high", duration: 15, color: "bg-clay-brand-mint text-clay-ink" },
  { text: "Fill out a form I've been avoiding", blocker: "boring", energy: "low", duration: 10, color: "bg-clay-brand-ochre text-clay-ink" },
];

const BLOCKER_OPTIONS = [
  { value: "too_vague", label: "Too vague", desc: "Hard to pin down", colorClass: "bg-clay-brand-peach text-clay-ink border-clay-brand-peach", selectedClass: "ring-4 ring-clay-brand-peach/40" },
  { value: "too_big", label: "Too big", desc: "Feels like mountains", colorClass: "bg-clay-brand-pink text-white border-clay-brand-pink", selectedClass: "ring-4 ring-clay-brand-pink/40" },
  { value: "low_energy", label: "Low energy", desc: "Empty batteries", colorClass: "bg-clay-brand-ochre text-clay-ink border-clay-brand-ochre", selectedClass: "ring-4 ring-clay-brand-ochre/40" },
  { value: "anxious", label: "Anxious", desc: "Emotionally uncomfortable", colorClass: "bg-clay-brand-lavender text-clay-ink border-clay-brand-lavender", selectedClass: "ring-4 ring-clay-brand-lavender/40" },
  { value: "boring", label: "Boring", desc: "Monotonous task", colorClass: "bg-clay-brand-coral text-white border-clay-brand-coral", selectedClass: "ring-4 ring-clay-brand-coral/40" },
  { value: "unknown_start", label: "Don't know where to start", desc: "Unclear first step", colorClass: "bg-clay-brand-teal text-white border-clay-brand-teal", selectedClass: "ring-4 ring-clay-brand-teal/40" },
] as const;

const ENERGY_OPTIONS = [
  { value: "low", label: "Low", text: "Heavy feet" },
  { value: "medium", label: "Medium", text: "Cruising along" },
  { value: "high", label: "High", text: "Ready to push" },
] as const;

const DURATION_OPTIONS = [5, 10, 15] as const;

export default function StartScreen({ onSubmit, isLoading }: StartScreenProps) {
  const [task, setTask] = useState("");
  const [blocker, setBlocker] = useState<KickstartInput["blocker"]>("too_vague");
  const [energy, setEnergy] = useState<KickstartInput["energy"]>("medium");
  const [durationMinutes, setDurationMinutes] = useState<KickstartInput["durationMinutes"]>(10);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!task.trim()) return;
    onSubmit({
      task: task.trim(),
      blocker,
      energy,
      durationMinutes,
    });
  };

  const handleChipClick = (sample: typeof EXAMPLE_TEMPLATES[number]) => {
    setTask(sample.text);
    setBlocker(sample.blocker as KickstartInput["blocker"]);
    setEnergy(sample.energy as KickstartInput["energy"]);
    setDurationMinutes(sample.duration as KickstartInput["durationMinutes"]);
  };

  return (
    <div className="max-w-xl mx-auto py-4 px-1" id="start-screen">
      {/* Brand Hero Introduction */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-clay-brand-pink/15 text-clay-brand-pink text-xs font-mono font-semibold mb-3 border border-clay-brand-pink/25">
          <Sparkles className="w-3.5 h-3.5 animate-spin" />
          KICKSTART YOUR MOMENTUM
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-clay-ink mb-3 leading-tight">
          Overcome initial friction
        </h1>
        <p className="text-clay-body/85 font-sans text-sm sm:text-base max-w-sm mx-auto leading-relaxed">
          Go from stuck to started in a few minutes. Turn one heavy or avoided task into a small, targeted starting action.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Task Input Section in Surface Card container */}
        <div className="bg-clay-surface-card border border-clay-hairline rounded-2xl p-6 shadow-sm">
          <label className="block text-xs font-mono font-bold tracking-wider uppercase text-clay-muted mb-3">
            What task are you avoiding today?
          </label>
          <div className="relative">
            <input
              type="text"
              id="task-input-field"
              value={task}
              onChange={(e) => setTask(e.target.value)}
              disabled={isLoading}
              placeholder="e.g. Prepare for my interview tomorrow"
              className="w-full text-base sm:text-lg font-sans bg-clay-canvas py-3 px-4 rounded-xl border border-clay-hairline focus:border-clay-primary focus:outline-none placeholder-stone-400 text-clay-ink transition-all shadow-inner"
            />
          </div>

          {/* Example prompt chips - colorful clay-like pills */}
          <div className="mt-4.5">
            <span className="block text-[11px] font-mono font-bold text-clay-muted mb-2 flex items-center gap-1">
              <CornerRightDown className="w-3.5 h-3.5 text-clay-brand-pink" /> 
              Or tap a common starting block:
            </span>
            <div className="flex flex-wrap gap-2">
              {EXAMPLE_TEMPLATES.map((sample, idx) => (
                <button
                  type="button"
                  key={idx}
                  id={`chip-example-${idx}`}
                  onClick={() => handleChipClick(sample)}
                  disabled={isLoading}
                  className={`px-3 py-1.5 text-xs font-sans rounded-xl border border-clay-hairline/20 font-medium transition-all duration-200 cursor-pointer hover:brightness-95 active:scale-95 ${sample.color}`}
                >
                  {sample.text}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Blocker Selector Saturated Feature Cards Grid */}
        <div className="bg-clay-surface-soft border border-clay-hairline rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4 border-b border-clay-hairline pb-2.5">
            <div className="p-1 rounded-lg bg-clay-ink text-white animate-bounce">
              <Brain className="w-4 h-4" />
            </div>
            <h2 className="text-xs font-mono font-bold tracking-wider uppercase text-clay-ink">
              Choose your starting blocker
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {BLOCKER_OPTIONS.map((item) => {
              const isSelected = blocker === item.value;
              return (
                <button
                  type="button"
                  key={item.value}
                  id={`blocker-btn-${item.value}`}
                  onClick={() => setBlocker(item.value)}
                  disabled={isLoading}
                  className={`p-4 text-left rounded-2xl border transition-all duration-250 cursor-pointer relative overflow-hidden ${
                    isSelected
                      ? `${item.colorClass} ${item.selectedClass} scale-[1.01] shadow-md border-clay-ink font-semibold`
                      : "border-clay-hairline bg-clay-canvas text-clay-muted hover:border-stone-400"
                  }`}
                >
                  {/* Selected Indicator Blob */}
                  {isSelected && (
                    <div className="absolute right-3 top-3 w-2.5 h-2.5 rounded-full bg-clay-ink animate-ping" />
                  )}
                  <div className={`font-semibold text-sm ${isSelected ? "text-inherit" : "text-clay-ink"} block`}>
                    {item.label}
                  </div>
                  <div className={`text-xs mt-1 leading-snug ${isSelected ? "opacity-90" : "text-clay-muted"}`}>
                    {item.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Energy & Duration Saturated Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          {/* Energy Selector Card - Mint/Cream Theme */}
          <div className="bg-clay-surface-card border border-clay-hairline rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4 border-b border-clay-hairline pb-2">
              <div className="p-1 rounded-lg bg-clay-brand-mint text-clay-ink">
                <Zap className="w-3.5 h-3.5 fill-current" />
              </div>
              <h2 className="text-xs font-mono font-bold tracking-wider uppercase text-clay-ink">
                Your Energy Level
              </h2>
            </div>
            <div className="flex flex-col gap-2">
              {ENERGY_OPTIONS.map((item) => {
                const isSelected = energy === item.value;
                return (
                  <button
                    type="button"
                    key={item.value}
                    id={`energy-btn-${item.value}`}
                    onClick={() => setEnergy(item.value)}
                    disabled={isLoading}
                    className={`p-3 text-left rounded-xl border text-xs font-sans transition-all duration-200 flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? "border-clay-ink bg-clay-brand-mint text-clay-ink font-bold shadow-xs"
                        : "border-clay-hairline bg-clay-canvas text-clay-muted hover:border-stone-400"
                    }`}
                  >
                    <div>
                      <span className="font-semibold text-clay-ink block">{item.label}</span>
                      <span className={`text-[10px] block ${isSelected ? "text-clay-ink/80" : "text-clay-muted-soft"}`}>{item.text}</span>
                    </div>
                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-clay-ink"></span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Duration Selector Card - Peach/Ochre Theme */}
          <div className="bg-clay-surface-card border border-clay-hairline rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4 border-b border-clay-hairline pb-2">
              <div className="p-1 rounded-lg bg-clay-brand-peach text-clay-ink animate-pulse">
                <Clock className="w-3.5 h-3.5" />
              </div>
              <h2 className="text-xs font-mono font-bold tracking-wider uppercase text-clay-ink">
                Sprinting Duration
              </h2>
            </div>
            <div className="flex flex-col gap-2">
              {DURATION_OPTIONS.map((item) => {
                const isSelected = durationMinutes === item;
                return (
                  <button
                    type="button"
                    key={item}
                    id={`duration-btn-${item}`}
                    onClick={() => setDurationMinutes(item)}
                    disabled={isLoading}
                    className={`p-3 text-center rounded-xl border text-xs sm:text-sm font-sans font-semibold transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? "border-clay-ink bg-clay-brand-peach text-clay-ink font-bold shadow-xs"
                        : "border-clay-hairline bg-clay-canvas text-clay-muted hover:border-stone-400"
                    }`}
                  >
                    {item} minutes SPRINT
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Submit Navy Primary CTA */}
        <button
          type="submit"
          id="btn-create-start-plan"
          disabled={isLoading || !task.trim()}
          className={`w-full py-4 px-6 rounded-xl text-white font-sans font-semibold flex items-center justify-center gap-2.5 cursor-pointer shadow-md transition-all duration-250 ${
            !task.trim()
              ? "bg-clay-primary-disabled text-clay-muted cursor-not-allowed"
              : isLoading
              ? "bg-clay-primary-active opacity-90 cursor-wait"
              : "bg-clay-primary hover:bg-clay-primary-active transform hover:-translate-y-0.5"
          }`}
        >
          {isLoading ? (
            <div className="flex items-center gap-2 font-mono text-sm uppercase tracking-wide">
              <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
              Orchestrating start plan...
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-sm uppercase font-bold tracking-wider">
              <span>Create my start plan</span>
              <ArrowRight className="w-4 h-4 text-clay-brand-mint" />
            </div>
          )}
        </button>
      </form>

      {/* Playful coach tips */}
      {isLoading && (
        <div className="mt-5 p-4 text-center text-clay-brand-peach bg-clay-brand-teal rounded-2xl border border-clay-brand-teal shadow-md animate-pulse">
          <span className="font-display text-sm font-semibold tracking-wide text-white block mb-1">
            "Your job is not to finish this task. Just frame the first 60 seconds."
          </span>
          <span className="text-[10px] font-mono text-clay-brand-peach/80">
            Consulting our performance model. Tailoring small steps for an immediate psychological win...
          </span>
        </div>
      )}
    </div>
  );
}
