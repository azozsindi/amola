import { useState } from 'react';
import { Heart, RefreshCw } from 'lucide-react';
import { ROMANTIC_WHISPERS } from '../data/defaultKeepsake';

export function WhispersSection() {
  const [featuredIndex, setFeaturedIndex] = useState(0);

  const handleNextWhisper = () => {
    setFeaturedIndex((prev) => (prev + 1) % ROMANTIC_WHISPERS.length);
  };

  return (
    <section
      id="whispers"
      className="py-16 sm:py-24 border-t border-[#231F28] scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-12">
        {/* Section Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2 max-w-xl">
            <div className="text-xs text-[#A89FA9] flex items-center gap-2">
              <span>03</span>
              <span aria-hidden="true">·</span>
              <span>همسات حب</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{ROMANTIC_WHISPERS.length} همسة</span>
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#F4EFEA] [text-wrap:balance]">
              كلمات صغيرة من قلبي لكِ كلما اشتقتِ
            </h2>
          </div>

          <button
            type="button"
            onClick={handleNextWhisper}
            className="min-h-[44px] px-5 py-2.5 rounded-xl border border-[#352E3C] bg-[#17141C] text-xs font-medium text-[#F4EFEA] hover:border-[#D9777F]/60 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#D9777F]" />
            <span>همسة أخرى لقلبكِ</span>
          </button>
        </div>

        {/* Interactive Featured Whisper Spotlight */}
        <div className="bg-[#151318] border border-[#2A252E] rounded-3xl p-8 sm:p-12 text-center space-y-5">
          <Heart className="w-5 h-5 text-[#D9777F] mx-auto" strokeWidth={1.6} />
          <p
            key={featuredIndex}
            className="font-editorial text-2xl sm:text-4xl text-[#F4EFEA] leading-[1.7] max-w-3xl mx-auto [text-wrap:balance]"
          >
            «{ROMANTIC_WHISPERS[featuredIndex]}»
          </p>
          <div className="text-xs text-[#A89FA9] tabular-nums">
            {featuredIndex + 1} / {ROMANTIC_WHISPERS.length}
          </div>
        </div>

        {/* Serene Editorial Grid of Romantic Lines (hairline dividers, no clutter) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-2">
          {ROMANTIC_WHISPERS.map((whisper, idx) => {
            const num = String(idx + 1).padStart(2, '0');
            const isSelected = idx === featuredIndex;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setFeaturedIndex(idx)}
                className={`text-right py-5 border-b border-[#231F28] transition-colors group ${
                  isSelected ? 'border-[#D9777F]/60' : 'hover:border-[#3E3745]'
                }`}
              >
                <div className="text-[11px] text-[#8E8690] tabular-nums mb-2">
                  {num}
                </div>
                <p
                  className={`font-editorial text-lg leading-relaxed transition-colors ${
                    isSelected
                      ? 'text-[#F4EFEA]'
                      : 'text-[#CFC6D0] group-hover:text-[#F4EFEA]'
                  }`}
                >
                  {whisper}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
