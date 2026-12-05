"use client";

import { useState } from "react";
import { ConceptCardPane } from "@/components/ConceptCardPane";
import { TutorChatPane } from "@/components/TutorChatPane";
import { CONCEPT_CARD } from "@/lib/conceptCard";
import { createInitialRunState } from "@/lib/stateMachine";
import type { ConceptCardData, RunState } from "@/lib/types";

interface TutorApiSuccess {
  success: true;
  data: { state: RunState };
}

interface TutorApiFailure {
  success: false;
  error?: { code?: string; message?: string };
}

type TutorApiResponse = TutorApiSuccess | TutorApiFailure;

export default function HomePage() {
  const [activeConceptCard, setActiveConceptCard] =
    useState<ConceptCardData>(CONCEPT_CARD);
  const [runState, setRunState] = useState<RunState>(() =>
    createInitialRunState()
  );
  const [draftMessage, setDraftMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isCardLocked = runState.turnCount > 0;

  async function submitTurn(triggerShowSolution: boolean) {
    if (isLoading || runState.isCompleted) {
      return;
    }

    const messageToSend = triggerShowSolution ? "" : draftMessage;
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          learnerMessage: messageToSend,
          triggerShowSolution,
          state: runState,
          conceptCard: activeConceptCard,
        }),
      });

      const payload = (await response.json()) as TutorApiResponse;

      if (!response.ok || !payload.success) {
        const message =
          !payload.success && payload.error?.message
            ? payload.error.message
            : "Tutor Fallback: Unable to process your turn right now. Please try again.";
        setErrorMessage(message);
        return;
      }

      setRunState(payload.data.state);
      if (!triggerShowSolution) {
        setDraftMessage("");
      }
    } catch {
      setErrorMessage(
        "Tutor Fallback (Network Error): Could not connect to /api/tutor. Please check your connection and try again."
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleReset() {
    setRunState(createInitialRunState());
    setDraftMessage("");
    setErrorMessage(null);
  }

  function handleSelectConceptCard(card: ConceptCardData) {
    if (isCardLocked) {
      return;
    }
    setActiveConceptCard(card);
    setRunState(createInitialRunState());
    setDraftMessage("");
    setErrorMessage(null);
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
              The AI Learning Companion
            </h1>
            <p className="text-xs text-slate-600 sm:text-sm">
              Teach, Don&apos;t Tell · Universal Socratic Study Tutor
            </p>
          </div>
          <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
            3-Turn Guided Practice
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ConceptCardPane
              conceptCard={activeConceptCard}
              isLocked={isCardLocked}
              isCompleted={runState.isCompleted}
              draftMessage={draftMessage}
              messages={runState.messages}
              onSelectCard={handleSelectConceptCard}
            />
          </div>
          <div className="lg:col-span-7">
            <TutorChatPane
              conceptCard={activeConceptCard}
              state={runState}
              draftMessage={draftMessage}
              onDraftChange={setDraftMessage}
              onSubmitMessage={() => void submitTurn(false)}
              onShowSolution={() => void submitTurn(true)}
              onReset={handleReset}
              isLoading={isLoading}
              errorMessage={errorMessage}
              onDismissError={() => setErrorMessage(null)}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
