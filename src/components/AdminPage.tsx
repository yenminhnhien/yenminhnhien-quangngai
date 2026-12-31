import { useState } from 'react';
import { LogOut, ShieldAlert, Loader2 } from 'lucide-react';
import { useAdminAuth, signOutAdmin } from '@/lib/auth';
import AdminLogin from '@/components/AdminLogin';
import AdminClaim from '@/components/AdminClaim';
import AdminPanel from '@/components/AdminPanel';
import type { Product, Promotion, Post } from '@/lib/types';

interface AdminPageProps {
  products: Product[];
  promotions: Promotion[];
  posts: Post[];
  onRefresh: () => void;
}

export default function AdminPage({ products, promotions, posts, onRefresh }: AdminPageProps) {
  const { session, profile, loading } = useAdminAuth();
  const [signingOut, setSigningOut] = useState(false);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="h-8 w-8 animate-spin text-[#004B87]" />
      </div>
    );
  }

  if (!session) {
    return <AdminLogin onSuccess={onRefresh} />;
  }

  if (!profile) {
    return <AdminClaim email={session.user.email ?? ''} onClaimed={onRefresh} />;
  }

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOutAdmin();
    setSigningOut(false);
  };

  return (
    <div>
      <div className="bg-[#003a6b] text-white">
        <div className="mx-auto max-w-7xl px-4 py-2.5 flex items-center justify-between text-sm">
          <span>
            Đăng nhập với <strong>{session.user.email}</strong>
            {profile.role === 'owner' && ' · Chủ shop'}
          </span>
          <button
            onClick={handleSignOut}
            disabled={signingOut}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 font-medium hover:bg-white/20 disabled:opacity-60 transition-colors"
          >
            {signingOut ? <Loader2 size={14} className="animate-spin" /> : <LogOut size={14} />} Đăng xuất
          </button>
        </div>
      </div>
      <AdminPanel products={products} promotions={promotions} posts={posts} onRefresh={onRefresh} />
    </div>
  );
}
