/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Coffee, AlertCircle, Sparkles } from "lucide-react";
import { KickstartInput, KickstartPlan, KickstartSession, ActiveSessionState } from "./types";
import StartScreen from "./components/StartScreen";
import PlanScreen from "./components/PlanScreen";
import TimerScreen from "./components/TimerScreen";
import OutcomeScreen from "./components/OutcomeScreen";
import HistoryScreen from "./components/HistoryScreen";

export default function App() {
  // Navigation / active screen state
  // "input" | "plan" | "timer" | "outcome" | "history"
  const [currentScreen, setCurrentScreen] = useState<"input" | "plan" | "timer" | "outcome" | "history">("input");

  // Flow State
  const [userInput, setUserInput] = useState<KickstartInput | null>(null);
  const [generatedPlan, setGeneratedPlan] = useState<KickstartPlan | null>(null);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [activeStartedAt, setActiveStartedAt] = useState<string | null>(null);

  // Refinement metrics (MVP requires updating the plan and keeping track of refinement rates per session)
  const [makeSmallerCount, setMakeSmallerCount] = useState<number>(0);
  const [regenerateCount, setRegenerateCount] = useState<number>(0);

  // Saved sessions persistence
  const [sessions, setSessions] = useState<KickstartSession[]>(() => {
    try {
      const stored = localStorage.getItem("kickstart_sessions");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Loading and Error indicator state
  const [isPlanLoading, setIsPlanLoading] = useState<boolean>(false);
  const [isActionLoading, setIsActionLoading] = useState<"make_smaller" | "regenerate" | null>(null);
  const [appError, setAppError] = useState<string | null>(null);

  // Persist sessions helper
  const saveSessionsToLocal = (newSessions: KickstartSession[]) => {
    setSessions(newSessions);
    try {
      localStorage.setItem("kickstart_sessions", JSON.stringify(newSessions));
    } catch (e) {
      console.error("Local storage save failed", e);
    }
  };

  // Restoration and initialization checks
  useEffect(() => {
    try {
      const activeTimerStr = localStorage.getItem("kickstart_active_timer");
      if (activeTimerStr) {
        const activeTimer: ActiveSessionState = JSON.parse(activeTimerStr);
        const startedTimeMs = new Date(activeTimer.startedAt).getTime();
        const durationMs = activeTimer.durationMinutes * 60 * 1000;
        const totalElapsedMs = Date.now() - startedTimeMs;

        // If the timer is still ticking down
        if (totalElapsedMs < durationMs) {
          setUserInput(activeTimer.input);
          setGeneratedPlan(activeTimer.plan);
          setActiveSessionId(activeTimer.sessionId);
          setActiveStartedAt(activeTimer.startedAt);
          setMakeSmallerCount(activeTimer.madeSmallerCount || 0);
          setRegenerateCount(activeTimer.regenerateCount || 0);
          setCurrentScreen("timer");
        } else {
          // If the timer has already expired while the user was away, direct them straight to the outcome screen
          setUserInput(activeTimer.input);
          setGeneratedPlan(activeTimer.plan);
          setActiveSessionId(activeTimer.sessionId);
          setActiveStartedAt(activeTimer.startedAt);
          setMakeSmallerCount(activeTimer.madeSmallerCount || 0);
          setRegenerateCount(activeTimer.regenerateCount || 0);
          
          // Ensure it exists in history with outcome undefined
          const alreadySaved = sessions.some((s) => s.id === activeTimer.sessionId);
          if (!alreadySaved) {
            const newSession: KickstartSession = {
              id: activeTimer.sessionId,
              input: activeTimer.input,
              plan: activeTimer.plan,
              startedAt: activeTimer.startedAt,
              regenerateCount: activeTimer.regenerateCount || 0,
              madeSmallerCount: activeTimer.madeSmallerCount || 0,
            };
            saveSessionsToLocal([newSession, ...sessions]);
          }

          setCurrentScreen("outcome");
          // Clear active timer
          localStorage.removeItem("kickstart_active_timer");
        }
      }
    } catch (err) {
      console.error("Error restoring active timer state:", err);
      localStorage.removeItem("kickstart_active_timer");
    }
  }, []);

  // Generate initial start plan via back-end proxy endpoint
  const handleCreatePlan = async (input: KickstartInput) => {
    setIsPlanLoading(true);
    setAppError(null);
    setUserInput(input);
    setMakeSmallerCount(0);
    setRegenerateCount(0);

    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input, mode: "default" }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Generation endpoint returned status " + res.status);
      }

      const plan: KickstartPlan = await res.json();
      setGeneratedPlan(plan);
      setCurrentScreen("plan");
    } catch (err: any) {
      console.error("Error calling server-side API:", err);
      setAppError(err.message || "Something went wrong while connecting to the coach service. Please try again.");
    } finally {
      setIsPlanLoading(false);
    }
  };

  // Trigger Make Smaller refinement
  const handleMakeSmaller = async () => {
    if (!userInput || !generatedPlan) return;
    setIsActionLoading("make_smaller");
    setAppError(null);

    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: userInput,
          mode: "make_smaller",
          priorPlan: generatedPlan,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Refinement failed");
      }

      const refinedPlan: KickstartPlan = await res.json();
      setGeneratedPlan(refinedPlan);
      setMakeSmallerCount((prev) => prev + 1);
    } catch (err: any) {
      console.error(err);
      setAppError("Could not make the plan smaller. Keep trying or start the timer with this step!");
    } finally {
      setIsActionLoading(null);
    }
  };

  // Trigger Regenerate alternative
  const handleRegenerate = async () => {
    if (!userInput || !generatedPlan) return;
    setIsActionLoading("regenerate");
    setAppError(null);

    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: userInput,
          mode: "regenerate",
          priorPlan: generatedPlan,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Regeneration failed");
      }

      const refPlan: KickstartPlan = await res.json();
      setGeneratedPlan(refPlan);
      setRegenerateCount((prev) => prev + 1);
    } catch (err: any) {
      console.error(err);
      setAppError("Could not generate an alternative plan. Please retry or continue.");
    } finally {
      setIsActionLoading(null);
    }
  };

  // Start the actual countdown & local persistence session
  const handleStartTimer = () => {
    if (!userInput || !generatedPlan) return;

    // Create unique ID for session
    const sessionId = "sess_" + Math.random().toString(36).substring(2, 11);
    const nowIso = new Date().toISOString();

    setActiveSessionId(sessionId);
    setActiveStartedAt(nowIso);

    // PERSISTENCE RULE: Created session is saved locally immediately after user starts timer
    const newSession: KickstartSession = {
      id: sessionId,
      input: userInput,
      plan: generatedPlan,
      startedAt: nowIso,
      regenerateCount: regenerateCount,
      madeSmallerCount: makeSmallerCount,
    };

    saveSessionsToLocal([newSession, ...sessions]);

    // Save active ticking state to localStorage for page-refresh recovery
    const activeState: ActiveSessionState = {
      sessionId,
      startedAt: nowIso,
      durationMinutes: userInput.durationMinutes,
      plan: generatedPlan,
      input: userInput,
      regenerateCount,
      madeSmallerCount: makeSmallerCount,
    };
    try {
      localStorage.setItem("kickstart_active_timer", JSON.stringify(activeState));
    } catch (e) {
      console.error("Could not write active timer state to localStorage", e);
    }

    setCurrentScreen("timer");
  };

  // Normal completed countdown trigger
  const handleTimerComplete = () => {
    // Transition nicely to outcome screen
    localStorage.removeItem("kickstart_active_timer");
    setCurrentScreen("outcome");
  };

  // Early terminate trigger
  const handleTimerEndEarly = () => {
    localStorage.removeItem("kickstart_active_timer");
    setCurrentScreen("outcome");
  };

  // Logging outcome values (started, continued, stopped)
  const handleSaveOutcome = (outcome: "started" | "continued" | "stopped") => {
    if (!activeSessionId) return;

    // Find session in localized list and update
    const updated = sessions.map((sess) => {
      if (sess.id === activeSessionId) {
        return {
          ...sess,
          endedAt: new Date().toISOString(),
          outcome,
        };
      }
      return sess;
    });

    saveSessionsToLocal(updated);
  };

  // Transition Helpers
  const handleViewHistory = () => {
    setCurrentScreen("history");
  };

  const handleStartAnother = () => {
    // Reset inputs, state and move
    setUserInput(null);
    setGeneratedPlan(null);
    setActiveSessionId(null);
    setActiveStartedAt(null);
    setMakeSmallerCount(0);
    setRegenerateCount(0);
    setAppError(null);
    setCurrentScreen("input");
  };

  return (
    <div className="min-h-screen bg-clay-canvas text-clay-body selection:bg-clay-brand-peach/40 selection:text-clay-ink" id="main-layout-container">
      {/* Playful Sticky Header */}
      <header className="sticky top-0 bg-clay-canvas/92 backdrop-blur-md border-b border-clay-hairline z-30">
        <div className="max-w-2xl mx-auto px-4 py-3.5 flex items-center justify-between">
          
          {/* Lego Brand Title */}
          <button
            onClick={handleStartAnother}
            id="brand-logo-btn"
            className="flex items-center gap-2.5 cursor-pointer text-left focus:outline-none hover:scale-[1.01] transition-transform"
          >
            <div className="w-9 h-9 rounded-xl bg-clay-primary flex items-center justify-center text-white font-display font-bold text-lg shadow-sm border border-clay-primary">
              K
            </div>
            <div>
              <span className="font-display text-xl font-bold tracking-tight text-clay-ink block">Kickstart</span>
              <span className="text-[10px] font-mono text-clay-muted uppercase tracking-wider block -mt-0.5 font-bold">Momentum Code</span>
            </div>
          </button>

          {/* Simple iOS/Modern Style Nav pills */}
          <nav className="flex items-center gap-1 bg-clay-surface-card p-1 rounded-2xl border border-clay-hairline">
            <button
              onClick={() => {
                if (currentScreen === "timer") {
                  if (confirm("Are you sure you want to stop monitoring? Your countdown continues behind the scenes.")) {
                    setCurrentScreen("history");
                  }
                } else {
                  setCurrentScreen("input");
                }
              }}
              id="nav-btn-sprint"
              className={`px-3 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                currentScreen !== "history"
                  ? "bg-clay-primary text-white shadow-xs"
                  : "text-clay-muted hover:text-clay-ink"
              }`}
            >
              Sprint
            </button>
            <button
              onClick={() => setCurrentScreen("history")}
              id="nav-btn-history"
              className={`px-3 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
                currentScreen === "history"
                  ? "bg-clay-primary text-white shadow-xs"
                  : "text-clay-muted hover:text-clay-ink"
              }`}
            >
              <span>Patterns</span>
              {sessions.length > 0 && (
                <span className={`px-2 py-0.2 rounded-full font-sans text-[10px] font-bold ${currentScreen === 'history' ? 'bg-white/20 text-white' : 'bg-clay-brand-pink text-white'}`}>
                  {sessions.length}
                </span>
              )}
            </button>
          </nav>
        </div>
      </header>

      {/* Main Container Workspace */}
      <main className="max-w-2xl mx-auto px-4 py-8">
        
        {/* Error Alert Display Box */}
        {appError && (
          <div className="mb-6 p-4 bg-clay-brand-coral/10 border border-clay-brand-coral/40 rounded-2xl flex gap-3 items-start animate-bounce" id="app-error-banner">
            <AlertCircle className="w-5 h-5 text-clay-brand-coral flex-shrink-0 mt-0.5 animate-spin" />
            <div className="flex-1">
              <h4 className="text-sm font-sans font-extrabold text-clay-brand-coral uppercase tracking-wide">Activation Blocked</h4>
              <p className="text-xs text-clay-body font-sans mt-1">{appError}</p>
            </div>
            <button
              onClick={() => setAppError(null)}
              className="text-xs font-mono font-extrabold text-clay-muted hover:text-clay-ink uppercase tracking-wider"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Dynamic Multi-screen State Dispatcher */}
        {(() => {
          switch (currentScreen) {
            case "input":
              return (
                <StartScreen
                  onSubmit={handleCreatePlan}
                  isLoading={isPlanLoading}
                />
              );
            case "plan":
              return generatedPlan && userInput ? (
                <PlanScreen
                  input={userInput}
                  plan={generatedPlan}
                  onStartTimer={handleStartTimer}
                  onMakeSmaller={handleMakeSmaller}
                  onRegenerate={handleRegenerate}
                  isActionLoading={isActionLoading}
                  makeSmallerCount={makeSmallerCount}
                  regenerateCount={regenerateCount}
                />
              ) : (
                <div className="text-center py-12 bg-clay-surface-card rounded-2xl border border-clay-hairline p-8">
                  <p className="text-clay-muted font-sans text-sm">Please submit a task first to prepare a starting plan.</p>
                  <button onClick={handleStartAnother} className="mt-4 px-4 py-2.5 bg-clay-primary text-white text-xs font-bold uppercase rounded-xl tracking-wider">Return Home</button>
                </div>
              );
            case "timer":
              return generatedPlan && userInput && activeStartedAt ? (
                <TimerScreen
                  input={userInput}
                  plan={generatedPlan}
                  startedAt={activeStartedAt}
                  durationMinutes={userInput.durationMinutes}
                  onComplete={handleTimerComplete}
                  onEndEarly={handleTimerEndEarly}
                />
              ) : (
                <div className="text-center py-12 bg-clay-surface-card rounded-2xl border border-clay-hairline p-8">
                  <p className="text-clay-muted font-sans text-sm">No active timer running.</p>
                  <button onClick={handleStartAnother} className="mt-4 px-4 py-2.5 bg-clay-primary text-white text-xs font-bold uppercase rounded-xl tracking-wider">Start a Task</button>
                </div>
              );
            case "outcome":
              return userInput && generatedPlan ? (
                <OutcomeScreen
                  input={userInput}
                  plan={generatedPlan}
                  onSaveOutcome={handleSaveOutcome}
                  onViewHistory={handleViewHistory}
                  onStartAnother={handleStartAnother}
                  currentOutcome={
                    activeSessionId
                      ? sessions.find((s) => s.id === activeSessionId)?.outcome
                      : undefined
                  }
                />
              ) : (
                <div className="text-center py-12 bg-clay-surface-card rounded-2xl border border-clay-hairline p-8">
                  <p className="text-clay-muted font-sans text-sm font-medium">Please start a sprint to log your outcome patterns.</p>
                  <button onClick={handleStartAnother} className="mt-4 px-4 py-2.5 bg-clay-primary text-white text-xs font-bold uppercase rounded-xl tracking-wider">Create Plan</button>
                </div>
              );
            case "history":
              return (
                <HistoryScreen
                  sessions={sessions}
                  onStartAnother={handleStartAnother}
                />
              );
            default:
              return (
                <StartScreen
                  onSubmit={handleCreatePlan}
                  isLoading={isPlanLoading}
                />
              );
          }
        })()}
      </main>

      {/* Aesthetic, reassurance-first Footer */}
      <footer className="mt-16 py-10 border-t border-clay-hairline bg-clay-surface-soft text-center text-clay-muted">
        <div className="flex justify-center items-center gap-2 text-xs font-mono font-bold mb-2 text-clay-ink">
          <Coffee className="w-4 h-4 text-clay-brand-pink" />
          <span>KICKSTART LABS INC.</span>
        </div>
        <p className="max-w-md mx-auto px-6 text-[11px] leading-relaxed font-sans">
          The ultimate companion built for overcoming mental fatigue and activation delay. We don't care how much you finished, only that you broke the state of rest and got going.
        </p>
      </footer>
    </div>
  );
}
