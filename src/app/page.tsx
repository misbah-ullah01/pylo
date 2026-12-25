"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users,
} from "lucide-react";
import { useSession } from "@/components/auth/SessionProvider";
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
  const { loading, authenticated, user } = useSession();

  useEffect(() => {
    if (loading || authenticated) return;
    try {
      if (!window.sessionStorage.getItem("pylo-welcome-shown")) {
        window.sessionStorage.setItem("pylo-welcome-shown", "1");
        setDialogOpen(true);
      }
    } catch {
      setDialogOpen(true);
    }
  }, [loading, authenticated]);

  return (
    <div className="min-h-screen text-ink">
      <AppHeader />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-10">
        {/* Hero */}
        <Card
          tone="gold"
          className="flex flex-col md:flex-row items-center gap-6"
        >
          <PipMascot expression="happy" size={128} animate />
          <div className="space-y-3.5 text-center md:text-left">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-surface text-ink text-xs font-extrabold border border-outline shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              Free • Grades 6–8 • Beginners Welcome • 100% Ad-Free
            </span>
            <h1 className="text-3xl sm:text-5xl font-display font-extrabold leading-tight">
              {authenticated && user
                ? `Welcome back, ${user.name}!`
                : "Learn Python Step by Step with PRIMM!"}
            </h1>
            <p className="text-base sm:text-lg font-semibold text-ink max-w-2xl">
              Predict, Run, Investigate, Modify, Make, and Check AI code across{" "}
              <strong>13 playable worlds (66 interactive lessons)</strong> — from
              visual robot blocks to real Python, guided vibe coding, and AI literacy.
            </p>
            <div className="flex flex-wrap justify-center md:justify-start gap-3 pt-1">
              {!authenticated ? (
                <Link
                  href="/signup?mode=signup"
                  className="inline-flex items-center justify-center gap-2 min-h-[52px] px-6 py-3 rounded-2xl bg-primary text-primary-fg font-display font-extrabold text-base sm:text-lg border-2 border-outline storybook-btn"
                >
                  <UserPlus className="w-5 h-5" aria-hidden="true" />
                  Create Free Account
                </Link>
              ) : (
                <Link
                  href={user?.role === "parent" ? "/parent" : "/dashboard"}
                  className="inline-flex items-center justify-center gap-2 min-h-[52px] px-6 py-3 rounded-2xl bg-primary text-primary-fg font-display font-extrabold text-base sm:text-lg border-2 border-outline storybook-btn"
                >
                  {user?.role === "parent"
                    ? "Open Parent Control Panel"
                    : "Open My Dashboard"}
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </Link>
              )}

              <Link
                href="/map"
                className="inline-flex items-center justify-center gap-2 min-h-[52px] px-5 py-3 rounded-2xl bg-surface text-ink font-display font-extrabold text-base sm:text-lg border-2 border-outline storybook-btn"
              >
                Explore 13 Worlds
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Link>

              <Link
                href="/placement"
                className="inline-flex items-center justify-center gap-2 min-h-[52px] px-5 py-3 rounded-2xl bg-surface-alt text-ink font-display font-extrabold text-sm sm:text-base border-2 border-outline storybook-btn"
              >
                <Compass className="w-4 h-4 text-primary" aria-hidden="true" />
                Find My Starting Point
              </Link>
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
              Try a 1-Minute Robot Puzzle (Now With Repeat Blocks!)
            </h2>
            <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-surface border border-outline">
              No Sign-Up Needed
            </span>
          </div>
          <RobotMazeGame />
        </section>

        {/* Complete 13-World Journey (Fixes B19: includes World 11!) */}
        <section aria-labelledby="how-heading" className="space-y-4">
          <h2 id="how-heading" className="text-2xl font-display font-extrabold">
            The 4-Stage Journey Across All 13 Worlds
          </h2>
          <Tabs
            ariaLabel="How Pylo works"
            activeId={activeTab}
            onChange={setActiveTab}
            items={[
              {
                id: "path",
                label: "13-World Roadmap",
                content: (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card interactive className="space-y-2">
                      <span className="inline-block px-2.5 py-0.5 text-xs font-extrabold rounded-full bg-success-bg border border-outline">
                        Worlds 1–3
                      </span>
                      <h3 className="text-lg font-display font-extrabold">
                        1. Play With Blocks
                      </h3>
                      <p className="text-sm font-semibold text-ink-muted">
                        Sequence, Repeat loops, and Choice Castle if/else rules
                        before typing code.
                      </p>
                    </Card>
                    <Card interactive className="space-y-2">
                      <span className="inline-block px-2.5 py-0.5 text-xs font-extrabold rounded-full bg-gold-bg text-gold-text border border-outline">
                        Worlds 4–10
                      </span>
                      <h3 className="text-lg font-display font-extrabold">
                        2. Real Python
                      </h3>
                      <p className="text-sm font-semibold text-ink-muted">
                        Variables, decisions, loops, turtle art, lists,
                        functions, and games running in your browser.
                      </p>
                    </Card>
                    <Card interactive className="space-y-2">
                      <span className="inline-block px-2.5 py-0.5 text-xs font-extrabold rounded-full bg-violet/20 text-violet border border-violet">
                        World 11
                      </span>
                      <h3 className="text-lg font-display font-extrabold">
                        3. AI Co-Pilot Bay
                      </h3>
                      <p className="text-sm font-semibold text-ink-muted">
                        Guided vibe coding: write clear specs, read AI code,
                        catch edge-case bugs, and explain every line.
                      </p>
                    </Card>
                    <Card interactive className="space-y-2">
                      <span className="inline-block px-2.5 py-0.5 text-xs font-extrabold rounded-full bg-info-bg text-info-text border border-outline">
                        Worlds 12–13
                      </span>
                      <h3 className="text-lg font-display font-extrabold">
                        4. Data &amp; Thinking Machines
                      </h3>
                      <p className="text-sm font-semibold text-ink-muted">
                        Tables, averages, charts, fairness, bias, privacy, and a
                        final family capstone project.
                      </p>
                    </Card>
                  </div>
                ),
              },
              {
                id: "buttons",
                label: "PRIMM & Stars",
                content: (
                  <Card className="space-y-5">
                    <p className="text-sm font-semibold text-ink-muted">
                      Every lesson follows PRIMM: Predict first, Run, Investigate
                      (★), Modify both tasks (★★), Make + explain one line (★★★),
                      plus Catch the Bot!
                    </p>
                    <div className="flex flex-wrap items-center gap-6 pt-2">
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

        {/* Parent & Privacy Promise */}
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
                Separate Parent Control Panel &amp; Safe Learning
              </h2>
              <p className="text-sm font-semibold mt-0.5">
                Parents can register children with unique usernames, view live
                progress reports, reset children&apos;s passwords, and preview
                all 66 lessons — with zero ads, zero chat, and browser-sandboxed
                Python.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <Link
              href="/parent"
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-primary text-primary-fg font-display font-extrabold text-sm border-2 border-outline storybook-btn"
            >
              <Users className="w-4 h-4" />
              Parent Panel
            </Link>
            <Link
              href="/privacy"
              className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl bg-surface text-ink font-display font-extrabold text-sm border-2 border-outline storybook-btn"
            >
              Privacy Notice
            </Link>
          </div>
        </Card>
      </main>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Welcome to Pylo!"
        description="Free, ad-free PRIMM Python course for Grades 6–8 (beginners welcome)."
      >
        <div className="flex items-center gap-4">
          <PipMascot expression="cheering" size={78} />
          <p className="text-sm sm:text-base font-semibold">
            Create a free Student or Parent account to save progress across all
            13 worlds — or try Lesson 1 right away!
          </p>
        </div>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={() => setDialogOpen(false)}>
            Explore First
          </Button>
          <Link
            href="/signup?mode=signup"
            className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl bg-primary text-primary-fg font-display font-extrabold border-2 border-outline storybook-btn"
          >
            Create Free Account
          </Link>
        </div>
      </Dialog>
    </div>
  );
}
