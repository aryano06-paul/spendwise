import { existsSync } from "node:fs";
import path from "node:path";
import { About, Hero, ResearchAndTools } from "@/components/Sections";
import { Footer } from "@/components/Footer";
import { Frame } from "@/components/Frame";
import { Liquid } from "@/components/Liquid";
import { Loader } from "@/components/Loader";
import { Motion } from "@/components/Motion";
import { Work } from "@/components/Work";

export const dynamic = "force-static";

export default function Page() {
  // Runs at build time: the link only exists if the file does.
  const hasResume = existsSync(path.join(process.cwd(), "public", "Aryan-Paul-Resume.pdf"));
  return (
    <>
      <a href="#about" className="skip mono">Skip to content</a>
      <Loader />
      <div className="room" aria-hidden="true" />
      <Liquid />
      <Frame hasResume={hasResume} />
      <main id="top">
        <Hero />
        <About />
        <Work />
        <ResearchAndTools />
      </main>
      <Footer hasResume={hasResume} />
      <Motion />
    </>
  );
}
