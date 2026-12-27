"use client";

import { motion, useReducedMotion } from "framer-motion";
import Block, { Container, Kicker } from "@/components/ui/Block";
import Pill from "@/components/ui/Pill";
import ValueBoard from "@/components/ui/ValueBoard";

const LINES = ["Je rends vos risques", "visibles,", "puis je les traite."];

/* Accroche sur aplat bordeaux : grande phrase qui se redresse au défilement, puis le tableau de valeur. */
export default function Statement() {
  const reduce = useReducedMotion();

  return (
    <Block id="apport" tone="accent" overlap className="shadow-[0_-30px_60px_-30px_rgba(14,23,38,0.35)]">
      <Container className="py-24 md:py-36">
        <Kicker tone="accent">Ce que je fais</Kicker>

        <h2 className="mt-8 display text-[clamp(2.4rem,6vw,5.5rem)]">
          {LINES.map((l, i) => (
            <motion.span
              key={l}
              className={`block ${i === 1 ? "md:pl-[12%]" : i === 2 ? "md:pl-[24%]" : ""}`}
              initial={reduce ? false : { opacity: 0, x: -40, skewX: -14 }}
              whileInView={{ opacity: 1, x: 0, skewX: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ delay: i * 0.12, duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
            >
              {l}
            </motion.span>
          ))}
        </h2>

        <div className="mt-16 md:mt-24 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,32rem)] gap-x-16 gap-y-12 items-start">
          <div className="max-w-md">
            <p className="text-xl leading-snug text-paper/90">
              Consultante GRC, j&apos;accompagne les organisations de l&apos;analyse de risques à la
              mise en conformité, avec un socle technique acquis en SOC, en architecture Zero Trust
              et en développement.
            </p>
            <div className="mt-8">
              <Pill href="#experience" variant="light">Mon parcours</Pill>
            </div>
          </div>
          <ValueBoard />
        </div>
      </Container>
    </Block>
  );
}
