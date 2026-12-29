"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform } from "framer-motion";
import { experiences } from "@/lib/data";
import type { Experience as Mission } from "@/lib/data";
import { onFocusItem } from "@/lib/focus";
import { jumpTo, useSettleOnJump } from "@/lib/jump";
import Block, { Container, Kicker } from "@/components/ui/Block";
import Drawer, { DrawerPager, drawerItem } from "@/components/ui/Drawer";
import Pill from "@/components/ui/Pill";
import DotCube from "@/components/ui/DotCube";
import { cubicInOut } from "@/lib/ease";
import { PIN, useCalm } from "@/lib/useMedia";

/* Ordre chronologique : le cube est mélangé au premier stage et résolu au poste actuel. */
const MISSIONS = [...experiences].reverse();
const N = MISSIONS.length;
const pad = (n: number) => String(n).padStart(2, "0");
const yearOf = (m: Mission) => m.period.match(/\d{4}/)?.[0] ?? "";

/* Fiche d'une mission, posée à côté du cube. */
function MissionSheet({ mission: m, index }: { mission: Mission; index: number }) {
  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-3 text-sm">
        <span className="rounded-full bg-accent text-paper px-3 py-1 font-semibold tabular">{pad(index + 1)} · {m.phase}</span>
        <span className="text-muted">{m.period}</span>
        {m.current && <span className="rounded-full bg-ink text-paper px-3 py-1 font-semibold">En poste</span>}
      </div>
      <h3 className="mt-5 display text-[2rem]">{m.role}</h3>
      <p className="mt-2.5 text-muted">{m.company}, {m.location} · {m.contract}</p>
      <p className="mt-4 leading-snug">{m.summary}</p>
      <ul className="mt-3.5 space-y-1.5">
        {m.details.slice(0, 4).map((d) => (
          <li key={d} className="relative pl-5 leading-snug text-[0.95rem]">
            <span aria-hidden className="absolute left-0 top-[0.42em] w-2 h-2 rounded-full bg-accent" />
            {d}
          </li>
        ))}
      </ul>
      {m.note && <p className="mt-4 rounded-2xl bg-surface px-4 py-3 leading-snug font-medium">{m.note}</p>}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {m.stack.slice(0, 7).map((s) => (
          <span key={s} className="rounded-full border border-line px-2.5 py-0.5 text-xs text-muted">{s}</span>
        ))}
      </div>
    </div>
  );
}

const TURN = 0.55; // part du défilement d'une mission consacrée à la rotation

/* Étape du cube pour une progression p (0 → N-1), avec un palier de lecture entre deux mouvements. */
function stageAt(p: number) {
  const t = Math.max(0, p);
  const k = Math.floor(t);
  return Math.min(N - 1, k + cubicInOut(Math.min(1, (t - k) / TURN)));
}

/* Frise sous le cube : une case par mission, cliquable. */
function Timeline({ active, onPick }: { active: number; onPick: (i: number) => void }) {
  return (
    <ol className="grid gap-2" style={{ gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))` }}>
      {MISSIONS.map((m, i) => {
        const state = i === active ? "active" : i < active ? "past" : "future";
        return (
          <li key={m.id}>
            <button onClick={() => onPick(i)} aria-current={i === active} className="group w-full text-left">
              <span
                className={`block h-1.5 rounded-full transition-colors duration-300 ${
                  state === "active" ? "bg-accent" : state === "past" ? "bg-ink" : "bg-line group-hover:bg-muted"
                }`}
              />
              <span className={`mt-2 block text-sm font-semibold transition-colors ${state === "active" ? "text-ink" : "text-muted"}`}>
                {m.phase}
              </span>
              <span className="block text-xs text-muted tabular">{yearOf(m)}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/* Fiche ouverte depuis une carte de risque ou l'expertise, sans quitter l'endroit de la page où l'on se trouve. */
function MissionDrawer({ index, onClose, onNavigate, onShow }: {
  index: number;
  onClose: () => void;
  onNavigate: (i: number) => void;
  /** Aller voir la mission dans la section Parcours. */
  onShow: () => void;
}) {
  const m = MISSIONS[index];
  const around = (d: number) => (index + d + N) % N;
  const calm = useCalm();
  // Le cube fait le dernier mouvement qui mène à cette mission
  const stage = useMotionValue(Math.max(0, index - 1));
  useEffect(() => {
    if (calm) { stage.set(index); return; }
    const run = animate(stage, index, { duration: 1.1, delay: 0.25, ease: [0.4, 0, 0.2, 1] });
    return () => run.stop();
  }, [index, calm, stage]);

  return (
    <Drawer
      label={m.role}
      bar={<>Mission <span className="tabular">{index + 1}</span><span className="text-muted tabular"> / {N}</span></>}
      onClose={onClose}
      onArrow={(d) => onNavigate(around(d))}
      header={
        <motion.div variants={drawerItem} className="bg-surface py-5">
          <div className="mx-auto h-44 md:h-56 short:h-40 aspect-square">
            <DotCube stage={stage} still={calm} className="w-full h-full" />
          </div>
        </motion.div>
      }
      footer={
        <DrawerPager
          label="Autres missions"
          kind="Mission suivante"
          previous={MISSIONS[around(-1)].role}
          next={MISSIONS[around(1)].role}
          onMove={(d) => onNavigate(around(d))}
        />
      }
      resetKey={m.id}
    >
      <motion.p variants={drawerItem} className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
        <span className="rounded-full bg-accent text-paper px-3 py-1 font-semibold">{m.phase}</span>
        <span className="text-muted">{m.period}</span>
        {m.current && <span className="rounded-full bg-ink text-paper px-3 py-1 font-semibold">En poste</span>}
      </motion.p>
      <motion.h3 variants={drawerItem} className="mt-4 display text-[1.7rem] md:text-4xl leading-[0.98] text-balance">{m.role}</motion.h3>
      <motion.p variants={drawerItem} className="mt-3 text-muted">{m.company}, {m.location} · {m.contract}</motion.p>
      <motion.p variants={drawerItem} className="mt-5 text-base md:text-lg leading-relaxed text-ink/85">{m.summary}</motion.p>
      {m.note && <motion.p variants={drawerItem} className="mt-5 rounded-2xl bg-surface px-5 py-4 leading-snug font-medium">{m.note}</motion.p>}

      <motion.div variants={drawerItem} className="mt-6 flex flex-wrap gap-1.5" aria-label="Outils et référentiels">
        {m.stack.map((s) => (
          <span key={s} className="rounded-full bg-surface px-3 py-1 text-sm font-medium">{s}</span>
        ))}
      </motion.div>

      <motion.h4 variants={drawerItem} className="mt-10 display text-xl">Ce que j&apos;ai fait</motion.h4>
      <ol className="mt-4 border-t border-line">
        {m.details.map((d, i) => (
          <motion.li key={d} variants={drawerItem} className="grid grid-cols-[2.75rem_1fr] border-b border-line py-4">
            <span className="display text-xl leading-tight text-accent tabular">{pad(i + 1)}</span>
            <span className="leading-snug">{d}</span>
          </motion.li>
        ))}
      </ol>

      <motion.div variants={drawerItem} className="mt-10 rounded-[1.5rem] bg-accent text-paper p-6 flex flex-wrap items-center justify-between gap-4">
        <p className="display text-xl">Tout mon parcours</p>
        <Pill variant="light" onClick={onShow}>Y aller</Pill>
      </motion.div>
    </Drawer>
  );
}

/* ── Section ──────────────────────────────────────────────── */
const RANGE: [number, number] = [0.05, 0.9];

/* Mobile : les missions s'empilent les unes sur les autres en défilant (cartes collantes),
   sous le cube qui se résout pendant qu'on descend. */
const STACK_TOP  = 88; // sous le menu
const STACK_STEP = 12; // haut de chaque carte précédente laissé visible

/* Défilement auquel une carte vient se coller. Sa position à l'écran ne suffit pas : une carte collante se déplace. */
function cardTop(id: string) {
  const card = document.getElementById(id);
  const pile = card?.parentElement;
  if (!card || !pile) return window.scrollY;
  let y = pile.getBoundingClientRect().top + window.scrollY;
  for (const el of Array.from(pile.children) as HTMLElement[]) {
    const css = getComputedStyle(el);
    y += parseFloat(css.marginTop);
    if (el === card) return y - parseFloat(css.top);
    y += el.offsetHeight + parseFloat(css.marginBottom);
  }
  return y;
}

/* La pile : toutes les cartes prennent la hauteur de la plus grande, pour qu'aucune ne dépasse derrière. */
function MobileStack() {
  const ref = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);
  const [top, setTop] = useState(STACK_TOP);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const bodies = Array.from(el.querySelectorAll<HTMLElement>("[data-mission-body]"));
    const measure = () => {
      const tallest = Math.ceil(Math.max(...bodies.map((b) => b.offsetHeight)));
      if (!tallest) return; // version ordinateur affichée
      setHeight(tallest);
      // Pile plus haute que l'écran : elle colle plus haut, pour qu'on puisse lire la fin des cartes.
      // clientHeight ne varie pas quand la barre d'adresse du téléphone se replie.
      const screen = document.documentElement.clientHeight;
      setTop(Math.min(STACK_TOP, screen - tallest - (N - 1) * STACK_STEP - 16));
    };
    measure();
    const ro = new ResizeObserver(measure);
    bodies.forEach((b) => ro.observe(b));
    window.addEventListener("resize", measure);
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
  }, []);

  return (
    <div ref={ref} className="mt-10 flex flex-col">
      {[...MISSIONS].reverse().map((m, k) => (
        <MobileMission key={m.id} mission={m} order={k} top={top + k * STACK_STEP} height={height} />
      ))}
    </div>
  );
}

function MobileMission({ mission: m, order, top, height }: { mission: Mission; order: number; top: number; height: number }) {
  const reduce = useCalm();
  const i = MISSIONS.indexOf(m);
  return (
    <motion.article
      id={`mission-${m.id}`}
      // La marge basse compense le décalage de chaque carte : à la fin, toute la pile se décolle au même moment.
      style={{
        top,
        height: height || undefined,
        marginTop: order === 0 ? 0 : 24,
        marginBottom: (N - 1 - order) * STACK_STEP,
        transformPerspective: 900,
      }}
      initial={reduce ? false : { rotateX: -24, y: 40, opacity: 0 }}
      whileInView={{ rotateX: 0, y: 0, opacity: 1 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
      className="sticky shrink-0 origin-bottom overflow-hidden rounded-[1.75rem] border border-paper/20 bg-ink text-paper shadow-[0_-20px_40px_-25px_rgba(14,23,38,0.55)]"
    >
      <div data-mission-body className="relative p-7">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="rounded-full bg-paper/10 text-[#F58BA8] px-3 py-1 font-semibold tabular">{pad(i + 1)} · {m.phase}</span>
          <span className="text-paper/65">{m.period}</span>
          {m.current && <span className="rounded-full bg-paper text-accent px-3 py-1 font-semibold">En poste</span>}
        </div>
        <h3 className="mt-5 display text-2xl">{m.role}</h3>
        <p className="mt-2 text-paper/65">{m.company}, {m.location}</p>
        <p className="mt-4 leading-snug text-paper/90">{m.summary}</p>
        {m.note && <p className="mt-4 rounded-2xl bg-paper/10 p-4 font-medium">{m.note}</p>}
        <div className="mt-5 flex flex-wrap gap-1.5">
          {m.stack.slice(0, 6).map((s) => (
            <span key={s} className="rounded-full border border-paper/25 px-2.5 py-0.5 text-xs text-paper/80">{s}</span>
          ))}
        </div>
      </div>
    </motion.article>
  );
}

export default function Experience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });
  const progress = useTransform(scrollYProgress, RANGE, [0, N - 1]);
  // Un ressort garde la rotation fluide, même avec une molette crantée.
  const target = useTransform(progress, stageAt);
  const stage = useSpring(target, { stiffness: 90, damping: 22, mass: 0.6 });
  useSettleOnJump(stage, target);
  useMotionValueEvent(target, "change", (v) => setActive(Math.round(v)));
  const calm = useCalm();

  // Téléphone et tablette : le cube se résout pendant qu'il traverse l'écran.
  const touchCube = useRef<HTMLDivElement>(null);
  const { scrollYProgress: crossed } = useScroll({ target: touchCube, offset: ["start 0.8", "end 0.3"] });
  const touchStage = useTransform(crossed, [0, 1], [0, N - 1]);

  const missionTop = (i: number) => {
    const el = containerRef.current;
    if (!el) return window.scrollY;
    const top   = el.getBoundingClientRect().top + window.scrollY;
    const range = el.offsetHeight - window.innerHeight;
    // Milieu du palier de lecture : la mission i est posée entre i - 1 + TURN et i.
    const f     = RANGE[0] + (Math.max(0, i - (1 - TURN) / 2) / (N - 1)) * (RANGE[1] - RANGE[0]);
    return top + Math.min(RANGE[1], f) * range;
  };
  // Dans la section, on défile pour voir le cube tourner.
  const scrollToMission = (i: number) => window.scrollTo({ top: missionTop(i), behavior: "smooth" });

  // Lien depuis une carte de risque ou l'expertise : la fiche s'ouvre par-dessus, la page ne bouge pas.
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => onFocusItem((id) => {
    const i = MISSIONS.findIndex((m) => m.id === id);
    if (i >= 0) setOpen(i);
  }), []);
  const showInPage = (i: number) => {
    setOpen(null);
    // Une fois le panneau refermé, pour que la page puisse de nouveau défiler
    setTimeout(() => jumpTo(() => (window.matchMedia(PIN).matches ? missionTop(i) : cardTop(`mission-${MISSIONS[i].id}`))), 350);
  };

  const title = (
    <>
      <Kicker>Parcours</Kicker>
      <h2 className="mt-4 display text-[clamp(2rem,3.6vw,3.25rem)] pin:text-[3rem]">Du code à<br />la conformité.</h2>
      <p className="mt-3 text-muted max-w-xs leading-snug">{N} missions, et un cube qui se met en ordre à chaque étape.</p>
    </>
  );

  return (
    <Block id="experience" tone="paper" prev="ink">
      {/* Ordinateur : le défilement tourne le cube et change de mission */}
      <div ref={containerRef} style={{ height: `${N * 60 + 60}vh` }} className="relative hidden pin:block">
        <div className="sticky top-0 h-screen overflow-hidden pt-[5.5rem] pb-5">
          <Container className="h-full flex flex-col">
            <div className="flex-1 min-h-0 grid grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] gap-12">
              <div className="flex flex-col min-h-0">
                {title}
                <div className="relative flex-1 min-h-0">
                  <div aria-hidden className="absolute inset-x-[18%] bottom-[2%] h-8 rounded-[50%] bg-ink/25 blur-2xl" />
                  <DotCube stage={calm ? target : stage} still={calm} className="absolute inset-0 w-full h-full" />
                </div>
              </div>
              <div className="min-h-0 pt-7">
                {/* Pas de transition de sortie : en passant vite plusieurs missions, une ancienne fiche restait affichée */}
                  <motion.div
                    key={active}
                    initial={{ opacity: 0, y: calm ? 0 : 28 }}
                    animate={{ opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.2, 0.8, 0.2, 1] } }}
                  >
                    <MissionSheet mission={MISSIONS[active]} index={active} />
                  </motion.div>
              </div>
            </div>
            <div className="mt-4">
              <Timeline active={active} onPick={scrollToMission} />
            </div>
          </Container>
        </div>
      </div>

      {/* Téléphone et tablette : le cube, puis les missions empilées */}
      <div className="pin:hidden relative overflow-clip">
        <Container className="py-24">
          <div className="sm:flex sm:items-center sm:justify-between">
            <div>{title}</div>
            <div ref={touchCube} className="mt-6 sm:mt-0 mx-auto sm:mx-0 w-64 sm:w-80 aspect-square shrink-0">
              <DotCube stage={touchStage} still={calm} className="w-full h-full" />
            </div>
          </div>
          <MobileStack />
        </Container>
      </div>

      <AnimatePresence>
        {open !== null && (
          <MissionDrawer index={open} onClose={() => setOpen(null)} onNavigate={setOpen} onShow={() => showInPage(open)} />
        )}
      </AnimatePresence>
    </Block>
  );
}
