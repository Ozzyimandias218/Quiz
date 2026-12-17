interface HeaderProps {
  onFocusAsk: () => void;
  savedCount: number;
}

export function Header({ onFocusAsk, savedCount }: HeaderProps) {
  return (
    <header className="border-b border-[var(--rule)] bg-[var(--paper)]">
      <div className="mx-auto flex max-w-[1220px] items-center justify-between gap-8 px-5 py-4 sm:px-8">
        <a
          href="#top"
          className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
        >
          Fieldnotes
        </a>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--ink-muted)]">
          <a
            href="#ask"
            className="py-1 transition-colors hover:text-[var(--ink)] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Ask
          </a>
          <a
            href="#index"
            className="py-1 transition-colors hover:text-[var(--ink)] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Index
          </a>
          <a
            href="#saved"
            className="py-1 transition-colors hover:text-[var(--ink)] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Saved notes{savedCount > 0 ? ` (${savedCount})` : ''}
          </a>
          <a
            href="#method"
            className="py-1 transition-colors hover:text-[var(--ink)] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Method
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onFocusAsk}
            className="min-h-[40px] rounded-sm bg-[var(--ink)] px-4 py-2 text-xs font-medium tracking-wide text-[var(--paper)] transition-colors duration-150 hover:bg-[var(--accent)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            Ask about a game
          </button>
        </div>
      </div>
    </header>
  );
}
