interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'h-7 w-7' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <rect width="32" height="32" rx="7" fill="#1E293B" />
      <rect x="6" y="7" width="20" height="5" rx="1.5" fill="#FFD200" />
      <rect x="6" y="14.5" width="12" height="4" rx="1.5" fill="#F8FAFC" />
      <rect x="6" y="21" width="16" height="4" rx="1.5" fill="#38BDF8" />
    </svg>
  );
}
