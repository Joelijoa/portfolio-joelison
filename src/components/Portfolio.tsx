"use client";

import SmoothScrollProvider from "@/components/SmoothScrollProvider";
import Nav from "@/components/ui/Nav";
import Hero from "@/components/sections/Hero";
import Experience from "@/components/sections/Experience";
import Skills from "@/components/sections/Skills";
import Projects from "@/components/sections/Projects";
import Education from "@/components/sections/Education";
import Contact from "@/components/sections/Contact";

export default function Portfolio() {
  return (
    <SmoothScrollProvider>
      <Nav />
      {/* Le rapport : une feuille posée sur le fond gris-bleu */}
      <div className="px-2 sm:px-4 md:px-8 pt-16 pb-10 md:pb-16">
        <main className="print-sheet max-w-[80rem] mx-auto bg-sheet border border-rule shadow-[0_24px_60px_-30px_rgba(21,35,60,0.35)] px-5 sm:px-8 md:px-12 xl:px-16">
          <Hero />
          <Experience />
          <Skills />
          <Projects />
          <Education />
          <Contact />
        </main>
      </div>
    </SmoothScrollProvider>
  );
}
