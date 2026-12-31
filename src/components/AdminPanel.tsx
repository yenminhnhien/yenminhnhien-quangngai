import { useState } from 'react';
import { Loader2, X, Plus, Pencil, Trash2, Package, Gift as GiftIcon, Newspaper, ImageIcon } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAdminAuth } from '@/lib/auth';
import type { Product, Promotion, Post } from '@/lib/types';

type Tab = 'products' | 'promotions' | 'posts';

interface AdminPanelProps {
  products: Product[];
  promotions: Promotion[];
  posts: Post[];
  onRefresh: () => void;
}

const emptyProduct = { name: '', description: '', price: '', sale_price: '', image_url: '', category: 'adult' as 'adult' | 'child', published: true };
const emptyPromotion = { title: '', description: '', discount_percent: '', image_url: '', start_date: '', end_date: '', active: true };
const emptyPost = { title: '', content: '', image_url: '', published: true };

const inputCls = 'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#004B87] focus:border-transparent';
const labelCls = 'block text-xs font-semibold text-slate-600 mb-1';

export default function AdminPanel({ products, promotions, posts, onRefresh }: AdminPanelProps) {
  const { profile } = useAdminAuth();
  const [tab, setTab] = useState<Tab>('products');
  const [uploading, setUploading] = useState(false);

  const uploadImage = async (file: File, onDone: (url: string) => void) => {
    setUploading(true);
    const ext = file.name.split('.').pop() || 'jpg';
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage.from('media').upload(path, file, { contentType: file.type });
    if (error) {
      window.alert('Không tải được ảnh: ' + error.message);
    } else {
      onDone(supabase.storage.from('media').getPublicUrl(path).data.publicUrl);
    }
    setUploading(false);
  };
  const [editing, setEditing] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<typeof emptyProduct & { category: string }>(emptyProduct);
  const [promoForm, setPromoForm] = useState(emptyPromotion);
  const [postForm, setPostForm] = useState(emptyPost);

  const resetForms = () => {
    setForm(emptyProduct);
    setPromoForm(emptyPromotion);
    setPostForm(emptyPost);
    setEditing(null);
    setShowForm(false);
  };

  const handleSaveProduct = async () => {
    if (!form.name.trim() || !form.price) return;
    setSaving(true);
    const payload = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      sale_price: form.sale_price ? Number(form.sale_price) : null,
      image_url: form.image_url,
      category: form.category,
      published: form.published,
    };
    const { error } = editing
      ? await supabase.from('products').update(payload).eq('id', editing)
      : await supabase.from('products').insert(payload);
    if (error) window.alert('Không lưu được sản phẩm: ' + error.message);
    setSaving(false);
    resetForms();
    onRefresh();
  };

  const handleSavePromotion = async () => {
    if (!promoForm.title.trim()) return;
    setSaving(true);
    const payload = {
      title: promoForm.title,
      description: promoForm.description,
      discount_percent: promoForm.discount_percent ? Number(promoForm.discount_percent) : null,
      image_url: promoForm.image_url,
      start_date: promoForm.start_date || null,
      end_date: promoForm.end_date || null,
      active: promoForm.active,
    };
    const { error } = editing
      ? await supabase.from('promotions').update(payload).eq('id', editing)
      : await supabase.from('promotions').insert(payload);
    if (error) window.alert('Không lưu được khuyến mãi: ' + error.message);
    setSaving(false);
    resetForms();
    onRefresh();
  };

  const handleSavePost = async () => {
    if (!postForm.title.trim()) return;
    setSaving(true);
    const { error } = editing
      ? await supabase.from('posts').update(postForm).eq('id', editing)
      : await supabase.from('posts').insert(postForm);
    if (error) window.alert('Không lưu được bài viết: ' + error.message);
    setSaving(false);
    resetForms();
    onRefresh();
  };

  const handleDelete = async (table: 'products' | 'promotions' | 'posts', id: string) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa mục này?')) return;
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) window.alert('Không xóa được: ' + error.message);
    onRefresh();
  };

  const startEditProduct = (p: Product) => {
    setEditing(p.id);
    setShowForm(true);
    setForm({
      name: p.name,
      description: p.description,
      price: String(p.price),
      sale_price: p.sale_price ? String(p.sale_price) : '',
      image_url: p.image_url,
      category: p.category,
      published: p.published,
    });
  };

  const startEditPromotion = (p: Promotion) => {
    setEditing(p.id);
    setShowForm(true);
    setPromoForm({
      title: p.title,
      description: p.description,
      discount_percent: p.discount_percent ? String(p.discount_percent) : '',
      image_url: p.image_url,
      start_date: p.start_date ?? '',
      end_date: p.end_date ?? '',
      active: p.active,
    });
  };

  const startEditPost = (p: Post) => {
    setEditing(p.id);
    setShowForm(true);
    setPostForm({ title: p.title, content: p.content, image_url: p.image_url, published: p.published });
  };

  const tabs: { id: Tab; label: string; icon: typeof Package; count: number }[] = [
    { id: 'products', label: 'Sản phẩm', icon: Package, count: products.length },
    { id: 'promotions', label: 'Khuyến mãi', icon: GiftIcon, count: promotions.length },
    { id: 'posts', label: 'Bài viết', icon: Newspaper, count: posts.length },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-heading text-2xl text-[#004B87]">Khu vực quản trị</h2>
          <p className="text-sm text-slate-500">Thêm, sửa, xóa sản phẩm, khuyến mãi và bài viết của shop</p>
        </div>
        <button
          onClick={() => { resetForms(); setShowForm(true); }}
          className="inline-flex items-center gap-2 rounded-lg bg-[#F37021] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#d9611a] transition-colors shadow-sm"
        >
          <Plus size={17} /> Thêm mới
        </button>
      </div>

      <div className="flex gap-2 mb-6 border-b border-slate-200 overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => { setTab(t.id); resetForms(); }}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
              tab === t.id ? 'border-[#F37021] text-[#F37021]' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <t.icon size={16} /> {t.label} ({t.count})
          </button>
        ))}
      </div>

      {showForm && tab === 'products' && (
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm animate-fade-in-up">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-lg text-slate-900">{editing ? 'Sửa sản phẩm' : 'Thêm sản phẩm mới'}</h3>
            <button onClick={resetForms} className="p-1 text-slate-400 hover:text-slate-700"><X size={20} /></button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Tên sản phẩm *</label>
              <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="VD: Yến chưng đường phèn" />
            </div>
            <div>
              <label className={labelCls}>Danh mục</label>
              <select className={inputCls} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as 'adult' | 'child' })}>
                <option value="adult">Dành cho người lớn</option>
                <option value="child">Dành cho trẻ em</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Giá (VNĐ) *</label>
              <input type="number" className={inputCls} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="350000" />
            </div>
            <div>
              <label className={labelCls}>Giá khuyến mãi (để trống nếu không giảm)</label>
              <input type="number" className={inputCls} value={form.sale_price} onChange={(e) => setForm({ ...form, sale_price: e.target.value })} placeholder="315000" />
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-2 text-sm font-medium text-slate-700 pb-2 cursor-pointer">
                <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} className="h-4 w-4 accent-[#F37021]" />
                Xuất bản (hiển thị trên website)
              </label>
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}><ImageIcon size={13} className="inline mr-1" />Đường dẫn hình ảnh</label>
              <input className={inputCls} value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://... hoặc tải lên từ nút bên dưới" />
              <label className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors">
                <ImageIcon size={14} /> Tải ảnh lên
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) uploadImage(file, (url) => setForm((f) => ({ ...f, image_url: url })));
                  }}
                />
              </label>
              {uploading && <Loader2 size={14} className="inline ml-2 animate-spin text-[#004B87]" />}
              {form.image_url && <img src={form.image_url} alt="preview" className="mt-2 h-24 w-24 rounded-lg object-cover border" />}
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Mô tả</label>
              <textarea className={inputCls} rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Mô tả ngắn về sản phẩm..." />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button onClick={handleSaveProduct} disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-[#004B87] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#003a6b] disabled:opacity-60 transition-colors">
              {saving && <Loader2 size={15} className="animate-spin" />} {editing ? 'Cập nhật' : 'Lưu sản phẩm'}
            </button>
            <button onClick={resetForms} className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors">Hủy</button>
          </div>
        </div>
      )}

      {showForm && tab === 'promotions' && (
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm animate-fade-in-up">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-lg text-slate-900">{editing ? 'Sửa khuyến mãi' : 'Thêm khuyến mãi mới'}</h3>
            <button onClick={resetForms} className="p-1 text-slate-400 hover:text-slate-700"><X size={20} /></button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className={labelCls}>Tiêu đề *</label>
              <input className={inputCls} value={promoForm.title} onChange={(e) => setPromoForm({ ...promoForm, title: e.target.value })} placeholder="VD: Giảm 10% toàn bộ đơn hàng" />
            </div>
            <div>
              <label className={labelCls}>Phần trăm giảm</label>
              <input type="number" className={inputCls} value={promoForm.discount_percent} onChange={(e) => setPromoForm({ ...promoForm, discount_percent: e.target.value })} placeholder="10" />
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-2 text-sm font-medium text-slate-700 pb-2 cursor-pointer">
                <input type="checkbox" checked={promoForm.active} onChange={(e) => setPromoForm({ ...promoForm, active: e.target.checked })} className="h-4 w-4 accent-[#F37021]" />
                Đang kích hoạt
              </label>
            </div>
            <div>
              <label className={labelCls}>Ngày bắt đầu</label>
              <input type="date" className={inputCls} value={promoForm.start_date} onChange={(e) => setPromoForm({ ...promoForm, start_date: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Ngày kết thúc</label>
              <input type="date" className={inputCls} value={promoForm.end_date} onChange={(e) => setPromoForm({ ...promoForm, end_date: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}><ImageIcon size={13} className="inline mr-1" />Đường dẫn hình ảnh</label>
              <input className={inputCls} value={promoForm.image_url} onChange={(e) => setPromoForm({ ...promoForm, image_url: e.target.value })} placeholder="https://..." />
              {promoForm.image_url && <img src={promoForm.image_url} alt="preview" className="mt-2 h-24 w-24 rounded-lg object-cover border" />}
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Mô tả</label>
              <textarea className={inputCls} rows={3} value={promoForm.description} onChange={(e) => setPromoForm({ ...promoForm, description: e.target.value })} placeholder="Điều kiện áp dụng..." />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button onClick={handleSavePromotion} disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-[#004B87] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#003a6b] disabled:opacity-60 transition-colors">
              {saving && <Loader2 size={15} className="animate-spin" />} {editing ? 'Cập nhật' : 'Lưu khuyến mãi'}
            </button>
            <button onClick={resetForms} className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors">Hủy</button>
          </div>
        </div>
      )}

      {showForm && tab === 'posts' && (
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm animate-fade-in-up">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-lg text-slate-900">{editing ? 'Sửa bài viết' : 'Thêm bài viết mới'}</h3>
            <button onClick={resetForms} className="p-1 text-slate-400 hover:text-slate-700"><X size={20} /></button>
          </div>
          <div className="grid gap-4">
            <div>
              <label className={labelCls}>Tiêu đề *</label>
              <input className={inputCls} value={postForm.title} onChange={(e) => setPostForm({ ...postForm, title: e.target.value })} placeholder="VD: Cách chưng yến đúng cách" />
            </div>
            <div>
              <label className={labelCls}><ImageIcon size={13} className="inline mr-1" />Đường dẫn hình ảnh</label>
              <input className={inputCls} value={postForm.image_url} onChange={(e) => setPostForm({ ...postForm, image_url: e.target.value })} placeholder="https://... hoặc tải lên từ nút bên dưới" />
              <label className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors">
                <ImageIcon size={14} /> Tải ảnh lên
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) uploadImage(file, (url) => setPostForm((f) => ({ ...f, image_url: url })));
                  }}
                />
              </label>
              {uploading && <Loader2 size={14} className="inline ml-2 animate-spin text-[#004B87]" />}
              {postForm.image_url && <img src={postForm.image_url} alt="preview" className="mt-2 h-24 w-24 rounded-lg object-cover border" />}
            </div>
            <div>
              <label className={labelCls}>Nội dung</label>
              <textarea className={inputCls} rows={6} value={postForm.content} onChange={(e) => setPostForm({ ...postForm, content: e.target.value })} placeholder="Nội dung bài viết..." />
            </div>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
              <input type="checkbox" checked={postForm.published} onChange={(e) => setPostForm({ ...postForm, published: e.target.checked })} className="h-4 w-4 accent-[#F37021]" />
              Xuất bản bài viết
            </label>
          </div>
          <div className="mt-4 flex gap-2">
            <button onClick={handleSavePost} disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-[#004B87] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#003a6b] disabled:opacity-60 transition-colors">
              {saving && <Loader2 size={15} className="animate-spin" />} {editing ? 'Cập nhật' : 'Lưu bài viết'}
            </button>
            <button onClick={resetForms} className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors">Hủy</button>
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div className="grid gap-3">
          {products.map((p) => (
            <div key={p.id} className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-3 hover:shadow-md transition-shadow">
              {p.image_url ? (
                <img src={p.image_url} alt={p.name} className="h-16 w-16 rounded-lg object-cover shrink-0" />
              ) : (
                <div className="h-16 w-16 rounded-lg bg-slate-100 flex items-center justify-center shrink-0"><Package size={22} className="text-slate-300" /></div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-slate-900 truncate">{p.name}</p>
                <p className="text-xs text-slate-500">
                  {p.price.toLocaleString('vi-VN')}đ {p.sale_price ? `→ ${p.sale_price.toLocaleString('vi-VN')}đ` : ''}
                  {' · '}{p.category === 'child' ? 'Trẻ em' : 'Người lớn'}
                  {!p.published && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-700">Nháp</span>}
                </p>
              </div>
              <button onClick={() => startEditProduct(p)} className="p-2 text-[#004B87] hover:bg-blue-50 rounded-lg" aria-label="Sửa"><Pencil size={17} /></button>
              <button onClick={() => handleDelete('products', p.id)} className="p-2 text-[#ED1C24] hover:bg-red-50 rounded-lg" aria-label="Xóa"><Trash2 size={17} /></button>
            </div>
          ))}
        </div>
      )}

      {tab === 'promotions' && (
        <div className="grid gap-3">
          {promotions.map((p) => (
            <div key={p.id} className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-3 hover:shadow-md transition-shadow">
              {p.image_url ? (
                <img src={p.image_url} alt={p.title} className="h-16 w-16 rounded-lg object-cover shrink-0" />
              ) : (
                <div className="h-16 w-16 rounded-lg bg-orange-50 flex items-center justify-center shrink-0"><GiftIcon size={22} className="text-[#F37021]/50" /></div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-slate-900 truncate">{p.title}</p>
                <p className="text-xs text-slate-500">
                  {p.discount_percent ? `Giảm ${p.discount_percent}% · ` : ''}
                  {p.active ? 'Đang chạy' : 'Tạm dừng'}
                </p>
              </div>
              <button onClick={() => startEditPromotion(p)} className="p-2 text-[#004B87] hover:bg-blue-50 rounded-lg" aria-label="Sửa"><Pencil size={17} /></button>
              <button onClick={() => handleDelete('promotions', p.id)} className="p-2 text-[#ED1C24] hover:bg-red-50 rounded-lg" aria-label="Xóa"><Trash2 size={17} /></button>
            </div>
          ))}
        </div>
      )}

      {tab === 'posts' && (
        <div className="grid gap-3">
          {posts.map((p) => (
            <div key={p.id} className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-3 hover:shadow-md transition-shadow">
              {p.image_url ? (
                <img src={p.image_url} alt={p.title} className="h-16 w-16 rounded-lg object-cover shrink-0" />
              ) : (
                <div className="h-16 w-16 rounded-lg bg-blue-50 flex items-center justify-center shrink-0"><Newspaper size={22} className="text-[#004B87]/40" /></div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-slate-900 truncate">{p.title}</p>
                <p className="text-xs text-slate-500 truncate">
                  {p.content}
                  {!p.published && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-700">Nháp</span>}
                </p>
              </div>
              <button onClick={() => startEditPost(p)} className="p-2 text-[#004B87] hover:bg-blue-50 rounded-lg" aria-label="Sửa"><Pencil size={17} /></button>
              <button onClick={() => handleDelete('posts', p.id)} className="p-2 text-[#ED1C24] hover:bg-red-50 rounded-lg" aria-label="Xóa"><Trash2 size={17} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
