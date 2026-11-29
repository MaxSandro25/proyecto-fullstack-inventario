/** Logotipo propio de NEXUS: una "N" construida con nodos conectados. */
export function LogoMark({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      role="img"
      aria-label="NEXUS"
      className={className}
    >
      <rect width="40" height="40" rx="11" fill="#2563eb" />
      <path d="M12 29V11l16 18V11" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="29" r="2.8" fill="#fff" />
      <circle cx="12" cy="11" r="2.8" fill="#fff" />
      <circle cx="28" cy="29" r="2.8" fill="#fff" />
      <circle cx="28" cy="11" r="2.8" fill="#bfdbfe" />
    </svg>
  );
}

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`font-extrabold tracking-tight leading-none ${className}`}>
      NEXUS <span className="font-semibold text-blue-400">STORE</span>
    </span>
  );
}
