import { profile } from "@/lib/data";
import Block from "@/components/ui/Block";

/* Pastilles autocollantes posées sur le grand nom. */
const STICKERS = [
  { text: "ISO 27001", className: "left-[4%] bottom-[2%] -rotate-12 bg-accent text-paper" },
  { text: "DNSSI",     className: "right-[24%] top-[-14%] rotate-6 bg-paper text-ink" },
  { text: "Rabat",     className: "right-[6%] bottom-[0%] rotate-12 bg-accent text-paper" },
];

export default function Footer() {
  return (
    <Block tone="ink" prev="accent">
      <footer className="max-w-7xl mx-auto px-5 md:px-10 pt-20 md:pt-28 pb-10">
        <div className="relative">
          <p aria-hidden className="display text-center text-paper text-[clamp(4.5rem,21vw,19rem)] leading-[0.8] select-none">
            Joelison
          </p>
          {/* Desktop : pastilles posées sur les lettres */}
          {STICKERS.map((s) => (
            <span
              key={s.text}
              aria-hidden
              className={`sticker absolute hidden md:grid place-items-center w-32 h-32 display text-xl text-center ${s.className}`}
            >
              {s.text}
            </span>
          ))}
        </div>
        {/* Mobile : pastilles alignées sous le nom pour ne pas le masquer */}
        <div aria-hidden className="md:hidden mt-8 flex justify-center gap-4">
          {STICKERS.map((s) => (
            <span
              key={s.text}
              className={`sticker grid place-items-center w-20 h-20 display text-sm text-center ${s.className.split(" ").filter((c) => c.startsWith("bg-") || c.startsWith("text-") || c.includes("rotate")).join(" ")}`}
            >
              {s.text}
            </span>
          ))}
        </div>
        <div className="mt-16 flex flex-wrap justify-between gap-x-6 gap-y-2 text-sm text-paper/60">
          <span>&copy; 2026 {profile.name}</span>
          <span>{profile.headline}, {profile.location}</span>
        </div>
      </footer>
    </Block>
  );
}
