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

const pyloHighlightStyle = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.moduleKeyword], color: "var(--code-keyword)", fontWeight: "700" },
  { tag: [tags.string, tags.special(tags.string)], color: "var(--code-string)" },
  { tag: [tags.number, tags.bool, tags.null], color: "var(--code-number)" },
  { tag: [tags.comment], color: "var(--code-comment)", fontStyle: "italic" },
  { tag: [tags.function(tags.variableName), tags.definition(tags.variableName)], color: "var(--code-name)" },
  { tag: [tags.variableName, tags.propertyName], color: "var(--code-ink)" },
  { tag: [tags.operator, tags.punctuation, tags.bracket], color: "var(--code-ink)" },
  { tag: [tags.className, tags.typeName], color: "var(--code-name)" },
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
      backgroundColor: "var(--bg-surface)",
      color: "var(--code-ink)",
      fontSize: "19px",
    },
    ".cm-content": {
      fontFamily: "var(--font-mono)",
      padding: "14px 0",
      lineHeight: "1.65",
      caretColor: "var(--code-ink)",
    },
    ".cm-gutters": {
      backgroundColor: "var(--bg-surface)",
      color: "var(--code-gutter)",
      borderRight: "1px solid var(--border-subtle)",
      paddingRight: "6px",
    },
    ".cm-activeLineGutter": {
      backgroundColor: "var(--code-active)",
      color: "var(--code-ink)",
    },
    ".cm-activeLine": {
      backgroundColor: "color-mix(in srgb, var(--code-active) 60%, transparent)",
    },
    ".cm-pylo-error-line": {
      backgroundColor: "rgba(248, 113, 113, 0.25) !important",
      boxShadow: "inset 3px 0 0 #f87171",
    },
    ".cm-selectionBackground, ::selection": {
      backgroundColor: "rgba(45, 212, 191, 0.28) !important",
    },
    "&.cm-focused .cm-cursor": {
      borderLeftColor: "var(--code-ink)",
      borderLeftWidth: "2px",
    },
  },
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
        syntaxHighlighting(pyloHighlightStyle),
        errorLineField,
        pyloEditorTheme,
        EditorView.lineWrapping,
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
      className="w-full overflow-x-auto bg-surface"
      data-testid="codemirror-editor"
    />
  );
}
