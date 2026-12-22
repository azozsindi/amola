import { KEEPSAKE_IMAGES } from '../data/defaultKeepsake';
import { ResilientImage } from './ResilientImage';

interface NfcCardSectionProps {
  closingPromise: string;
  senderName: string;
  recipientName: string;
  specialDate?: string;
}

export function NfcCardSection({
  closingPromise,
  senderName,
  recipientName,
  specialDate = '8 ديسمبر 2026',
}: NfcCardSectionProps) {
  return (
    <section
      id="closing"
      className="py-16 sm:py-24 border-t border-[#231F28] scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        {/* Atmospheric Closing Promise Banner */}
        <div className="relative rounded-3xl overflow-hidden border border-[#2A252E] min-h-[320px] sm:min-h-[380px] flex items-end">
          <ResilientImage
            src={KEEPSAKE_IMAGES.nightSea}
            alt="أفق بحر هادئ تحت ضوء الهلال ليلاً"
            fallbackTitle="في أمان الله"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A0C] via-[#0B0A0C]/65 to-[#0B0A0C]/25" />

          <div className="relative z-10 w-full p-7 sm:p-12 max-w-3xl space-y-5">
            <div className="text-xs text-[#D6CDD7] flex flex-wrap items-center gap-2">
              {recipientName && <span>{recipientName}</span>}
              {recipientName && specialDate && <span aria-hidden="true">·</span>}
              {specialDate && (
                <span className="text-[#D9777F] tabular-nums">{specialDate}</span>
              )}
            </div>
            <blockquote className="font-editorial text-2xl sm:text-4xl text-[#F4EFEA] leading-relaxed [text-wrap:balance]">
              {closingPromise}
            </blockquote>
            {senderName && (
              <div className="text-sm font-medium text-[#D9777F]">
                — {senderName}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
