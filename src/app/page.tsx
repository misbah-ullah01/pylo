"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { AppHeader } from "@/components/ui/AppHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";
import { PipMascot, type PipExpression } from "@/components/ui/PipMascot";
import { ProgressStars } from "@/components/ui/ProgressStars";
import { Tabs } from "@/components/ui/Tabs";

const expressions: { id: PipExpression; caption: string }[] = [
  { id: "happy", caption: "Happy (Welcome)" },
  { id: "thinking", caption: "Thinking (Hint)" },
  { id: "cheering", caption: "Cheering (Passed!)" },
  { id: "encouraging", caption: "Encouraging (Bug)" },
  { id: "curious", caption: "Curious (Predict)" },
];

const colorSwatches = [
  { name: "Canvas", cls: "bg-canvas text-ink", hex: "Light #FFF7E6 / Dark #0F1626" },
  { name: "Surface", cls: "bg-surface text-ink", hex: "Light #FFFFFF / Dark #182238" },
  { name: "Primary Teal", cls: "bg-primary text-primary-fg", hex: "Light #0D7A70 / Dark #2DD4BF" },
  { name: "Warm Amber", cls: "bg-warm text-warm-fg", hex: "Light #C2410C / Dark #FB923C" },
  { name: "Success Green", cls: "bg-success text-success-fg", hex: "Light #15803D / Dark #4ADE80" },
  { name: "Danger Red", cls: "bg-danger text-danger-fg", hex: "Light #B91C1C / Dark #F87171" },
];

export default function DesignSystemPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("tokens");

  return (
    <div className="min-h-screen text-ink">
      <AppHeader />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Hero */}
        <Card tone="gold" className="flex flex-col md:flex-row items-center gap-6">
          <PipMascot expression="happy" size={124} animate />
          <div className="space-y-3 text-center md:text-left">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-surface text-ink text-xs font-extrabold border-2 border-outline shadow-[var(--shadow-chunky-sm)]">
              <Sparkles className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              Phase 1 — Storybook Design System
            </span>
            <h1 className="text-3xl sm:text-4xl font-display font-extrabold leading-tight">
              Pylo Design Kit &amp; Sample Screens
            </h1>
            <p className="text-base font-semibold text-ink max-w-2xl">
              Chunky storybook outlines, tactile 3D game buttons, Baloo 2 &amp; Nunito
              typography, deliberate light and dark themes, WCAG 2.2 AA contrast, and
              44px+ touch targets.
            </p>
            <div className="flex flex-wrap justify-center md:justify-start gap-3 pt-1">
              <Link
                href="/map"
                className="inline-flex items-center justify-center gap-2 min-h-[50px] px-6 py-2.5 rounded-[var(--radius-md)] bg-primary text-primary-fg font-display font-extrabold border-[2.5px] border-outline storybook-btn"
              >
                Open World Map
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Button variant="secondary" onClick={() => setDialogOpen(true)}>
                Preview Dialog
              </Button>
            </div>
          </div>
        </Card>

        {/* Four sample screens */}
        <section aria-labelledby="screens-heading" className="space-y-4">
          <h2 id="screens-heading" className="text-2xl font-display font-extrabold">
            Four Sample-Data Screens
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                href: "/map",
                title: "World Map",
                desc: "Winding dotted trail, biome badges, stars, streak, and one clear next action.",
              },
              {
                href: "/lesson/sample",
                title: "Lesson",
                desc: "8-step pattern, Pip hints, friendly error card, line numbers, and test checklist.",
              },
              {
                href: "/studio",
                title: "Playground",
                desc: "Blocks & Python tabs, turtle grid canvas preview, 30-day local draft.",
              },
              {
                href: "/parent",
                title: "Parent Dashboard",
                desc: "Plain-language progress bar, strengths, export, and delete controls.",
              },
            ].map((screen) => (
              <Card
                key={screen.href}
                interactive
                className="flex flex-col justify-between gap-4"
              >
                <div>
                  <h3 className="text-xl font-display font-extrabold">{screen.title}</h3>
                  <p className="text-sm font-semibold text-ink-muted mt-1">
                    {screen.desc}
                  </p>
                </div>
                <Link
                  href={screen.href}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-[var(--radius-md)] bg-surface-alt text-ink font-display font-extrabold border-2 border-outline storybook-btn"
                >
                  View Screen
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </Card>
            ))}
          </div>
        </section>

        {/* Pip expressions */}
        <section aria-labelledby="mascot-heading" className="space-y-4">
          <h2 id="mascot-heading" className="text-2xl font-display font-extrabold">
            Meet Pip the Snow Leopard Cub (5 Expressions)
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {expressions.map((item) => (
              <Card
                key={item.id}
                interactive
                className="flex flex-col items-center text-center gap-3"
              >
                <PipMascot expression={item.id} size={96} />
                <p className="font-display font-extrabold text-sm">{item.caption}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* Interactive Tabs for Tokens & Core Components */}
        <section aria-labelledby="components-heading" className="space-y-4">
          <h2 id="components-heading" className="text-2xl font-display font-extrabold">
            Tokens &amp; Core Components
          </h2>
          <Tabs
            ariaLabel="Design system sections"
            activeId={activeTab}
            onChange={setActiveTab}
            items={[
              {
                id: "tokens",
                label: "Colour & Type",
                content: (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {colorSwatches.map((swatch) => (
                      <div
                        key={swatch.name}
                        className={`p-4 rounded-[var(--radius-md)] border-[2.5px] border-outline storybook-btn ${swatch.cls}`}
                      >
                        <p className="font-display font-extrabold text-lg">
                          {swatch.name}
                        </p>
                        <p className="text-xs font-bold mt-1">{swatch.hex}</p>
                      </div>
                    ))}
                  </div>
                ),
              },
              {
                id: "buttons",
                label: "Buttons & Stars",
                content: (
                  <Card className="space-y-6">
                    <div className="flex flex-wrap gap-3">
                      <Button variant="primary">Primary Action</Button>
                      <Button variant="warm">Warm Accent</Button>
                      <Button variant="secondary">Secondary</Button>
                      <Button variant="success">Run Code</Button>
                      <Button variant="danger">Stop / Delete</Button>
                      <Button variant="ghost">Ghost Button</Button>
                    </div>
                    <div className="flex flex-wrap items-center gap-6 pt-3 border-t-2 border-outline-subtle">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold">0 stars:</span>
                        <ProgressStars earned={0} />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold">1 star:</span>
                        <ProgressStars earned={1} />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold">2 stars:</span>
                        <ProgressStars earned={2} />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold">3 stars:</span>
                        <ProgressStars earned={3} />
                      </div>
                    </div>
                  </Card>
                ),
              },
            ]}
          />
        </section>
      </main>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Pip's Storybook Dialog"
        description="Accessible modal with smooth pop-in, Escape key support, focus management, and 44px+ close target."
      >
        <div className="flex items-center gap-4">
          <PipMascot expression="cheering" size={80} />
          <p className="text-base font-semibold">
            Dialogs are used for picture PIN entry, parent delete confirmations, and
            celebration moments when a world is completed!
          </p>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setDialogOpen(false)}>
            Close
          </Button>
          <Button variant="primary" onClick={() => setDialogOpen(false)}>
            Got it!
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
