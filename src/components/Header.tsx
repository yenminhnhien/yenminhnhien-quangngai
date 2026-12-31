import { useState } from 'react';
import { Phone, MapPin, MessageSquareText, Facebook, Menu, X } from 'lucide-react';
import { CONTACT } from '@/lib/types';

interface HeaderProps {
  activeTab: string;
  onNavigate: (tab: string) => void;
}

const NAV_ITEMS = [
  { id: 'home', label: 'Trang chủ' },
  { id: 'adult', label: 'Yến cho người lớn' },
  { id: 'child', label: 'Yến cho trẻ em' },
  { id: 'promotions', label: 'Khuyến mãi' },
  { id: 'posts', label: 'Bài viết' },
  { id: 'contact', label: 'Liên hệ' },
];

export default function Header({ activeTab, onNavigate }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const go = (tab: string) => {
    onNavigate(tab);
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
      <div className="bg-[#004B87] text-white text-xs sm:text-sm">
        <div className="mx-auto max-w-7xl px-4 py-1.5 flex flex-wrap items-center gap-x-5 gap-y-1">
          <a href={`tel:${CONTACT.phone}`} className="flex items-center gap-1.5 hover:text-[#F37021] transition-colors">
            <Phone size={14} /> {CONTACT.phone}
          </a>
          <a
            href={`https://zalo.me/${CONTACT.zalo}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 hover:text-[#F37021] transition-colors"
          >
            <MessageSquareText size={14} /> Zalo: {CONTACT.zalo}
          </a>
          <span className="hidden md:flex items-center gap-1.5">
            <MapPin size={14} /> {CONTACT.address}
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          <button onClick={() => go('home')} className="flex items-center gap-2.5 text-left">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#004B87] to-[#F37021] text-white font-extrabold text-lg shadow-md">
              Y
            </div>
            <div>
              <p className="font-heading text-xl text-[#004B87] leading-none">Yến Minh Nhiên</p>
              <p className="text-[11px] text-slate-500 tracking-wide">Yến sào nguyên chất - Quảng Ngãi</p>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => go(item.id)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === item.id
                    ? 'bg-[#004B87] text-white'
                    : 'text-slate-700 hover:bg-orange-50 hover:text-[#F37021]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={`https://zalo.me/${CONTACT.zalo}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-2 rounded-lg bg-[#F37021] px-4 py-2 text-sm font-semibold text-white hover:bg-[#d9611a] transition-colors shadow-sm"
            >
              <MessageSquareText size={16} /> Nhắn Zalo
            </a>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="lg:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-lg"
              aria-label="Mở menu"
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="lg:hidden pb-3 flex flex-col gap-1 animate-fade-in-up">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => go(item.id)}
                className={`px-3 py-2.5 rounded-lg text-sm font-medium text-left transition-colors ${
                  activeTab === item.id ? 'bg-[#004B87] text-white' : 'text-slate-700 hover:bg-orange-50'
                }`}
              >
                {item.label}
              </button>
            ))}
            <a
              href={CONTACT.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-[#004B87]"
            >
              <Facebook size={16} /> Facebook của shop
            </a>
          </nav>
        )}
      </div>
    </header>
  );
}
