import { useState, useEffect } from 'react';
import { Phone, MessageSquareText, Users, Baby } from 'lucide-react';
import type { Product, Post } from '@/lib/types';
import { CONTACT } from '@/lib/types';
import ProductCard from '@/components/ProductCard';

interface ProductSectionProps {
  products: Product[];
  category: 'adult' | 'child';
}

export default function ProductSection({ products, category }: ProductSectionProps) {
  const isChild = category === 'child';
  const filtered = products.filter((p) => p.category === category);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className={`rounded-3xl p-8 md:p-10 mb-8 text-white ${isChild ? 'bg-gradient-to-r from-[#F37021] to-[#f9914e]' : 'bg-gradient-to-r from-[#004B87] to-[#0069b4]'}`}>
        <div className="flex items-center gap-3">
          {isChild ? <Baby size={32} /> : <Users size={32} />}
          <h1 className="font-heading text-3xl md:text-4xl">
            {isChild ? 'Yến cho trẻ em' : 'Yến cho người lớn'}
          </h1>
        </div>
        <p className="mt-3 max-w-2xl text-white/85 leading-relaxed">
          {isChild
            ? 'Dòng yến được thiết kế riêng cho bé: vị trái cây tươiMath, sữa ngọt dịu, hàm lượng dưỡng chất cân bằng giúp bé ăn ngon, ngủ sâu và phát triển toàn diện.'
            : 'Dòng yến cao cấp dành cho người bận rộn, người sau ốm dậy, phụ nữ sau sinh và người lớn tuổi. Bổ sung năng lượng, tăng đề kháng mỗi ngày.'}
        </p>
      </div>

      {filtered.length === 0 ? (
        <p className="text-center text-slate-400 py-16">Chưa có sản phẩm trong mục này.</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
