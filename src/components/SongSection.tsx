import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Music2,
  Pencil,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
import type { SongItem } from '../types/keepsake';

interface SongSectionProps {
  songs: SongItem[];
  activeSongId: string | null;
  onSelectSong: (songId: string) => void;
  editMode: boolean;
  onAddSong: () => void;
  onEditSong: (song: SongItem) => void;
  onDeleteSong: (songId: string) => Promise<void>;
}

export function SongSection({
  songs,
  activeSongId,
  onSelectSong,
  editMode,
  onAddSong,
  onEditSong,
  onDeleteSong,
}: SongSectionProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const activeIndex = Math.max(
    0,
    songs.findIndex((s) => s.id === activeSongId)
  );
  const activeSong = songs[activeIndex] ?? songs[0] ?? null;

  const handlePrevSong = () => {
    if (songs.length === 0) return;
    const prevIdx = (activeIndex - 1 + songs.length) % songs.length;
    onSelectSong(songs[prevIdx].id);
  };

  const handleNextSong = () => {
    if (songs.length === 0) return;
    const nextIdx = (activeIndex + 1) % songs.length;
    onSelectSong(songs[nextIdx].id);
  };

  const handleConfirmDelete = async (songId: string) => {
    setDeletingId(songId);
    try {
      await onDeleteSong(songId);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section
      id="songs"
      className="py-16 sm:py-24 border-t border-[#231F28] scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div className="space-y-2 max-w-xl">
            <div className="text-xs text-[#A89FA9] flex items-center gap-2">
              <span>01</span>
              <span aria-hidden="true">·</span>
              <span>الأغاني المهداة</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{songs.length} مقاطع</span>
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#F4EFEA] [text-wrap:balance]">
              أغانٍ تحكي ما لم نستطع قوله
            </h2>
          </div>

          {editMode && (
            <button
              type="button"
              onClick={onAddSong}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#D9777F] text-[#0B0A0C] text-sm font-semibold hover:bg-[#E38B92] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة أغنية</span>
            </button>
          )}
        </div>

        {songs.length === 0 ? (
          <div className="bg-[#151318] border border-[#2A252E] rounded-2xl p-10 text-center space-y-4">
            <Music2 className="w-7 h-7 text-[#A89FA9] mx-auto" strokeWidth={1.5} />
            <p className="text-sm text-[#A89FA9]">
              لم تُضف أغاني بعد في هذه الذكرى.
            </p>
            {editMode && (
              <button
                type="button"
                onClick={onAddSong}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#D9777F] text-[#0B0A0C] text-sm font-semibold hover:bg-[#E38B92] transition-colors whitespace-nowrap"
              >
                إضافة أول أغنية
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Active Cinema Player */}
            {activeSong && (
              <div className="lg:col-span-7 space-y-5">
                <div className="rounded-2xl overflow-hidden bg-[#151318] border border-[#2A252E]">
                  <div className="relative aspect-video w-full bg-[#09080A]">
                    <iframe
                      key={activeSong.youtubeId}
                      src={`https://www.youtube.com/embed/${activeSong.youtubeId}?rel=0&modestbranding=1`}
                      title={activeSong.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full border-0"
                    />
                  </div>
                </div>

                <div className="space-y-3 px-1">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <h3 className="font-editorial text-2xl sm:text-3xl text-[#F4EFEA]">
                        {activeSong.title}
                      </h3>
                      {activeSong.artist && (
                        <p className="text-xs text-[#A89FA9]">{activeSong.artist}</p>
                      )}
                    </div>

                    <a
                      href={activeSong.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-4 py-2 rounded-xl border border-[#2A252E] text-xs font-medium text-[#D6CDD7] hover:text-[#F4EFEA] hover:border-[#3E3745] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                    >
                      <span>فتح في يوتيوب</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  {activeSong.dedication && (
                    <p className="text-sm sm:text-base text-[#D6CDD7] leading-relaxed pt-2 border-t border-[#231F28]">
                      {activeSong.dedication}
                    </p>
                  )}

                  {songs.length > 1 && (
                    <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#231F28]">
                      <button
                        type="button"
                        onClick={handlePrevSong}
                        className="min-h-[42px] px-4 py-2 rounded-xl border border-[#2A252E] text-xs font-medium text-[#D6CDD7] hover:text-[#F4EFEA] hover:border-[#3E3745] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <ChevronRight className="w-4 h-4" />
                        <span>الأغنية السابقة</span>
                      </button>

                      <span className="text-xs text-[#A89FA9] tabular-nums">
                        {activeIndex + 1} / {songs.length}
                      </span>

                      <button
                        type="button"
                        onClick={handleNextSong}
                        className="min-h-[42px] px-4 py-2 rounded-xl border border-[#2A252E] text-xs font-medium text-[#D6CDD7] hover:text-[#F4EFEA] hover:border-[#3E3745] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <span>الأغنية التالية</span>
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Interactive Tracklist */}
            <div className="lg:col-span-5">
              <div className="bg-[#151318] border border-[#2A252E] rounded-2xl divide-y divide-[#231F28] overflow-y-auto max-h-[460px] lg:max-h-[580px]">
                {songs.map((song, idx) => {
                  const isActive = activeSong?.id === song.id;
                  const trackNumber = String(idx + 1).padStart(2, '0');
                  const isConfirming = confirmDeleteId === song.id;

                  return (
                    <div
                      key={song.id}
                      className={`p-4 sm:p-5 transition-colors ${
                        isActive ? 'bg-[#1D1922]' : 'hover:bg-[#19161D]'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <button
                          type="button"
                          onClick={() => onSelectSong(song.id)}
                          aria-label={`تشغيل ${song.title}`}
                          className={`min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                            isActive
                              ? 'bg-[#D9777F] text-[#0B0A0C]'
                              : 'bg-[#211D26] text-[#D6CDD7] hover:text-[#F4EFEA]'
                          }`}
                        >
                          <Play className="w-4 h-4 fill-current" />
                        </button>

                        <div className="min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() => onSelectSong(song.id)}
                            className="w-full text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9777F] rounded"
                          >
                            <div className="flex items-center gap-2 text-xs text-[#A89FA9] mb-1">
                              <span className="tabular-nums">{trackNumber}</span>
                              {song.artist && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="truncate">{song.artist}</span>
                                </>
                              )}
                              {isActive && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-[#D9777F]">قيد العرض</span>
                                </>
                              )}
                            </div>
                            <div className="font-editorial text-lg sm:text-xl text-[#F4EFEA] leading-snug">
                              {song.title}
                            </div>
                            {song.dedication && (
                              <p className="text-xs text-[#A89FA9] mt-1.5 line-clamp-2 leading-relaxed">
                                {song.dedication}
                              </p>
                            )}
                          </button>

                          {editMode && (
                            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-[#231F28]">
                              {isConfirming ? (
                                <div className="flex items-center gap-2 w-full justify-between">
                                  <span className="text-xs text-[#D9777F]">
                                    حذف هذه الأغنية؟
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      disabled={deletingId === song.id}
                                      onClick={() => handleConfirmDelete(song.id)}
                                      className="min-h-[36px] px-3 py-1 rounded-lg bg-[#D9777F] text-[#0B0A0C] text-xs font-semibold hover:bg-[#E38B92] disabled:opacity-50 whitespace-nowrap"
                                    >
                                      {deletingId === song.id ? 'جاري الحذف...' : 'تأكيد'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(null)}
                                      className="min-h-[36px] px-3 py-1 rounded-lg border border-[#2A252E] text-xs text-[#D6CDD7] hover:text-[#F4EFEA] whitespace-nowrap"
                                    >
                                      إلغاء
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => onEditSong(song)}
                                    className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[#2A252E] text-xs text-[#D6CDD7] hover:text-[#F4EFEA] hover:border-[#3E3745] inline-flex items-center gap-1.5 whitespace-nowrap"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                    <span>تعديل</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(song.id)}
                                    className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[#2A252E] text-xs text-[#D9777F] hover:bg-[#D9777F]/10 inline-flex items-center gap-1.5 whitespace-nowrap"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>حذف</span>
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
