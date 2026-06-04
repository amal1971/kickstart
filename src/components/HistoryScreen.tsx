import React from "react";
import { Sparkles, ArrowRight, Layers, BarChart2 } from "lucide-react";
import { KickstartSession } from "../types";

interface HistoryScreenProps {
  sessions: KickstartSession[];
  onStartAnother: () => void;
}

export default function HistoryScreen({ sessions, onStartAnother }: HistoryScreenProps) {
  // Compute analytics
  const totalSessions = sessions.length;

  const thisWeekSessions = sessions.filter((s) => {
    const sDate = new Date(s.startedAt);
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    return sDate >= oneWeekAgo;
  }).length;

  // Blocker Counts
  const blockerCounts: Record<string, number> = {};
  sessions.forEach((s) => {
    const b = s.input.blocker;
    blockerCounts[b] = (blockerCounts[b] || 0) + 1;
  });
  let mostCommonBlocker = "None yet";
  let maxBlockerCount = 0;
  Object.entries(blockerCounts).forEach(([b, count]) => {
    if (count > maxBlockerCount) {
      mostCommonBlocker = b;
      maxBlockerCount = count;
    }
  });

  // Convert Blocker DB value to standard display value
  const blockerLabelMap: Record<string, string> = {
    too_vague: "Too vague",
    too_big: "Too big",
    low_energy: "Low energy",
    anxious: "Anxious",
    boring: "Boring",
    unknown_start: "Don't know where to start",
  };
  const displayMostCommonBlocker = blockerLabelMap[mostCommonBlocker] || mostCommonBlocker;

  // Duration Counts
  const durationCounts: Record<number, number> = {};
  sessions.forEach((s) => {
    const d = s.input.durationMinutes;
    durationCounts[d] = (durationCounts[d] || 0) + 1;
  });
  let mostUsedDuration = "None yet";
  let maxDurationCount = 0;
  Object.entries(durationCounts).forEach(([d, count]) => {
    if (count > maxDurationCount) {
      mostUsedDuration = `${d} mins`;
      maxDurationCount = count;
    }
  });

  // Rates
  const makeSmallerSessions = sessions.filter((s) => s.madeSmallerCount > 0).length;
  const makeSmallerRate = totalSessions > 0 ? Math.round((makeSmallerSessions / totalSessions) * 100) : 0;

  const continuedSessions = sessions.filter((s) => s.outcome === "continued").length;
  const continuedRate = totalSessions > 0 ? Math.round((continuedSessions / totalSessions) * 100) : 0;

  // Momentum trend score / rating
  const getMomentumLabel = () => {
    if (totalSessions === 0) return "Starting Point";
    if (totalSessions >= 5 && continuedRate > 40) return "Flow Master 🔥";
    if (totalSessions >= 3) return "Consistent Run ⚡";
    return "Igniting Spark 🌱";
  };

  const getOutcomeBadge = (outcome?: "started" | "continued" | "stopped") => {
    if (outcome === "continued") {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-clay-brand-pink text-white border border-clay-brand-pink/20 uppercase tracking-widest">
          <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
          Continued task
        </span>
      );
    }
    if (outcome === "started") {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-clay-brand-mint text-clay-ink border border-clay-brand-mint/20 uppercase tracking-widest">
          <span className="w-2 h-2 rounded-full bg-clay-ink"></span>
          Started task
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-clay-brand-ochre text-clay-ink border border-clay-brand-ochre/20 uppercase tracking-widest">
        <span className="w-2 h-2 rounded-full bg-clay-ink"></span>
        Sprint only
      </span>
    );
  };

  return (
    <div className="max-w-xl mx-auto py-4 px-1" id="history-screen">
      {/* Session Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-clay-brand-mint/20 text-clay-brand-teal text-xs font-mono font-bold mb-3 border border-clay-brand-mint/30">
          <BarChart2 className="w-4 h-4 fill-current" />
          MOMENTUM DASHBOARD
        </div>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-clay-ink mb-2">
          Your Momentum Insights
        </h1>
        <p className="text-clay-body/80 font-sans text-sm max-w-sm mx-auto leading-relaxed">
          We do not measure the absolute size of your tasks—only whether you overcame the inertia to start.
        </p>
      </div>

      {totalSessions === 0 ? (
        /* Empty State */
        <div className="bg-clay-surface-card border border-clay-hairline rounded-3xl p-8 py-14 text-center" id="history-empty-state">
          <Layers className="w-14 h-14 text-clay-muted-soft mx-auto mb-4 animate-bounce" />
          <h2 className="font-display text-xl font-bold text-clay-ink mb-2">
            No started sprints yet
          </h2>
          <p className="text-clay-muted text-sm max-w-xs mx-auto mb-6 leading-relaxed">
            Your patterns and habit rates will appear here once you take action on your first sprint!
          </p>
          <button
            onClick={onStartAnother}
            id="btn-start-first-task"
            className="inline-flex items-center gap-2 py-3.5 px-6 rounded-xl bg-clay-primary hover:bg-clay-primary-active text-white text-xs uppercase tracking-wider font-bold transition-all cursor-pointer shadow-md"
          >
            <span>Activate My First Task</span>
            <ArrowRight className="w-4 h-4 text-clay-brand-mint" />
          </button>
        </div>
      ) : (
        /* Render Analytics & Session Cards */
        <div className="space-y-6">
          
          {/* Saturated 6-color Bento Grid system */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
            
            {/* Total Started - Peach Card */}
            <div className="bg-clay-brand-peach text-clay-ink border border-clay-brand-peach rounded-2xl p-5 flex flex-col justify-between shadow-sm transform hover:scale-[1.02] transition-all">
              <span className="text-[9px] font-mono font-extrabold tracking-wider uppercase opacity-80 block">
                Total Sprints
              </span>
              <div className="mt-2">
                <span className="text-4xl font-display font-bold block">{totalSessions}</span>
                <span className="text-[10px] uppercase font-bold text-clay-ink/70 block mt-1">
                  ({thisWeekSessions} this week)
                </span>
              </div>
            </div>

            {/* Top Blocker - Lavender Card */}
            <div className="bg-clay-brand-lavender text-clay-ink border border-clay-brand-lavender rounded-2xl p-5 flex flex-col justify-between shadow-sm transform hover:scale-[1.02] transition-all">
              <span className="text-[9px] font-mono font-extrabold tracking-wider uppercase opacity-80 block">
                Top Blocker
              </span>
              <div className="mt-2">
                <span className="text-base font-sans font-extrabold block truncate leading-tight">
                  {displayMostCommonBlocker}
                </span>
                <span className="text-[10px] uppercase font-bold text-clay-ink/75 block mt-1.5">
                  Overcome {maxBlockerCount}x
                </span>
              </div>
            </div>

            {/* Top Duration - Mint Card */}
            <div className="bg-clay-brand-mint text-clay-ink border border-clay-brand-mint rounded-2xl p-5 flex flex-col justify-between shadow-sm transform hover:scale-[1.02] transition-all col-span-2 sm:col-span-1">
              <span className="text-[9px] font-mono font-extrabold tracking-wider uppercase opacity-80 block">
                Preferred Sprint
              </span>
              <div className="mt-2">
                <span className="text-3xl font-display font-bold block">{mostUsedDuration}</span>
                <span className="text-[10px] uppercase font-bold text-clay-ink/70 block mt-15">
                  Action Container
                </span>
              </div>
            </div>

            {/* Continuation Rate - Pink Card */}
            <div className="bg-clay-brand-pink text-white border border-clay-brand-pink rounded-2xl p-5 flex flex-col justify-between shadow-sm transform hover:scale-[1.02] transition-all">
              <span className="text-[9px] font-mono font-extrabold tracking-wider uppercase opacity-85 block">
                Flow Rate
              </span>
              <div className="mt-2">
                <span className="text-4xl font-display font-bold block">{continuedRate}%</span>
                <span className="text-[10px] uppercase font-bold text-white/80 block mt-1">
                  Kept working
                </span>
              </div>
            </div>

            {/* Adjustment Rate - Coral Card */}
            <div className="bg-clay-brand-coral text-white border border-clay-brand-coral rounded-2xl p-5 flex flex-col justify-between shadow-sm transform hover:scale-[1.02] transition-all">
              <span className="text-[9px] font-mono font-extrabold tracking-wider uppercase opacity-85 block">
                Action Halving
              </span>
              <div className="mt-2">
                <span className="text-4xl font-display font-bold block">{makeSmallerRate}%</span>
                <span className="text-[10px] uppercase font-bold text-white/80 block mt-1">
                  Simplified first
                </span>
              </div>
            </div>

            {/* Momentum Pattern - Ochre Card */}
            <div className="bg-clay-brand-ochre text-clay-ink border border-clay-brand-ochre rounded-2xl p-5 flex flex-col justify-between shadow-sm transform hover:scale-[1.02] transition-all col-span-2 sm:col-span-1">
              <span className="text-[9px] font-mono font-extrabold tracking-wider uppercase opacity-85 block">
                Current Streak
              </span>
              <div className="mt-2">
                <span className="text-sm font-sans font-extrabold block truncate leading-tight">
                  {getMomentumLabel()}
                </span>
                <span className="text-[10px] uppercase font-bold text-clay-ink/75 block mt-2">
                  Momentum Trend
                </span>
              </div>
            </div>

          </div>

          {/* Quick Activate Trigger Row */}
          <div className="flex justify-between items-center bg-clay-brand-teal text-white p-4 sm:p-5 rounded-2xl shadow-sm">
            <div className="min-w-0 pr-2">
              <div className="flex items-center gap-1.5 mb-0.5">
                <span className="inline-block w-2 h-2 rounded-full bg-clay-brand-mint animate-pulse" />
                <span className="text-[10px] font-mono uppercase tracking-widest text-clay-brand-peach font-bold">Quick action</span>
              </div>
              <p className="text-xs sm:text-sm font-sans font-bold leading-tight">Ready to bypass another mental block?</p>
            </div>
            <button
              onClick={onStartAnother}
              className="py-2.5 px-4 bg-clay-brand-peach hover:brightness-95 text-clay-ink text-xs uppercase font-extrabold rounded-xl transition-all cursor-pointer flex-shrink-0 shadow-xs"
            >
              Start Sprint
            </button>
          </div>

          {/* Recent Started Sprints Loop */}
          <div className="space-y-3.5">
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-clay-muted mb-1 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-clay-brand-pink fill-current" />
              <span>Recent Activated Sessions ({totalSessions})</span>
            </h2>

            <div className="space-y-3.5" id="history-sessions-list">
              {sessions.map((s) => {
                const dateLabel = new Date(s.startedAt).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                });
                return (
                  <div
                    key={s.id}
                    className="bg-clay-surface-card border border-clay-hairline rounded-2xl p-5 shadow-2xs hover:shadow-xs transition-shadow duration-200"
                  >
                    {/* Header Row */}
                    <div className="flex justify-between items-start gap-4 mb-3">
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-mono text-clay-muted-soft block font-semibold mb-0.5">
                          {dateLabel}
                        </span>
                        <h4 className="text-sm sm:text-base font-sans font-extrabold text-clay-ink leading-snug break-words">
                          "{s.input.task}"
                        </h4>
                      </div>
                      <div className="flex-shrink-0 mt-1">
                        {getOutcomeBadge(s.outcome)}
                      </div>
                    </div>

                    {/* Metadata chips */}
                    <div className="flex flex-wrap gap-1.5 pt-2.5 border-t border-dashed border-clay-hairline/80">
                      <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-md bg-white border border-clay-hairline text-clay-muted uppercase">
                        {s.input.durationMinutes}m sprint
                      </span>
                      <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-md bg-white border border-clay-hairline text-clay-muted">
                        Blocker: {blockerLabelMap[s.input.blocker] || s.input.blocker}
                      </span>
                      <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-md bg-white border border-clay-hairline text-clay-muted">
                        Energy: {s.input.energy}
                      </span>
                      {(s.madeSmallerCount > 0 || s.regenerateCount > 0) && (
                        <span className="text-[9px] font-mono font-extrabold px-2 py-0.5 rounded-md bg-clay-brand-peach text-clay-ink border border-clay-brand-peach/30">
                          Refined {s.madeSmallerCount + s.regenerateCount}x
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
