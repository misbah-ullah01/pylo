import * as Blockly from "blockly";
import { Order, pythonGenerator } from "blockly/python";
import { PEN_COLOURS } from "./pythonToBlocks";
import type { BlockGroup } from "./groups";

/** One colour per drawer, used for the drawer and every block in it. */
export const GROUP_STYLE: Record<BlockGroup, { name: string; colour: string }> = {
  draw: { name: "Draw", colour: "#0d8074" },
  say: { name: "Say", colour: "#0b74b5" },
  repeat: { name: "Repeat", colour: "#c2500a" },
  remember: { name: "Variables", colour: "#b83267" },
  ask: { name: "Ask", colour: "#8a6400" },
  decide: { name: "Decide", colour: "#2f7d32" },
  maths: { name: "Maths", colour: "#6d3fc4" },
};

const value = (name: string, check?: string) => ({ type: "input_value", name, ...(check ? { check } : {}) });
const nameField = (text = "score") => ({ type: "field_input", name: "NAME", text });
const step = { previousStatement: null, nextStatement: null };

let ready = false;

export function registerPyloBlocks() {
  if (ready) return;
  ready = true;
  const c = (g: BlockGroup) => ({ colour: GROUP_STYLE[g].colour });

  // The same spelling as Python, and "then" for the lines an if controls.
  Blockly.Msg.LOGIC_BOOLEAN_TRUE = "True";
  Blockly.Msg.LOGIC_BOOLEAN_FALSE = "False";
  Blockly.Msg.CONTROLS_IF_MSG_THEN = "then";

  Blockly.defineBlocksWithJsonArray([
    { type: "pylo_turtle_forward", message0: "move forward %1", args0: [value("STEPS", "Number")], ...step, ...c("draw") },
    { type: "pylo_turtle_right", message0: "turn right %1 degrees", args0: [value("ANGLE", "Number")], ...step, ...c("draw") },
    { type: "pylo_turtle_left", message0: "turn left %1 degrees", args0: [value("ANGLE", "Number")], ...step, ...c("draw") },
    {
      type: "pylo_turtle_color",
      message0: "pen colour %1",
      args0: [{ type: "field_dropdown", name: "COLOR", options: PEN_COLOURS }],
      ...step,
      ...c("draw"),
    },
    { type: "pylo_note", message0: "note: %1", args0: [{ type: "field_input", name: "TEXT", text: "" }], ...step, colour: "#5c6d64" },
    ...[2, 3, 4].map((n) => ({
      type: `pylo_print${n}`,
      message0: `print ${Array.from({ length: n }, (_, i) => `%${i + 1}`).join(" , ")}`,
      args0: Array.from({ length: n }, (_, i) => value(`P${i}`)),
      inputsInline: true,
      ...step,
      ...c("say"),
    })),
    {
      type: "pylo_math",
      message0: "%1 %2 %3",
      args0: [
        value("A"),
        {
          type: "field_dropdown",
          name: "OP",
          options: [["+", "+"], ["-", "-"], ["×", "*"], ["÷", "/"], ["÷ whole", "//"], ["remainder", "%"], ["to the power", "**"]],
        },
        value("B"),
      ],
      inputsInline: true,
      output: null,
      ...c("maths"),
    },
    {
      type: "pylo_compare",
      message0: "%1 %2 %3",
      args0: [
        value("A"),
        {
          type: "field_dropdown",
          name: "OP",
          options: [["is equal to", "=="], ["is not equal to", "!="], [">", ">"], [">=", ">="], ["<", "<"], ["<=", "<="]],
        },
        value("B"),
      ],
      inputsInline: true,
      output: "Boolean",
      ...c("decide"),
    },
    { type: "pylo_set", message0: "set %1 to %2", args0: [nameField(), value("TO")], ...step, ...c("remember") },
    {
      type: "pylo_change",
      message0: "%1 %2 %3",
      args0: [nameField(), { type: "field_dropdown", name: "OP", options: [["goes up by", "+"], ["goes down by", "-"]] }, value("BY")],
      ...step,
      ...c("remember"),
    },
    { type: "pylo_get", message0: "%1", args0: [nameField()], output: null, ...c("remember") },
    { type: "pylo_ask", message0: "ask %1", args0: [value("TEXT")], output: null, ...c("ask") },
    {
      type: "pylo_convert",
      message0: "%1 %2",
      args0: [
        {
          type: "field_dropdown",
          name: "FN",
          options: [["whole number from", "int"], ["decimal number from", "float"], ["text from", "str"], ["type of", "type"]],
        },
        value("X"),
      ],
      output: null,
      ...c("ask"),
    },
    {
      type: "pylo_for1",
      message0: "repeat %1 times, counting with %2 from 0",
      args0: [value("TO"), nameField("i")],
      message1: "%1",
      args1: [{ type: "input_statement", name: "DO" }],
      inputsInline: true,
      ...step,
      ...c("repeat"),
    },
    {
      type: "pylo_for2",
      message0: "count with %1 from %2 and stop before %3",
      args0: [nameField("i"), value("FROM"), value("TO")],
      message1: "%1",
      args1: [{ type: "input_statement", name: "DO" }],
      inputsInline: true,
      ...step,
      ...c("repeat"),
    },
    {
      type: "pylo_for3",
      message0: "count with %1 from %2 , stop before %3 , in steps of %4",
      args0: [nameField("i"), value("FROM"), value("TO"), value("STEP")],
      message1: "%1",
      args1: [{ type: "input_statement", name: "DO" }],
      inputsInline: true,
      ...step,
      ...c("repeat"),
    },
    {
      type: "pylo_while",
      message0: "repeat while %1",
      args0: [value("IF")],
      message1: "%1",
      args1: [{ type: "input_statement", name: "DO" }],
      ...step,
      ...c("repeat"),
    },
    { type: "pylo_break", message0: "leave the loop", previousStatement: null, nextStatement: null, ...c("repeat") },
  ]);

  // Blockly's own blocks take the colour of the drawer they live in. They also stop
  // refusing pieces, so a learner can build the same mistakes that Python allows.
  const recolour = (types: string[], g: BlockGroup) => {
    for (const type of types) {
      const def = Blockly.Blocks[type];
      const init = def.init;
      def.init = function (this: Blockly.Block) {
        init.call(this);
        this.setColour(GROUP_STYLE[g].colour);
        if (g === "decide") for (const input of this.inputList) input.connection?.setCheck(null);
      };
    }
  };
  recolour(["text_print", "text"], "say");
  recolour(["controls_repeat_ext"], "repeat");
  recolour(["controls_if", "logic_operation", "logic_negate", "logic_boolean"], "decide");
  recolour(["math_number"], "maths");

  const py = pythonGenerator;
  py.INDENT = "    ";
  type Gen = (typeof py.forBlock)[string];
  const def = (type: string, fn: Gen) => {
    py.forBlock[type] = fn;
  };
  const inside = (b: Blockly.Block) => py.statementToCode(b, "DO") || `${py.INDENT}pass\n`;
  const val = (b: Blockly.Block, name: string, empty: string, order: number = Order.NONE) =>
    py.valueToCode(b, name, order as Order) || empty;

  def("text", (b) => [JSON.stringify(b.getFieldValue("TEXT")), Order.ATOMIC]);
  def("text_print", (b) => `print(${val(b, "TEXT", "")})\n`);
  def("pylo_note", (b) => `# ${b.getFieldValue("TEXT")}\n`);
  for (const n of [2, 3, 4]) {
    def(`pylo_print${n}`, (b) =>
      `print(${Array.from({ length: n }, (_, i) => val(b, `P${i}`, '""')).join(", ")})\n`,
    );
  }
  def("pylo_turtle_forward", (b) => `turtle.forward(${val(b, "STEPS", "0")})\n`);
  def("pylo_turtle_right", (b) => `turtle.right(${val(b, "ANGLE", "0")})\n`);
  def("pylo_turtle_left", (b) => `turtle.left(${val(b, "ANGLE", "0")})\n`);
  def("pylo_turtle_color", (b) => `turtle.color("${b.getFieldValue("COLOR")}")\n`);
  def("pylo_set", (b) => `${b.getFieldValue("NAME")} = ${val(b, "TO", "0")}\n`);
  def("pylo_change", (b) => `${b.getFieldValue("NAME")} ${b.getFieldValue("OP")}= ${val(b, "BY", "1")}\n`);
  def("pylo_get", (b) => [b.getFieldValue("NAME"), Order.ATOMIC]);
  def("pylo_ask", (b) => [`input(${val(b, "TEXT", "")})`, Order.FUNCTION_CALL]);
  def("pylo_convert", (b) => [`${b.getFieldValue("FN")}(${val(b, "X", "0")})`, Order.FUNCTION_CALL]);

  // Asking for a slightly looser order on the left avoids brackets in 1 + 2 + 3.
  const infix = (b: Blockly.Block, op: string, order: number, empty: string, rightFirst = false): [string, number] => [
    `${val(b, "A", empty, rightFirst ? order : order + 0.01)} ${op} ${val(b, "B", empty, rightFirst ? order + 0.01 : order)}`,
    order,
  ];
  def("pylo_math", (b) => {
    const op = b.getFieldValue("OP") as string;
    if (op === "**") return infix(b, op, Order.EXPONENTIATION, "0", true);
    return infix(b, op, op === "+" || op === "-" ? Order.ADDITIVE : Order.MULTIPLICATIVE, "0");
  });
  def("pylo_compare", (b) => [
    `${val(b, "A", "0", Order.RELATIONAL)} ${b.getFieldValue("OP")} ${val(b, "B", "0", Order.RELATIONAL)}`,
    Order.RELATIONAL,
  ]);
  def("logic_operation", (b) =>
    b.getFieldValue("OP") === "AND"
      ? infix(b, "and", Order.LOGICAL_AND, "False")
      : infix(b, "or", Order.LOGICAL_OR, "False"),
  );

  def("controls_repeat_ext", (b) => {
    let depth = 0;
    for (let up = b.getSurroundParent(); up; up = up.getSurroundParent()) {
      if (up.type === "controls_repeat_ext") depth++;
    }
    const name = b.data || ["i", "j", "k"][depth] || `n${depth}`;
    return `for ${name} in range(${val(b, "TIMES", "0")}):\n${inside(b)}`;
  });
  def("pylo_for1", (b) => `for ${b.getFieldValue("NAME")} in range(${val(b, "TO", "0")}):\n${inside(b)}`);
  def("pylo_for2", (b) =>
    `for ${b.getFieldValue("NAME")} in range(${val(b, "FROM", "0")}, ${val(b, "TO", "0")}):\n${inside(b)}`,
  );
  def("pylo_for3", (b) =>
    `for ${b.getFieldValue("NAME")} in range(${val(b, "FROM", "0")}, ${val(b, "TO", "0")}, ${val(b, "STEP", "1")}):\n${inside(b)}`,
  );
  def("pylo_while", (b) => `while ${val(b, "IF", "False")}:\n${inside(b)}`);
  def("pylo_break", () => "break\n");
}

export function blocksToPython(workspace: Blockly.Workspace): string {
  const raw = pythonGenerator.workspaceToCode(workspace);
  return raw.includes("turtle.") ? `import turtle\n\n${raw}` : raw;
}

const num = (NUM: number) => ({ shadow: { type: "math_number", fields: { NUM } } });
const txt = (TEXT: string) => ({ shadow: { type: "text", fields: { TEXT } } });
const get = (NAME: string) => ({ block: { type: "pylo_get", fields: { NAME } } });
const compare = { block: { type: "pylo_compare", fields: { OP: ">" }, inputs: { A: get("score"), B: num(10) } } };

const DRAWER: Record<BlockGroup, object[]> = {
  draw: [
    { type: "pylo_turtle_forward", inputs: { STEPS: num(60) } },
    { type: "pylo_turtle_right", inputs: { ANGLE: num(90) } },
    { type: "pylo_turtle_left", inputs: { ANGLE: num(90) } },
    { type: "pylo_turtle_color" },
  ],
  say: [
    { type: "text_print", inputs: { TEXT: txt("Salam!") } },
    { type: "pylo_print2", inputs: { P0: txt("Score:"), P1: num(5) } },
    { type: "text", fields: { TEXT: "hello" } },
    { type: "pylo_note", fields: { TEXT: "my note" } },
  ],
  maths: [
    { type: "math_number", fields: { NUM: 10 } },
    { type: "pylo_math", inputs: { A: num(2), B: num(3) } },
  ],
  remember: [
    { type: "pylo_set", inputs: { TO: num(0) } },
    { type: "pylo_change", inputs: { BY: num(1) } },
    { type: "pylo_get" },
  ],
  ask: [
    { type: "pylo_ask", inputs: { TEXT: txt("What is your name? ") } },
    { type: "pylo_convert", inputs: { X: { block: { type: "pylo_ask", inputs: { TEXT: txt("How many? ") } } } } },
  ],
  decide: [
    { type: "controls_if", inputs: { IF0: compare } },
    { type: "controls_if", extraState: { hasElse: true }, inputs: { IF0: compare } },
    compare.block,
    { type: "logic_operation" },
    { type: "logic_negate" },
    { type: "logic_boolean" },
  ],
  repeat: [
    { type: "controls_repeat_ext", inputs: { TIMES: num(4) } },
    { type: "pylo_for2", inputs: { FROM: num(1), TO: num(6) } },
    { type: "pylo_while", inputs: { IF: compare } },
    { type: "pylo_break" },
  ],
};

export function buildToolbox(groups: BlockGroup[]) {
  return {
    kind: "categoryToolbox",
    contents: groups.map((g) => ({
      kind: "category",
      name: GROUP_STYLE[g].name,
      colour: GROUP_STYLE[g].colour,
      contents: DRAWER[g].map((b) => ({ kind: "block", ...b })),
    })),
  };
}
