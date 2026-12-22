import { useEffect, useState } from 'react';
import { BookOpen, Heart, Moon, Music2 } from 'lucide-react';
import {
  DEFAULT_KEEPSAKE_BUNDLE,
  DEFAULT_KEEPSAKE_ID,
  KEEPSAKE_IMAGES,
} from './data/defaultKeepsake';
import { fetchKeepsakeBundle } from './services/keepsakeService';
import type { KeepsakeBundle } from './types/keepsake';
import { ResilientImage } from './components/ResilientImage';
import { SongSection } from './components/SongSection';
import { LettersSection } from './components/LettersSection';
import { WhispersSection } from './components/WhispersSection';
import { NfcCardSection } from './components/NfcCardSection';

const noop = () => {};
const noopAsync = async () => {};

export default function App() {
  const [bundle, setBundle] = useState<KeepsakeBundle>(DEFAULT_KEEPSAKE_BUNDLE);
  const [loading, setLoading] = useState(true);
  const [activeSongId, setActiveSongId] = useState<string | null>(
    DEFAULT_KEEPSAKE_BUNDLE.songs[0]?.id ?? null
  );

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const fetched = await fetchKeepsakeBundle(DEFAULT_KEEPSAKE_ID);
        if (!cancelled) {
          setBundle(fetched);
          setActiveSongId(fetched.songs[0]?.id ?? null);
        }
      } catch (err) {
        if (!cancelled) {
          console.error('Failed to load keepsake:', err);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const scrollToFirstSong = () => {
    if (bundle.songs[0]) {
      setActiveSongId(bundle.songs[0].id);
    }
    const el = document.getElementById('songs');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const { profile, songs, letters } = bundle;

  return (
    <div dir="rtl" className="min-h-screen bg-[#0B0A0C] text-[#F4EFEA] pb-20 md:pb-0">
      {/* Clean 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 h-14 bg-[#0B0A0C]/90 backdrop-blur-md border-b border-[#231F28]">
        <div className="max-w-6xl mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#dedication"
            className="font-editorial text-2xl font-bold text-[#F4EFEA] whitespace-nowrap shrink-0"
          >
            ذكرى
          </a>

          {/* Zone 2: 4 concise single-line text nav links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-7 text-sm text-[#BDB4BE]"
          >
            <a
              href="#dedication"
              className="hover:text-[#F4EFEA] underline-offset-8 hover:underline decoration-[#D9777F]/60 transition-colors whitespace-nowrap shrink-0"
            >
              الإهداء
            </a>
            <a
              href="#songs"
              className="hover:text-[#F4EFEA] underline-offset-8 hover:underline decoration-[#D9777F]/60 transition-colors whitespace-nowrap shrink-0"
            >
              الأغاني
            </a>
            <a
              href="#letters"
              className="hover:text-[#F4EFEA] underline-offset-8 hover:underline decoration-[#D9777F]/60 transition-colors whitespace-nowrap shrink-0"
            >
              الرسائل
            </a>
            <a
              href="#whispers"
              className="hover:text-[#F4EFEA] underline-offset-8 hover:underline decoration-[#D9777F]/60 transition-colors whitespace-nowrap shrink-0"
            >
              همسات
            </a>
            <a
              href="#closing"
              className="hover:text-[#F4EFEA] underline-offset-8 hover:underline decoration-[#D9777F]/60 transition-colors whitespace-nowrap shrink-0"
            >
              الختام
            </a>
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={scrollToFirstSong}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#D9777F] text-[#0B0A0C] text-xs font-semibold hover:bg-[#E38B92] transition-colors whitespace-nowrap shrink-0"
            >
              استمعي الآن
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Section 1: Editorial Split Hero & Opening Dedication */}
        <section id="dedication" className="pt-10 sm:pt-16 pb-16 sm:pb-24 scroll-mt-16">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              {/* Leading Reading Column */}
              <div className="lg:col-span-6 flex flex-col justify-between py-2 sm:py-6 space-y-8">
                <div className="space-y-5">
                  <div className="text-xs text-[#A89FA9] flex flex-wrap items-center gap-2">
                    <span>{profile.recipientName || 'إلى أغلى من سكن قلبي'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#D9777F] tabular-nums">8 ديسمبر 2026</span>
                  </div>

                  <h1 className="font-editorial text-[clamp(2.25rem,4.6vw,3.75rem)] leading-[1.22] text-[#F4EFEA] [text-wrap:balance]">
                    {profile.title}
                  </h1>

                  {profile.subtitle && (
                    <p className="text-base sm:text-lg text-[#BDB4BE] leading-relaxed max-w-xl">
                      {profile.subtitle}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-5 pt-2">
                  <button
                    type="button"
                    onClick={scrollToFirstSong}
                    className="min-h-[48px] px-7 py-3 rounded-xl bg-[#D9777F] text-[#0B0A0C] text-sm font-semibold hover:bg-[#E38B92] transition-colors whitespace-nowrap"
                  >
                    استمعي لأغنيتنا الأولى
                  </button>

                  <a
                    href="#letters"
                    className="min-h-[44px] inline-flex items-center text-sm font-medium text-[#D6CDD7] hover:text-[#F4EFEA] underline underline-offset-8 decoration-[#3E3745] hover:decoration-[#D9777F] transition-colors whitespace-nowrap"
                  >
                    اقرئي الرسائل المحفوظة
                  </a>
                </div>
              </div>

              {/* Matching Height Editorial Visual */}
              <div className="lg:col-span-6">
                <div className="relative rounded-3xl overflow-hidden border border-[#2A252E] bg-[#151318] min-h-[290px] sm:min-h-[380px] lg:h-full">
                  <ResilientImage
                    src={KEEPSAKE_IMAGES.heroMoonlight}
                    alt="قطرات مطر هادئة على نافذة ليلية تعكس أضواء المدينة الدافئة"
                    fallbackTitle={profile.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A0C]/85 via-[#0B0A0C]/20 to-transparent" />
                  <div className="absolute bottom-0 inset-x-0 p-6 flex items-center justify-between gap-4 text-xs text-[#D6CDD7]">
                    <span>{profile.senderName}</span>
                    <span className="tabular-nums text-[#A89FA9]">
                      {songs.length} أغاني · {letters.length} رسائل
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Airy Opening Dedication Prose Strip with Fixed Special Date */}
            <div className="mt-14 sm:mt-20 py-10 sm:py-14 border-y border-[#231F28]">
              <div className="max-w-3xl mx-auto text-center space-y-6">
                <div className="space-y-1.5">
                  <div className="font-editorial text-2xl sm:text-3xl text-[#D9777F] tabular-nums">
                    8 ديسمبر 2026
                  </div>
                  <div className="text-xs text-[#A89FA9]">
                    تاريخٌ مميز محفور في القلب لا يتغير أبداً
                  </div>
                </div>
                {loading ? (
                  <p className="text-sm text-[#A89FA9]">جاري فتح بطاقة الذكرى...</p>
                ) : (
                  <p className="font-editorial text-xl sm:text-2xl text-[#E8E0D8] leading-[1.95] whitespace-pre-line">
                    {profile.openingNote}
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Dedicated YouTube Songs */}
        <SongSection
          songs={songs}
          activeSongId={activeSongId}
          onSelectSong={setActiveSongId}
          editMode={false}
          onAddSong={noop}
          onEditSong={noop}
          onDeleteSong={noopAsync}
        />

        {/* Section 3: Titled Chapters & Love Letters */}
        <LettersSection
          letters={letters}
          senderName={profile.senderName}
          editMode={false}
          onAddLetter={noop}
          onEditLetter={noop}
          onDeleteLetter={noopAsync}
        />

        {/* Section 4: Romantic Whispers & Short Love Notes */}
        <WhispersSection />

        {/* Section 5: Closing Promise */}
        <NfcCardSection
          closingPromise={profile.closingPromise}
          senderName={profile.senderName}
          recipientName={profile.recipientName}
          specialDate="8 ديسمبر 2026"
        />
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#231F28] py-8">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-wrap items-center justify-between gap-4 text-xs text-[#8E8690]">
          <div className="flex items-center gap-2">
            <span>ذكرى تبقى بيننا</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums text-[#A89FA9]">8 ديسمبر 2026</span>
          </div>
          <span>{profile.senderName}</span>
        </div>
      </footer>

      {/* Mobile Thumb-Zone Bottom Navigation (compact h-14, hidden on md+) */}
      <nav
        aria-label="التنقل السريع"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0E0C10]/95 backdrop-blur-md border-t border-[#231F28] pb-safe"
      >
        <div className="grid grid-cols-4 h-14 items-center">
          <a
            href="#dedication"
            className="min-h-[44px] flex flex-col items-center justify-center gap-1 text-[#BDB4BE] hover:text-[#F4EFEA]"
          >
            <Heart className="w-4 h-4" strokeWidth={1.75} />
            <span className="text-[11px] font-medium">الإهداء</span>
          </a>
          <a
            href="#songs"
            className="min-h-[44px] flex flex-col items-center justify-center gap-1 text-[#BDB4BE] hover:text-[#F4EFEA]"
          >
            <Music2 className="w-4 h-4" strokeWidth={1.75} />
            <span className="text-[11px] font-medium">الأغاني</span>
          </a>
          <a
            href="#letters"
            className="min-h-[44px] flex flex-col items-center justify-center gap-1 text-[#BDB4BE] hover:text-[#F4EFEA]"
          >
            <BookOpen className="w-4 h-4" strokeWidth={1.75} />
            <span className="text-[11px] font-medium">الرسائل</span>
          </a>
          <a
            href="#closing"
            className="min-h-[44px] flex flex-col items-center justify-center gap-1 text-[#BDB4BE] hover:text-[#F4EFEA]"
          >
            <Moon className="w-4 h-4" strokeWidth={1.75} />
            <span className="text-[11px] font-medium">الختام</span>
          </a>
        </div>
      </nav>
    </div>
  );
}
