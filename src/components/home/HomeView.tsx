"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, X } from "lucide-react";
import { useSession } from "@/components/auth/SessionProvider";
import { AppHeader } from "@/components/ui/AppHeader";
import { CodeWindow } from "@/components/ui/CodeWindow";
import { linkPlain, linkSolid } from "@/components/ui/linkStyles";

const STEPS = [
  ["Read", "A short lesson explains one idea and tells you why it matters."],
  ["Try", "Run the code on the page. Change it, break it and see what happens."],
  ["Make", "Write your own program and collect three stars."],
];

const ANSWERS = [
  { label: "10", right: false, why: "That would be right for numbers. But the quotes make each 5 a piece of text, so Python does not add them up." },
  { label: "55", right: true, why: "Right. The quotes make each 5 a piece of text, and + joins text end to end." },
  { label: "An error", right: false, why: "Python is happy here. Both sides are text, and + knows how to join text." },
];

function HeroBoard() {
  const [picked, setPicked] = useState<number | null>(null);
  const answer = picked === null ? null : ANSWERS[picked];

  return (
    <CodeWindow file="guess.py">
      <section aria-labelledby="hero-question" className="grid md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="p-5 sm:p-7 space-y-6">
          <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 sm:gap-x-6 gap-y-1 text-xl sm:text-3xl font-mono">
            <span aria-hidden="true" className="text-chalk-dim">1</span>
            <h2 id="hero-question" className="font-normal tracking-normal text-chalk-comment">
              <span aria-hidden="true"># </span>What does this print?
            </h2>
            <span aria-hidden="true" className="text-chalk-dim">2</span>
            <pre className="whitespace-pre-wrap">
              print(<span className="text-chalk-yellow">&quot;5&quot;</span> +{" "}
              <span className="text-chalk-yellow">&quot;5&quot;</span>)
            </pre>
          </div>
          <div className="flex flex-wrap gap-2.5">
              {ANSWERS.map((a, i) => (
                <button
                  key={a.label}
                  type="button"
                  aria-pressed={picked === i}
                  onClick={() => setPicked(i)}
                  className={`min-h-[48px] min-w-[64px] px-5 rounded-[var(--radius-md)] border font-mono text-lg cursor-pointer inline-flex items-center justify-center gap-2 ${
                    picked === i
                      ? "bg-chalk text-[#10293a] border-chalk"
                      : "border-chalk-dim hover:bg-board-line"
                  }`}
                >
                  {a.label}
                  {picked === i &&
                    (a.right ? (
                      <Check className="w-5 h-5" aria-hidden="true" />
                    ) : (
                      <X className="w-5 h-5" aria-hidden="true" />
                    ))}
                </button>
              ))}
            </div>
        </div>
        <div className="bg-code-bg p-5 sm:p-7 space-y-3">
          <p className="font-mono text-chalk-dim">Output</p>
          <p className="font-mono text-2xl" aria-hidden="true">
            {answer?.right ? answer.label : "?"}
          </p>
          <p aria-live="polite" className="text-lg min-h-[7rem]">
            {answer ? answer.why : "Take a guess. Guessing first is how every lesson works."}
          </p>
        </div>
      </section>
    </CodeWindow>
  );
}

export function HomeView() {
  const { authenticated, user } = useSession();
  const isParent = user?.role === "parent";

  return (
    <div className="min-h-screen text-ink">
      <AppHeader />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-20 space-y-20">
        <div className="space-y-10">
          <div className="grid lg:grid-cols-2 gap-x-12 gap-y-6 items-center">
            <h1 className="typing-cursor text-4xl sm:text-5xl xl:text-6xl font-display leading-[1.08]">
              Learn Python by asking why
            </h1>
            <div className="space-y-5">
              <p className="text-xl text-ink-muted max-w-[46ch]">
                Free lessons for grades 6 to 8. You read a little, try it, then make something of
                your own.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href={isParent ? "/parent" : authenticated ? "/map" : "/lesson/w01-l01"} className={linkSolid}>
                  {isParent ? "Open the parent panel" : authenticated ? "Keep learning" : "Start lesson 1"}
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </Link>
                <Link href="/placement" className={linkPlain}>
                  I already know some
                </Link>
              </div>
            </div>
          </div>
          <HeroBoard />
        </div>

        <section aria-labelledby="lesson-heading" className="space-y-8">
          <h2 id="lesson-heading" className="text-3xl font-display font-bold">
            How it works
          </h2>
          <ol className="grid sm:grid-cols-3 gap-8">
            {STEPS.map(([name, text], i) => (
              <li key={name} className="space-y-2 border-t-2 border-primary pt-4">
                <h3 className="font-display font-bold text-2xl">
                  <span className="text-ink-muted font-normal">{i + 1}</span> {name}
                </h3>
                <p className="text-lg text-ink-muted">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <footer className="border-t border-outline-subtle pt-6 text-ink-muted">
          <p className="max-w-[60ch]">
            <strong className="text-ink">Parents:</strong> no ads and no chat. You can add your
            children and follow their progress.
          </p>
          <div className="flex flex-wrap gap-x-6">
            <Link href="/parent" className="inline-flex items-center min-h-[44px] text-primary font-bold underline">
              Parent panel
            </Link>
            <Link href="/privacy" className="inline-flex items-center min-h-[44px] text-primary font-bold underline">
              Privacy
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
}
