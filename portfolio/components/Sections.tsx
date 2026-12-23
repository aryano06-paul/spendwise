import { site } from "@/content/site";
import { Clock } from "./Clock";
import { ArrowDown, Chip, Graph, Wave } from "./Icons";

export function Hero() {
  const h = site.hero;
  return (
    <section data-section="hero" className="hero" aria-label="Introduction">
      <div className="stage">
        <i className="bracket tl fade" /><i className="bracket tr fade" /><i className="bracket bl fade" /><i className="bracket br fade" />
        <h1 className="display hero-type">
          <span className="sr-only">{h.label}</span>
          <span aria-hidden="true" className="hero-lines">
            <span className="mask fade-big"><span className="rise">SOFTWARE</span></span>
            <span className="mask fade-big">
              <span className="rise">
                <span className="hero-chunk"><span className="amp">&amp;</span>AI</span>{" "}
                <span className="hero-chunk">ENGINEER</span>
              </span>
            </span>
          </span>
        </h1>
        <div className="hero-row mono">
          <p className="fade" data-scramble>{h.training}</p>
          <p className="fade"><span data-scramble>{h.location}</span><br /><i className="dot" /><Clock /></p>
          <p className="fade hero-name">■ {h.name}</p>
          <p className="fade" data-scramble>{h.role}</p>
        </div>
      </div>
      <div className="hero-foot mono">
        <a href="#about" className="box fade" aria-label="Scroll to about"><ArrowDown /></a>
        <p className="fade max-w-[34ch]" data-scramble>{h.pitch}</p>
      </div>
    </section>
  );
}

export function About() {
  const { statements, asides } = site.about;
  return (
    <section id="about" data-section="about" className="about" aria-labelledby="about-h">
      <h2 id="about-h" className="sr-only">About</h2>
      <p className="statement display" data-lines="rise">{statements[0]}</p>
      <p className="mono fade aside-a" data-scramble>{asides[0]}</p>
      <p className="statement display" data-lines="rise">{statements[1]}</p>
      <p className="mono fade aside-b" data-scramble>{asides[1]}</p>
    </section>
  );
}

export function ResearchAndTools() {
  const { research, tools } = site;
  return (
    <div data-section="research" className="tail">
      <section aria-labelledby="research-h" className="research mono">
        <h2 id="research-h" className="fade" data-scramble>{research.title}</h2>
        <ul>
          {research.items.map((t) => (
            <li key={t} className="fade">{t}</li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="tools-h" className="tools mono">
        <h2 id="tools-h" className="fade" data-scramble>{tools.title}</h2>
        <p data-lines="fade">{tools.list}</p>
        <div className="coords fade">
          <p>{tools.coordinates}</p>
          <div className="flex gap-3" aria-hidden="true"><Chip /><Graph /><Wave /></div>
        </div>
      </section>
    </div>
  );
}
