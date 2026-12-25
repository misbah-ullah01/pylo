"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { parsePythonError } from "./friendlyErrors";
import type {
  ExerciseTestCase,
  ExerciseTestResult,
  MethodCheckRules,
  ParsedPythonError,
  TurtleCommand,
  WorkerOutboundMessage,
} from "./types";

const EXECUTION_TIMEOUT_MS = 5000;
const HARD_TERMINATE_GRACE_MS = 700;
const STDIN_BUFFER_BYTES = 65536;

export type RunnerStatus =
  | "loading"
  | "ready"
  | "running"
  | "waiting-input"
  | "error";

export interface PyodideRunnerState {
  status: RunnerStatus;
  pythonVersion: string | null;
  stdout: string;
  truncated: boolean;
  error: ParsedPythonError | null;
  turtleCommands: TurtleCommand[];
  inputPrompt: string | null;
  testResults: ExerciseTestResult[] | null;
  allPassed: boolean;
  methodFeedback: string | null;
  timedOut: boolean;
  stopped: boolean;
  crossOriginIsolated: boolean;
}

export function usePyodideRunner() {
  const [state, setState] = useState<PyodideRunnerState>({
    status: "loading",
    pythonVersion: null,
    stdout: "",
    truncated: false,
    error: null,
    turtleCommands: [],
    inputPrompt: null,
    testResults: null,
    allPassed: false,
    methodFeedback: null,
    timedOut: false,
    stopped: false,
    crossOriginIsolated: false,
  });

  const workerRef = useRef<Worker | null>(null);
  const interruptViewRef = useRef<Int32Array | null>(null);
  const stdinInt32Ref = useRef<Int32Array | null>(null);
  const stdinBytesRef = useRef<Uint8Array | null>(null);
  const activeRunIdRef = useRef<string | null>(null);

  // Active-CPU timer (pauses while waiting for user input)
  const remainingMsRef = useRef<number>(EXECUTION_TIMEOUT_MS);
  const runStartRef = useRef<number>(0);
  const timeoutHandleRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hardKillHandleRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stopReasonRef = useRef<"user" | "timeout" | null>(null);

  const clearTimers = useCallback(() => {
    if (timeoutHandleRef.current) {
      clearTimeout(timeoutHandleRef.current);
      timeoutHandleRef.current = null;
    }
    if (hardKillHandleRef.current) {
      clearTimeout(hardKillHandleRef.current);
      hardKillHandleRef.current = null;
    }
  }, []);

  const spawnWorker = useCallback(() => {
    clearTimers();
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }

    const isolated =
      typeof window !== "undefined" && Boolean(window.crossOriginIsolated);

    if (typeof SharedArrayBuffer === "undefined" || !isolated) {
      setState((prev) => ({
        ...prev,
        status: "error",
        crossOriginIsolated: isolated,
        error: {
          errorType: "IsolationError",
          lineNumber: null,
          friendlyMessage:
            "This browser tab is missing cross-origin isolation headers needed for safe Python execution.",
          rawError: "SharedArrayBuffer unavailable (crossOriginIsolated=false).",
        },
      }));
      return;
    }

    const interruptBuffer = new SharedArrayBuffer(4);
    const stdinBuffer = new SharedArrayBuffer(STDIN_BUFFER_BYTES);
    interruptViewRef.current = new Int32Array(interruptBuffer);
    stdinInt32Ref.current = new Int32Array(stdinBuffer);
    stdinBytesRef.current = new Uint8Array(stdinBuffer, 8);

    const worker = new Worker("/workers/pyodide-worker.js", { type: "module" });
    workerRef.current = worker;

    setState((prev) => ({
      ...prev,
      status: "loading",
      crossOriginIsolated: true,
    }));

    worker.onmessage = (event: MessageEvent<WorkerOutboundMessage>) => {
      const msg = event.data;
      if (!msg) return;

      if (msg.type === "ready") {
        setState((prev) => ({
          ...prev,
          status: "ready",
          pythonVersion: msg.pythonVersion,
        }));
        return;
      }

      if (msg.runId && activeRunIdRef.current && msg.runId !== activeRunIdRef.current) {
        return;
      }

      if (msg.type === "stdout") {
        setState((prev) => ({
          ...prev,
          stdout: prev.stdout + msg.text,
          truncated: prev.truncated || Boolean(msg.truncated),
        }));
        return;
      }

      if (msg.type === "input-request") {
        // Pause the 5-second CPU timer while waiting for the child to type input
        if (timeoutHandleRef.current) {
          clearTimeout(timeoutHandleRef.current);
          timeoutHandleRef.current = null;
          const elapsed = Date.now() - runStartRef.current;
          remainingMsRef.current = Math.max(250, remainingMsRef.current - elapsed);
        }
        setState((prev) => ({
          ...prev,
          status: "waiting-input",
          inputPrompt: msg.prompt || "Type your answer:",
        }));
        return;
      }

      if (msg.type === "turtle") {
        setState((prev) => ({
          ...prev,
          turtleCommands: msg.commands,
        }));
        return;
      }

      if (msg.type === "error") {
        clearTimers();
        const reason = stopReasonRef.current;
        const effectiveType =
          reason === "timeout" && msg.errorType === "KeyboardInterrupt"
            ? "TimeoutError"
            : msg.errorType;

        const parsed = parsePythonError(
          msg.rawError,
          effectiveType,
          msg.lineNumber,
        );

        activeRunIdRef.current = null;
        stopReasonRef.current = null;

        setState((prev) => ({
          ...prev,
          status: "ready",
          stdout: msg.stdout || prev.stdout,
          truncated: prev.truncated || msg.truncated,
          error: parsed,
          inputPrompt: null,
          timedOut: reason === "timeout",
          stopped: reason === "user",
        }));
        return;
      }

      if (msg.type === "result") {
        clearTimers();
        activeRunIdRef.current = null;
        stopReasonRef.current = null;

        setState((prev) => ({
          ...prev,
          status: "ready",
          stdout: msg.stdout,
          truncated: msg.truncated,
          inputPrompt: null,
          testResults:
            msg.mode === "check" ? (msg.testResults ?? []) : prev.testResults,
          allPassed: msg.mode === "check" ? Boolean(msg.allPassed) : false,
          methodFeedback:
            msg.mode === "check" ? (msg.methodFeedback ?? null) : null,
        }));
      }
    };

    worker.onerror = (err) => {
      clearTimers();
      setState((prev) => ({
        ...prev,
        status: "error",
        error: {
          errorType: "WorkerError",
          lineNumber: null,
          friendlyMessage:
            "Python hit a bump while starting. Reload or click Reset to try again.",
          rawError: err.message || "Unknown Web Worker error",
        },
      }));
    };

    worker.postMessage({
      type: "init",
      interruptBuffer,
      stdinBuffer,
    });
  }, [clearTimers]);

  useEffect(() => {
    spawnWorker();
    return () => {
      clearTimers();
      if (workerRef.current) {
        workerRef.current.terminate();
        workerRef.current = null;
      }
    };
  }, [spawnWorker, clearTimers]);

  const stop = useCallback(
    (reason: "user" | "timeout" = "user") => {
      if (!activeRunIdRef.current) return;
      stopReasonRef.current = reason;
      clearTimers();

      // Signal SIGINT to Pyodide
      if (interruptViewRef.current) {
        Atomics.store(interruptViewRef.current, 0, 2);
      }
      // Also wake up blocking input() if worker is waiting in Atomics.wait
      if (stdinInt32Ref.current) {
        Atomics.store(stdinInt32Ref.current, 0, 2);
        Atomics.notify(stdinInt32Ref.current, 0);
      }

      // Safety net: if worker does not return promptly, terminate and respawn cleanly
      const stoppingRunId = activeRunIdRef.current;
      hardKillHandleRef.current = setTimeout(() => {
        if (activeRunIdRef.current !== stoppingRunId) return;
        activeRunIdRef.current = null;
        stopReasonRef.current = null;
        const parsed = parsePythonError(
          reason === "timeout"
            ? "Execution stopped after 5 seconds."
            : "Execution stopped by user.",
          reason === "timeout" ? "TimeoutError" : "KeyboardInterrupt",
          null,
        );
        setState((prev) => ({
          ...prev,
          error: parsed,
          inputPrompt: null,
          timedOut: reason === "timeout",
          stopped: reason === "user",
        }));
        spawnWorker();
      }, HARD_TERMINATE_GRACE_MS);
    },
    [clearTimers, spawnWorker],
  );

  const armTimeout = useCallback(
    (ms: number) => {
      if (timeoutHandleRef.current) clearTimeout(timeoutHandleRef.current);
      runStartRef.current = Date.now();
      timeoutHandleRef.current = setTimeout(() => {
        stop("timeout");
      }, ms);
    },
    [stop],
  );

  const runCode = useCallback(
    (code: string) => {
      if (!workerRef.current || state.status === "loading") return;
      if (activeRunIdRef.current) {
        stop("user");
      }
      const runId = `run-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      activeRunIdRef.current = runId;
      stopReasonRef.current = null;
      remainingMsRef.current = EXECUTION_TIMEOUT_MS;

      setState((prev) => ({
        ...prev,
        status: "running",
        stdout: "",
        truncated: false,
        error: null,
        turtleCommands: [],
        inputPrompt: null,
        testResults: null,
        allPassed: false,
        methodFeedback: null,
        timedOut: false,
        stopped: false,
      }));

      armTimeout(EXECUTION_TIMEOUT_MS);
      workerRef.current.postMessage({ type: "run", runId, code });
    },
    [armTimeout, state.status, stop],
  );

  const checkCode = useCallback(
    (code: string, tests: ExerciseTestCase[], methodCheck?: MethodCheckRules) => {
      if (!workerRef.current || state.status === "loading") return;
      if (activeRunIdRef.current) {
        stop("user");
      }
      const runId = `chk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      activeRunIdRef.current = runId;
      stopReasonRef.current = null;
      remainingMsRef.current = EXECUTION_TIMEOUT_MS;

      setState((prev) => ({
        ...prev,
        status: "running",
        stdout: "",
        truncated: false,
        error: null,
        turtleCommands: [],
        inputPrompt: null,
        testResults: null,
        allPassed: false,
        methodFeedback: null,
        timedOut: false,
        stopped: false,
      }));

      armTimeout(EXECUTION_TIMEOUT_MS);
      workerRef.current.postMessage({
        type: "check",
        runId,
        code,
        tests,
        methodCheck,
      });
    },
    [armTimeout, state.status, stop],
  );

  const submitInput = useCallback(
    (value: string) => {
      if (!stdinInt32Ref.current || !stdinBytesRef.current) return;
      const encoded = new TextEncoder().encode(value);
      const maxLen = stdinBytesRef.current.length;
      const slice = encoded.subarray(0, maxLen);
      stdinBytesRef.current.set(slice);
      Atomics.store(stdinInt32Ref.current, 1, slice.length);
      Atomics.store(stdinInt32Ref.current, 0, 1);
      Atomics.notify(stdinInt32Ref.current, 0);

      setState((prev) => ({
        ...prev,
        status: "running",
        inputPrompt: null,
        stdout: prev.stdout + value + "\n",
      }));

      // Resume remaining CPU budget after input is provided
      armTimeout(remainingMsRef.current);
    },
    [armTimeout],
  );

  const clearOutput = useCallback(() => {
    setState((prev) => ({
      ...prev,
      stdout: "",
      truncated: false,
      error: null,
      turtleCommands: [],
      testResults: null,
      allPassed: false,
      timedOut: false,
      stopped: false,
    }));
  }, []);

  return {
    state,
    runCode,
    checkCode,
    stop: () => stop("user"),
    submitInput,
    clearOutput,
  };
}
