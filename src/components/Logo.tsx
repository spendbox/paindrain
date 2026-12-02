export function LogoMark({ className = "logo-mark" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="10" fill="#13694f" />
      <path d="M6 17.5h5l2.5-6 4 11 2.6-7.5 1.4 2.5H26" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
