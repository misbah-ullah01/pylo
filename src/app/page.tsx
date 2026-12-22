"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles, UserPlus, Users } from "lucide-react";
import { AppHeader } from "@/components/ui/AppHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";
import { PipMascot } from "@/components/ui/PipMascot";
import { ProgressStars } from "@/components/ui/ProgressStars";
import { Tabs } from "@/components/ui/Tabs";
import { RobotMazeGame } from "@/components/lesson/RobotMazeGame";

export default function HomePage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("path");
  const [signedInMode, setSignedInMode] = useState<"none" | "parent" | "child">(
    "none",
  );

  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data?.authenticated) {
          setSignedInMode("none");
        } else if (data.activeChild && !data.parentGateUnlocked) {
          setSignedInMode("child");
        } else {
          setSignedInMode("parent");
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen text-ink">
      <AppHeader />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-10">
        {/* Live Session-Aware Hero */}
        <Card
          tone="gold"
          className="flex flex-col md:flex-row items-center gap-6"
        >
          <PipMascot expression="happy" size={132} animate />
          <div className="space-y-3.5 text-center md:text-left">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-surface text-ink text-xs font-extrabold border-2 border-outline shadow-[var(--shadow-chunky-sm)]">
              <Sparkles className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              Free • Grades 4–7 • 100% Ad-Free &amp; Safe
            </span>
            <h1 className="text-3xl sm:text-5xl font-display font-extrabold leading-tight">
              Learn Python Like an Adventure!
            </h1>
            <p className="text-base sm:text-lg font-semibold text-ink max-w-2xl">
              Start with visual robot games and blocks, cross the bridge to real
              Python in your browser, and finish by exploring how thinking
              machines work — built for kids with zero coding experience.
            </p>
            <div className="flex flex-wrap justify-center md:justify-start gap-3 pt-1">
              {signedInMode === "none" ? (
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center gap-2 min-h-[54px] px-7 py-3 rounded-[var(--radius-lg)] bg-primary text-primary-fg font-display font-extrabold text-lg border-[2.5px] border-outline storybook-btn animate-pulse-ring"
                >
                  <UserPlus className="w-5 h-5" aria-hidden="true" />
                  Parent Sign-Up (Free)
                </Link>
              ) : signedInMode === "parent" ? (
                <Link
                  href="/profiles"
                  className="inline-flex items-center justify-center gap-2 min-h-[54px] px-7 py-3 rounded-[var(--radius-lg)] bg-primary text-primary-fg font-display font-extrabold text-lg border-[2.5px] border-outline storybook-btn animate-pulse-ring"
                >
                  <Users className="w-5 h-5" aria-hidden="true" />
                  Choose Child Profile
                </Link>
              ) : (
                <Link
                  href="/map"
                  className="inline-flex items-center justify-center gap-2 min-h-[54px] px-7 py-3 rounded-[var(--radius-lg)] bg-primary text-primary-fg font-display font-extrabold text-lg border-[2.5px] border-outline storybook-btn animate-pulse-ring"
                >
                  Continue Adventure
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </Link>
              )}

              {signedInMode !== "child" && (
                <Link
                  href="/map"
                  className="inline-flex items-center justify-center gap-2 min-h-[54px] px-6 py-3 rounded-[var(--radius-lg)] bg-surface text-ink font-display font-extrabold text-lg border-[2.5px] border-outline storybook-btn"
                >
                  Explore Adventure Map
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </Link>
              )}

              <Button variant="secondary" onClick={() => setDialogOpen(true)}>
                Preview Dialog
              </Button>
            </div>
          </div>
        </Card>

        {/* Live Try-a-Puzzle Demo */}
        <section aria-labelledby="demo-heading" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="demo-heading"
              className="text-2xl sm:text-3xl font-display font-extrabold"
            >
              Try a 1-Minute Puzzle Right Now (No Sign-Up Needed!)
            </h2>
            <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-surface border-2 border-outline">
              World 1 Preview
            </span>
          </div>
          <RobotMazeGame />
        </section>

        {/* Interactive Learning Path */}
        <section aria-labelledby="how-heading" className="space-y-4">
          <h2 id="how-heading" className="text-2xl font-display font-extrabold">
            How Pylo Teaches Kids Step by Step
          </h2>
          <Tabs
            ariaLabel="How Pylo works"
            activeId={activeTab}
            onChange={setActiveTab}
            items={[
              {
                id: "path",
                label: "3-Stage Journey",
                content: (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card interactive className="space-y-2">
                      <span className="inline-block px-2.5 py-0.5 text-xs font-extrabold rounded-full bg-success-bg border-2 border-outline">
                        Worlds 1–3
                      </span>
                      <h3 className="text-xl font-display font-extrabold">
                        1. Play With Blocks
                      </h3>
                      <p className="text-sm font-semibold text-ink-muted">
                        Learn instructions, loops, and debugging through fun
                        robot mazes before typing a single line of code.
                      </p>
                    </Card>
                    <Card interactive className="space-y-2">
                      <span className="inline-block px-2.5 py-0.5 text-xs font-extrabold rounded-full bg-gold-bg text-gold-text border-2 border-outline">
                        Worlds 4–10
                      </span>
                      <h3 className="text-xl font-display font-extrabold">
                        2. Write Real Python
                      </h3>
                      <p className="text-sm font-semibold text-ink-muted">
                        Cross the bridge from blocks to real Python running
                        safely in the browser with Pip&apos;s friendly error
                        explanations.
                      </p>
                    </Card>
                    <Card interactive className="space-y-2">
                      <span className="inline-block px-2.5 py-0.5 text-xs font-extrabold rounded-full bg-info-bg text-info-text border-2 border-outline">
                        Worlds 12–13
                      </span>
                      <h3 className="text-xl font-display font-extrabold">
                        3. Data &amp; Thinking Machines
                      </h3>
                      <p className="text-sm font-semibold text-ink-muted">
                        Explore small datasets, averages, and how machine
                        learning works — including fairness and privacy.
                      </p>
                    </Card>
                  </div>
                ),
              },
              {
                id: "buttons",
                label: "Buttons & Stars",
                content: (
                  <Card className="space-y-5">
                    <p className="text-sm font-semibold text-ink-muted">
                      Core lessons unlock simply by passing. Stars (1–3) reward
                      curiosity and stretch goals — never paid loot boxes.
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <Button variant="primary">Primary Action</Button>
                      <Button variant="success">Run Code</Button>
                      <Button variant="secondary">Need a Hint?</Button>
                    </div>
                    <div className="flex flex-wrap items-center gap-6 pt-3 border-t-2 border-outline-subtle">
                      <ProgressStars earned={1} />
                      <ProgressStars earned={2} />
                      <ProgressStars earned={3} />
                    </div>
                  </Card>
                ),
              },
            ]}
          />
        </section>

        {/* Parent Safety Promise */}
        <Card
          tone="info"
          className="flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3.5">
            <ShieldCheck
              className="w-8 h-8 text-primary shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-xl font-display font-extrabold">
                Built for Parent Peace of Mind
              </h2>
              <p className="text-sm font-semibold mt-0.5">
                Parent owns the account (6-digit email OTP + consent). Children
                have only a nickname, custom avatar, and 4-digit PIN. Parent
                Dashboard is locked behind parent re-authentication.
              </p>
            </div>
          </div>
          <Link
            href="/privacy"
            className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-[var(--radius-md)] bg-surface text-ink font-display font-extrabold text-sm border-2 border-outline storybook-btn shrink-0"
          >
            Privacy Notice
          </Link>
        </Card>
      </main>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Welcome to Pylo!"
        description="Safe, ad-free Python learning for grades 4–7."
      >
        <div className="flex items-center gap-4">
          <PipMascot expression="cheering" size={80} />
          <p className="text-base font-semibold">
            Parents sign up with a 6-digit email code, give consent, and set a
            4-digit PIN for each child!
          </p>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setDialogOpen(false)}>
            Close
          </Button>
          <Link
            href={signedInMode === "none" ? "/signup" : "/map"}
            className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-[var(--radius-md)] bg-primary text-primary-fg font-display font-extrabold border-2 border-outline storybook-btn"
          >
            {signedInMode === "none" ? "Parent Sign-Up" : "Open Adventure Map"}
          </Link>
        </div>
      </Dialog>
    </div>
  );
}
