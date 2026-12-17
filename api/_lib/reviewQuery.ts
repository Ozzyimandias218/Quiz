import { GoogleGenAI } from '@google/genai';

export interface ReviewSource {
  url: string;
  title: string;
}

export interface ReviewQueryInput {
  gameTitle?: string;
  question: string;
  archiveNotes?: {
    developer: string;
    year: number;
    genre: string;
    platforms: string;
    medianHours: string;
    criticConsensus: string;
    playerConsensus: string;
    deck: string;
    whatWorks: string[];
    commonCaveats: string[];
  };
}

export interface ReviewQueryResult {
  answer: string;
  sources: ReviewSource[];
  queriedAt: string;
}

export class ReviewQueryError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.name = 'ReviewQueryError';
    this.statusCode = statusCode;
  }
}

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new ReviewQueryError(
      'Review lookup is unavailable because GEMINI_API_KEY is not configured in environment variables.',
      403
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function isRetryableStatus(status: unknown): boolean {
  return status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
}

async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

function buildPrompt(input: ReviewQueryInput): string {
  const parts: string[] = [];

  if (input.gameTitle && input.gameTitle.trim().length > 0) {
    parts.push(`Game: ${input.gameTitle.trim()}`);
  }

  if (input.archiveNotes) {
    parts.push(
      'Local archive summary (cross-check with web search for current patches and broader review consensus):',
      `- Developer: ${input.archiveNotes.developer} (${input.archiveNotes.year})`,
      `- Genre & Platforms: ${input.archiveNotes.genre} · ${input.archiveNotes.platforms}`,
      `- Median Playtime: ${input.archiveNotes.medianHours}`,
      `- Consensus: ${input.archiveNotes.criticConsensus}; ${input.archiveNotes.playerConsensus}`,
      `- Summary: ${input.archiveNotes.deck}`,
      `- Strengths: ${input.archiveNotes.whatWorks.join(' ')}`,
      `- Caveats: ${input.archiveNotes.commonCaveats.join(' ')}`
    );
  }

  parts.push(`Reader question: ${input.question.trim()}`);
  return parts.join('\n');
}

export async function queryGameReviews(input: ReviewQueryInput): Promise<ReviewQueryResult> {
  const ai = getClient();

  const systemInstruction = [
    'You are the research editor at Fieldnotes, an independent video game review publication.',
    'Answer the reader question accurately using critic reviews, verified player reviews, and post-launch patch history found via web search.',
    'Structure the response clearly using short plain-language sections with these exact markdown headings:',
    '### Direct Answer',
    '### What Reviewers and Players Say',
    '### Common Caveats',
    '### Who Should Play It',
    'Write in short, specific, grounded sentences in a calm human editorial voice.',
    'Never use the Unicode em dash character anywhere. Use commas, colons, or periods instead.',
    'Use plain, direct verbs and avoid marketing hyperbole or filler phrasing.',
    'Stick strictly to what reviews, player reports, and patch notes show, without referencing automated tools or models.',
    'Keep the total response concise (around 180 to 260 words).'
  ].join(' ');

  const prompt = buildPrompt(input);

  let lastError: unknown = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: prompt,
        system_instruction: systemInstruction,
        tools: [{ type: 'google_search' }],
        store: false,
      });

      const answerText = (interaction.output_text ?? '').trim();
      if (!answerText) {
        throw new ReviewQueryError('No review summary was returned for this question. Try rephrasing with the full game title.', 502);
      }

      const seenUrls = new Set<string>();
      const sources: ReviewSource[] = [];

      for (const step of interaction.steps ?? []) {
        if (step.type === 'model_output') {
          for (const block of step.content ?? []) {
            if (block.type === 'text') {
              for (const ann of block.annotations ?? []) {
                if (ann.type === 'url_citation' && ann.url && !seenUrls.has(ann.url)) {
                  seenUrls.add(ann.url);
                  let fallbackTitle = ann.url;
                  try {
                    fallbackTitle = new URL(ann.url).hostname.replace(/^www\./, '');
                  } catch {
                    fallbackTitle = ann.url;
                  }
                  sources.push({
                    url: ann.url,
                    title: (ann.title ?? '').trim() || fallbackTitle,
                  });
                }
              }
            }
          }
        }
      }

      return {
        answer: answerText.replace(/\u2014/g, ', '),
        sources: sources.slice(0, 6),
        queriedAt: new Date().toISOString(),
      };
    } catch (err: unknown) {
      lastError = err;
      if (err instanceof ReviewQueryError) {
        throw err;
      }

      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? (err as { status?: number }).status
          : undefined;

      if (attempt < 2 && isRetryableStatus(status)) {
        await sleep(500 * Math.pow(2, attempt));
        continue;
      }

      if (status === 403 || status === 401) {
        throw new ReviewQueryError(
          'Review lookup rejected the API key. Check GEMINI_API_KEY in environment settings.',
          403
        );
      }
      if (status === 429) {
        throw new ReviewQueryError(
          'Rate limit reached while searching reviews. Wait a few seconds and try again.',
          429
        );
      }
      if (status === 400) {
        throw new ReviewQueryError(
          'That question could not be processed. Check the wording or game title and try again.',
          400
        );
      }

      throw new ReviewQueryError(
        'Could not complete the review lookup right now. Please try again shortly.',
        502
      );
    }
  }

  throw new ReviewQueryError(
    lastError instanceof Error ? lastError.message : 'Review lookup failed.',
    502
  );
}
