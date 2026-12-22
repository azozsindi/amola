export interface KeepsakeProfile {
  id: string;
  ownerId: string;
  title: string;
  subtitle: string;
  senderName: string;
  recipientName: string;
  openingNote: string;
  closingPromise: string;
  dateLabel: string;
  isPublic: boolean;
}

export interface SongItem {
  id: string;
  keepsakeId: string;
  ownerId: string;
  title: string;
  artist: string;
  youtubeUrl: string;
  youtubeId: string;
  dedication: string;
  orderIndex: number;
}

export interface LetterItem {
  id: string;
  keepsakeId: string;
  ownerId: string;
  title: string;
  chapterLabel: string;
  body: string;
  dateNote: string;
  orderIndex: number;
}

export interface KeepsakeBundle {
  existsInCloud: boolean;
  profile: KeepsakeProfile;
  songs: SongItem[];
  letters: LetterItem[];
}

// Verbatim synchronized bounds from firebase-blueprint.json
export const FIELD_LIMITS = {
  idMax: 128,
  titleMax: 140,
  subtitleMax: 240,
  senderNameMax: 60,
  recipientNameMax: 60,
  openingNoteMax: 1500,
  closingPromiseMax: 400,
  dateLabelMax: 80,
  artistMax: 100,
  youtubeUrlMax: 300,
  dedicationMax: 800,
  chapterLabelMax: 50,
  bodyMax: 4000,
  dateNoteMax: 80,
  orderIndexMax: 1000,
} as const;

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const URL_PATTERN = /^https?:\/\/.+$/;
export const YOUTUBE_ID_PATTERN = /^[a-zA-Z0-9_-]{11,15}$/;

export function clampString(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

/**
 * Extracts a clean YouTube video ID from standard watch, youtu.be, shorts, embed, or music links.
 */
export function extractYouTubeId(rawUrl: string): string | null {
  const cleaned = rawUrl.trim();
  if (!cleaned) return null;

  // Direct 11-character ID fallback
  if (/^[a-zA-Z0-9_-]{11}$/.test(cleaned)) {
    return cleaned;
  }

  try {
    const parsed = new URL(cleaned.startsWith('http') ? cleaned : `https://${cleaned}`);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const seg = parsed.pathname.split('/').filter(Boolean)[0];
      return seg && YOUTUBE_ID_PATTERN.test(seg) ? seg : null;
    }

    if (host.endsWith('youtube.com')) {
      const vParam = parsed.searchParams.get('v');
      if (vParam && YOUTUBE_ID_PATTERN.test(vParam)) {
        return vParam;
      }
      const parts = parsed.pathname.split('/').filter(Boolean);
      const markerIndex = parts.findIndex((p) =>
        ['embed', 'shorts', 'live', 'v'].includes(p)
      );
      if (markerIndex !== -1 && parts[markerIndex + 1]) {
        const candidate = parts[markerIndex + 1];
        return YOUTUBE_ID_PATTERN.test(candidate) ? candidate : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function normalizeYouTubeUrl(rawUrl: string, youtubeId: string): string {
  const trimmed = rawUrl.trim();
  if (URL_PATTERN.test(trimmed) && trimmed.length <= FIELD_LIMITS.youtubeUrlMax) {
    return trimmed;
  }
  return `https://youtu.be/${youtubeId}`;
}

export function createSafeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const stamp = Date.now().toString(36);
  const candidate = `${prefix}_${stamp}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
  return candidate.slice(0, FIELD_LIMITS.idMax);
}
