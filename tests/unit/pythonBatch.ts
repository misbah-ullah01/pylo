import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import type { TurtleCommand } from "@/lib/playground/types";

export interface PyJob {
  code: string;
  stdin?: string;
}
export interface PyResult {
  stdout: string;
  /** Name of the exception class, or "" when the program finished cleanly. */
  error: string;
}

/** Runs every program in one Python process, each with its own namespace, stdin and stdout. */
const HARNESS = `
import contextlib, io, json, sys
class T:
    def __getattr__(self, name):
        return lambda *a, **k: None
sys.modules["turtle"] = T()
jobs = json.load(sys.stdin)
out = []
for job in jobs:
    buf = io.StringIO()
    err = ""
    sys.stdin = io.StringIO(job.get("stdin") or "")
    try:
        with contextlib.redirect_stdout(buf):
            exec(compile(job["code"], "sample", "exec"), {"__name__": "__main__"})
    except BaseException as e:
        err = type(e).__name__
    out.append({"stdout": buf.getvalue(), "error": err})
sys.__stdout__.write(json.dumps(out))
`;

export const python = ["python", "python3"].find(
  (cmd) => spawnSync(cmd, ["--version"]).status === 0,
);

export function batch<T>(program: string, input: unknown): T {
  const run = spawnSync(python!, ["-I", "-c", program], {
    input: JSON.stringify(input),
    encoding: "utf8",
    timeout: 40_000,
    maxBuffer: 1 << 26,
  });
  if (run.status !== 0) throw new Error(`Python batch failed: ${run.stderr || run.error}`);
  return JSON.parse(run.stdout);
}

export const runPython = (jobs: PyJob[]) => batch<PyResult[]>(HARNESS, jobs);

export interface GradeResult {
  runs: { ok: boolean; stdout: string; errorType?: string; turtle: TurtleCommand[] }[];
  features: string[];
}

/** Runs answers through the Python the site itself grades with, lifted out of the web worker. */
export function runGrader(jobs: { code: string; stdins: string[] }[]): GradeResult[] {
  const worker = readFileSync("public/workers/pyodide-worker.js", "utf8");
  const literal = worker.match(/PY_BOOTSTRAP = (`[\s\S]*?\n`);/)![1];
  const source = new Function("MAX_STDOUT_CHARS", `return ${literal}`)(10000) as string;
  return batch(
    `
import json, sys
data = json.load(sys.stdin)
exec(data["source"], globals())
out = [{"runs": [_pylo_run_test_case(j["code"], s) for s in j["stdins"]],
        "features": _pylo_analyze_ast(j["code"])["features"]} for j in data["jobs"]]
sys.__stdout__.write(json.dumps(out))
`,
    { source, jobs },
  );
}
