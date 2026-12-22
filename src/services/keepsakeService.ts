import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { DEFAULT_KEEPSAKE_BUNDLE, DEFAULT_KEEPSAKE_ID } from '../data/defaultKeepsake';
import {
  clampString,
  createSafeDocId,
  FIELD_LIMITS,
  ID_PATTERN,
  normalizeYouTubeUrl,
  type KeepsakeBundle,
  type KeepsakeProfile,
  type LetterItem,
  type SongItem,
} from '../types/keepsake';

function sanitizeProfilePayload(profile: KeepsakeProfile, ownerId: string) {
  return {
    ownerId: clampString(ownerId, FIELD_LIMITS.idMax),
    title: clampString(profile.title || DEFAULT_KEEPSAKE_BUNDLE.profile.title, FIELD_LIMITS.titleMax),
    subtitle: clampString(profile.subtitle, FIELD_LIMITS.subtitleMax),
    senderName: clampString(profile.senderName, FIELD_LIMITS.senderNameMax),
    recipientName: clampString(profile.recipientName, FIELD_LIMITS.recipientNameMax),
    openingNote: clampString(
      profile.openingNote || DEFAULT_KEEPSAKE_BUNDLE.profile.openingNote,
      FIELD_LIMITS.openingNoteMax
    ),
    closingPromise: clampString(profile.closingPromise, FIELD_LIMITS.closingPromiseMax),
    dateLabel: clampString(profile.dateLabel, FIELD_LIMITS.dateLabelMax),
    isPublic: Boolean(profile.isPublic),
  };
}

function sanitizeSongPayload(
  song: Omit<SongItem, 'id' | 'keepsakeId' | 'ownerId'>,
  keepsakeId: string,
  ownerId: string
) {
  const safeOrder = Math.max(0, Math.min(FIELD_LIMITS.orderIndexMax, Math.floor(song.orderIndex || 0)));
  return {
    keepsakeId: clampString(keepsakeId, FIELD_LIMITS.idMax),
    ownerId: clampString(ownerId, FIELD_LIMITS.idMax),
    title: clampString(song.title, FIELD_LIMITS.titleMax),
    artist: clampString(song.artist, FIELD_LIMITS.artistMax),
    youtubeUrl: normalizeYouTubeUrl(song.youtubeUrl, song.youtubeId),
    youtubeId: song.youtubeId.trim().slice(0, 15),
    dedication: clampString(song.dedication, FIELD_LIMITS.dedicationMax),
    orderIndex: safeOrder,
  };
}

function sanitizeLetterPayload(
  letter: Omit<LetterItem, 'id' | 'keepsakeId' | 'ownerId'>,
  keepsakeId: string,
  ownerId: string
) {
  const safeOrder = Math.max(0, Math.min(FIELD_LIMITS.orderIndexMax, Math.floor(letter.orderIndex || 0)));
  return {
    keepsakeId: clampString(keepsakeId, FIELD_LIMITS.idMax),
    ownerId: clampString(ownerId, FIELD_LIMITS.idMax),
    title: clampString(letter.title, FIELD_LIMITS.titleMax),
    chapterLabel: clampString(letter.chapterLabel || 'رسالة حب', FIELD_LIMITS.chapterLabelMax),
    body: clampString(letter.body, FIELD_LIMITS.bodyMax),
    dateNote: clampString(letter.dateNote, FIELD_LIMITS.dateNoteMax),
    orderIndex: safeOrder,
  };
}

export async function fetchKeepsakeBundle(
  keepsakeId: string = DEFAULT_KEEPSAKE_ID
): Promise<KeepsakeBundle> {
  const safeId = ID_PATTERN.test(keepsakeId) ? keepsakeId : DEFAULT_KEEPSAKE_ID;
  const keepsakePath = `keepsakes/${safeId}`;

  let keepsakeSnap;
  try {
    keepsakeSnap = await getDoc(doc(db, 'keepsakes', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, keepsakePath);
  }

  if (!keepsakeSnap.exists()) {
    return {
      ...DEFAULT_KEEPSAKE_BUNDLE,
      existsInCloud: false,
      profile: {
        ...DEFAULT_KEEPSAKE_BUNDLE.profile,
        id: safeId,
      },
    };
  }

  const rawProfile = keepsakeSnap.data();
  const profile: KeepsakeProfile = {
    id: keepsakeSnap.id,
    ownerId: String(rawProfile.ownerId ?? ''),
    title: String(rawProfile.title ?? DEFAULT_KEEPSAKE_BUNDLE.profile.title),
    subtitle: String(rawProfile.subtitle ?? ''),
    senderName: String(rawProfile.senderName ?? ''),
    recipientName: String(rawProfile.recipientName ?? ''),
    openingNote: String(rawProfile.openingNote ?? ''),
    closingPromise: String(rawProfile.closingPromise ?? ''),
    dateLabel: String(rawProfile.dateLabel ?? ''),
    isPublic: rawProfile.isPublic !== false,
  };

  const songsPath = `keepsakes/${safeId}/songs`;
  let songsSnap;
  try {
    const songsQuery = query(
      collection(db, 'keepsakes', safeId, 'songs'),
      where('keepsakeId', '==', safeId),
      limit(50)
    );
    songsSnap = await getDocs(songsQuery);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, songsPath);
  }

  const songs: SongItem[] = songsSnap.docs
    .map((d) => {
      const data = d.data();
      return {
        id: d.id,
        keepsakeId: String(data.keepsakeId ?? safeId),
        ownerId: String(data.ownerId ?? profile.ownerId),
        title: String(data.title ?? ''),
        artist: String(data.artist ?? ''),
        youtubeUrl: String(data.youtubeUrl ?? ''),
        youtubeId: String(data.youtubeId ?? ''),
        dedication: String(data.dedication ?? ''),
        orderIndex: typeof data.orderIndex === 'number' ? data.orderIndex : 0,
      };
    })
    .sort((a, b) => a.orderIndex - b.orderIndex);

  const lettersPath = `keepsakes/${safeId}/letters`;
  let lettersSnap;
  try {
    const lettersQuery = query(
      collection(db, 'keepsakes', safeId, 'letters'),
      where('keepsakeId', '==', safeId),
      limit(50)
    );
    lettersSnap = await getDocs(lettersQuery);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, lettersPath);
  }

  const letters: LetterItem[] = lettersSnap.docs
    .map((d) => {
      const data = d.data();
      return {
        id: d.id,
        keepsakeId: String(data.keepsakeId ?? safeId),
        ownerId: String(data.ownerId ?? profile.ownerId),
        title: String(data.title ?? ''),
        chapterLabel: String(data.chapterLabel ?? 'رسالة حب'),
        body: String(data.body ?? ''),
        dateNote: String(data.dateNote ?? ''),
        orderIndex: typeof data.orderIndex === 'number' ? data.orderIndex : 0,
      };
    })
    .sort((a, b) => a.orderIndex - b.orderIndex);

  return {
    existsInCloud: true,
    profile,
    songs,
    letters,
  };
}

/**
 * Atomically initializes the keepsake document and its initial songs/letters in Firestore
 * on the owner's first explicit save action.
 */
export async function initializeCloudKeepsake(
  ownerId: string,
  bundle: KeepsakeBundle
): Promise<KeepsakeBundle> {
  const safeId = bundle.profile.id || DEFAULT_KEEPSAKE_ID;
  const batch = writeBatch(db);
  const now = serverTimestamp();

  const keepsakeRef = doc(db, 'keepsakes', safeId);
  const cleanProfile = sanitizeProfilePayload(bundle.profile, ownerId);
  batch.set(keepsakeRef, {
    ...cleanProfile,
    createdAt: now,
    updatedAt: now,
  });

  const savedSongs: SongItem[] = [];
  for (let i = 0; i < bundle.songs.length; i++) {
    const song = bundle.songs[i];
    const songId = ID_PATTERN.test(song.id) ? song.id : createSafeDocId('song');
    const cleanSong = sanitizeSongPayload(
      { ...song, orderIndex: i },
      safeId,
      ownerId
    );
    batch.set(doc(db, 'keepsakes', safeId, 'songs', songId), {
      ...cleanSong,
      createdAt: now,
      updatedAt: now,
    });
    savedSongs.push({ id: songId, ...cleanSong });
  }

  const savedLetters: LetterItem[] = [];
  for (let i = 0; i < bundle.letters.length; i++) {
    const letter = bundle.letters[i];
    const letterId = ID_PATTERN.test(letter.id) ? letter.id : createSafeDocId('letter');
    const cleanLetter = sanitizeLetterPayload(
      { ...letter, orderIndex: i },
      safeId,
      ownerId
    );
    batch.set(doc(db, 'keepsakes', safeId, 'letters', letterId), {
      ...cleanLetter,
      createdAt: now,
      updatedAt: now,
    });
    savedLetters.push({ id: letterId, ...cleanLetter });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `keepsakes/${safeId}`);
  }

  return {
    existsInCloud: true,
    profile: { id: safeId, ...cleanProfile },
    songs: savedSongs,
    letters: savedLetters,
  };
}

export async function saveKeepsakeProfile(
  ownerId: string,
  bundle: KeepsakeBundle,
  updatedFields: Omit<KeepsakeProfile, 'id' | 'ownerId'>
): Promise<KeepsakeBundle> {
  const nextProfile: KeepsakeProfile = {
    ...bundle.profile,
    ...updatedFields,
  };

  if (!bundle.existsInCloud) {
    return initializeCloudKeepsake(ownerId, {
      ...bundle,
      profile: nextProfile,
    });
  }

  const safeId = bundle.profile.id;
  const path = `keepsakes/${safeId}`;
  const clean = sanitizeProfilePayload(nextProfile, bundle.profile.ownerId || ownerId);

  try {
    await updateDoc(doc(db, 'keepsakes', safeId), {
      title: clean.title,
      subtitle: clean.subtitle,
      senderName: clean.senderName,
      recipientName: clean.recipientName,
      openingNote: clean.openingNote,
      closingPromise: clean.closingPromise,
      dateLabel: clean.dateLabel,
      isPublic: clean.isPublic,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }

  return {
    ...bundle,
    profile: {
      id: safeId,
      ...clean,
    },
  };
}

export async function addSongToKeepsake(
  ownerId: string,
  bundle: KeepsakeBundle,
  input: Omit<SongItem, 'id' | 'keepsakeId' | 'ownerId' | 'orderIndex'>
): Promise<KeepsakeBundle> {
  let activeBundle = bundle;
  if (!activeBundle.existsInCloud) {
    activeBundle = await initializeCloudKeepsake(ownerId, activeBundle);
  }

  const safeId = activeBundle.profile.id;
  const songId = createSafeDocId('song');
  const nextOrder =
    activeBundle.songs.length > 0
      ? Math.min(FIELD_LIMITS.orderIndexMax, Math.max(...activeBundle.songs.map((s) => s.orderIndex)) + 1)
      : 0;

  const clean = sanitizeSongPayload(
    { ...input, orderIndex: nextOrder },
    safeId,
    ownerId
  );

  const path = `keepsakes/${safeId}/songs/${songId}`;
  try {
    await setDoc(doc(db, 'keepsakes', safeId, 'songs', songId), {
      ...clean,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    ...activeBundle,
    songs: [...activeBundle.songs, { id: songId, ...clean }],
  };
}

export async function updateSongInKeepsake(
  ownerId: string,
  bundle: KeepsakeBundle,
  songId: string,
  input: Omit<SongItem, 'id' | 'keepsakeId' | 'ownerId' | 'orderIndex'>
): Promise<KeepsakeBundle> {
  let activeBundle = bundle;
  if (!activeBundle.existsInCloud) {
    activeBundle = await initializeCloudKeepsake(ownerId, activeBundle);
  }

  const existing = activeBundle.songs.find((s) => s.id === songId);
  if (!existing) return activeBundle;

  const safeId = activeBundle.profile.id;
  const clean = sanitizeSongPayload(
    { ...input, orderIndex: existing.orderIndex },
    safeId,
    existing.ownerId || ownerId
  );

  const path = `keepsakes/${safeId}/songs/${songId}`;
  try {
    await updateDoc(doc(db, 'keepsakes', safeId, 'songs', songId), {
      title: clean.title,
      artist: clean.artist,
      youtubeUrl: clean.youtubeUrl,
      youtubeId: clean.youtubeId,
      dedication: clean.dedication,
      orderIndex: clean.orderIndex,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }

  return {
    ...activeBundle,
    songs: activeBundle.songs.map((s) =>
      s.id === songId ? { id: songId, ...clean } : s
    ),
  };
}

export async function deleteSongFromKeepsake(
  ownerId: string,
  bundle: KeepsakeBundle,
  songId: string
): Promise<KeepsakeBundle> {
  let activeBundle = bundle;
  if (!activeBundle.existsInCloud) {
    activeBundle = await initializeCloudKeepsake(ownerId, activeBundle);
  }

  const safeId = activeBundle.profile.id;
  const path = `keepsakes/${safeId}/songs/${songId}`;
  try {
    await deleteDoc(doc(db, 'keepsakes', safeId, 'songs', songId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }

  return {
    ...activeBundle,
    songs: activeBundle.songs.filter((s) => s.id !== songId),
  };
}

export async function addLetterToKeepsake(
  ownerId: string,
  bundle: KeepsakeBundle,
  input: Omit<LetterItem, 'id' | 'keepsakeId' | 'ownerId' | 'orderIndex'>
): Promise<KeepsakeBundle> {
  let activeBundle = bundle;
  if (!activeBundle.existsInCloud) {
    activeBundle = await initializeCloudKeepsake(ownerId, activeBundle);
  }

  const safeId = activeBundle.profile.id;
  const letterId = createSafeDocId('letter');
  const nextOrder =
    activeBundle.letters.length > 0
      ? Math.min(FIELD_LIMITS.orderIndexMax, Math.max(...activeBundle.letters.map((l) => l.orderIndex)) + 1)
      : 0;

  const clean = sanitizeLetterPayload(
    { ...input, orderIndex: nextOrder },
    safeId,
    ownerId
  );

  const path = `keepsakes/${safeId}/letters/${letterId}`;
  try {
    await setDoc(doc(db, 'keepsakes', safeId, 'letters', letterId), {
      ...clean,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    ...activeBundle,
    letters: [...activeBundle.letters, { id: letterId, ...clean }],
  };
}

export async function updateLetterInKeepsake(
  ownerId: string,
  bundle: KeepsakeBundle,
  letterId: string,
  input: Omit<LetterItem, 'id' | 'keepsakeId' | 'ownerId' | 'orderIndex'>
): Promise<KeepsakeBundle> {
  let activeBundle = bundle;
  if (!activeBundle.existsInCloud) {
    activeBundle = await initializeCloudKeepsake(ownerId, activeBundle);
  }

  const existing = activeBundle.letters.find((l) => l.id === letterId);
  if (!existing) return activeBundle;

  const safeId = activeBundle.profile.id;
  const clean = sanitizeLetterPayload(
    { ...input, orderIndex: existing.orderIndex },
    safeId,
    existing.ownerId || ownerId
  );

  const path = `keepsakes/${safeId}/letters/${letterId}`;
  try {
    await updateDoc(doc(db, 'keepsakes', safeId, 'letters', letterId), {
      title: clean.title,
      chapterLabel: clean.chapterLabel,
      body: clean.body,
      dateNote: clean.dateNote,
      orderIndex: clean.orderIndex,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }

  return {
    ...activeBundle,
    letters: activeBundle.letters.map((l) =>
      l.id === letterId ? { id: letterId, ...clean } : l
    ),
  };
}

export async function deleteLetterFromKeepsake(
  ownerId: string,
  bundle: KeepsakeBundle,
  letterId: string
): Promise<KeepsakeBundle> {
  let activeBundle = bundle;
  if (!activeBundle.existsInCloud) {
    activeBundle = await initializeCloudKeepsake(ownerId, activeBundle);
  }

  const safeId = activeBundle.profile.id;
  const path = `keepsakes/${safeId}/letters/${letterId}`;
  try {
    await deleteDoc(doc(db, 'keepsakes', safeId, 'letters', letterId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }

  return {
    ...activeBundle,
    letters: activeBundle.letters.filter((l) => l.id !== letterId),
  };
}
