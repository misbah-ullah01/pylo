"use client";

import React, { useEffect, useRef } from "react";
import * as Blockly from "blockly";
import type { BlockGroup } from "@/lib/blocks/groups";
import { blocksToPython, buildToolbox, registerPyloBlocks } from "@/lib/blocks/pyloBlocks";

let theme: Blockly.Theme | null = null;
const pyloTheme = () =>
  (theme ??= Blockly.Theme.defineTheme("pylo", {
    name: "pylo",
    base: Blockly.Themes.Classic,
    componentStyles: { insertionMarkerColour: "#0d7a70", insertionMarkerOpacity: 0.4 },
    fontStyle: { family: "Atkinson Hyperlegible Next, system-ui, sans-serif", weight: "700", size: 13 },
  }));

interface BlocklyWorkspaceProps {
  /** Blocks to begin with, as saved by Blockly. Read once: change `key` to load others. */
  initial: object | null;
  groups: BlockGroup[];
  /** Called once with the opening program, then after every change. */
  onChange?: (python: string, json: string, opening: boolean) => void;
  /** A picture of a program: nothing can be moved. */
  picture?: boolean;
  /** "fit" grows with the program, "fill" takes the height of its parent. */
  size?: "fit" | "fill";
}

export function BlocklyWorkspace({
  initial,
  groups,
  onChange,
  picture = false,
  size = "fit",
}: BlocklyWorkspaceProps) {
  const holder = useRef<HTMLDivElement | null>(null);
  const report = useRef(onChange);
  useEffect(() => {
    report.current = onChange;
  });

  useEffect(() => {
    const el = holder.current;
    if (!el) return;
    registerPyloBlocks();

    // Narrow boxes get the drawers on top, so the blocks keep the full width.
    const onTop = el.clientWidth < 760;
    const workspace = Blockly.inject(el, {
      ...(picture
        ? { readOnly: true }
        : { toolbox: buildToolbox(groups), horizontalLayout: onTop, trashcan: true }),
      media: "/blockly-media/",
      renderer: "zelos",
      theme: pyloTheme(),
      sounds: false,
      // The wheel must keep scrolling the page, not the blocks.
      move: picture ? undefined : { scrollbars: true, drag: true, wheel: false },
      grid: picture ? undefined : { spacing: 24, length: 2, colour: "#9db0a6", snap: true },
      zoom: { controls: size === "fill", startScale: onTop ? 0.8 : 0.9, minScale: 0.5, maxScale: 1.4 },
    });

    try {
      if (initial) Blockly.serialization.workspaces.load(initial as Record<string, unknown>, workspace);
    } catch {
      workspace.clear(); // An old or damaged draft must never lock the page.
    }

    const fit = () => {
      if (size === "fill") return;
      const box = workspace.getBlocksBoundingBox();
      const blocks = (box.bottom - Math.min(0, box.top)) * workspace.scale;
      const drawers = !picture && onTop ? 70 : 0;
      const wanted = picture ? blocks + 16 : Math.min(620, Math.max(300, blocks + drawers + 90));
      if (wanted > el.clientHeight + 4) el.style.height = `${Math.round(wanted)}px`;
      Blockly.svgResize(workspace);
    };

    let last = "";
    const tell = (opening: boolean) => {
      const python = blocksToPython(workspace);
      const json = JSON.stringify(Blockly.serialization.workspaces.save(workspace));
      if (!opening && json === last) return;
      last = json;
      report.current?.(python, json, opening);
    };

    const frame = requestAnimationFrame(() => {
      const { right } = workspace.getBlocksBoundingBox();
      const room = el.clientWidth - workspace.getMetrics().toolboxWidth * (onTop || picture ? 0 : 1) - 16;
      if (right * workspace.scale > room) workspace.setScale(Math.max(0.5, room / right));
      fit();
      // The drawers have their final height only now, so put the first block just below them.
      const { left, top } = workspace.getBlocksBoundingBox();
      if (!picture) workspace.scroll(20 - left * workspace.scale, 20 - top * workspace.scale);
    });
    tell(true);
    const listener = (event: Blockly.Events.Abstract) => {
      if (event.isUiEvent || workspace.isDragging()) return;
      tell(false);
      fit();
    };
    if (!picture) workspace.addChangeListener(listener);
    const resize = new ResizeObserver(() => Blockly.svgResize(workspace));
    resize.observe(el);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      workspace.dispose();
    };
    // The workspace owns its blocks after mounting.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={holder}
      className={`w-full overflow-hidden ${size === "fill" ? "h-full" : ""} ${picture ? "pointer-events-none" : ""}`}
      data-testid={picture ? "blocks-picture" : "blockly-workspace"}
      {...(picture ? { "aria-hidden": true, inert: true } : {})}
    />
  );
}
