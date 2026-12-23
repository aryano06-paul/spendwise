"use client";
import { useState } from "react";
import { site } from "@/content/site";
import { liquid } from "@/lib/store";

export function Work() {
  const [open, setOpen] = useState<string | null>(null);
  const { columns, projects, linkLabel } = site.work;
  const smear = (el: HTMLElement | null) => {
    liquid.row = el;
  };
  return (
    <section id="work" data-section="work" className="work" aria-labelledby="work-h">
      <div className="work-head mono">
        <h2 id="work-h" className="fade" data-scramble>{columns[0]}</h2>
        <p className="fade" aria-hidden="true">{columns[1]}</p>
        <p className="fade" aria-hidden="true">{columns[2]}</p>
        <i className="rule fade" />
      </div>
      <ul className="rows">
        {projects.map((p) => {
          const isOpen = open === p.id;
          return (
            <li
              key={p.id}
              className="row"
              data-open={isOpen}
              onPointerEnter={(e) => e.pointerType === "mouse" && smear(e.currentTarget)}
              onPointerLeave={(e) => e.pointerType === "mouse" && smear(null)}
              onFocus={(e) => smear(e.currentTarget)}
              onBlur={() => smear(null)}
            >
              <div className="row-line">
                <h3 className="row-h">
                  <button
                    type="button"
                    className="row-btn"
                    aria-expanded={isOpen}
                    aria-controls={`panel-${p.id}`}
                    onClick={() => setOpen(isOpen ? null : p.id)}
                  >
                    <span className="fade row-name">
                      <span className="display project-type">{p.name}</span>{" "}
                      <span className="mono row-suffix">{p.suffix}</span>
                    </span>{" "}
                    <span className="mono fade row-what">{p.what}</span>{" "}
                    <span className="mono fade row-with">{p.builtWith}</span>
                  </button>
                </h3>
                {p.href && (
                  <a className="mono row-link" href={p.href} target="_blank" rel="noopener" aria-label={`${linkLabel} for ${p.name}`}>
                    <span className="fade">{linkLabel}</span>
                  </a>
                )}
              </div>
              <div id={`panel-${p.id}`} className="panel">
                <div className="panel-in">
                  <p className="desc" data-lines="fade">{p.description}</p>
                </div>
              </div>
              <i className="rule fade" />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
