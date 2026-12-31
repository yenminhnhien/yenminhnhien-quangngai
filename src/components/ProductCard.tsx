import { useState } from 'react';
import { Phone, ShoppingCart, Sparkles } from 'lucide-react';
import type { Product } from '@/lib/types';
import { CONTACT } from '@/lib/types';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const [imgOk, setImgOk] = useState(true);
  const hasSale = product.sale_price != null && product.sale_price < product.price;
  const discount = hasSale ? Math.round(((product.price - (product.sale_price ?? 0)) / product.price) * 100) : 0;

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
      <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-orange-50 to-blue-50">
        {product.image_url && imgOk ? (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            onError={() => setImgOk(false)}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Sparkles size={48} className="text-[#F37021]/40" />
          </div>
        )}
        {hasSale && (
          <span className="absolute top-3 left-3 rounded-full bg-[#ED1C24] px-2.5 py-1 text-xs font-bold text-white shadow">
            -{discount}%
          </span>
        )}
        <span
          className={`absolute top-3 right-3 rounded-full px-2.5 py-1 text-xs font-semibold text-white shadow ${
            product.category === 'child' ? 'bg-[#F37021]' : 'bg-[#004B87]'
          }`}
        >
          {product.category === 'child' ? 'Trẻ em' : 'Người lớn'}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-heading text-base text-slate-900 mb-1">{product.name}</h3>
        <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed flex-1">{product.description}</p>
        <div className="mt-3 flex items-end gap-2">
          {hasSale && <span className="text-sm text-slate-400 line-through">{product.price.toLocaleString('vi-VN')}đ</span>}
          <span className={`font-bold text-lg ${hasSale ? 'text-[#ED1C24]' : 'text-[#004B87]'}`}>
            {(hasSale ? product.sale_price! : product.price).toLocaleString('vi-VN')}đ
          </span>
        </div>
        <div className="mt-3 flex gap-2">
          <a
            href={`tel:${CONTACT.phone}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#004B87] px-3 py-2 text-sm font-semibold text-white hover:bg-[#003a6b] transition-colors"
          >
            <Phone size={15} /> Đặt hàng
          </a>
          <a
            href={`https://zalo.me/${CONTACT.zalo}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-lg border-2 border-[#F37021] px-3 py-2 text-sm font-semibold text-[#F37021] hover:bg-[#F37021] hover:text-white transition-colors"
            aria-label="Nhắn Zalo đặt hàng"
          >
            <ShoppingCart size={15} />
          </a>
        </div>
      </div>
    </div>
  );
}
