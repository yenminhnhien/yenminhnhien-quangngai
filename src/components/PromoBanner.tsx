import { Gift, Calendar, ArrowRight } from 'lucide-react';
import type { Promotion } from '@/lib/types';

interface PromoBannerProps {
  promotions: Promotion[];
}

export default function PromoBanner({ promotions }: PromoBannerProps) {
  if (promotions.length === 0) return null;
  const featured = promotions[0];
  const rest = promotions.slice(1, 3);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#ED1C24] to-[#F37021] p-8 text-white shadow-xl">
          <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10" />
          <div className="absolute -right-2 top-16 h-28 w-28 rounded-full bg-white/10" />
          {featured.image_url && (
            <img
              src={featured.image_url}
              alt={featured.title}
              className="absolute inset-0 h-full w-full object-cover opacity-25"
            />
          )}
          <div className="relative">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/25 px-3 py-1 text-sm font-semibold backdrop-blur">
              <Gift size={14} /> Ưu đãi nổi bật
            </span>
            <h3 className="font-heading text-3xl mt-4 leading-tight">{featured.title}</h3>
            <p className="mt-3 text-white/90 leading-relaxed">{featured.description}</p>
            {featured.discount_percent && (
              <p className="font-heading text-5xl mt-4">-{featured.discount_percent}%</p>
            )}
            {(featured.start_date || featured.end_date) && (
              <p className="mt-4 flex items-center gap-2 text-sm text-white/85">
                <Calendar size={15} />
                {featured.start_date && new Date(featured.start_date).toLocaleDateString('vi-VN')}
                {' - '}
                {featured.end_date && new Date(featured.end_date).toLocaleDateString('vi-VN')}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {rest.map((promo) => (
            <div key={promo.id} className="flex flex-col rounded-3xl bg-white border-2 border-orange-100 p-6 shadow-sm hover:shadow-lg transition-shadow">
              <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-orange-50 px-3 py-1 text-sm font-semibold text-[#F37021]">
                <Gift size={14} /> {promo.discount_percent ? `Giảm ${promo.discount_percent}%` : 'Quà tặng'}
              </span>
              <h4 className="font-heading text-lg mt-3 text-slate-900">{promo.title}</h4>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed flex-1">{promo.description}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#004B87]">
                Xem chi tiết <ArrowRight size={15} />
              </span>
            </div>
          ))}
          {rest.length === 0 && (
            <div className="sm:col-span-2 flex items-center justify-center rounded-3xl border-2 border-dashed border-orange-200 p-8 text-slate-400">
              <Gift size={28} className="mr-2 text-[#F37021]/50" />
              Các ưu đãi khác sắp ra mắt
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
