export default function IndiaFlag({ className = "h-3.5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 9 6" aria-hidden="true" focusable="false">
      <rect width="9" height="6" fill="#fff" />
      <rect width="9" height="2" fill="#ff9933" />
      <rect y="4" width="9" height="2" fill="#138808" />
      <circle cx="4.5" cy="3" r="0.85" fill="none" stroke="#000080" strokeWidth="0.28" />
      <circle cx="4.5" cy="3" r="0.18" fill="#000080" />
    </svg>
  );
}
