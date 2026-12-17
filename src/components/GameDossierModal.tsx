import { useEffect, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import type { GameEntry } from '../data/games';

interface GameDossierModalProps {
  game: GameEntry | null;
  onClose: () => void;
  onAskAboutGame: (game: GameEntry) => void;
}

export function GameDossierModal({ game, onClose, onAskAboutGame }: GameDossierModalProps) {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [game?.id]);

  useEffect(() => {
    if (!game) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [game, onClose]);

  if (!game) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#191816]/45 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-[var(--ink)] bg-[var(--surface)] p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--rule)] pb-4">
          <div>
            <p className="text-xs text-[var(--ink-muted)]">
              <span>{game.genre}</span>
              <span aria-hidden="true"> · </span>
              <span className="font-mono-tabular">{game.year}</span>
              <span aria-hidden="true"> · </span>
              <span>{game.developer}</span>
            </p>
            <h2 id="dossier-title" className="font-display mt-1 text-2xl font-semibold text-[var(--ink)] sm:text-3xl">
              {game.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dossier"
            className="flex h-10 w-10 items-center justify-center border border-[var(--rule)] text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--stone)] shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {game.plateImage && !imageFailed ? (
          <figure className="mt-6">
            <div className="overflow-hidden border border-[var(--rule)] bg-[var(--stone)]">
              <img
                src={game.plateImage}
                alt={`Editorial plate for ${game.title}`}
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            {game.plateCaption && (
              <figcaption className="mt-2 font-display text-xs italic text-[var(--ink-muted)]">
                {game.plateCaption}
              </figcaption>
            )}
          </figure>
        ) : null}

        <p className="mt-5 text-base leading-relaxed text-[var(--ink)]">
          {game.deck}
        </p>

        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-[var(--rule)] py-4 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-xs text-[var(--ink-muted)]">Platforms</dt>
            <dd className="mt-1 font-medium text-[var(--ink)]">{game.platforms}</dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--ink-muted)]">Median playthrough</dt>
            <dd className="mt-1 font-mono-tabular font-medium text-[var(--ink)]">{game.medianHours}</dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--ink-muted)]">Critic reception</dt>
            <dd className="mt-1 font-medium text-[var(--pine)]">{game.criticConsensus}</dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--ink-muted)]">Player consensus</dt>
            <dd className="mt-1 font-mono-tabular font-medium text-[var(--ink)]">{game.playerConsensus}</dd>
          </div>
        </dl>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <h3 className="font-display text-base font-semibold text-[var(--ink)]">What holds up</h3>
            <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-[var(--ink)]">
              {game.whatWorks.map((point, idx) => (
                <li key={idx} className="relative pl-4 before:absolute before:left-0 before:top-[0.65em] before:h-1 before:w-1 before:rounded-full before:bg-[var(--pine)]">
                  {point}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-[var(--ink)]">Common caveats</h3>
            <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-[var(--ink)]">
              {game.commonCaveats.map((point, idx) => (
                <li key={idx} className="relative pl-4 before:absolute before:left-0 before:top-[0.65em] before:h-1 before:w-1 before:rounded-full before:bg-[var(--accent)]">
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--rule)] pt-5">
          <p className="text-xs text-[var(--ink-muted)]">
            Have a specific question about pacing, controls, or updates?
          </p>
          <button
            type="button"
            onClick={() => onAskAboutGame(game)}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-sm bg-[var(--accent)] px-4 py-2 text-sm font-medium text-[#FCFBF8] transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <span>Ask about {game.title}</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </div>
  );
}
