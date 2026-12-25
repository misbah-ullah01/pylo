/**
 * Turns simple Python into the same program made of blocks, so every early
 * example can be seen both ways. Returns null for anything we have no block for.
 * tests/unit/blocks.test.ts checks that the blocks mean the same as the code.
 */
export interface BlockJson {
  type: string;
  fields?: Record<string, unknown>;
  inputs?: Record<string, { block?: BlockJson; shadow?: BlockJson }>;
  extraState?: unknown;
  data?: string;
  next?: { block: BlockJson };
  x?: number;
  y?: number;
}
export interface WorkspaceJson {
  blocks: { languageVersion: 0; blocks: BlockJson[] };
}

export const PEN_COLOURS: [string, string][] = [
  ["Teal", "#0d7a70"],
  ["Orange", "#ea580c"],
  ["Yellow", "#f59e0b"],
  ["Green", "#16a34a"],
  ["Purple", "#7c3aed"],
  ["Blue", "#0284c7"],
];

class NoBlock extends Error {}
const no = (): never => {
  throw new NoBlock();
};

type Token = { t: "num" | "str" | "name" | "op"; v: string };

function tokenize(src: string): Token[] {
  const out: Token[] = [];
  const re = /\s*(?:(\d+(?:\.\d+)?)|("[^"\\]*"|'[^'\\]*')|([A-Za-z_]\w*)|(\*\*|\/\/|==|!=|<=|>=|[-+*/%<>(),]))/y;
  let at = 0;
  while (src.slice(at).trim()) {
    re.lastIndex = at;
    const m = re.exec(src);
    if (!m) return no();
    at = re.lastIndex;
    if (m[1]) out.push({ t: "num", v: m[1] });
    else if (m[2]) out.push({ t: "str", v: m[2].slice(1, -1) });
    // f"..." and r"..." would otherwise read as a name followed by text.
    else if (m[3]) out.push(/["']/.test(src[at] ?? "") ? no() : { t: "name", v: m[3] });
    else out.push({ t: "op", v: m[4] });
  }
  return out;
}

const WORDS = new Set([
  "if", "else", "elif", "for", "while", "in", "not", "and", "or", "def", "return", "import", "from",
  "None", "is", "lambda", "break", "continue", "pass", "class", "with", "try", "except", "del", "global",
]);
const CONVERTERS = ["int", "float", "str", "type"];

/** Whether two inputs can be typed straight into the block that holds them. */
const plug = (block: BlockJson) =>
  block.type === "text" || block.type === "math_number" ? { shadow: block } : { block };

function parseArgs(src: string): BlockJson[] {
  const tokens = tokenize(src);
  let i = 0;
  const is = (v: string) => tokens[i]?.v === v && tokens[i].t !== "str";
  const eat = (v: string) => (is(v) ? (i++, true) : false);

  const pair = (type: string, op: string, a: BlockJson, b: BlockJson): BlockJson => ({
    type,
    fields: { OP: op },
    inputs: { A: plug(a), B: plug(b) },
  });
  const left = (ops: string[], next: () => BlockJson) => () => {
    let a = next();
    while (tokens[i]?.t === "op" && ops.includes(tokens[i].v)) {
      a = pair("pylo_math", tokens[i++].v, a, next());
    }
    return a;
  };

  const atom = (): BlockJson => {
    const tok = tokens[i++];
    if (!tok) return no();
    if (tok.t === "num") {
      return String(Number(tok.v)) === tok.v ? { type: "math_number", fields: { NUM: Number(tok.v) } } : no();
    }
    if (tok.t === "str") return { type: "text", fields: { TEXT: tok.v } };
    if (tok.v === "(") {
      const inner = expr();
      return eat(")") ? inner : no();
    }
    if (tok.t !== "name") return no();
    if (tok.v === "True" || tok.v === "False") {
      return { type: "logic_boolean", fields: { BOOL: tok.v.toUpperCase() } };
    }
    if (WORDS.has(tok.v)) return no();
    if (!eat("(")) return { type: "pylo_get", fields: { NAME: tok.v } };
    if (tok.v === "input") {
      if (eat(")")) return { type: "pylo_ask" };
      const q = expr();
      return eat(")") ? { type: "pylo_ask", inputs: { TEXT: plug(q) } } : no();
    }
    if (!CONVERTERS.includes(tok.v)) return no();
    const x = expr();
    return eat(")") ? { type: "pylo_convert", fields: { FN: tok.v }, inputs: { X: plug(x) } } : no();
  };
  const unary = (): BlockJson => {
    if (is("-") && tokens[i + 1]?.t === "num") {
      i++;
      const n = atom();
      return { ...n, fields: { NUM: -Number(n.fields!.NUM) } };
    }
    return atom();
  };
  const power = (): BlockJson => {
    const a = unary();
    return eat("**") ? pair("pylo_math", "**", a, power()) : a;
  };
  const sum = left(["+", "-"], left(["*", "/", "//", "%"], power));
  const compare = (): BlockJson => {
    const a = sum();
    const op = tokens[i];
    if (op?.t !== "op" || !["==", "!=", "<", "<=", ">", ">="].includes(op.v)) return a;
    i++;
    return pair("pylo_compare", op.v, a, sum());
  };
  const not = (): BlockJson =>
    eat("not") ? { type: "logic_negate", inputs: { BOOL: { block: not() } } } : compare();
  const both = (): BlockJson => {
    let a = not();
    while (eat("and")) a = pair("logic_operation", "AND", a, not());
    return a;
  };
  const expr = (): BlockJson => {
    let a = both();
    while (eat("or")) a = pair("logic_operation", "OR", a, both());
    return a;
  };

  const args: BlockJson[] = [];
  if (!tokens.length) return args;
  do args.push(expr());
  while (eat(","));
  return i === tokens.length ? args : no();
}

const one = (src: string) => {
  const args = parseArgs(src);
  return args.length === 1 ? args[0] : no();
};

const TURTLE: Record<string, [string, string]> = {
  forward: ["pylo_turtle_forward", "STEPS"],
  right: ["pylo_turtle_right", "ANGLE"],
  left: ["pylo_turtle_left", "ANGLE"],
};

function convert(code: string): WorkspaceJson {
  const lines = code
    .split("\n")
    .filter((l) => l.trim())
    .map((l) => ({ indent: l.length - l.trimStart().length, text: l.trim() }));
  const pens = new Set(["turtle"]);
  let at = 0;

  const body = (outer: number): { block: BlockJson } | undefined => {
    const indent = lines[at]?.indent ?? 0;
    if (indent <= outer) return no();
    const chain = suite(indent);
    return chain ? { block: chain } : undefined;
  };

  const suite = (indent: number): BlockJson | undefined => {
    const made: BlockJson[] = [];
    while (at < lines.length && lines[at].indent >= indent) {
      if (lines[at].indent > indent) return no();
      const block = statement(indent);
      if (block) made.push(block);
    }
    for (let i = made.length - 1; i > 0; i--) made[i - 1].next = { block: made[i] };
    return made[0];
  };

  const statement = (indent: number): BlockJson | null => {
    const { text } = lines[at++];
    let m: RegExpMatchArray | null;
    if (text.startsWith("#")) return { type: "pylo_note", fields: { TEXT: text.slice(1).trim() } };
    if (text === "import turtle") return null;
    if ((m = text.match(/^(\w+) = turtle\.Turtle\(\)$/))) {
      pens.add(m[1]);
      return null;
    }
    if (text === "break") return { type: "pylo_break" };
    if ((m = text.match(/^(\w+)\.(\w+)\((.*)\)$/)) && pens.has(m[1])) {
      if (m[2] === "color") {
        const c = one(m[3]).fields?.TEXT;
        return PEN_COLOURS.some(([, hex]) => hex === c)
          ? { type: "pylo_turtle_color", fields: { COLOR: c } }
          : no();
      }
      const [type, input] = TURTLE[m[2]] ?? no();
      return { type, inputs: { [input]: plug(one(m[3])) } };
    }
    if ((m = text.match(/^print\((.*)\)$/))) {
      const args = parseArgs(m[1]);
      if (args.length > 4) return no();
      if (args.length < 2) return { type: "text_print", inputs: args[0] ? { TEXT: plug(args[0]) } : {} };
      return {
        type: `pylo_print${args.length}`,
        inputs: Object.fromEntries(args.map((a, i) => [`P${i}`, plug(a)])),
      };
    }
    if ((m = text.match(/^for (\w+) in range\((.*)\):$/))) {
      const args = parseArgs(m[2]).map(plug);
      const start = at;
      const inside = body(indent);
      const used = lines.slice(start).some((l) => new RegExp(`\\b${m![1]}\\b`).test(l.text));
      const DO: NonNullable<BlockJson["inputs"]> = inside ? { DO: inside } : {};
      if (args.length === 1 && !used) {
        return { type: "controls_repeat_ext", data: m[1], inputs: { TIMES: args[0], ...DO } };
      }
      if (args.length < 1 || args.length > 3) return no();
      const names = args.length === 1 ? ["TO"] : ["FROM", "TO", "STEP"];
      return {
        type: `pylo_for${args.length}`,
        fields: { NAME: m[1] },
        inputs: { ...Object.fromEntries(args.map((a, i) => [names[i], a])), ...DO },
      };
    }
    if ((m = text.match(/^while (.*):$/))) {
      const inputs: BlockJson["inputs"] = { IF: { block: one(m[1]) } };
      const inside = body(indent);
      if (inside) inputs.DO = inside;
      return { type: "pylo_while", inputs };
    }
    if ((m = text.match(/^if (.*):$/))) {
      const inputs: BlockJson["inputs"] = {};
      let n = 0;
      let hasElse = false;
      let cond: string | null = m[1];
      while (cond !== null) {
        inputs[`IF${n}`] = { block: one(cond) };
        const inside = body(indent);
        if (inside) inputs[`DO${n}`] = inside;
        const next = lines[at]?.indent === indent ? lines[at].text : "";
        const elif = next.match(/^elif (.*):$/);
        if (elif) {
          at++;
          n++;
          cond = elif[1];
        } else {
          if (next === "else:") {
            at++;
            hasElse = true;
            const last = body(indent);
            if (last) inputs.ELSE = last;
          }
          cond = null;
        }
      }
      return { type: "controls_if", extraState: { elseIfCount: n, hasElse }, inputs };
    }
    if ((m = text.match(/^([A-Za-z_]\w*) ([-+])= (.*)$/))) {
      return { type: "pylo_change", fields: { NAME: m[1], OP: m[2] }, inputs: { BY: plug(one(m[3])) } };
    }
    if ((m = text.match(/^([A-Za-z_]\w*) = (.*)$/)) && !WORDS.has(m[1])) {
      return { type: "pylo_set", fields: { NAME: m[1] }, inputs: { TO: plug(one(m[2])) } };
    }
    return no();
  };

  const first = lines.length ? suite(0) : undefined;
  if (at < lines.length) return no();
  return { blocks: { languageVersion: 0, blocks: first ? [{ ...first, x: 20, y: 20 }] : [] } };
}

export function pythonToBlocks(code: string): WorkspaceJson | null {
  try {
    return convert(code);
  } catch (e) {
    if (e instanceof NoBlock) return null;
    throw e;
  }
}
