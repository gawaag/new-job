"use client";

import { useEffect, useRef } from "react";
import { letterHtmlToPlain, sanitizeLetterHtml } from "@/lib/nouhayla-letters";

type EditorCommand =
  | "bold"
  | "italic"
  | "underline"
  | "insertUnorderedList"
  | "insertOrderedList"
  | "justifyLeft"
  | "justifyCenter"
  | "justifyRight"
  | "justifyFull"
  | "undo"
  | "redo";

const TOOLS: Array<{ command: EditorCommand; label: string }> = [
  { command: "undo", label: "Annuler" },
  { command: "redo", label: "Rétablir" },
  { command: "bold", label: "Gras" },
  { command: "italic", label: "Italique" },
  { command: "underline", label: "Souligné" },
  { command: "insertUnorderedList", label: "Puces" },
  { command: "insertOrderedList", label: "Numéros" },
  { command: "justifyLeft", label: "Gauche" },
  { command: "justifyCenter", label: "Centrer" },
  { command: "justifyRight", label: "Droite" },
  { command: "justifyFull", label: "Justifier" },
];

export function LetterWordEditor({
  html,
  onChange,
}: {
  html: string;
  onChange: (nextHtml: string, plain: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const lastHtml = useRef("");

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const clean = sanitizeLetterHtml(html || "<p><br></p>");
    if (clean === lastHtml.current) return;
    node.innerHTML = clean;
    lastHtml.current = clean;
  }, [html]);

  function publish() {
    const node = ref.current;
    if (!node) return;
    const clean = sanitizeLetterHtml(node.innerHTML);
    lastHtml.current = clean;
    onChange(clean, letterHtmlToPlain(clean));
  }

  function run(command: EditorCommand) {
    const node = ref.current;
    if (!node) return;
    node.focus();
    document.execCommand(command, false);
    publish();
  }

  return (
    <div className="letter-word">
      <div className="letter-word-toolbar" role="toolbar" aria-label="Mise en forme de la lettre">
        {TOOLS.map((tool) => (
          <button key={tool.command} className="btn secondary" type="button" onClick={() => run(tool.command)}>
            {tool.label}
          </button>
        ))}
      </div>
      <div
        ref={ref}
        className="letter-word-page"
        contentEditable
        role="textbox"
        aria-multiline="true"
        aria-label="Lettre de motivation"
        suppressContentEditableWarning
        onInput={publish}
        onBlur={publish}
      />
    </div>
  );
}
