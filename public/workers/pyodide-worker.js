// Pylo Pyodide Web Worker (pinned v0.27.5)
// Runs all child Python code exclusively in the browser — never on the server.
// Supports: Run, Stop (SharedArrayBuffer interrupt), blocking input() (Atomics.wait),
// 10,000-char stdout cap, fresh namespace per run, turtle-style drawing, and exercise test runner.

const PYODIDE_INDEX_URL = "https://cdn.jsdelivr.net/pyodide/v0.27.5/full/";
const MAX_STDOUT_CHARS = 10000;

let pyodide = null;
let interruptView = null;
let stdinInt32 = null;
let stdinBytes = null;
let activeRunId = null;

function lockDownWorkerNetwork() {
  const blocked = (apiName) => {
    return function blockedApi() {
      throw new Error(
        `Security policy: ${apiName} is blocked inside Pylo's Python runner.`,
      );
    };
  };

  for (const name of [
    "fetch",
    "XMLHttpRequest",
    "WebSocket",
    "EventSource",
  ]) {
    try {
      Object.defineProperty(self, name, {
        value: blocked(name),
        writable: false,
        configurable: false,
      });
    } catch {
      try {
        self[name] = blocked(name);
      } catch {
        // Best-effort lockdown
      }
    }
  }
}

const PY_BOOTSTRAP = `
import ast
import io
import math
import sys
import traceback
import types

_MAX_STDOUT = ${MAX_STDOUT_CHARS}
_turtle_commands = []

class _OutputLimitError(Exception):
    pass

class _CappedWriter(io.TextIOBase):
    def __init__(self, on_chunk=None):
        self._buf = []
        self._len = 0
        self.truncated = False
        self._on_chunk = on_chunk

    def write(self, s):
        if not isinstance(s, str):
            s = str(s)
        if not s:
            return 0
        remaining = _MAX_STDOUT - self._len
        if remaining <= 0:
            self.truncated = True
            raise _OutputLimitError("Output limit of 10,000 characters reached.")
        if len(s) > remaining:
            part = s[:remaining]
            self._buf.append(part)
            self._len += len(part)
            self.truncated = True
            if self._on_chunk:
                self._on_chunk(part, True)
            raise _OutputLimitError("Output limit of 10,000 characters reached.")
        self._buf.append(s)
        self._len += len(s)
        if self._on_chunk:
            self._on_chunk(s, False)
        return len(s)

    def flush(self):
        pass

    def getvalue(self):
        return "".join(self._buf)


class _PyloTurtle:
    def __init__(self):
        self.reset()

    def reset(self):
        self.x = 0.0
        self.y = 0.0
        self.angle = 0.0  # 0 degrees = East (standard Python turtle)
        self._pen_down = True
        self._color = "#0d7a70"
        self._width = 4
        _turtle_commands.append({"op": "reset"})
        self._emit_turtle()

    def clear(self):
        _turtle_commands.append({"op": "reset"})
        self._emit_turtle()

    def _emit_turtle(self):
        _turtle_commands.append({
            "op": "turtle",
            "x": round(self.x, 2),
            "y": round(self.y, 2),
            "angle": round(self.angle, 2),
            "penDown": self._pen_down,
            "color": self._color,
        })

    def forward(self, distance):
        rad = math.radians(self.angle)
        nx = self.x + float(distance) * math.cos(rad)
        ny = self.y + float(distance) * math.sin(rad)
        if self._pen_down:
            _turtle_commands.append({
                "op": "line",
                "x1": round(self.x, 2),
                "y1": round(self.y, 2),
                "x2": round(nx, 2),
                "y2": round(ny, 2),
                "color": self._color,
                "width": self._width,
            })
        self.x = nx
        self.y = ny
        self._emit_turtle()

    fd = forward

    def backward(self, distance):
        self.forward(-float(distance))

    bk = backward
    back = backward

    def right(self, angle):
        self.angle = (self.angle - float(angle)) % 360.0
        self._emit_turtle()

    rt = right

    def left(self, angle):
        self.angle = (self.angle + float(angle)) % 360.0
        self._emit_turtle()

    lt = left

    def penup(self):
        self._pen_down = False
        self._emit_turtle()

    pu = penup
    up = penup

    def pendown(self):
        self._pen_down = True
        self._emit_turtle()

    pd = pendown
    down = pendown

    def pencolor(self, color=None):
        if color is None:
            return self._color
        self._color = str(color)
        self._emit_turtle()

    color = pencolor

    def pensize(self, width=None):
        if width is None:
            return self._width
        self._width = max(1, min(20, float(width)))

    width = pensize

    def goto(self, x, y=None):
        if y is None and isinstance(x, (tuple, list)):
            nx, ny = float(x[0]), float(x[1])
        else:
            nx, ny = float(x), float(y)
        if self._pen_down:
            _turtle_commands.append({
                "op": "line",
                "x1": round(self.x, 2),
                "y1": round(self.y, 2),
                "x2": round(nx, 2),
                "y2": round(ny, 2),
                "color": self._color,
                "width": self._width,
            })
        self.x = nx
        self.y = ny
        self._emit_turtle()

    setpos = goto
    setposition = goto

    def home(self):
        self.goto(0, 0)
        self.angle = 0.0
        self._emit_turtle()

    def circle(self, radius, extent=360, steps=36):
        steps = max(8, min(120, int(steps)))
        step_angle = float(extent) / steps
        step_len = 2 * math.pi * abs(float(radius)) * (abs(float(extent)) / 360.0) / steps
        turn = self.left if float(radius) >= 0 else self.right
        for _ in range(steps):
            self.forward(step_len)
            turn(step_angle)

    def speed(self, *_args, **_kwargs):
        pass


def _install_turtle_module():
    mod = types.ModuleType("turtle")
    default_turtle = _PyloTurtle()
    mod.Turtle = _PyloTurtle
    for fn in [
        "forward", "fd", "backward", "bk", "back",
        "right", "rt", "left", "lt",
        "penup", "pu", "up", "pendown", "pd", "down",
        "pencolor", "color", "pensize", "width",
        "goto", "setpos", "setposition", "home", "clear", "reset", "circle", "speed"
    ]:
        setattr(mod, fn, getattr(default_turtle, fn))
    sys.modules["turtle"] = mod


def _extract_error(exc):
    err_type = type(exc).__name__
    line_no = None
    if isinstance(exc, SyntaxError):
        line_no = exc.lineno
    else:
        tb = exc.__traceback__
        while tb is not None:
            if tb.tb_frame.f_code.co_filename == "<user_code>":
                line_no = tb.tb_lineno
            tb = tb.tb_next
    raw = "".join(traceback.format_exception(type(exc), exc, exc.__traceback__))
    return err_type, line_no, raw


def _pylo_run_interactive(code, read_input_fn, on_stdout_fn):
    global _turtle_commands
    _turtle_commands = []
    _install_turtle_module()

    writer = _CappedWriter(on_chunk=on_stdout_fn)
    old_stdout = sys.stdout
    old_stderr = sys.stderr

    def _pylo_input(prompt=""):
        if prompt:
            writer.write(str(prompt))
        val = read_input_fn(str(prompt))
        if val is None:
            raise KeyboardInterrupt("Stopped while waiting for input")
        return str(val)

    ns = {"__name__": "__main__", "input": _pylo_input}

    sys.stdout = writer
    sys.stderr = writer
    try:
        compiled = compile(code, "<user_code>", "exec")
        exec(compiled, ns, ns)
        return {
            "ok": True,
            "stdout": writer.getvalue(),
            "truncated": writer.truncated,
            "turtle": _turtle_commands,
        }
    except _OutputLimitError:
        return {
            "ok": True,
            "stdout": writer.getvalue(),
            "truncated": True,
            "turtle": _turtle_commands,
        }
    except BaseException as exc:
        err_type, line_no, raw = _extract_error(exc)
        return {
            "ok": False,
            "errorType": err_type,
            "lineNumber": line_no,
            "rawError": raw,
            "stdout": writer.getvalue(),
            "truncated": writer.truncated,
            "turtle": _turtle_commands,
        }
    finally:
        sys.stdout = old_stdout
        sys.stderr = old_stderr


def _pylo_analyze_ast(code):
    try:
        tree = ast.parse(code)
    except SyntaxError:
        return {"parsed": False, "features": []}
    feats = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.For):
            feats.add("for")
            feats.add("loop")
        elif isinstance(node, ast.While):
            feats.add("while")
            feats.add("loop")
        elif isinstance(node, (ast.If, ast.IfExp)):
            feats.add("if")
        elif isinstance(node, ast.FunctionDef):
            feats.add("def")
        elif isinstance(node, ast.Return):
            feats.add("return")
        elif isinstance(node, ast.JoinedStr):
            feats.add("fstring")
        elif isinstance(node, ast.List):
            feats.add("list")
        elif isinstance(node, (ast.Assign, ast.AugAssign)):
            feats.add("assign")
        elif isinstance(node, ast.Call):
            if isinstance(node.func, ast.Name) and node.func.id == "input":
                feats.add("input")
        elif isinstance(node, ast.Import):
            for alias in node.names:
                if alias.name == "random":
                    feats.add("import_random")
                if alias.name == "turtle":
                    feats.add("import_turtle")
        elif isinstance(node, ast.ImportFrom):
            if node.module == "random":
                feats.add("import_random")
            if node.module == "turtle":
                feats.add("import_turtle")
    return {"parsed": True, "features": list(feats)}


def _pylo_run_test_case(code, stdin_text):
    global _turtle_commands
    _turtle_commands = []
    _install_turtle_module()

    writer = _CappedWriter()
    stdin_stream = io.StringIO(stdin_text)
    old_stdout = sys.stdout
    old_stderr = sys.stderr
    old_stdin = sys.stdin

    def _test_input(prompt=""):
        # The question is not part of the answer, so learners may word it freely.
        line = stdin_stream.readline()
        if line == "":
            raise EOFError("No more test input lines available")
        return line.rstrip("\\r\\n")

    ns = {"__name__": "__main__", "input": _test_input}

    sys.stdout = writer
    sys.stderr = writer
    sys.stdin = stdin_stream
    try:
        compiled = compile(code, "<user_code>", "exec")
        exec(compiled, ns, ns)
        return {
            "ok": True,
            "stdout": writer.getvalue(),
            "truncated": writer.truncated,
            "turtle": list(_turtle_commands),
        }
    except _OutputLimitError:
        return {
            "ok": True,
            "stdout": writer.getvalue(),
            "truncated": True,
            "turtle": list(_turtle_commands),
        }
    except BaseException as exc:
        err_type, line_no, raw = _extract_error(exc)
        return {
            "ok": False,
            "errorType": err_type,
            "lineNumber": line_no,
            "rawError": raw,
            "stdout": writer.getvalue(),
            "truncated": writer.truncated,
            "turtle": list(_turtle_commands),
        }
    finally:
        sys.stdout = old_stdout
        sys.stderr = old_stderr
        sys.stdin = old_stdin
`;

function normalizeOutput(text) {
  return String(text ?? "").replace(/\r\n/g, "\n");
}

function readBlockingInput(promptText) {
  if (!stdinInt32 || !stdinBytes) {
    throw new Error("SharedArrayBuffer is required for blocking input().");
  }
  Atomics.store(stdinInt32, 0, 0);
  self.postMessage({
    type: "input-request",
    runId: activeRunId,
    prompt: promptText || "",
  });

  Atomics.wait(stdinInt32, 0, 0);
  const state = Atomics.load(stdinInt32, 0);
  if (state === 2) {
    // Aborted / Stopped by user or timeout
    Atomics.store(stdinInt32, 0, 0);
    return null;
  }

  const len = Atomics.load(stdinInt32, 1);
  // Copy out of SharedArrayBuffer before TextDecoder.decode (spec disallows direct SAB views)
  const copy = new Uint8Array(len);
  copy.set(stdinBytes.subarray(0, len));
  Atomics.store(stdinInt32, 0, 0);
  return new TextDecoder().decode(copy);
}

self.onmessage = async (event) => {
  const msg = event.data;
  if (!msg || typeof msg.type !== "string") return;

  if (msg.type === "init") {
    try {
      interruptView = new Int32Array(msg.interruptBuffer);
      stdinInt32 = new Int32Array(msg.stdinBuffer);
      stdinBytes = new Uint8Array(msg.stdinBuffer, 8);

      const mod = await import(`${PYODIDE_INDEX_URL}pyodide.mjs`);
      pyodide = await mod.loadPyodide({ indexURL: PYODIDE_INDEX_URL });
      pyodide.setInterruptBuffer(interruptView);
      pyodide.runPython(PY_BOOTSTRAP);

      const pyVersion = pyodide.runPython(
        "import sys; f'{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}'",
      );

      // Lock down network APIs after Pyodide has loaded its runtime files
      lockDownWorkerNetwork();

      self.postMessage({ type: "ready", pythonVersion: String(pyVersion) });
    } catch (err) {
      self.postMessage({
        type: "error",
        runId: "init",
        errorType: "WorkerInitError",
        lineNumber: null,
        rawError: err instanceof Error ? err.message : String(err),
        stdout: "",
        truncated: false,
      });
    }
    return;
  }

  if (!pyodide) {
    self.postMessage({
      type: "error",
      runId: msg.runId || "unknown",
      errorType: "WorkerNotReady",
      lineNumber: null,
      rawError: "Python is still waking up. Please wait a moment and try again.",
      stdout: "",
      truncated: false,
    });
    return;
  }

  if (msg.type === "run") {
    activeRunId = msg.runId;
    if (interruptView) Atomics.store(interruptView, 0, 0);

    const runFn = pyodide.globals.get("_pylo_run_interactive");
    const onStdout = (chunk, truncated) => {
      self.postMessage({
        type: "stdout",
        runId: activeRunId,
        text: String(chunk),
        truncated: Boolean(truncated),
      });
    };

    const proxyRes = runFn(msg.code ?? "", readBlockingInput, onStdout);
    const res = proxyRes.toJs({ dict_converter: Object.fromEntries });
    proxyRes.destroy();
    runFn.destroy();

    if (Array.isArray(res.turtle) && res.turtle.length > 0) {
      self.postMessage({
        type: "turtle",
        runId: activeRunId,
        commands: res.turtle,
      });
    }

    if (res.ok) {
      self.postMessage({
        type: "result",
        runId: activeRunId,
        mode: "run",
        stdout: res.stdout || "",
        truncated: Boolean(res.truncated),
      });
    } else {
      self.postMessage({
        type: "error",
        runId: activeRunId,
        errorType: res.errorType || "PythonError",
        lineNumber: typeof res.lineNumber === "number" ? res.lineNumber : null,
        rawError: res.rawError || "",
        stdout: res.stdout || "",
        truncated: Boolean(res.truncated),
      });
    }
    activeRunId = null;
    return;
  }

  if (msg.type === "check") {
    activeRunId = msg.runId;
    if (interruptView) Atomics.store(interruptView, 0, 0);

    const testFn = pyodide.globals.get("_pylo_run_test_case");
    const astFn = pyodide.globals.get("_pylo_analyze_ast");
    const tests = Array.isArray(msg.tests) ? msg.tests : [];
    const methodCheck = msg.methodCheck || null;
    const results = [];
    let firstError = null;
    let firstVisibleStdout = "";
    let firstTurtleCommands = [];

    for (let i = 0; i < tests.length; i++) {
      const tc = tests[i];
      const proxyRes = testFn(msg.code ?? "", tc.stdin ?? "");
      const res = proxyRes.toJs({ dict_converter: Object.fromEntries });
      proxyRes.destroy();

      if (i === 0) {
        firstVisibleStdout = res.stdout || "";
        firstTurtleCommands = Array.isArray(res.turtle) ? res.turtle : [];
      }

      if (!res.ok) {
        if (!firstError) {
          firstError = {
            errorType: res.errorType || "PythonError",
            lineNumber:
              typeof res.lineNumber === "number" ? res.lineNumber : null,
            rawError: res.rawError || "",
          };
        }
        results.push({
          index: i,
          hidden: Boolean(tc.hidden),
          passed: false,
          ...(tc.hidden
            ? {}
            : {
                stdin: tc.stdin,
                expected: tc.stdout,
                actual: res.stdout || "",
              }),
          errorType: res.errorType || "PythonError",
          rawError: res.rawError || "",
        });
      } else {
        const expectedNorm = normalizeOutput(tc.stdout);
        const actualNorm = normalizeOutput(res.stdout);
        const mode = tc.matchMode || "exact";
        let passed = false;
        if (mode === "nonempty") {
          passed = actualNorm.trim().length > 0;
        } else if (mode === "contains") {
          passed = actualNorm.includes(expectedNorm.trim());
        } else {
          passed = actualNorm === expectedNorm;
        }
        results.push({
          index: i,
          hidden: Boolean(tc.hidden),
          passed,
          ...(tc.hidden
            ? {}
            : {
                stdin: tc.stdin,
                expected: tc.stdout,
                actual: res.stdout || "",
              }),
        });
      }
    }

    // AST + Turtle method verification (PRIMM Section 8 — blocks shortcut answers like B1!)
    let methodFeedback = null;
    let methodPassed = true;
    if (methodCheck && !firstError) {
      const astProxy = astFn(msg.code ?? "");
      const astRes = astProxy.toJs({ dict_converter: Object.fromEntries });
      astProxy.destroy();
      const features = new Set(Array.isArray(astRes.features) ? astRes.features : []);
      const defaultMsgs = {
        for: "Your output works, but try using a for loop instead of repeating lines by hand!",
        while: "Your output works, but this task asks for a while loop.",
        loop: "Your output works, but use a loop (for or while) so your code is clean and short!",
        if: "Use an if statement to make the decision in your code.",
        def: "Define a function with def so you can reuse your logic!",
        return: "Have your function send its answer back with return.",
        list: "Store your items in a Python list using square brackets [ ].",
        assign: "Store your value in a variable first using =.",
        input: "Ask the user for input using input() instead of hardcoding the answer.",
        fstring: "Your output works, but try it with an f-string: put f before the quote and { } around each value.",
        import_random: "Import Python's random module to generate random numbers.",
        import_turtle: "Import turtle so your program draws on the canvas!",
        turtle: "Your message is right, but I don't see the drawing yet! Use turtle.forward() and turns inside your loop.",
      };

      if (Array.isArray(methodCheck.mustUseAst)) {
        for (const req of methodCheck.mustUseAst) {
          if (!features.has(req)) {
            methodPassed = false;
            methodFeedback =
              (methodCheck.customMissingFeedback && methodCheck.customMissingFeedback[req]) ||
              defaultMsgs[req] ||
              `Your code is missing a required Python concept: ${req}.`;
            break;
          }
        }
      }

      if (methodPassed && methodCheck.turtleCheck) {
        const tcRule = methodCheck.turtleCheck;
        const lines = firstTurtleCommands.filter((c) => c && c.op === "line");
        if (lines.length < (tcRule.minSegments || 1)) {
          methodPassed = false;
          methodFeedback =
            (methodCheck.customMissingFeedback && methodCheck.customMissingFeedback.turtle) ||
            defaultMsgs.turtle;
        } else if (tcRule.maxSegments && lines.length > tcRule.maxSegments) {
          methodPassed = false;
          methodFeedback = `Your drawing has ${lines.length} sides, but this shape needs ${tcRule.maxSegments}. Check the number in range().`;
        } else if (typeof tcRule.expectedLength === "number") {
          const tol = typeof tcRule.tolerance === "number" ? tcRule.tolerance : 2;
          const okLens = lines.every((seg) => {
            const len = Math.hypot(seg.x2 - seg.x1, seg.y2 - seg.y1);
            return Math.abs(len - tcRule.expectedLength) <= tol;
          });
          if (!okLens) {
            methodPassed = false;
            methodFeedback =
              (methodCheck.customMissingFeedback && methodCheck.customMissingFeedback.turtle) ||
              `Check your turtle.forward() step size — each side should be about ${tcRule.expectedLength} steps.`;
          }
        }
      }
    }

    testFn.destroy();
    astFn.destroy();

    if (firstTurtleCommands.length > 0) {
      self.postMessage({
        type: "turtle",
        runId: activeRunId,
        commands: firstTurtleCommands,
      });
    }

    if (firstError) {
      self.postMessage({
        type: "error",
        runId: activeRunId,
        errorType: firstError.errorType,
        lineNumber: firstError.lineNumber,
        rawError: firstError.rawError,
        stdout: firstVisibleStdout,
        truncated: false,
      });
    }

    const testsPassed = results.length > 0 ? results.every((r) => r.passed) : !firstError;

    self.postMessage({
      type: "result",
      runId: activeRunId,
      mode: "check",
      stdout: firstVisibleStdout,
      truncated: false,
      testResults: results,
      allPassed: testsPassed && methodPassed && !firstError,
      methodFeedback,
    });

    activeRunId = null;
  }
};
