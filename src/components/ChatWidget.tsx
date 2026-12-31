import { useEffect, useRef, useState } from 'react';
import { Send, Bot, User, Loader2, MessageCircle, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { ChatMessage } from '@/lib/types';

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const fetchMessages = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .order('created_at', { ascending: true })
        .limit(50);
      if (!error && data) {
        setMessages(data as ChatMessage[]);
      }
      setLoading(false);
    };
    fetchMessages();
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || aiLoading) return;
    setInput('');
    setAiLoading(true);

    const { data: userMsg, error } = await supabase
      .from('chat_messages')
      .insert({ role: 'user', content: text })
      .select()
      .single();

    if (error || !userMsg) {
      setAiLoading(false);
      return;
    }
    setMessages((prev) => [...prev, userMsg as ChatMessage]);

    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-chat`;
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({ message: text }),
      });
      if (!res.ok) throw new Error('Request failed');
      const json = await res.json();
      if (!json.reply || typeof json.reply !== 'string') throw new Error('Bad shape');
      const { data: botMsg, error: botErr } = await supabase
        .from('chat_messages')
        .insert({ role: 'assistant', content: json.reply })
        .select()
        .single();
      if (!botErr && botMsg) {
        setMessages((prev) => [...prev, botMsg as ChatMessage]);
      }
    } catch {
      const fallback = await supabase
        .from('chat_messages')
        .insert({
          role: 'assistant',
          content: 'Xin lỗi, tôi chưa kết nối được lúc này. Bạn vui lòng gọi số 0935148579 hoặc nhắn Zalo để được hỗ trợ ngay nhé!',
        })
        .select()
        .single();
      if (!fallback.error && fallback.data) {
        setMessages((prev) => [...prev, fallback.data as ChatMessage]);
      }
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-[#F37021] px-5 py-3 text-white font-semibold shadow-xl hover:bg-[#d9611a] transition-colors animate-pulse-glow"
          aria-label="Mở chat hỗ trợ"
        >
          <MessageCircle size={20} />
          <span className="hidden sm:inline">Chat hỗ trợ</span>
        </button>
      )}

      {open && (
        <div className="fixed bottom-5 right-5 z-50 flex flex-col w-[calc(100vw-2.5rem)] max-w-sm h-[32rem] bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200 animate-fade-in-up">
          <div className="flex items-center justify-between bg-[#004B87] px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Bot size={22} />
              <div>
                <p className="font-semibold text-sm">Trợ lý Yến Minh Nhiên</p>
                <p className="text-xs text-white/80">Hỗ trợ 24/7 bởi AI</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Đóng chat" className="p-1 hover:bg-white/10 rounded">
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="animate-spin text-[#004B87]" />
              </div>
            ) : messages.length === 0 ? (
              <div className="text-center text-sm text-slate-500 py-8">
                <Bot size={40} className="mx-auto mb-2 text-[#004B87]" />
                Xin chào! Mình là trợ lý AI của Yến Minh Nhiên. Bạn cần tư vấn về yến sào, giá cả hay cách dùng ạ?
              </div>
            ) : (
              messages.map((m) => (
                <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`${m.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-bot'} px-4 py-2.5 max-w-[80%] text-sm whitespace-pre-wrap`}>
                    {m.content}
                  </div>
                </div>
              ))
            )}
            {aiLoading && (
              <div className="flex justify-start">
                <div className="chat-bubble-bot px-4 py-2.5 flex items-center gap-2 text-sm">
                  <Loader2 size={14} className="animate-spin" />
                  Đang soạn tin...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="border-t border-slate-200 p-3 bg-white flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Nhập câu hỏi của bạn..."
              className="flex-1 rounded-full border border-slate-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#004B87] focus:border-transparent"
            />
            <button
              onClick={sendMessage}
              disabled={aiLoading || !input.trim()}
              className="rounded-full bg-[#004B87] p-2.5 text-white hover:bg-[#003a6b] disabled:opacity-50 transition-colors"
              aria-label="Gửi tin nhắn"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
