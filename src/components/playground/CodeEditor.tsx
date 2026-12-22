"use client";

import React, { useEffect, useRef } from "react";
import {
  EditorView,
  Decoration,
  type DecorationSet,
  drawSelection,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from "@codemirror/view";
import { EditorState, StateEffect, StateField } from "@codemirror/state";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import {
  HighlightStyle,
  bracketMatching,
  indentOnInput,
  syntaxHighlighting,
} from "@codemirror/language";
import { tags } from "@lezer/highlight";
import { python } from "@codemirror/lang-python";

const pyloDarkHighlightStyle = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.moduleKeyword], color: "#c4b5fd", fontWeight: "700" },
  { tag: [tags.string, tags.special(tags.string)], color: "#86efac" },
  { tag: [tags.number, tags.bool, tags.null], color: "#fdba74" },
  { tag: [tags.comment], color: "#94a3b8", fontStyle: "italic" },
  { tag: [tags.function(tags.variableName), tags.definition(tags.variableName)], color: "#7dd3fc" },
  { tag: [tags.variableName, tags.propertyName], color: "#f8fafc" },
  { tag: [tags.operator, tags.punctuation, tags.bracket], color: "#e2e8f0" },
  { tag: [tags.className, tags.typeName], color: "#fde047" },
]);

const setErrorLineEffect = StateEffect.define<number | null>();

const errorLineDecoration = Decoration.line({
  attributes: { class: "cm-pylo-error-line" },
});

const errorLineField = StateField.define<DecorationSet>({
  create() {
    return Decoration.none;
  },
  update(decorations, tr) {
    let next = decorations.map(tr.changes);
    for (const effect of tr.effects) {
      if (effect.is(setErrorLineEffect)) {
        const lineNum = effect.value;
        if (lineNum !== null && lineNum >= 1 && lineNum <= tr.state.doc.lines) {
          const line = tr.state.doc.line(lineNum);
          next = Decoration.set([errorLineDecoration.range(line.from)]);
        } else {
          next = Decoration.none;
        }
      }
    }
    return next;
  },
  provide: (f) => EditorView.decorations.from(f),
});

const pyloEditorTheme = EditorView.theme(
  {
    "&": {
      backgroundColor: "#141c2f",
      color: "#f8fafc",
      fontSize: "15px",
      minHeight: "220px",
    },
    ".cm-content": {
      fontFamily: "var(--font-mono)",
      padding: "14px 0",
      caretColor: "#2dd4bf",
    },
    ".cm-gutters": {
      backgroundColor: "#0e1525",
      color: "#94a3b8",
      borderRight: "1px solid #263352",
      paddingRight: "6px",
    },
    ".cm-activeLineGutter": {
      backgroundColor: "#1d2a44",
      color: "#f8fafc",
    },
    ".cm-activeLine": {
      backgroundColor: "rgba(45, 212, 191, 0.08)",
    },
    ".cm-pylo-error-line": {
      backgroundColor: "rgba(248, 113, 113, 0.25) !important",
      boxShadow: "inset 3px 0 0 #f87171",
    },
    ".cm-selectionBackground, ::selection": {
      backgroundColor: "rgba(45, 212, 191, 0.28) !important",
    },
    "&.cm-focused .cm-cursor": {
      borderLeftColor: "#2dd4bf",
      borderLeftWidth: "2px",
    },
  },
  { dark: true },
);

interface CodeEditorProps {
  value: string;
  onChange: (nextValue: string) => void;
  errorLine?: number | null;
  readOnly?: boolean;
  ariaLabel?: string;
  minHeight?: string;
}

export function CodeEditor({
  value,
  onChange,
  errorLine = null,
  readOnly = false,
  ariaLabel = "Python code editor",
  minHeight = "220px",
}: CodeEditorProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    if (!hostRef.current) return;

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        history(),
        drawSelection(),
        indentOnInput(),
        bracketMatching(),
        highlightActiveLine(),
        keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
        python(),
        syntaxHighlighting(pyloDarkHighlightStyle),
        errorLineField,
        pyloEditorTheme,
        EditorState.readOnly.of(readOnly),
        EditorView.contentAttributes.of({ "aria-label": ariaLabel }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
      ],
    });

    const view = new EditorView({
      state,
      parent: hostRef.current,
    });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readOnly, ariaLabel]);

  // Sync external value changes (e.g., reset starter code or load draft)
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  }, [value]);

  // Highlight error line dynamically
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: setErrorLineEffect.of(errorLine),
    });
  }, [errorLine]);

  return (
    <div
      ref={hostRef}
      style={{ minHeight }}
      className="w-full overflow-x-auto bg-[#141c2f]"
      data-testid="codemirror-editor"
    />
  );
}
