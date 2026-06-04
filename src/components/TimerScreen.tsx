import React, { useEffect, useState } from "react";
import { AlertCircle, Play, Pause, Square, Sparkles } from "lucide-react";
import { KickstartPlan, KickstartInput } from "../types";

interface TimerScreenProps {
  input: KickstartInput;
  plan: KickstartPlan;
  startedAt: string;
  durationMinutes: number;
  onComplete: () => void;
  onEndEarly: () => void;
}

export default function TimerScreen({
  input,
  plan,
  startedAt,
  durationMinutes,
  onComplete,
  onEndEarly,
}: TimerScreenProps) {
  const [secondsLeft, setSecondsLeft] = useState<number>(() => {
    const startedTime = new Date(startedAt).getTime();
    const durationMs = durationMinutes * 60 * 1000;
    const elapsed = Date.now() - startedTime;
    const remainingSeconds = Math.max(0, Math.ceil((durationMs - elapsed) / 1000));
    return remainingSeconds;
  });

  const [isActive, setIsActive] = useState(true);

  // Sync remaining seconds
  useEffect(() => {
    let intervalId: any = null;

    if (isActive && secondsLeft > 0) {
      intervalId = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            clearInterval(intervalId);
            onComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isActive, secondsLeft, onComplete]);

  // Format time (e.g. 09:45)
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Progress Bar %
  const totalSecondsAllocated = durationMinutes * 60;
  const progressPercent = Math.min(100, Math.max(0, ((totalSecondsAllocated - secondsLeft) / totalSecondsAllocated) * 100));

  return (
    <div className="max-w-xl mx-auto py-4 px-1" id="timer-screen">
      
      {/* Pulse Header Ribbon */}
      <div className="bg-clay-brand-teal text-white px-4 py-3 rounded-2xl border border-clay-brand-teal/20 flex items-center justify-between gap-3 mb-6 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-clay-brand-mint animate-pulse" />
          <span className="font-mono text-xs font-bold uppercase tracking-wider">Actively Sprinting</span>
        </div>
        <div className="text-[10px] font-mono font-medium text-clay-brand-mint/90 uppercase tracking-widest bg-white/10 px-2 py-0.5 rounded-md">
          Focus: Single Tasking
        </div>
      </div>

      {/* Focus Timer Display Card */}
      <div className="bg-clay-surface-card border border-clay-hairline rounded-3xl shadow-sm overflow-hidden p-8 sm:p-10 text-center mb-6">
        <div className="text-[10px] font-mono font-bold text-clay-muted uppercase tracking-widest mb-2">
          Time Remaining In Sprint
        </div>

        {/* Big Rounded digits using display font Fredoka */}
        <div className="font-display text-7xl sm:text-8xl font-bold text-clay-ink tracking-tight mb-5 select-none hover:scale-[1.02] transition-transform duration-200">
          {formatTime(secondsLeft)}
        </div>

        {/* Progress Bar Container - Pink on Ochre/White base */}
        <div className="w-full h-3 bg-clay-canvas rounded-full overflow-hidden border border-clay-hairline mb-8 shadow-inner">
          <div
            className="h-full bg-clay-brand-pink transition-all duration-1000 ease-linear rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Pause/Play Bubbly Control Buttons */}
        <div className="flex justify-center gap-3">
          <button
            onClick={() => setIsActive(!isActive)}
            id="btn-toggle-play-pause"
            className={`px-5 py-2.5 text-xs font-mono font-bold tracking-wider uppercase border rounded-xl flex items-center gap-2 cursor-pointer transition-all ${
              isActive
                ? "bg-white border-clay-hairline hover:bg-clay-surface-soft text-clay-ink"
                : "bg-clay-brand-mint border-clay-brand-mint hover:brightness-95 text-clay-ink"
            }`}
          >
            {isActive ? (
              <>
                <Pause className="w-4 h-4 fill-current text-clay-brand-coral" />
                <span>Pause Focus</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current text-clay-brand-teal" />
                <span>Resume Focus</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Current Task Execution reminder panel */}
      <div className="bg-clay-surface-soft border border-clay-hairline rounded-2xl p-6 mb-6 shadow-xs">
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-clay-ink mb-4 border-b border-clay-hairline pb-2.5 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-clay-brand-peach fill-current" />
          <span>Active Sprint Blueprint</span>
        </h3>

        {/* Step details inside Active focus screen */}
        <div className="space-y-4">
          <div className="bg-white p-4.5 rounded-xl border border-clay-hairline">
            <span className="text-[10px] font-mono font-bold text-clay-brand-pink uppercase block mb-1">Your Active Action point:</span>
            <p className="text-base font-sans font-bold text-clay-ink leading-snug">
              {plan.firstAction}
            </p>
          </div>

          <div className="space-y-2 mt-4 pt-4 border-t border-dashed border-clay-hairline">
            <span className="text-[10px] font-mono font-bold text-clay-muted uppercase block mb-2">Upcoming progression sequence:</span>
            {plan.steps && plan.steps.map((st, idx) => (
              <div key={idx} className="flex gap-2.5 items-start text-xs font-sans text-clay-body">
                <span className="text-clay-brand-teal font-extrabold text-[11px] font-mono">STEP {idx + 2}:</span>
                <span className="leading-relaxed font-medium">{st}</span>
              </div>
            ))}

            <div className="mt-4 p-4 bg-clay-brand-mint text-clay-ink rounded-xl border border-clay-brand-mint/40">
              <span className="text-[10px] font-mono font-extrabold text-clay-ink/75 uppercase block tracking-wider mb-1">DONE-FOR-NOW CRITERIA:</span>
              <p className="text-xs font-sans font-bold leading-normal">
                {plan.doneForNow}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Complete or Stop Action panel */}
      <div className="grid grid-cols-1 gap-3">
        {/* Coral End early button */}
        <button
          onClick={onEndEarly}
          id="btn-stop-sprint"
          className="w-full py-3.5 rounded-xl bg-clay-brand-coral hover:brightness-95 text-white font-sans font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
        >
          <Square className="w-3.5 h-3.5 fill-current text-white/90" />
          <span>Complete / Stop Session early</span>
        </button>

        <div className="text-center px-4 mt-2">
          <p className="text-[11px] text-clay-muted leading-relaxed font-sans">
            Ending early or letting the countdown run its course will preserve your records. Keep track of all completed actions on your history dashboard.
          </p>
        </div>
      </div>
    </div>
  );
}
