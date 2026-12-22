"use client";

import React, { useEffect, useRef } from "react";
import * as Blockly from "blockly";
import { pythonGenerator, Order } from "blockly/python";

let customBlocksRegistered = false;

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
      colour: 165,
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
      colour: 165,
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
      colour: 165,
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
            ["Gold", "#f59e0b"],
            ["Emerald", "#16a34a"],
            ["Violet", "#7c3aed"],
            ["Sky Blue", "#0284c7"],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: 165,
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
      name: "Turtle",
      colour: "165",
      contents: [
        {
          kind: "block",
          type: "pylo_turtle_forward",
          inputs: {
            STEPS: { shadow: { type: "math_number", fields: { NUM: 60 } } },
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
      name: "Loops",
      colour: "120",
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
      name: "Output & Text",
      colour: "210",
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
      name: "Math & Logic",
      colour: "230",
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
        x: 24,
        y: 24,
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
}

export function BlocklyWorkspace({
  onCodeChange,
  savedWorkspaceJson,
  onWorkspaceJsonChange,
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
      trashcan: true,
      scrollbars: true,
      grid: {
        spacing: 20,
        length: 3,
        colour: "#cbd5e1",
        snap: true,
      },
      zoom: {
        controls: true,
        wheel: false,
        startScale: 0.95,
        maxScale: 1.4,
        minScale: 0.65,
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
      resizeObserver.disconnect();
      workspace.removeChangeListener(listener);
      workspace.dispose();
      workspaceRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full h-[360px] sm:h-[400px] rounded-[var(--radius-md)] overflow-hidden border-[2.5px] border-outline bg-white"
      data-testid="blockly-workspace"
      aria-label="Blockly visual blocks workspace"
    />
  );
}
