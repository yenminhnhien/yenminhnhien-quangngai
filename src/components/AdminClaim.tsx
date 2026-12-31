import { useState } from 'react';
import { ShieldAlert, KeyRound, Loader2, LogOut, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { signOutAdmin } from '@/lib/auth';

export default function AdminClaim({ email, onClaimed }: { email: string; onClaimed: () => void }) {
  const [code, setCode] = useState('');
  const [state, setState] = useState<'idle' | 'checking' | 'ok' | 'bad'>('idle');

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setState('checking');
    const { data, error } = await supabase.rpc('claim_admin', { p_code: code.trim() });
    if (error || !data) {
      setState('bad');
      return;
    }
    setState('ok');
    onClaimed();
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border border-orange-200 bg-orange-50 p-8">
        <div className="flex items-center gap-3">
          <ShieldAlert className="h-8 w-8 shrink-0 text-[#F37021]" />
          <div>
            <h2 className="font-heading text-xl text-slate-900">Chưa có quyền quản trị</h2>
            <p className="text-sm text-slate-600">Tài khoản <strong>{email}</strong> đã đăng nhập nhưng chưa được cấp quyền.</p>
          </div>
        </div>
        <p className="mt-4 text-sm text-slate-600">
          Nhập mã kích hoạt quản trị để mở quyền cho tài khoản này. Mã chỉ dùng được một lần.
        </p>
        {state === 'ok' && (
          <div className="mt-4 flex items-center gap-2 rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-green-700">
            <CheckCircle2 size={16} /> Kích hoạt thành công! Đang tải khu vực quản trị...
          </div>
        )}
        {state === 'bad' && (
          <p className="mt-4 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">Mã không đúng hoặc đã được sử dụng.</p>
        )}
        <form onSubmit={handleClaim} className="mt-4 flex gap-2">
          <div className="relative flex-1">
            <KeyRound size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#004B87] focus:border-transparent"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Nhập mã kích hoạt..."
            />
          </div>
          <button
            type="submit"
            disabled={state === 'checking' || !code.trim()}
            className="inline-flex items-center gap-2 rounded-lg bg-[#004B87] px-4 py-2 text-sm font-semibold text-white hover:bg-[#003a6b] disabled:opacity-60 transition-colors"
          >
            {state === 'checking' && <Loader2 size={14} className="animate-spin" />} Kích hoạt
          </button>
        </form>
        <button
          onClick={() => signOutAdmin()}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
        >
          <LogOut size={15} /> Đăng xuất
        </button>
      </div>
    </div>
  );
}
