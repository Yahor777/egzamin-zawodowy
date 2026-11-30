import { createContext, useContext, useState } from "react";
import type { Help } from "./explain";
import "./help.css";

/** false inside exam simulations / checkpoints: no learner help next to terminals */
export const TermHelpOn = createContext(true);

/** Small learner help bar under a terminal: "Что не так?" → plain-Russian explanation of the last error. */
export function TermHelp({
  help,
  onUse,
}: {
  help: Help | null;
  onUse?: (cmd: string) => void;
}) {
  const on = useContext(TermHelpOn);
  const [open, setOpen] = useState(false);
  const [key, setKey] = useState<Help | null>(null);
  if (help !== key) {
    setKey(help);
    setOpen(false);
  }
  if (!help || !on) return null;
  return (
    <div className="th-bar" role="note">
      <button
        type="button"
        className="th-toggle"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="th-q">?</span>
        <span className="th-t">
          {open ? help.title : `Что не так? ${help.title}`}
        </span>
      </button>
      {open && (
        <div className="th-body">
          <p>{help.text}</p>
          {help.fix && (
            <p className="th-fix">
              Попробуй: <code>{help.fix}</code>
              {onUse && !help.fix.includes("<") && (
                <button
                  type="button"
                  className="th-use"
                  onClick={() => onUse(help.fix!)}
                >
                  Вставить
                </button>
              )}
            </p>
          )}
          {help.doc && (
            <a
              className="th-doc"
              href={`#/doc/${help.doc}`}
              target="_blank"
              rel="noopener"
            >
              Открыть инструкцию
            </a>
          )}
        </div>
      )}
    </div>
  );
}
