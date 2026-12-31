import { Phone, MapPin, MessageSquareText, Facebook, Heart } from 'lucide-react';
import { CONTACT } from '@/lib/types';

interface FooterProps {
  onNavigate: (tab: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#003a6b] text-white mt-16">
      <div className="mx-auto max-w-7xl px-4 py-12 grid gap-10 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2.5 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#F37021] to-[#ED1C24] text-white font-extrabold text-lg">
              Y
            </div>
            <p className="font-heading text-xl">Yến Minh Nhiên</p>
          </div>
          <p className="text-sm text-white/80 leading-relaxed">
            Chuyên cung cấp yến sào nguyên chất, tinh chế thủ công từng hộp. Ngôi sao dinh dưỡng cho cả gia đình - từ người lớn đến trẻ em.
          </p>
          <a
            href={CONTACT.facebook}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 text-sm text-white/90 hover:text-[#F37021] transition-colors"
          >
            <Facebook size={16} /> Fanpage: Yến Minh Nhiên
          </a>
        </div>

        <div>
          <h4 className="font-heading text-lg mb-4 text-[#F37021]">Danh mục</h4>
          <ul className="space-y-2 text-sm text-white/80">
            <li><button onClick={() => onNavigate('adult')} className="hover:text-white transition-colors">Yến cho người lớn</button></li>
            <li><button onClick={() => onNavigate('child')} className="hover:text-white transition-colors">Yến cho trẻ em</button></li>
            <li><button onClick={() => onNavigate('promotions')} className="hover:text-white transition-colors">Khuyến mãi</button></li>
            <li><button onClick={() => onNavigate('posts')} className="hover:text-white transition-colors">Bài viết</button></li>
            <li><button onClick={() => onNavigate('admin')} className="hover:text-white transition-colors">Quản trị</button></li>
          </ul>
        </div>

        <div>
          <h4 className="font-heading text-lg mb-4 text-[#F37021]">Liên hệ</h4>
          <ul className="space-y-3 text-sm text-white/80">
            <li>
              <a href={`tel:${CONTACT.phone}`} className="flex items-start gap-2 hover:text-white transition-colors">
                <Phone size={16} className="mt-0.5 shrink-0" /> {CONTACT.phone}
              </a>
            </li>
            <li>
              <a href={`https://zalo.me/${CONTACT.zalo}`} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2 hover:text-white transition-colors">
                <MessageSquareText size={16} className="mt-0.5 shrink-0" /> Zalo: {CONTACT.zalo}
              </a>
            </li>
            <li className="flex items-start gap-2">
              <MapPin size={16} className="mt-0.5 shrink-0" /> {CONTACT.address}
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/60">
          <p>© 2026 Yến Minh Nhiên. Mọi quyền được bảo lưu.</p>
          <p className="flex items-center gap-1">
            Được làm với <Heart size={12} className="text-[#ED1C24]" fill="currentColor" /> tại Quảng Ngãi
          </p>
        </div>
      </div>
    </footer>
  );
}
