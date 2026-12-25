import { ALL_LESSONS } from "@/data/curriculum";
import { LECTURES } from "@/data/lectures";
import { solutionsFor } from "./modelSolutions";
import { batch } from "./pythonBatch";

/** Lists the Python features a program uses. Programs that break on purpose are skipped. */
const SCANNER = `
import ast, json, sys
OPS = {ast.Add:"+", ast.Sub:"-", ast.Mult:"*", ast.Div:"/", ast.FloorDiv:"//", ast.Mod:"%", ast.Pow:"**"}
CMP = {ast.In:"in", ast.NotIn:"in"}
def is_text(n):
    return isinstance(n, ast.JoinedStr) or isinstance(n, ast.Constant) and isinstance(n.value, str) or isinstance(n, ast.BinOp) and (is_text(n.left) or is_text(n.right))
def scan(code):
    try:
        tree = ast.parse(code)
    except SyntaxError:
        return []
    f = set()
    chained = set()
    modules = {a.name for n in ast.walk(tree) if isinstance(n, ast.Import) for a in n.names}
    for n in ast.walk(tree):
        if isinstance(n, ast.Call):
            if isinstance(n.func, ast.Name):
                name = n.func.id
                if name in dir(__builtins__): f.add(name + "()")
                if name == "print" and len(n.args) > 1: f.add("print with commas")
                if name == "print" and not n.args: f.add("empty print")
                if name == "input" and n.args: f.add("input question")
                if name == "range" and len(n.args) > 1: f.add("range start")
                if name == "range" and len(n.args) > 2: f.add("range step")
                if name == "print":
                    for k in n.keywords: f.add(k.arg + "=")
            elif isinstance(n.func, ast.Attribute):
                v = n.func.value
                mod = v.id if isinstance(v, ast.Name) and v.id in modules else ""
                f.add("turtle" if mod == "turtle" else mod + "." + n.func.attr + "()")
        elif isinstance(n, ast.Assign):
            f.add("=")
            if any(isinstance(t, ast.Tuple) for t in n.targets): f.add("unpacking")
            if any(isinstance(t, ast.Subscript) for t in n.targets): f.add("change an item")
        elif isinstance(n, ast.AugAssign): f.add("+=")
        elif isinstance(n, ast.BinOp):
            op = OPS.get(type(n.op), "?")
            if op == "*" and (is_text(n.left) or is_text(n.right)): op = "repeat text"
            elif op == "+" and is_text(n): op = "join text"
            f.add(op)
        elif isinstance(n, ast.Compare):
            for o in n.ops: f.add(CMP.get(type(o), "compare"))
            if len(n.ops) > 1: f.add("chained compare")
        elif isinstance(n, ast.BoolOp): f.add("and / or")
        elif isinstance(n, ast.UnaryOp) and isinstance(n.op, ast.Not): f.add("not")
        elif isinstance(n, ast.If):
            f.add("if")
            if n.orelse and isinstance(n.orelse[0], ast.If) and n.orelse[0].col_offset == n.col_offset: f.add("elif")
            elif n.orelse: f.add("else")
            for part in (n.body, n.orelse):
                for m in part:
                    if isinstance(m, ast.If) and m.col_offset > n.col_offset: f.add("nested if")
        elif isinstance(n, ast.For):
            f.add("for")
            if isinstance(n.target, ast.Tuple): f.add("unpacking")
            if not (isinstance(n.iter, ast.Call) and getattr(n.iter.func, "id", "") == "range"): f.add("for each item")
            if any(isinstance(m, (ast.For, ast.While)) for b in n.body for m in ast.walk(b)): f.add("nested loop")
        elif isinstance(n, ast.While): f.add("while")
        elif isinstance(n, ast.Break): f.add("break")
        elif isinstance(n, ast.Continue): f.add("continue")
        elif isinstance(n, ast.FunctionDef):
            f.add("def")
            if n.args.args: f.add("parameter")
        elif isinstance(n, ast.Return): f.add("return")
        elif isinstance(n, (ast.Import, ast.ImportFrom)): f.add("import")
        elif isinstance(n, ast.List): f.add("list")
        elif isinstance(n, ast.Dict): f.add("dictionary")
        elif isinstance(n, ast.Subscript):
            f.add("slice" if isinstance(n.slice, ast.Slice) else "index")
        elif isinstance(n, ast.JoinedStr): f.add("f-string")
        elif isinstance(n, ast.Constant):
            if isinstance(n.value, bool): f.add("True / False")
            elif isinstance(n.value, float): f.add("float")
            elif isinstance(n.value, str) and "\\n" in n.value: f.add("\\\\n")
            elif n.value is None: f.add("None")
        elif isinstance(n, (ast.ListComp, ast.GeneratorExp, ast.DictComp)): f.add("comprehension")
        elif isinstance(n, ast.IfExp): f.add("one-line if")
        elif isinstance(n, ast.Try): f.add("try")
    return sorted(f)
data = json.load(sys.stdin)
sys.__stdout__.write(json.dumps([scan(c) for c in data]))
`;

export interface Use {
  lessonId: string;
  where: string;
  features: string[];
  code: string;
}

/** Every program a learner meets, in the order they meet it. */
export function scanCourse(): Use[] {
  const programs = ALL_LESSONS.flatMap((l) => {
    const add = (where: string, code?: string) => (code ? [{ lessonId: l.id, where, code }] : []);
    return [
      ...LECTURES[l.id].scenes.flatMap((s) =>
        s.visual?.kind === "code" ? add(`lecture "${s.title}"`, s.visual.code) : [],
      ),
      ...add("example", l.exampleCode),
      ...add("step-through", l.stepThrough.codeLines.join("\n")),
      ...l.modifyTasks.flatMap((t, i) => add(`Modify ${i + 1} starter`, t.starterCode)),
      ...add("Make starter", l.makeTask.starterCode),
      ...solutionsFor(l).flatMap((s, i) => add(`answer to task ${i + 1}`, s)),
      ...add("bot code", l.botCheck.botCode),
      ...add("bot fix", l.botCheck.fixedCode),
    ];
  });
  const found = batch<string[][]>(SCANNER, programs.map((p) => p.code));
  return programs.map((p, i) => ({ ...p, features: found[i] }));
}
