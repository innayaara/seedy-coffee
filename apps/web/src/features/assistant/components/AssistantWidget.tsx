import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import Button from '@/components/ui/Button';
import { toast } from '@/components/ui/toast.store';
import { getErrorMessage } from '@/lib/errorMessages';
import { useSendChat } from '../hooks';
import type { ChatHandoff, ChatMessage } from '../types';

const MAX_MESSAGE_LENGTH = 300; // samakan dengan validator backend
const HISTORY_LIMIT = 6;

interface DisplayMessage extends ChatMessage {
  handoff?: ChatHandoff | null;
}

/** Widget chat Asisten Seedy. Hanya menjawab pertanyaan, tidak memproses pesanan/pembayaran. */
export default function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const sendChat = useSendChat();

  const scrollToBottom = () => {
    requestAnimationFrame(() => listRef.current?.scrollTo({ top: listRef.current.scrollHeight }));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const message = input.trim();
    if (!message || sendChat.isPending) return;

    const history = messages.slice(-HISTORY_LIMIT).map(({ role, content }) => ({ role, content }));
    setMessages((prev) => [...prev, { role: 'user', content: message }]);
    setInput('');
    scrollToBottom();

    sendChat.mutate(
      { message, history },
      {
        onSuccess: (data) => {
          setMessages((prev) => [
            ...prev,
            { role: 'assistant', content: data.reply, handoff: data.handoff },
          ]);
          scrollToBottom();
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3">
        <AnimatePresence>
          {open && (
            <motion.section
              key="panel"
              aria-label="Asisten Seedy"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.18 }}
              className="flex h-[28rem] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-line bg-cream shadow-2xl"
            >
              <header className="bg-espresso px-5 py-4 text-cream">
                <p className="font-serif text-base font-semibold">Asisten Seedy</p>
                <p className="mt-0.5 text-xs text-cream/65">
                  Tanya soal menu, harga, promo, lokasi, atau jam buka.
                </p>
              </header>

              <div
                ref={listRef}
                className="flex-1 space-y-3 overflow-y-auto p-4"
                aria-live="polite"
              >
                {messages.length === 0 && (
                  <p className="text-sm text-cocoa">
                    Halo! Ketik pertanyaanmu di bawah. Untuk memesan, tambahkan menu ke keranjang di
                    halaman Menu.
                  </p>
                )}
                {messages.map((m, index) => (
                  <div key={index} className={m.role === 'user' ? 'text-right' : 'text-left'}>
                    <p
                      className={`inline-block max-w-[85%] rounded-2xl px-3.5 py-2 text-left text-sm whitespace-pre-line ${
                        m.role === 'user' ? 'bg-espresso text-cream' : 'bg-sand'
                      }`}
                    >
                      {m.content}
                    </p>
                    {m.handoff?.url && (
                      <a
                        href={m.handoff.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 block text-sm font-medium text-caramel underline"
                      >
                        Hubungi pemilik lewat WhatsApp
                      </a>
                    )}
                  </div>
                ))}
                {sendChat.isPending && <p className="text-sm text-cocoa">Mengetik…</p>}
              </div>

              <form onSubmit={handleSubmit} className="flex gap-2 border-t border-line bg-foam p-3">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={MAX_MESSAGE_LENGTH}
                  placeholder="Tulis pertanyaan…"
                  aria-label="Pertanyaan untuk Asisten Seedy"
                  className="field-input min-w-0 flex-1 rounded-full py-2"
                />
                <Button
                  type="submit"
                  size="md"
                  aria-label="Kirim"
                  disabled={!input.trim()}
                  loading={sendChat.isPending}
                >
                  <Send className="size-3.5" />
                </Button>
              </form>
            </motion.section>
          )}
        </AnimatePresence>

        <Button
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          size="lg"
          className="shadow-lg"
        >
          {open ? <X className="size-4" /> : <MessageCircle className="size-4" />}
          {open ? 'Tutup' : 'Tanya Asisten Seedy'}
        </Button>
      </div>
    </MotionConfig>
  );
}
