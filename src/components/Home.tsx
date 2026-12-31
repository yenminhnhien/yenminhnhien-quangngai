import { Phone, MessageSquareText, MapPin, Facebook, Clock, Gift, Baby, Users, ChevronRight } from 'lucide-react';
import type { Product, Post, Promotion } from '@/lib/types';
import { CONTACT } from '@/lib/types';
import ProductCard from '@/components/ProductCard';
import PromoBanner from '@/components/PromoBanner';

interface HomeProps {
  products: Product[];
  posts: Post[];
  promotions: Promotion[];
  onNavigate: (tab: string) => void;
  onSelectPost: (post: Post) => void;
}

export default function Home({ products, posts, promotions, onNavigate, onSelectPost }: HomeProps) {
  const featured = products.slice(0, 4);

  return (
    <div>
      <section className="bg-gradient-to-br from-[#004B87] via-[#005a9e] to-[#0069b4] text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 md:py-20 grid gap-8 lg:grid-cols-2 items-center">
          <div className="animate-fade-in-up">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm backdrop-blur">
              <Gift size={15} className="text-[#F37021]" /> Yến sào nguyên chất 100%
            </span>
            <h1 className="font-heading text-4xl md:text-5xl mt-4 leading-tight">
              Món quà sức khỏe<br /><span className="text-[#F37021]">cho cả gia đình</span>
            </h1>
            <p className="mt-4 text-white/85 leading-relaxed max-w-lg">
              Yến Minh Nhiên chưng thủ công từng hộp yến với trọn vẹn tâm huyết Quảng Ngãi - từ dòng cao cấp cho người lớn đến vị trái cây dễ thương cho bé.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={() => onNavigate('adult')} className="inline-flex items-center gap-2 rounded-xl bg-[#F37021] px-5 py-2.5 font-semibold hover:bg-[#d9611a] hover:scale-105 transition-all shadow-lg">
                <Users size={17} /> Yến cho người lớn
              </button>
              <button onClick={() => onNavigate('child')} className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-5 py-2.5 font-semibold backdrop-blur hover:bg-white/25 transition-all">
                <Baby size={17} /> Yến cho trẻ em
              </button>
            </div>
          </div>
          <div className="relative hidden lg:block">
            <div className="grid grid-cols-2 gap-4">
              {featured.slice(0, 4).map((p) => (
                <div key={p.id} className="rounded-2xl overflow-hidden bg-white/10 backdrop-blur border border-white/20 aspect-square">
                  {p.image_url && <img src={p.image_url} alt={p.name} className="h-full w-full object-cover" />}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <PromoBanner promotions={promotions.filter((p) => p.active)} />

      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-3 justify-center">
          <button onClick={() => onNavigate('adult')} className="inline-flex items-center gap-1.5 rounded-xl bg-[#004B87] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#003a6b] transition-colors">
            Xem tất cả yến người lớn <ChevronRight size={16} />
          </button>
          <button onClick={() => onNavigate('child')} className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#004B87] px-6 py-2.5 text-sm font-semibold text-[#004B87] hover:bg-[#004B87] hover:text-white transition-colors">
            Xem yến cho trẻ em <ChevronRight size={16} />
          </button>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10">
        <h2 className="font-heading text-2xl md:text-3xl text-center text-[#004B87]">Bài viết mới nhất</h2>
        <p className="text-center text-slate-500 mt-2 text-sm">Kinh nghiệm và kiến thức về yến sào từ fanpage shop</p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {posts.slice(0, 3).map((post) => (
            <button key={post.id} onClick={() => onSelectPost(post)} className="group text-left rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-sm hover:shadow-xl transition-all hover:-translate-y-1">
              <div className="aspect-video overflow-hidden bg-slate-100">
                {post.image_url && <img src={post.image_url} alt={post.title} loading="lazy" className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />}
              </div>
              <div className="p-4">
                <p className="text-xs text-[#F37021] font-semibold">
                  {new Date(post.created_at).toLocaleDateString('vi-VN', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
                <h3 className="font-heading text-base mt-1 text-slate-900 group-hover:text-[#F37021] transition-colors">{post.title}</h3>
                <p className="text-sm text-slate-500 mt-2 line-clamp-2">{post.content}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="rounded-3xl bg-gradient-to-r from-[#004B87] to-[#0069b4] p-8 md:p-12 text-white grid gap-8 md:grid-cols-3">
          <div>
            <h3 className="font-heading text-2xl">Liên hệ với shop</h3>
            <p className="mt-2 text-white/80 text-sm leading-relaxed">Gọi điện hoặc nhắn Zalo để được tư vấn miễn phí về loại yến phù hợp.</p>
          </div>
          <div className="md:col-span-2 grid gap-3 sm:grid-cols-2">
            <a href={`tel:${CONTACT.phone}`} className="flex items-center gap-3 rounded-xl bg-white/10 backdrop-blur p-4 hover:bg-white/20 transition-colors">
              <Phone size={22} className="text-[#F37021]" />
              <div><p className="text-xs text-white/70">Điện thoại</p><p className="font-semibold">{CONTACT.phone}</p></div>
            </a>
            <a href={`https://zalo.me/${CONTACT.zalo}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl bg-white/10 backdrop-blur p-4 hover:bg-white/20 transition-colors">
              <MessageSquareText size={22} className="text-[#F37021]" />
              <div><p className="text-xs text-white/70">Zalo</p><p className="font-semibold">{CONTACT.zalo}</p></div>
            </a>
            <div className="flex items-center gap-3 rounded-xl bg-white/10 backdrop-blur p-4 sm:col-span-2">
              <MapPin size={22} className="text-[#F37021] shrink-0" />
              <div><p className="text-xs text-white/70">Địa chỉ</p><p className="font-semibold">{CONTACT.address}</p></div>
            </div>
            <a href={CONTACT.facebook} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl bg-white/10 backdrop-blur p-4 hover:bg-white/20 transition-colors sm:col-span-2">
              <Facebook size={22} className="text-[#F37021]" />
              <div><p className="text-xs text-white/70">Fanpage</p><p className="font-semibold">facebook.com/ngan.thu.3</p></div>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
