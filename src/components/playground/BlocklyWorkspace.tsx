"use client";

import React, { useEffect, useRef } from "react";
import * as Blockly from "blockly";
import { pythonGenerator, Order } from "blockly/python";

let customBlocksRegistered = false;
let pyloTheme: Blockly.Theme | null = null;

function getPyloBlocklyTheme(): Blockly.Theme {
  if (pyloTheme) return pyloTheme;
  pyloTheme = Blockly.Theme.defineTheme("pyloStorybook", {
    name: "pyloStorybook",
    base: Blockly.Themes.Classic,
    componentStyles: {
      workspaceBackgroundColour: "#fffdf7",
      toolboxBackgroundColour: "#f5ebd4",
      toolboxForegroundColour: "#1a2030",
      flyoutBackgroundColour: "#fff8eb",
      flyoutForegroundColour: "#1a2030",
      flyoutOpacity: 0.98,
      scrollbarColour: "#cbd5e1",
      insertionMarkerColour: "#0d7a70",
      insertionMarkerOpacity: 0.4,
      cursorColour: "#0d7a70",
    },
    fontStyle: {
      family: "Nunito, system-ui, sans-serif",
      weight: "700",
      size: 13,
    },
  });
  return pyloTheme;
}

function registerPyloBlocks() {
  if (customBlocksRegistered) return;
  customBlocksRegistered = true;

  Blockly.defineBlocksWithJsonArray([
    {
      type: "pylo_turtle_forward",
      message0: "move forward %1 steps",
      args0: [
        {
          type: "input_value",
          name: "STEPS",
          check: "Number",
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: "#0d9488",
      tooltip: "Move the turtle forward by a number of steps",
    },
    {
      type: "pylo_turtle_right",
      message0: "turn right %1 degrees",
      args0: [
        {
          type: "input_value",
          name: "ANGLE",
          check: "Number",
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: "#0d9488",
      tooltip: "Turn the turtle to the right",
    },
    {
      type: "pylo_turtle_left",
      message0: "turn left %1 degrees",
      args0: [
        {
          type: "input_value",
          name: "ANGLE",
          check: "Number",
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: "#0d9488",
      tooltip: "Turn the turtle to the left",
    },
    {
      type: "pylo_turtle_color",
      message0: "set pen colour %1",
      args0: [
        {
          type: "field_dropdown",
          name: "COLOR",
          options: [
            ["Teal", "#0d7a70"],
            ["Sunset Orange", "#ea580c"],
            ["Golden Yellow", "#f59e0b"],
            ["Emerald Green", "#16a34a"],
            ["Royal Purple", "#7c3aed"],
            ["Sky Blue", "#0284c7"],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: "#0d9488",
      tooltip: "Change the turtle's drawing colour",
    },
  ]);

  pythonGenerator.forBlock["pylo_turtle_forward"] = (block, generator) => {
    const steps = generator.valueToCode(block, "STEPS", Order.NONE) || "50";
    return `turtle.forward(${steps})\n`;
  };

  pythonGenerator.forBlock["pylo_turtle_right"] = (block, generator) => {
    const angle = generator.valueToCode(block, "ANGLE", Order.NONE) || "90";
    return `turtle.right(${angle})\n`;
  };

  pythonGenerator.forBlock["pylo_turtle_left"] = (block, generator) => {
    const angle = generator.valueToCode(block, "ANGLE", Order.NONE) || "90";
    return `turtle.left(${angle})\n`;
  };

  pythonGenerator.forBlock["pylo_turtle_color"] = (block) => {
    const color = block.getFieldValue("COLOR") || "#0d7a70";
    return `turtle.color("${color}")\n`;
  };
}

const TOOLBOX = {
  kind: "categoryToolbox",
  contents: [
    {
      kind: "category",
      name: "Draw (Turtle)",
      colour: "#0d9488",
      contents: [
        {
          kind: "block",
          type: "pylo_turtle_forward",
          inputs: {
            STEPS: { shadow: { type: "math_number", fields: { NUM: 70 } } },
          },
        },
        {
          kind: "block",
          type: "pylo_turtle_right",
          inputs: {
            ANGLE: { shadow: { type: "math_number", fields: { NUM: 90 } } },
          },
        },
        {
          kind: "block",
          type: "pylo_turtle_left",
          inputs: {
            ANGLE: { shadow: { type: "math_number", fields: { NUM: 90 } } },
          },
        },
        { kind: "block", type: "pylo_turtle_color" },
      ],
    },
    {
      kind: "category",
      name: "Repeat Loops",
      colour: "#ea580c",
      contents: [
        {
          kind: "block",
          type: "controls_repeat_ext",
          inputs: {
            TIMES: { shadow: { type: "math_number", fields: { NUM: 4 } } },
          },
        },
      ],
    },
    {
      kind: "category",
      name: "Say & Text",
      colour: "#0284c7",
      contents: [
        {
          kind: "block",
          type: "text_print",
          inputs: {
            TEXT: {
              shadow: { type: "text", fields: { TEXT: "Salam from Pylo!" } },
            },
          },
        },
        { kind: "block", type: "text" },
      ],
    },
    {
      kind: "category",
      name: "Numbers & Logic",
      colour: "#7c3aed",
      contents: [
        { kind: "block", type: "math_number", fields: { NUM: 10 } },
        { kind: "block", type: "math_arithmetic" },
        { kind: "block", type: "controls_if" },
        { kind: "block", type: "logic_compare" },
      ],
    },
  ],
};

const STARTER_STATE = {
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: "pylo_turtle_color",
        x: 28,
        y: 28,
        fields: { COLOR: "#0d7a70" },
        next: {
          block: {
            type: "controls_repeat_ext",
            inputs: {
              TIMES: {
                shadow: { type: "math_number", fields: { NUM: 4 } },
              },
              DO: {
                block: {
                  type: "pylo_turtle_forward",
                  inputs: {
                    STEPS: {
                      shadow: { type: "math_number", fields: { NUM: 70 } },
                    },
                  },
                  next: {
                    block: {
                      type: "pylo_turtle_right",
                      inputs: {
                        ANGLE: {
                          shadow: { type: "math_number", fields: { NUM: 90 } },
                        },
                      },
                    },
                  },
                },
              },
            },
            next: {
              block: {
                type: "text_print",
                inputs: {
                  TEXT: {
                    shadow: {
                      type: "text",
                      fields: { TEXT: "Square garden ready!" },
                    },
                  },
                },
              },
            },
          },
        },
      },
    ],
  },
};

interface BlocklyWorkspaceProps {
  onCodeChange: (pythonCode: string) => void;
  savedWorkspaceJson?: string | null;
  onWorkspaceJsonChange?: (json: string) => void;
  isFullScreen?: boolean;
}

export function BlocklyWorkspace({
  onCodeChange,
  savedWorkspaceJson,
  onWorkspaceJsonChange,
  isFullScreen = false,
}: BlocklyWorkspaceProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const workspaceRef = useRef<Blockly.WorkspaceSvg | null>(null);
  const onCodeChangeRef = useRef(onCodeChange);
  const onWorkspaceJsonRef = useRef(onWorkspaceJsonChange);
  onCodeChangeRef.current = onCodeChange;
  onWorkspaceJsonRef.current = onWorkspaceJsonChange;

  useEffect(() => {
    if (!containerRef.current) return;
    registerPyloBlocks();

    const workspace = Blockly.inject(containerRef.current, {
      toolbox: TOOLBOX,
      media: "/blockly-media/", // Self-hosted so COEP: require-corp never blocks sprites!
      renderer: "zelos", // Scratch-style chunky, rounded, kid-friendly blocks!
      theme: getPyloBlocklyTheme(),
      trashcan: true,
      move: {
        scrollbars: {
          horizontal: true,
          vertical: true,
        },
        drag: true,
        wheel: true,
      },
      grid: {
        spacing: 22,
        length: 3,
        colour: "#e2d5b8",
        snap: true,
      },
      zoom: {
        controls: true,
        wheel: false,
        startScale: 0.9,
        maxScale: 1.35,
        minScale: 0.6,
      },
    });
    workspaceRef.current = workspace;

    try {
      const initial = savedWorkspaceJson
        ? JSON.parse(savedWorkspaceJson)
        : STARTER_STATE;
      Blockly.serialization.workspaces.load(initial, workspace);
    } catch {
      Blockly.serialization.workspaces.load(STARTER_STATE, workspace);
    }

    const emitCode = () => {
      const rawCode = pythonGenerator.workspaceToCode(workspace);
      const code = rawCode.includes("turtle.")
        ? `import turtle\n\n${rawCode}`
        : rawCode;
      onCodeChangeRef.current(code);
      if (onWorkspaceJsonRef.current) {
        const serialized = JSON.stringify(
          Blockly.serialization.workspaces.save(workspace),
        );
        onWorkspaceJsonRef.current(serialized);
      }
    };

    emitCode();

    // Ensure clean layout after any tab transition animation settles
    const rafId = requestAnimationFrame(() => {
      Blockly.svgResize(workspace);
      workspace.scrollCenter();
    });

    const listener = (event: Blockly.Events.Abstract) => {
      if (event.isUiEvent) return;
      emitCode();
    };
    workspace.addChangeListener(listener);

    const resizeObserver = new ResizeObserver(() => {
      Blockly.svgResize(workspace);
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      workspace.removeChangeListener(listener);
      workspace.dispose();
      workspaceRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (workspaceRef.current) {
      const id = requestAnimationFrame(() => {
        if (workspaceRef.current) Blockly.svgResize(workspaceRef.current);
      });
      return () => cancelAnimationFrame(id);
    }
  }, [isFullScreen]);

  return (
    <div className="space-y-2 h-full flex flex-col">
      <div className="px-3.5 py-2 rounded-[var(--radius-md)] bg-gold-bg border-2 border-outline text-xs sm:text-sm font-extrabold text-ink flex flex-wrap items-center justify-between gap-2 shrink-0">
        <span>
          Pick a colourful category on the left, snap blocks together like puzzle
          pieces, and press <strong>Run</strong>!
        </span>
      </div>
      <div
        ref={containerRef}
        className={`w-full rounded-[var(--radius-lg)] overflow-hidden border-[2.5px] border-outline shadow-[var(--shadow-chunky)] bg-[#fffdf7] ${
          isFullScreen
            ? "flex-1 min-h-[70vh]"
            : "h-[520px] lg:h-[calc(100vh-280px)] min-h-[440px]"
        }`}
        data-testid="blockly-workspace"
        aria-label="Blockly visual blocks workspace"
      />
    </div>
  );
}
