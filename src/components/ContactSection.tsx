import { Phone, MessageSquareText, MapPin, Facebook, Clock } from 'lucide-react';
import { CONTACT } from '@/lib/types';

export default function ContactSection() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="font-heading text-3xl md:text-4xl text-center text-[#004B87]">Liên hệ với Yến Minh Nhiên</h1>
      <p className="text-center text-slate-500 mt-2">Chúng tôi luôn sẵn sàng tư vấn miễn phí về yến sào phù hợp với bạn</p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <a href={`tel:${CONTACT.phone}`} className="group flex items-center gap-4 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all">
          <div className="h-12 w-12 rounded-xl bg-[#004B87]/10 flex items-center justify-center text-[#004B87] group-hover:bg-[#004B87] group-hover:text-white transition-colors">
            <Phone size={22} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Số điện thoại</p>
            <p className="font-heading text-xl text-slate-900">{CONTACT.phone}</p>
          </div>
        </a>

        <a href={`https://zalo.me/${CONTACT.zalo}`} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all">
          <div className="h-12 w-12 rounded-xl bg-[#F37021]/10 flex items-center justify-center text-[#F37021] group-hover:bg-[#F37021] group-hover:text-white transition-colors">
            <MessageSquareText size={22} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Zalo</p>
            <p className="font-heading text-xl text-slate-900">{CONTACT.zalo}</p>
          </div>
        </a>

        <div className="flex items-center gap-4 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm sm:col-span-2">
          <div className="h-12 w-12 rounded-xl bg-[#ED1C24]/10 flex items-center justify-center text-[#ED1C24] shrink-0">
            <MapPin size={22} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Địa chỉ</p>
            <p className="font-semibold text-slate-900">{CONTACT.address}</p>
          </div>
        </div>

        <a href={CONTACT.facebook} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all sm:col-span-2">
          <div className="h-12 w-12 rounded-xl bg-[#004B87]/10 flex items-center justify-center text-[#004B87] group-hover:bg-[#004B87] group-hover:text-white transition-colors">
            <Facebook size={22} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Facebook</p>
            <p className="font-semibold text-slate-900">facebook.com/ngan.thu.3</p>
            <p className="text-xs text-slate-500">Nguồn hình ảnh và bài viết của shop</p>
          </div>
        </a>
      </div>

      <div className="mt-8 rounded-2xl bg-gradient-to-r from-[#004B87] to-[#0069b4] p-6 text-white flex items-start gap-4">
        <Clock size={24} className="text-[#F37021] shrink-0 mt-0.5" />
        <div>
          <p className="font-heading text-lg">Thời gian hỗ trợ</p>
          <p className="text-sm text-white/85 mt-1">Chat AI trên website hoạt động 24/7. Chủ shop trực điện thoại và Zalo từ 7h00 - 21h00 hàng ngày, kể cả Chủ nhật.</p>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border-2 border-dashed border-orange-200 bg-orange-50 p-6 text-center">
        <p className="font-semibold text-slate-900">Bạn muốn đặt hàng nhanh?</p>
        <p className="text-sm text-slate-600 mt-1">Gọi ngay {CONTACT.phone} hoặc bấm nút chat góc phải màn hình để được trợ lý AI tư vấn ngay.</p>
      </div>
    </div>
  );
}
