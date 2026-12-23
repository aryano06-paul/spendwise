"use client";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { Clock } from "./Clock";
import { ArrowUp } from "./Icons";

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const t = document.createElement("textarea");
    t.value = text;
    t.style.cssText = "position:fixed;opacity:0";
    document.body.append(t);
    t.select();
    const ok = document.execCommand("copy");
    t.remove();
    return ok;
  }
}

export function Footer({ hasResume }: { hasResume: boolean }) {
  const f = site.footer;
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const onCopy = async () => {
    if (!(await copy(site.links.email))) {
      location.href = `mailto:${site.links.email}`;
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };

  return (
    <footer id="footer" data-section="footer" className="footer">
      <div className="footer-mid">
        <p className="mono" data-scramble>{f.thanks}</p>
        <h2 className="display hero-type">
          <span className="sr-only">{f.headline}</span>
          <span aria-hidden="true" className="hero-lines">
            <span className="mask"><span className="rise">LET&apos;S BUILD</span></span>
            <span className="mask"><span className="rise"><span className="script-s">S</span>OMETHING</span></span>
          </span>
        </h2>
      </div>
      <div className="footer-row mono">
        <div className="flex items-center gap-3">
          <a href="#top" className="box" aria-label="Back to top"><ArrowUp /></a>
          <p className="max-w-[24ch]">{f.looking}</p>
        </div>
        <button type="button" className="target email" onClick={onCopy} aria-label={`Copy email address ${site.links.email}`}>
          {copied ? f.copied : `{ ${site.links.email.toUpperCase()} }`}
        </button>
        <span className="sr-only" role="status">{copied ? "Email address copied" : ""}</span>
        {hasResume && <a className="target" href={site.links.resume} download>{f.resume}</a>}
        <p className="target"><Clock year /></p>
      </div>
    </footer>
  );
}
