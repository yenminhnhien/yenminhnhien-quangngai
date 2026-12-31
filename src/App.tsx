import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Product, Promotion, Post } from '@/lib/types';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Home from '@/components/Home';
import ProductSection from '@/components/ProductSection';
import PostsSection from '@/components/PostsSection';
import ContactSection from '@/components/ContactSection';
import AdminPanel from '@/components/AdminPanel';
import AdminPage from '@/components/AdminPage';
import ChatWidget from '@/components/ChatWidget';

export default function App() {
  const [tab, setTab] = useState(() => (window.location.hash === '#/admin' ? 'admin' : 'home'));
  const [products, setProducts] = useState<Product[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [prodRes, promoRes, postRes] = await Promise.all([
      supabase.from('products').select('*').order('created_at', { ascending: false }),
      supabase.from('promotions').select('*').order('created_at', { ascending: false }),
      supabase.from('posts').select('*').order('created_at', { ascending: false }),
    ]);
    if (prodRes.data) setProducts(prodRes.data as Product[]);
    if (promoRes.data) setPromotions(promoRes.data as Promotion[]);
    if (postRes.data) setPosts(postRes.data as Post[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const navigate = (t: string) => {
    setTab(t);
    if (t !== 'posts') setSelectedPost(null);
    if (t === 'admin') {
      window.location.hash = '#/admin';
    } else if (window.location.hash === '#/admin') {
      history.replaceState(null, '', window.location.pathname);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onHashChange = () => {
      const isAdmin = window.location.hash === '#/admin';
      setTab(isAdmin ? 'admin' : 'home');
      if (isAdmin) setSelectedPost(null);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const activePromotions = promotions.filter((p) => p.active);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header activeTab={tab} onNavigate={navigate} />
      <main className="flex-1">
        {loading ? (
          <div className="flex items-center justify-center py-32">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#004B87] border-t-transparent" />
          </div>
        ) : (
          <>
            {tab === 'home' && (
              <Home
                products={products}
                posts={posts}
                promotions={promotions}
                onNavigate={navigate}
                onSelectPost={(p) => { setSelectedPost(p); setTab('posts'); window.scrollTo({ top: 0 }); }}
              />
            )}
            {(tab === 'adult' || tab === 'child') && <ProductSection products={products} category={tab} />}
            {tab === 'promotions' && (
              <div className="mx-auto max-w-7xl px-4 py-10">
                <h1 className="font-heading text-3xl md:text-4xl text-center text-[#F37021]">Khuyến mãi</h1>
                <p className="text-center text-slate-500 mt-2">Các ưu đãi đặc biệt từ Yến Minh Nhiên</p>
                <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {activePromotions.length === 0 && (
                    <p className="col-span-full text-center text-slate-400 py-12">Hiện chưa có khuyến mãi nào. Quay lại sau nhé!</p>
                  )}
                  {activePromotions.map((promo) => (
                    <div key={promo.id} className="flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-xl transition-all hover:-translate-y-1">
                      <div className="aspect-video overflow-hidden bg-orange-50 relative">
                        {promo.image_url && <img src={promo.image_url} alt={promo.title} loading="lazy" className="h-full w-full object-cover" />}
                        {promo.discount_percent && (
                          <span className="absolute top-3 right-3 rounded-full bg-[#ED1C24] px-3 py-1 text-sm font-bold text-white shadow">
                            -{promo.discount_percent}%
                          </span>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="font-heading text-lg text-slate-900">{promo.title}</h3>
                        <p className="text-sm text-slate-500 mt-2 leading-relaxed flex-1">{promo.description}</p>
                        {(promo.start_date || promo.end_date) && (
                          <p className="mt-3 text-xs text-slate-400">
                            {promo.start_date && new Date(promo.start_date).toLocaleDateString('vi-VN')}
                            {' → '}
                            {promo.end_date && new Date(promo.end_date).toLocaleDateString('vi-VN')}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {tab === 'posts' && (
              <PostsSection
                posts={posts}
                selected={selectedPost}
                onSelect={setSelectedPost}
                promotions={promotions}
                onNavigate={navigate}
              />
            )}
            {tab === 'contact' && <ContactSection />}
            {tab === 'admin' && (
              <AdminPage products={products} promotions={promotions} posts={posts} onRefresh={fetchData} />
            )}
          </>
        )}
      </main>
      <Footer onNavigate={navigate} />
      <ChatWidget />
    </div>
  );
}
