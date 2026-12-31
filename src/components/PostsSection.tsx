import { useState } from 'react';
import { ArrowLeft, Calendar, Gift } from 'lucide-react';
import type { Post, Promotion } from '@/lib/types';

interface PostsSectionProps {
  posts: Post[];
  selected: Post | null;
  onSelect: (post: Post | null) => void;
  promotions: Promotion[];
  onNavigate: (tab: string) => void;
}

export default function PostsSection({ posts, selected, onSelect, promotions, onNavigate }: PostsSectionProps) {
  if (selected) {
    return (
      <article className="mx-auto max-w-3xl px-4 py-10 animate-fade-in-up">
        <button onClick={() => onSelect(null)} className="inline-flex items-center gap-2 text-sm font-semibold text-[#004B87] hover:text-[#F37021] transition-colors mb-6">
          <ArrowLeft size={17} /> Về danh sách bài viết
        </button>
        <h1 className="font-heading text-3xl md:text-4xl text-slate-900 leading-tight">{selected.title}</h1>
        <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
          <Calendar size={15} />
          {new Date(selected.created_at).toLocaleDateString('vi-VN', { day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
        {selected.image_url && (
          <img src={selected.image_url} alt={selected.title} className="mt-6 w-full rounded-2xl object-cover max-h-96 shadow-md" />
        )}
        <div className="mt-8 text-slate-700 leading-relaxed whitespace-pre-wrap">{selected.content}</div>
      </article>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="font-heading text-3xl md:text-4xl text-center text-[#004B87]">Bài viết & chia sẻ</h1>
      <p className="text-center text-slate-500 mt-2">Kiến thức hữu ích về yến sào, cập nhật từ fanpage shop</p>

      {promotions.some((p) => p.active) && (
        <div className="mt-8 rounded-2xl border-2 border-orange-200 bg-orange-50 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Gift size={24} className="text-[#F37021]" />
            <div>
              <p className="font-semibold text-slate-900">Đang có {promotions.filter((p) => p.active).length} chương trình khuyến mãi</p>
              <p className="text-sm text-slate-600">Đừng bỏ lỡ ưu đãi hấp dẫn trong tháng này!</p>
            </div>
          </div>
          <button onClick={() => onNavigate('promotions')} className="rounded-lg bg-[#F37021] px-4 py-2 text-sm font-semibold text-white hover:bg-[#d9611a] transition-colors">
            Xem ngay
          </button>
        </div>
      )}

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <button key={post.id} onClick={() => onSelect(post)} className="group text-left rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-sm hover:shadow-xl transition-all hover:-translate-y-1">
            <div className="aspect-video overflow-hidden bg-slate-100">
              {post.image_url && <img src={post.image_url} alt={post.title} loading="lazy" className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />}
            </div>
            <div className="p-5">
              <p className="text-xs text-[#F37021] font-semibold">
                {new Date(post.created_at).toLocaleDateString('vi-VN', { day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
              <h3 className="font-heading text-lg mt-1 text-slate-900 group-hover:text-[#F37021] transition-colors">{post.title}</h3>
              <p className="text-sm text-slate-500 mt-2 line-clamp-3 leading-relaxed">{post.content}</p>
            </div>
          </button>
        ))}
      </div>
      {posts.length === 0 && <p className="text-center text-slate-400 py-16">Chưa có bài viết nào.</p>}
    </div>
  );
}
