"use client";

import { useEffect, useState } from "react";
import type { DailyPlan } from "@/lib/client";
import { FirstStep } from "@/components/first-step";
import { EnergyChoices } from "@/components/start-day";
import { btn, input } from "@/components/ui";

/** Catching a thought, as it works in the inbox. Nothing here is saved. */
export function CatchDemo() {
  const [text, setText] = useState("");
  const [caught, setCaught] = useState([
    "Reply to Jonas",
    "Is the shelf paint dry",
    "Learn to make ramen",
  ]);
  return (
    <div className="rounded-[1.25rem] bg-wash p-5 sm:p-7">
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (!text.trim()) return;
          setCaught((list) => [text.trim(), ...list].slice(0, 4));
          setText("");
        }}
      >
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="What's on your mind?"
          aria-label="Try catching a thought"
          className={input}
        />
        <button className={btn}>Add</button>
      </form>
      <ul className="mt-5 min-h-44 space-y-3 text-lg" aria-live="polite">
        {caught.map((item, index) => (
          <li key={`${caught.length - index}-${item}`} className="flex gap-3">
            <span className="mt-1 h-5 w-5 shrink-0 rounded-full border-2 border-field" />
            <span className="min-w-0 break-words">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const suggestions = {
  low: "Put the letters by the door",
  med: "Reply to Jonas about Saturday",
  high: "Write the first page of the essay",
};

/** Choosing colours this page too, just as it does the app. */
export function EnergyDemo() {
  const [energy, setEnergy] = useState<DailyPlan["energy"]>(null);

  useEffect(() => {
    const { dataset } = document.documentElement;
    if (energy) dataset.energy = energy;
    return () => {
      delete dataset.energy;
    };
  }, [energy]);

  return (
    <>
      <EnergyChoices
        chosen={energy}
        onPick={setEnergy}
        className="rounded-[1.25rem] sm:[&>button]:min-h-96"
      />
      <p className="mt-5 min-h-16 text-xl" role="status">
        {energy ? (
          <>
            Then Inky might suggest: <strong>{suggestions[energy]}</strong>.
          </>
        ) : (
          "Pick one, and see what changes."
        )}
      </p>
    </>
  );
}

const TASK = "Tidy the kitchen";

export function StepDemo() {
  const [firstStep, setFirstStep] = useState<string | null>(
    "Do one corner or one pile",
  );
  return (
    <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-end">
      {/* The task at the size it feels. */}
      <p className="display text-7xl leading-[0.9] sm:text-9xl lg:text-[11rem]">
        {TASK}
      </p>
      <div className="min-h-48 lg:min-h-0 lg:pb-4">
        <FirstStep
          task={{ title: TASK, firstStep }}
          busy={false}
          onSave={async (step) => setFirstStep(step)}
        />
      </div>
    </div>
  );
}
