"use client";

import SmoothScrollProvider from "@/components/SmoothScrollProvider";
import Nav from "@/components/ui/Nav";
import Hero from "@/components/sections/Hero";
import Statement from "@/components/sections/Statement";
import Projects from "@/components/sections/Projects";
import Skills from "@/components/sections/Skills";
import Experience from "@/components/sections/Experience";
import Education from "@/components/sections/Education";
import ContactPanel from "@/components/sections/Contact";
import Footer from "@/components/sections/Footer";

export default function Portfolio() {
  return (
    <SmoothScrollProvider>
      <Nav />
      <main>
        <Hero />
        <Statement />
        <Projects />
        <Skills />
        <Experience />
        <Education />
      </main>
      <Footer />
      <ContactPanel />
    </SmoothScrollProvider>
  );
}
