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
      <main>
        <Hero />
        <Experience />
        <Skills />
        <Projects />
        <Education />
        <Contact />
      </main>
    </SmoothScrollProvider>
  );
}
