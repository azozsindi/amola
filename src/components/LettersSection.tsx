import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { KEEPSAKE_IMAGES } from '../data/defaultKeepsake';
import type { LetterItem } from '../types/keepsake';
import { ResilientImage } from './ResilientImage';

interface LettersSectionProps {
  letters: LetterItem[];
  senderName: string;
  editMode: boolean;
  onAddLetter: () => void;
  onEditLetter: (letter: LetterItem) => void;
  onDeleteLetter: (letterId: string) => Promise<void>;
}

export function LettersSection({
  letters,
  senderName,
  editMode,
  onAddLetter,
  onEditLetter,
  onDeleteLetter,
}: LettersSectionProps) {
  const [selectedChapter, setSelectedChapter] = useState<string>('الكل');
  const [readingLetterId, setReadingLetterId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const chapterFilters = useMemo(() => {
    const unique = Array.from(new Set(letters.map((l) => l.chapterLabel).filter(Boolean)));
    return ['الكل', ...unique];
  }, [letters]);

  const filteredLetters = useMemo(() => {
    if (selectedChapter === 'الكل') return letters;
    return letters.filter((l) => l.chapterLabel === selectedChapter);
  }, [letters, selectedChapter]);

  const activeLetterIndex = useMemo(
    () => letters.findIndex((l) => l.id === readingLetterId),
    [letters, readingLetterId]
  );

  const readingLetter =
    activeLetterIndex !== -1 ? letters[activeLetterIndex] : null;

  useEffect(() => {
    if (!readingLetter) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setReadingLetterId(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [readingLetter]);

  const handleConfirmDelete = async (letterId: string) => {
    setDeletingId(letterId);
    try {
      await onDeleteLetter(letterId);
      setConfirmDeleteId(null);
      if (readingLetterId === letterId) setReadingLetterId(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section
      id="letters"
      className="py-16 sm:py-24 border-t border-[#231F28] scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        {/* Header & Filter Bar */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div className="space-y-2 max-w-xl">
            <div className="text-xs text-[#A89FA9] flex items-center gap-2">
              <span>02</span>
              <span aria-hidden="true">·</span>
              <span>عناوين وكلمات حب</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{letters.length} رسائل</span>
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#F4EFEA] [text-wrap:balance]">
              فصول من قلبي، محفوظة لكِ وحدك
            </h2>
          </div>

          {editMode && (
            <button
              type="button"
              onClick={onAddLetter}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#D9777F] text-[#0B0A0C] text-sm font-semibold hover:bg-[#E38B92] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة عنوان ورسالة</span>
            </button>
          )}
        </div>

        {/* Interactive Chapter Filter Tabs */}
        {chapterFilters.length > 2 && (
          <div
            role="tablist"
            aria-label="تصفية الرسائل حسب التصنيف"
            className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-8"
          >
            {chapterFilters.map((label) => {
              const active = selectedChapter === label;
              return (
                <button
                  key={label}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedChapter(label)}
                  className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#231E29] text-[#F4EFEA] border border-[#3E3745]'
                      : 'text-[#A89FA9] hover:text-[#F4EFEA] border border-transparent'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}

        {/* Editorial Layout: Atmospheric Still Life + Letters Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Editorial Visual Anchor */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="relative rounded-2xl overflow-hidden border border-[#2A252E] bg-[#151318] flex-1 min-h-[280px] sm:min-h-[360px]">
              <ResilientImage
                src={KEEPSAKE_IMAGES.letterRose}
                alt="وردة جافة بجانب رسالة ورقية على ضوء شمعة هادئة"
                fallbackTitle="رسائل تبقى"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A0C]/90 via-[#0B0A0C]/30 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-6 sm:p-7 space-y-2">
                <p className="font-editorial text-xl sm:text-2xl text-[#F4EFEA] leading-relaxed">
                  «بعض الكلمات لا تذبل حتى لو ذبل الورد.. تبقى دافئة كلما عدتِ إليها.»
                </p>
                <p className="text-xs text-[#D6CDD7]">
                  اضغطي على أي عنوان لقراءة الرسالة كاملة
                </p>
              </div>
            </div>
          </div>

          {/* Letters List */}
          <div className="lg:col-span-7">
            {filteredLetters.length === 0 ? (
              <div className="bg-[#151318] border border-[#2A252E] rounded-2xl p-10 text-center space-y-4">
                <BookOpen className="w-7 h-7 text-[#A89FA9] mx-auto" strokeWidth={1.5} />
                <p className="text-sm text-[#A89FA9]">
                  لا توجد رسائل في هذا القسم بعد.
                </p>
                {editMode && (
                  <button
                    type="button"
                    onClick={onAddLetter}
                    className="min-h-[44px] px-5 py-2 rounded-xl bg-[#D9777F] text-[#0B0A0C] text-sm font-semibold hover:bg-[#E38B92] transition-colors whitespace-nowrap"
                  >
                    اكتب أول رسالة
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredLetters.map((letter, idx) => {
                  const num = String(idx + 1).padStart(2, '0');
                  const isConfirming = confirmDeleteId === letter.id;

                  return (
                    <article
                      key={letter.id}
                      className="bg-[#151318] border border-[#2A252E] hover:border-[#3E3745] rounded-2xl p-6 flex flex-col justify-between transition-colors"
                    >
                      <div>
                        <div className="flex items-center gap-2 text-xs text-[#A89FA9] mb-3">
                          <span className="tabular-nums">{num}</span>
                          <span aria-hidden="true">·</span>
                          <span>{letter.chapterLabel}</span>
                          {letter.dateNote && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="truncate">{letter.dateNote}</span>
                            </>
                          )}
                        </div>

                        <h3 className="font-editorial text-2xl text-[#F4EFEA] leading-snug mb-3">
                          {letter.title}
                        </h3>

                        <p className="text-sm text-[#BDB4BE] leading-relaxed line-clamp-3 whitespace-pre-line">
                          {letter.body}
                        </p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-[#231F28] flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setReadingLetterId(letter.id)}
                          className="min-h-[40px] text-xs font-medium text-[#D9777F] hover:text-[#E89BA1] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                        >
                          <span>قراءة الرسالة</span>
                          <ChevronLeft className="w-4 h-4" />
                        </button>

                        {editMode && !isConfirming && (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onEditLetter(letter)}
                              aria-label={`تعديل ${letter.title}`}
                              className="min-w-[40px] min-h-[40px] rounded-lg text-[#D6CDD7] hover:text-[#F4EFEA] hover:bg-[#231E29] flex items-center justify-center transition-colors"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(letter.id)}
                              aria-label={`حذف ${letter.title}`}
                              className="min-w-[40px] min-h-[40px] rounded-lg text-[#D9777F] hover:bg-[#D9777F]/10 flex items-center justify-center transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>

                      {editMode && isConfirming && (
                        <div className="mt-3 pt-3 border-t border-[#231F28] flex items-center justify-between gap-2">
                          <span className="text-xs text-[#D9777F]">حذف الرسالة؟</span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={deletingId === letter.id}
                              onClick={() => handleConfirmDelete(letter.id)}
                              className="min-h-[36px] px-3 py-1 rounded-lg bg-[#D9777F] text-[#0B0A0C] text-xs font-semibold hover:bg-[#E38B92] disabled:opacity-50 whitespace-nowrap"
                            >
                              {deletingId === letter.id ? 'حذف...' : 'تأكيد'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="min-h-[36px] px-3 py-1 rounded-lg border border-[#2A252E] text-xs text-[#D6CDD7] whitespace-nowrap"
                            >
                              إلغاء
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Serene Fullscreen Letter Reader Modal */}
      {readingLetter && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="letter-reader-title"
          className="fixed inset-0 z-50 bg-[#070608]/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          onClick={() => setReadingLetterId(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[88vh] bg-[#151318] border border-[#2A252E] rounded-3xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Top Bar */}
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#231F28]">
              <div className="text-xs text-[#A89FA9] flex items-center gap-2 min-w-0">
                <span>{readingLetter.chapterLabel}</span>
                {readingLetter.dateNote && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{readingLetter.dateNote}</span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => setReadingLetterId(null)}
                aria-label="إغلاق الرسالة"
                className="min-w-[44px] min-h-[44px] rounded-xl text-[#D6CDD7] hover:text-[#F4EFEA] hover:bg-[#231E29] flex items-center justify-center transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Letter Body */}
            <div className="overflow-y-auto px-6 sm:px-10 py-8 space-y-6">
              <h3
                id="letter-reader-title"
                className="font-editorial text-3xl sm:text-4xl text-[#F4EFEA] leading-snug [text-wrap:balance]"
              >
                {readingLetter.title}
              </h3>

              <div className="text-base sm:text-lg text-[#E5DDD5] leading-[2] whitespace-pre-line">
                {readingLetter.body}
              </div>

              {senderName && (
                <div className="pt-6 border-t border-[#231F28] text-left">
                  <span className="font-editorial text-lg text-[#D9777F]">
                    — {senderName}
                  </span>
                </div>
              )}
            </div>

            {/* Modal Footer Prev/Next Navigation */}
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-t border-[#231F28] bg-[#121015]">
              <button
                type="button"
                disabled={activeLetterIndex <= 0}
                onClick={() => {
                  if (activeLetterIndex > 0) {
                    setReadingLetterId(letters[activeLetterIndex - 1].id);
                  }
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#2A252E] text-xs font-medium text-[#D6CDD7] hover:text-[#F4EFEA] disabled:opacity-35 inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <ChevronRight className="w-4 h-4" />
                <span>الرسالة السابقة</span>
              </button>

              <span className="text-xs text-[#A89FA9] tabular-nums">
                {activeLetterIndex + 1} / {letters.length}
              </span>

              <button
                type="button"
                disabled={activeLetterIndex >= letters.length - 1}
                onClick={() => {
                  if (activeLetterIndex < letters.length - 1) {
                    setReadingLetterId(letters[activeLetterIndex + 1].id);
                  }
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#2A252E] text-xs font-medium text-[#D6CDD7] hover:text-[#F4EFEA] disabled:opacity-35 inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <span>الرسالة التالية</span>
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
