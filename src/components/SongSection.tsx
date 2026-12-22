import { ExternalLink, Music2, Play } from 'lucide-react';
import type { SongItem } from '../types/keepsake';
import { ResilientImage } from './ResilientImage';

interface SongSectionProps {
  songs: SongItem[];
}

export function SongSection({ songs }: SongSectionProps) {
  const featuredSongs = songs.slice(0, 2);
  const restSongs = songs.slice(2);

  return (
    <section
      id="songs"
      className="py-16 sm:py-24 border-t border-[#231F28] scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
        {/* Section Header */}
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs text-[#A89FA9] flex items-center gap-2">
            <span>01</span>
            <span aria-hidden="true">·</span>
            <span>الأغاني المهداة</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{songs.length} أغنية على يوتيوب</span>
          </div>
          <h2 className="font-editorial text-3xl sm:text-4xl text-[#F4EFEA] [text-wrap:balance]">
            أغانٍ تحكي ما لم نستطع قوله
          </h2>
          <p className="text-sm text-[#A89FA9] leading-relaxed">
            اضغطي على أي أغنية لفتحها مباشرة على يوتيوب والاستماع لها متى ما اشتقتِ.
          </p>
        </div>

        {songs.length === 0 ? (
          <div className="bg-[#151318] border border-[#2A252E] rounded-2xl p-10 text-center space-y-3">
            <Music2 className="w-7 h-7 text-[#A89FA9] mx-auto" strokeWidth={1.5} />
            <p className="text-sm text-[#A89FA9]">لا توجد أغانٍ حالياً.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Signature Two Featured YouTube Link Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {featuredSongs.map((song, idx) => {
                const trackNumber = String(idx + 1).padStart(2, '0');
                const thumbUrl = `https://i.ytimg.com/vi/${song.youtubeId}/hqdefault.jpg`;

                return (
                  <a
                    key={song.id}
                    href={song.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group bg-[#151318] border border-[#2A252E] hover:border-[#D9777F]/60 rounded-2xl overflow-hidden flex flex-col transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9777F]"
                  >
                    <div className="relative aspect-video w-full bg-[#09080A] overflow-hidden">
                      <ResilientImage
                        src={thumbUrl}
                        alt={song.title}
                        fallbackTitle={song.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A0C]/90 via-[#0B0A0C]/35 to-transparent" />

                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="w-14 h-14 rounded-full bg-[#D9777F] text-[#0B0A0C] flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-105">
                          <Play className="w-5 h-5 fill-current mr-0.5" />
                        </span>
                      </div>

                      <div className="absolute bottom-3 inset-x-4 flex items-center justify-between text-xs text-[#E5DDD5]">
                        <span className="tabular-nums">{trackNumber}</span>
                        <span className="inline-flex items-center gap-1.5 text-[#F4EFEA]">
                          <span>تشغيل على يوتيوب</span>
                          <ExternalLink className="w-3.5 h-3.5 text-[#D9777F]" />
                        </span>
                      </div>
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between space-y-3">
                      <div className="space-y-1.5">
                        <div className="text-xs text-[#A89FA9]">{song.artist}</div>
                        <h3 className="font-editorial text-2xl text-[#F4EFEA] group-hover:text-[#F8E2E4] transition-colors leading-snug">
                          {song.title}
                        </h3>
                        {song.dedication && (
                          <p className="text-sm text-[#BDB4BE] leading-relaxed pt-1">
                            {song.dedication}
                          </p>
                        )}
                      </div>
                    </div>
                  </a>
                );
              })}
            </div>

            {/* Complete Deep Romantic YouTube Links Grid */}
            {restSongs.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {restSongs.map((song, idx) => {
                  const trackNumber = String(idx + 3).padStart(2, '0');

                  return (
                    <a
                      key={song.id}
                      href={song.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group bg-[#151318] border border-[#2A252E] hover:border-[#D9777F]/55 hover:bg-[#1A1620] rounded-2xl p-5 flex items-start gap-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9777F]"
                    >
                      <span className="min-w-[44px] min-h-[44px] rounded-xl bg-[#211D26] group-hover:bg-[#D9777F] text-[#D9777F] group-hover:text-[#0B0A0C] flex items-center justify-center shrink-0 transition-colors">
                        <Play className="w-4 h-4 fill-current" />
                      </span>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2 text-xs text-[#A89FA9] min-w-0">
                            <span className="tabular-nums shrink-0">{trackNumber}</span>
                            {song.artist && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="truncate">{song.artist}</span>
                              </>
                            )}
                          </div>
                          <ExternalLink className="w-3.5 h-3.5 text-[#8E8690] group-hover:text-[#D9777F] shrink-0 transition-colors" />
                        </div>

                        <h3 className="font-editorial text-xl text-[#F4EFEA] leading-snug">
                          {song.title}
                        </h3>

                        {song.dedication && (
                          <p className="text-xs sm:text-sm text-[#BDB4BE] leading-relaxed">
                            {song.dedication}
                          </p>
                        )}
                      </div>
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
