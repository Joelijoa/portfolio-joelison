/* Logo « Maillon » : deux arcs imbriqués, bordeaux et blanc, sur fond bleu nuit. */
export default function Logo({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" className={className} role="img" aria-label="Maillon, logo de Joanna Joelison">
      <rect width="512" height="512" rx="120" fill="#0E1726" />
      <path fill="#9D1F45" d="M184 302V210A117 117 0 0 1 418 210V256H364V210A63 63 0 0 0 238 210V302A27 27 0 0 1 184 302Z" />
      <path fill="#FFFFFF" d="M328 210V302A117 117 0 0 1 94 302V256H148V302A63 63 0 0 0 274 302V210A27 27 0 0 1 328 210Z" />
    </svg>
  );
}
