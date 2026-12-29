/** The grant tank, reduced to a mark. */
export function Logo() {
  return (
    <span className="flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight">
      <svg aria-hidden viewBox="0 0 20 24" className="h-7 w-6">
        <path d="M7 1h6v3H7z" className="fill-brand" />
        <path d="M3 5h14a1.5 1.5 0 0 1 1.5 1.5v15H1.5v-15A1.5 1.5 0 0 1 3 5z" className="fill-none stroke-brand" strokeWidth="2.4" />
        <path d="M3 13c2.3-1.4 4.6-1.4 7 0s4.7 1.4 7 0v7.3H3z" className="fill-water" />
      </svg>
      ReliefLink
    </span>
  );
}
