"use client";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { quantize } from "@/lib/store";

type Line = { you?: boolean; text: string; href?: string };

function answer(cmd: string, hasResume: boolean): Line[] {
  const { links, terminal, about, work, tools } = site;
  switch (cmd) {
    case "help":
      return [{ text: terminal.commands.join("  ") }];
    case "about":
      return about.statements.map((text) => ({ text }));
    case "work":
      return work.projects.map((p) => ({ text: `${p.name} ${p.suffix} ${p.what}`, href: p.href }));
    case "skills":
      return [{ text: tools.list }];
    case "contact":
      return [
        { text: links.email, href: `mailto:${links.email}` },
        { text: site.frame.github, href: links.github },
        { text: site.frame.linkedin, href: links.linkedin },
      ];
    case "resume":
      return [hasResume ? { text: site.footer.resume, href: links.resume } : { text: terminal.noResume }];
    case "quantize":
      return [{ text: quantize.toggle() ? site.quantize.on : site.quantize.off }];
    default:
      return [{ text: terminal.unknown }];
  }
}

export function Terminal({ open, onClose, hasResume }: { open: boolean; onClose: () => void; hasResume: boolean }) {
  const [lines, setLines] = useState<Line[]>([{ text: 'TRY "HELP".' }]);
  const [value, setValue] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) input.current?.focus({ preventScroll: true });
  }, [open]);
  useEffect(() => {
    log.current?.scrollTo(0, log.current.scrollHeight);
  }, [lines]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = value.trim().toLowerCase();
    setValue("");
    if (!cmd) return;
    if (cmd === "clear") return setLines([]);
    const out = answer(cmd, hasResume);
    setLines((l) => [...l, { you: true, text: cmd }, ...out]);
  };

  return (
    <div
      id="terminal"
      role="dialog"
      aria-label="Terminal"
      className="terminal mono"
      hidden={!open}
      data-no-hold
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          onClose();
        }
      }}
    >
      <div ref={log} className="terminal-log" role="log" tabIndex={0} aria-label="Terminal output" data-lenis-prevent>
        {lines.map((l, i) => (
          <p key={i}>
            {l.you && "> "}
            {l.href ? (
              <a href={l.href} {...(l.href.startsWith("http") && { target: "_blank", rel: "noopener" })}>{l.text}</a>
            ) : (
              l.text
            )}
          </p>
        ))}
      </div>
      <form onSubmit={submit}>
        <span aria-hidden="true">&gt;</span>
        <input
          ref={input}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-label="Terminal command"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
        />
      </form>
    </div>
  );
}
