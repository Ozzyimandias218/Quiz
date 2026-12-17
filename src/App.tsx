import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, ArrowUpRight, Bookmark, Check, Search, Trash2 } from 'lucide-react';
import { AnswerBody } from './components/AnswerBody';
import { GameDossierModal } from './components/GameDossierModal';
import { Header } from './components/Header';
import { GAME_ARCHIVE, type GameEntry, type GameGenre } from './data/games';

interface ReviewSource {
  url: string;
  title: string;
}

interface ReviewAnswer {
  id: string;
  gameTitle: string;
  question: string;
  answer: string;
  sources: ReviewSource[];
  queriedAt: string;
}

const STORAGE_KEY = 'fieldnotes_saved_notes_v1';

const GENRE_FILTERS: Array<'All' | GameGenre> = [
  'All',
  'Puzzle',
  'RPG',
  'Action',
  'Strategy',
  'Narrative',
];

const STARTER_PROMPTS = [
  {
    gameTitle: 'Elden Ring: Shadow of the Erdtree',
    question: 'Did patches fix the launch difficulty complaints for solo players?',
  },
  {
    gameTitle: 'Balatro',
    question: 'How does Balatro play on mobile and Steam Deck compared to PC?',
  },
  {
    gameTitle: 'Disco Elysium: The Final Cut',
    question: 'Does Disco Elysium feel slow if I usually prefer combat?',
  },
  {
    gameTitle: '',
    question: 'Compare Hollow Knight and Nine Sols for exploration and boss difficulty',
  },
];

function formatDateLabel(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(isoDate));
  } catch {
    return '';
  }
}

export default function App() {
  const [gameTitleInput, setGameTitleInput] = useState('');
  const [questionInput, setQuestionInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [currentResult, setCurrentResult] = useState<ReviewAnswer | null>(null);

  const [selectedGenre, setSelectedGenre] = useState<'All' | GameGenre>('All');
  const [archiveSearch, setArchiveSearch] = useState('');
  const [activeDossier, setActiveDossier] = useState<GameEntry | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const [savedNotes, setSavedNotes] = useState<ReviewAnswer[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [expandedSavedId, setExpandedSavedId] = useState<string | null>(null);

  const askSectionRef = useRef<HTMLElement | null>(null);
  const questionInputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedNotes));
    } catch {
      // Ignore storage quota errors in restricted browsing contexts.
    }
  }, [savedNotes]);

  const leadGame = useMemo(
    () => GAME_ARCHIVE.find((g) => g.featuredTier === 'lead') ?? GAME_ARCHIVE[0],
    []
  );

  const secondaryFeatured = useMemo(
    () => GAME_ARCHIVE.filter((g) => g.featuredTier === 'secondary'),
    []
  );

  const filteredArchive = useMemo(() => {
    const query = archiveSearch.trim().toLowerCase();
    return GAME_ARCHIVE.filter((game) => {
      const matchesGenre = selectedGenre === 'All' || game.genre === selectedGenre;
      if (!matchesGenre) return false;
      if (!query) return true;
      return (
        game.title.toLowerCase().includes(query) ||
        game.developer.toLowerCase().includes(query) ||
        game.platforms.toLowerCase().includes(query) ||
        game.deck.toLowerCase().includes(query)
      );
    });
  }, [archiveSearch, selectedGenre]);

  const filteredFeaturedPlates = useMemo(() => {
    if (selectedGenre !== 'All' || archiveSearch.trim().length > 0) {
      return [];
    }
    return secondaryFeatured;
  }, [archiveSearch, secondaryFeatured, selectedGenre]);

  const focusAskDesk = (prefillGame?: GameEntry) => {
    if (prefillGame) {
      setGameTitleInput(prefillGame.title);
      setQuestionInput(prefillGame.sampleQuestion);
      setActiveDossier(null);
    }
    askSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      questionInputRef.current?.focus();
    }, 200);
  };

  const findArchiveMatch = (title: string): GameEntry | undefined => {
    const normalized = title.trim().toLowerCase();
    if (!normalized) return undefined;
    return GAME_ARCHIVE.find(
      (g) => g.title.toLowerCase() === normalized || g.title.toLowerCase().includes(normalized)
    );
  };

  const submitQuestion = async (overrideGameTitle?: string, overrideQuestion?: string) => {
    const titleToSend = (overrideGameTitle ?? gameTitleInput).trim();
    const questionToSend = (overrideQuestion ?? questionInput).trim();

    if (questionToSend.length < 3) {
      setErrorMessage('Enter a question at least 3 characters long.');
      questionInputRef.current?.focus();
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    const matchedEntry = titleToSend ? findArchiveMatch(titleToSend) : undefined;

    try {
      const response = await fetch('/api/reviews/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameTitle: titleToSend || undefined,
          question: questionToSend,
          archiveNotes: matchedEntry
            ? {
                developer: matchedEntry.developer,
                year: matchedEntry.year,
                genre: matchedEntry.genre,
                platforms: matchedEntry.platforms,
                medianHours: matchedEntry.medianHours,
                criticConsensus: matchedEntry.criticConsensus,
                playerConsensus: matchedEntry.playerConsensus,
                deck: matchedEntry.deck,
                whatWorks: matchedEntry.whatWorks,
                commonCaveats: matchedEntry.commonCaveats,
              }
            : undefined,
        }),
      });

      const rawText = await response.text();
      let data: { error?: string; answer?: string; sources?: ReviewSource[]; queriedAt?: string } = {};
      if (rawText) {
        try {
          data = JSON.parse(rawText) as typeof data;
        } catch {
          if (!response.ok) {
            throw new Error(`Server returned status ${response.status}. Check deployment logs and environment variables.`);
          }
          throw new Error('Received an unexpected response format from the server.');
        }
      }

      if (!response.ok || !data.answer) {
        throw new Error(data?.error || 'Could not complete the review lookup.');
      }

      setCurrentResult({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        gameTitle: titleToSend || 'General game comparison',
        question: questionToSend,
        answer: data.answer,
        sources: Array.isArray(data.sources) ? data.sources : [],
        queriedAt: data.queriedAt || new Date().toISOString(),
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Network error while checking reviews.';
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (event: FormEvent) => {
    event.preventDefault();
    void submitQuestion();
  };

  const handleStarterClick = (starter: { gameTitle: string; question: string }) => {
    setGameTitleInput(starter.gameTitle);
    setQuestionInput(starter.question);
    void submitQuestion(starter.gameTitle, starter.question);
  };

  const isCurrentSaved = useMemo(() => {
    if (!currentResult) return false;
    return savedNotes.some(
      (note) =>
        note.question === currentResult.question &&
        note.gameTitle === currentResult.gameTitle &&
        note.answer === currentResult.answer
    );
  }, [currentResult, savedNotes]);

  const toggleSaveCurrent = () => {
    if (!currentResult) return;
    if (isCurrentSaved) {
      setSavedNotes((prev) =>
        prev.filter(
          (note) =>
            !(
              note.question === currentResult.question &&
              note.gameTitle === currentResult.gameTitle &&
              note.answer === currentResult.answer
            )
        )
      );
      return;
    }
    setSavedNotes((prev) => [currentResult, ...prev].slice(0, 20));
  };

  const removeSavedNote = (id: string) => {
    setSavedNotes((prev) => prev.filter((item) => item.id !== id));
    if (expandedSavedId === id) {
      setExpandedSavedId(null);
    }
  };

  return (
    <div id="top" className="min-h-screen paper-grain text-[var(--ink)]">
      <Header onFocusAsk={() => focusAskDesk()} savedCount={savedNotes.length} />

      <main className="mx-auto max-w-[1220px] px-5 pb-20 sm:px-8">
        <section
          id="ask"
          ref={askSectionRef}
          className="grid grid-cols-1 gap-10 border-b border-[var(--rule)] py-10 lg:grid-cols-12 lg:gap-12 lg:py-14"
        >
          <div className="lg:col-span-7">
            <p className="text-xs tracking-wide text-[var(--ink-muted)]">
              <span>Issue 04</span>
              <span aria-hidden="true"> · </span>
              <span>Winter 2026 Review Desk</span>
            </p>

            <h1 className="editorial-headline font-display mt-3 max-w-2xl text-[clamp(2.2rem,4vw,3.5rem)] font-semibold leading-[1.08] tracking-tight text-[var(--ink)]">
              Ask about a game before you spend{' '}
              <span className="relative inline-block whitespace-nowrap">
                forty hours
                <svg
                  aria-hidden="true"
                  viewBox="0 0 180 12"
                  fill="none"
                  className="absolute -bottom-1 left-0 h-2.5 w-full text-[var(--accent)]"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M2 8.5C44 3.5 118 2.5 178 7.5"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>{' '}
              on it.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--ink-muted)]">
              Check what critic essays, long-hour player reviews, and post-launch patches say about pacing, controls, difficulty, or handheld performance.
            </p>

            <form
              onSubmit={handleFormSubmit}
              className="mt-8 border border-[var(--rule)] bg-[var(--surface)] p-5 sm:p-6"
            >
              <div className="grid gap-4 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="game-title-input" className="block text-xs font-medium text-[var(--ink)]">
                      Game title (optional)
                    </label>
                    {gameTitleInput.trim().length > 0 && (
                      <button
                        type="button"
                        onClick={() => setGameTitleInput('')}
                        className="text-xs text-[var(--ink-muted)] underline underline-offset-2 hover:text-[var(--ink)]"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <input
                    id="game-title-input"
                    list="reviewed-games-list"
                    type="text"
                    value={gameTitleInput}
                    onChange={(e) => setGameTitleInput(e.target.value)}
                    placeholder="e.g. Outer Wilds, Balatro"
                    maxLength={120}
                    className="mt-1.5 min-h-[42px] w-full border border-[var(--rule)] bg-[var(--paper)] px-3 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/70 focus:border-[var(--ink)] focus:outline-none"
                  />
                  <datalist id="reviewed-games-list">
                    {GAME_ARCHIVE.map((g) => (
                      <option key={g.id} value={g.title} />
                    ))}
                  </datalist>
                </div>

                <div className="sm:col-span-7">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="question-input" className="block text-xs font-medium text-[var(--ink)]">
                      Your question
                    </label>
                    <span className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                      {questionInput.length}/500
                    </span>
                  </div>
                  <textarea
                    id="question-input"
                    ref={questionInputRef}
                    rows={2}
                    value={questionInput}
                    onChange={(e) => setQuestionInput(e.target.value)}
                    placeholder="What do reviewers say about the late-game pacing or Steam Deck performance?"
                    maxLength={500}
                    className="mt-1.5 w-full resize-y border border-[var(--rule)] bg-[var(--paper)] px-3 py-2 text-sm leading-relaxed text-[var(--ink)] placeholder:text-[var(--ink-muted)]/70 focus:border-[var(--ink)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rule)] pt-4">
                <p className="text-xs text-[var(--ink-muted)]">
                  Ask about any released title or compare two games.
                </p>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-sm bg-[var(--accent)] px-5 py-2 text-sm font-medium text-[#FCFBF8] transition-colors duration-150 hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  <span>{loading ? 'Checking reviews...' : 'Get answer'}</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
            </form>

            <div className="mt-4">
              <p className="text-xs text-[var(--ink-muted)]">Example questions:</p>
              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
                {STARTER_PROMPTS.map((starter, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={loading}
                    onClick={() => handleStarterClick(starter)}
                    className="text-left text-xs font-medium text-[var(--ink)] underline decoration-[var(--rule)] underline-offset-4 transition-colors hover:text-[var(--accent)] hover:decoration-[var(--accent)] disabled:opacity-50"
                  >
                    {starter.question}
                  </button>
                ))}
              </div>
            </div>

            {loading && (
              <div
                role="status"
                aria-live="polite"
                className="mt-7 border border-[var(--rule)] bg-[var(--surface)] p-6"
              >
                <p className="text-sm font-medium text-[var(--ink)]">
                  Reading critic reviews and player consensus...
                </p>
                <div className="mt-3 h-1 w-full overflow-hidden bg-[var(--stone)]">
                  <div className="h-full w-1/3 animate-pulse bg-[var(--accent)]" />
                </div>
                <p className="mt-2 text-xs text-[var(--ink-muted)]">
                  Gathering source citations for your question.
                </p>
              </div>
            )}

            {errorMessage && !loading && (
              <div
                role="alert"
                className="mt-7 border border-[var(--accent)] bg-[var(--surface)] p-5"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                  Lookup notice
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink)]">
                  {errorMessage}
                </p>
                <button
                  type="button"
                  onClick={() => void submitQuestion()}
                  className="mt-3 text-xs font-medium text-[var(--ink)] underline underline-offset-4 hover:text-[var(--accent)]"
                >
                  Try again
                </button>
              </div>
            )}

            {currentResult && !loading && (
              <article className="mt-7 border border-[var(--ink)] bg-[var(--surface)] p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--rule)] pb-4">
                  <div>
                    <p className="text-xs text-[var(--ink-muted)]">
                      <span>Answer from review data</span>
                      <span aria-hidden="true"> · </span>
                      <span>{currentResult.gameTitle}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono-tabular">{formatDateLabel(currentResult.queriedAt)}</span>
                    </p>
                    <h3 className="font-display mt-1 text-lg font-semibold text-[var(--ink)]">
                      {currentResult.question}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={toggleSaveCurrent}
                    className="inline-flex min-h-[38px] items-center gap-1.5 border border-[var(--rule)] bg-[var(--paper)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)] whitespace-nowrap shrink-0"
                  >
                    {isCurrentSaved ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[var(--pine)]" strokeWidth={2} />
                        <span>Saved</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>Save note</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-4">
                  <AnswerBody markdown={currentResult.answer} />
                </div>

                {currentResult.sources.length > 0 && (
                  <div className="mt-6 border-t border-[var(--rule)] pt-4">
                    <p className="text-xs font-medium text-[var(--ink-muted)]">
                      Referenced reviews and pages
                    </p>
                    <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                      {currentResult.sources.map((src) => (
                        <li key={src.url}>
                          <a
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex items-center justify-between gap-2 border border-[var(--rule)] bg-[var(--paper)] px-3 py-2 text-xs text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
                          >
                            <span className="truncate font-medium group-hover:text-[var(--accent)]">
                              {src.title}
                            </span>
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" strokeWidth={1.75} />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            )}
          </div>

          <aside className="lg:col-span-5 lg:pt-1">
            <div className="border border-[var(--rule)] bg-[var(--surface)] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4 border-b border-[var(--rule)] pb-3 text-xs text-[var(--ink-muted)]">
                <span>Featured dossier</span>
                <span className="font-mono-tabular">No. 01</span>
              </div>

              {leadGame.plateImage && !failedImages[leadGame.id] ? (
                <figure className="mt-4">
                  <div className="overflow-hidden border border-[var(--rule)] bg-[var(--stone)]">
                    <img
                      src={leadGame.plateImage}
                      alt={`Editorial plate for ${leadGame.title}`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [leadGame.id]: true }))
                      }
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </div>
                  {leadGame.plateCaption && (
                    <figcaption className="mt-2 font-display text-xs italic text-[var(--ink-muted)]">
                      {leadGame.plateCaption}
                    </figcaption>
                  )}
                </figure>
              ) : (
                <div className="mt-4 flex aspect-[4/3] items-end border border-[var(--rule)] bg-[var(--stone)] p-4">
                  <span className="font-display text-lg text-[var(--ink)]">{leadGame.title}</span>
                </div>
              )}

              <div className="mt-5">
                <p className="text-xs text-[var(--ink-muted)]">
                  <span>{leadGame.developer}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono-tabular">{leadGame.year}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono-tabular">{leadGame.medianHours}</span>
                </p>

                <h2 className="font-display mt-1.5 text-2xl font-semibold text-[var(--ink)]">
                  {leadGame.title}
                </h2>

                <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-muted)]">
                  {leadGame.deck}
                </p>

                <div className="mt-4 border-t border-[var(--rule)] pt-4 text-xs text-[var(--ink)]">
                  <span className="font-medium text-[var(--pine)]">{leadGame.criticConsensus}</span>
                  <span aria-hidden="true" className="text-[var(--ink-muted)]"> · </span>
                  <span className="font-mono-tabular">{leadGame.playerConsensus}</span>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveDossier(leadGame)}
                    className="min-h-[40px] border border-[var(--ink)] px-4 py-2 text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--stone)] whitespace-nowrap shrink-0"
                  >
                    Read dossier
                  </button>
                  <button
                    type="button"
                    onClick={() => focusAskDesk(leadGame)}
                    className="min-h-[40px] px-2 py-2 text-xs font-medium text-[var(--accent)] underline underline-offset-4 hover:text-[var(--accent-hover)] whitespace-nowrap shrink-0"
                  >
                    Ask about {leadGame.title}
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </section>

        <section id="index" className="border-b border-[var(--rule)] py-12 lg:py-16">
          <div className="flex flex-col gap-5 border-b border-[var(--rule)] pb-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs text-[var(--ink-muted)]">Curated archive</p>
              <h2 className="font-display mt-1 text-3xl font-semibold tracking-tight text-[var(--ink)]">
                The Review Index
              </h2>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]"
                  strokeWidth={1.75}
                />
                <input
                  type="search"
                  value={archiveSearch}
                  onChange={(e) => setArchiveSearch(e.target.value)}
                  placeholder="Filter by title or studio"
                  aria-label="Filter reviewed games"
                  className="min-h-[40px] w-full border border-[var(--rule)] bg-[var(--surface)] pl-8 pr-3 text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--ink)] focus:outline-none sm:w-52"
                />
              </div>

              <div role="tablist" aria-label="Filter by genre" className="flex flex-wrap items-center gap-1 border border-[var(--rule)] bg-[var(--surface)] p-1">
                {GENRE_FILTERS.map((genre) => {
                  const active = selectedGenre === genre;
                  return (
                    <button
                      key={genre}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedGenre(genre)}
                      className={`min-h-[32px] px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[var(--ink)] text-[var(--paper)]'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {genre}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {filteredFeaturedPlates.length > 0 && (
            <div className="mt-8 grid grid-cols-1 gap-8 border-b border-[var(--rule)] pb-10 md:grid-cols-3">
              {filteredFeaturedPlates.map((game) => (
                <article key={game.id} className="flex flex-col justify-between">
                  <div>
                    <button
                      type="button"
                      onClick={() => setActiveDossier(game)}
                      className="block w-full text-left group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
                    >
                      {game.plateImage && !failedImages[game.id] ? (
                        <div className="overflow-hidden border border-[var(--rule)] bg-[var(--stone)]">
                          <img
                            src={game.plateImage}
                            alt={`Editorial plate for ${game.title}`}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [game.id]: true }))
                            }
                            className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        </div>
                      ) : (
                        <div className="flex aspect-[4/3] items-end border border-[var(--rule)] bg-[var(--stone)] p-4">
                          <span className="font-display text-lg text-[var(--ink)]">{game.title}</span>
                        </div>
                      )}

                      <p className="mt-3 text-xs text-[var(--ink-muted)]">
                        <span>{game.genre}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="font-mono-tabular">{game.year}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="font-mono-tabular">{game.medianHours}</span>
                      </p>

                      <h3 className="font-display mt-1 text-xl font-semibold text-[var(--ink)] group-hover:text-[var(--accent)]">
                        {game.title}
                      </h3>
                    </button>

                    <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                      {game.deck}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center gap-4 pt-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setActiveDossier(game)}
                      className="font-medium text-[var(--ink)] underline decoration-[var(--rule)] underline-offset-4 hover:decoration-[var(--ink)]"
                    >
                      Open dossier
                    </button>
                    <button
                      type="button"
                      onClick={() => focusAskDesk(game)}
                      className="font-medium text-[var(--accent)] hover:underline underline-offset-4"
                    >
                      Ask question
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="mt-8">
            {filteredArchive.length === 0 ? (
              <div className="border border-[var(--rule)] bg-[var(--surface)] p-8 text-center">
                <p className="font-display text-lg text-[var(--ink)]">No matching titles in the local index.</p>
                <p className="mt-1 text-sm text-[var(--ink-muted)]">
                  You can still ask about any game directly in the question desk above.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedGenre('All');
                    setArchiveSearch('');
                  }}
                  className="mt-4 border border-[var(--ink)] px-4 py-2 text-xs font-medium text-[var(--ink)] hover:bg-[var(--stone)]"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--ink)] text-xs font-medium text-[var(--ink-muted)]">
                      <th className="py-3 pr-4">Title</th>
                      <th className="py-3 pr-4">Genre</th>
                      <th className="py-3 pr-4">Year</th>
                      <th className="py-3 pr-4">Median</th>
                      <th className="py-3 pr-4">Consensus</th>
                      <th className="hidden py-3 pr-4 lg:table-cell">Primary caveat</th>
                      <th className="py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--rule)]">
                    {filteredArchive.map((game) => (
                      <tr
                        key={game.id}
                        className="transition-colors hover:bg-[var(--stone)]/45"
                      >
                        <td className="py-3.5 pr-4 align-top">
                          <button
                            type="button"
                            onClick={() => setActiveDossier(game)}
                            className="font-display text-base font-semibold text-[var(--ink)] hover:text-[var(--accent)] text-left"
                          >
                            {game.title}
                          </button>
                          <div className="text-xs text-[var(--ink-muted)]">{game.developer}</div>
                        </td>
                        <td className="py-3.5 pr-4 align-top text-xs text-[var(--ink-muted)] whitespace-nowrap">
                          {game.genre}
                        </td>
                        <td className="py-3.5 pr-4 align-top font-mono-tabular text-xs text-[var(--ink-muted)] whitespace-nowrap">
                          {game.year}
                        </td>
                        <td className="py-3.5 pr-4 align-top font-mono-tabular text-xs text-[var(--ink)] whitespace-nowrap">
                          {game.medianHours}
                        </td>
                        <td className="py-3.5 pr-4 align-top text-xs whitespace-nowrap">
                          <span className="font-medium text-[var(--pine)]">{game.criticConsensus}</span>
                          <span className="block font-mono-tabular text-[var(--ink-muted)]">
                            {game.playerConsensus}
                          </span>
                        </td>
                        <td className="hidden max-w-sm py-3.5 pr-4 align-top text-xs leading-relaxed text-[var(--ink-muted)] lg:table-cell">
                          {game.commonCaveats[0]}
                        </td>
                        <td className="py-3.5 align-top text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-3 text-xs">
                            <button
                              type="button"
                              onClick={() => setActiveDossier(game)}
                              className="font-medium text-[var(--ink)] underline decoration-[var(--rule)] underline-offset-4 hover:decoration-[var(--ink)]"
                            >
                              Dossier
                            </button>
                            <button
                              type="button"
                              onClick={() => focusAskDesk(game)}
                              className="font-medium text-[var(--accent)] hover:underline underline-offset-4"
                            >
                              Ask
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        <section id="saved" className="border-b border-[var(--rule)] py-12 lg:py-16">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs text-[var(--ink-muted)]">Personal notebook</p>
              <h2 className="font-display mt-1 text-2xl font-semibold text-[var(--ink)] sm:text-3xl">
                Saved Notes
              </h2>
            </div>
            {savedNotes.length > 0 && (
              <span className="font-mono-tabular text-xs text-[var(--ink-muted)]">
                {savedNotes.length} {savedNotes.length === 1 ? 'entry' : 'entries'}
              </span>
            )}
          </div>

          {savedNotes.length === 0 ? (
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--ink-muted)]">
              Answers you save from the question desk are kept in this browser so you can compare titles before buying.
            </p>
          ) : (
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {savedNotes.map((note) => {
                const isExpanded = expandedSavedId === note.id;
                return (
                  <article key={note.id} className="border border-[var(--rule)] bg-[var(--surface)] p-5">
                    <div className="flex items-start justify-between gap-3 border-b border-[var(--rule)] pb-3">
                      <div>
                        <p className="text-xs text-[var(--ink-muted)]">
                          <span>{note.gameTitle}</span>
                          <span aria-hidden="true"> · </span>
                          <span className="font-mono-tabular">{formatDateLabel(note.queriedAt)}</span>
                        </p>
                        <h3 className="font-display mt-1 text-lg font-semibold text-[var(--ink)]">
                          {note.question}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeSavedNote(note.id)}
                        aria-label={`Remove saved note for ${note.question}`}
                        className="flex h-8 w-8 items-center justify-center text-[var(--ink-muted)] transition-colors hover:text-[var(--accent)] shrink-0"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                      </button>
                    </div>

                    <div className="mt-3">
                      {isExpanded ? (
                        <AnswerBody markdown={note.answer} />
                      ) : (
                        <p className="line-clamp-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                          {note.answer.replace(/###\s+/g, '').replace(/\*\*/g, '')}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[var(--rule)] pt-3 text-xs">
                      <button
                        type="button"
                        onClick={() => setExpandedSavedId(isExpanded ? null : note.id)}
                        className="font-medium text-[var(--ink)] underline underline-offset-4 hover:text-[var(--accent)]"
                      >
                        {isExpanded ? 'Collapse note' : 'Read full note'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setGameTitleInput(note.gameTitle === 'General game comparison' ? '' : note.gameTitle);
                          setQuestionInput(note.question);
                          focusAskDesk();
                        }}
                        className="font-medium text-[var(--accent)] hover:underline underline-offset-4"
                      >
                        Ask again
                      </button>
                      {note.sources.length > 0 && (
                        <span className="font-mono-tabular text-[var(--ink-muted)]">
                          {note.sources.length} {note.sources.length === 1 ? 'source' : 'sources'}
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section id="method" className="grid gap-10 pt-12 lg:grid-cols-12 lg:pt-16">
          <div className="lg:col-span-4">
            <p className="text-xs text-[var(--ink-muted)]">Editorial standard</p>
            <h2 className="font-display mt-1 text-2xl font-semibold text-[var(--ink)] sm:text-3xl">
              How Fieldnotes reads reviews
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
              Launch-week scores rarely tell the whole story. Patches fix performance, balance updates shift difficulty, and long-hour players catch repetition that brief previews miss.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h3 className="font-display text-lg font-semibold text-[var(--ink)]">
                01. Post-launch reality
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                Answers check both release reviews and later patch discussions so you know whether launch bugs or balance complaints still apply today.
              </p>
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-[var(--ink)]">
                02. Specific caveats first
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                A high score can still hide awkward controller support, mandatory backtracking, or steep opening hours. Those friction points stay visible.
              </p>
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-[var(--ink)]">
                03. Direct source links
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                Live lookups include the review pages and discussions used to build the answer, so you can read the full text before deciding.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--rule)] bg-[var(--paper)]">
        <div className="mx-auto flex max-w-[1220px] flex-wrap items-center justify-between gap-4 px-5 py-6 text-xs text-[var(--ink-muted)] sm:px-8">
          <p>
            <span className="font-display text-sm font-medium text-[var(--ink)]">Fieldnotes</span>
            <span aria-hidden="true"> · </span>
            <span>Independent game review index</span>
          </p>
          <a href="#top" className="underline underline-offset-4 hover:text-[var(--ink)]">
            Back to top
          </a>
        </div>
      </footer>

      <GameDossierModal
        game={activeDossier}
        onClose={() => setActiveDossier(null)}
        onAskAboutGame={(game) => focusAskDesk(game)}
      />
    </div>
  );
}
