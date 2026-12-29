import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Maximize2, Minimize2, Send, X } from 'lucide-react';
import { clsx } from 'clsx';
import { replyTo } from '@/domain/support';
import { FAQS } from './faqs';

interface Message {
  id: number;
  from: 'you' | 'support';
  text: string;
  at: Date;
}

const REPLY_DELAY = 900;
const time = (at: Date) => at.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export function ChatPanel({ onClose }: { onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>(() => [
    { id: 0, from: 'support', text: 'Hello, and welcome to ReliefLink support. How can I help you today?', at: new Date() },
  ]);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    if (!minimized) inputRef.current?.focus();
  }, [minimized]);
  useEffect(() => {
    logRef.current?.scrollTo?.({ top: logRef.current.scrollHeight });
  }, [messages, typing]);
  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const post = (from: Message['from'], text: string) =>
    setMessages((list) => [...list, { id: list.length, from, text, at: new Date() }]);

  const send = (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const turn = messages.filter((message) => message.from === 'you').length;
    post('you', text);
    setDraft('');
    setTyping(true);
    timers.current.push(
      window.setTimeout(() => {
        post('support', replyTo(text, FAQS, turn));
        setTyping(false);
      }, REPLY_DELAY),
    );
  };

  const iconButton = 'grid h-10 w-10 place-items-center rounded-control hover:bg-tarp-on/15';
  return (
    <section
      aria-label="Live chat"
      onKeyDown={(event) => event.key === 'Escape' && onClose()}
      className="animate-panel fixed bottom-4 right-4 z-40 w-[calc(100%-2rem)] max-w-sm overflow-hidden rounded-card border border-line bg-surface shadow-panel"
    >
      <header className="on-tarp flex items-center justify-between bg-tarp py-2 pl-4 pr-2 text-tarp-on">
        <div>
          <h2 className="text-lg leading-tight">Live chat</h2>
          <p className="text-sm text-tarp-muted">Automated demo replies</p>
        </div>
        <div className="flex">
          <button type="button" className={iconButton} aria-label={minimized ? 'Expand chat' : 'Minimise chat'} aria-expanded={!minimized} onClick={() => setMinimized(!minimized)}>
            {minimized ? <Maximize2 aria-hidden className="h-5 w-5" /> : <Minimize2 aria-hidden className="h-5 w-5" />}
          </button>
          <button type="button" className={iconButton} aria-label="Close chat" onClick={onClose}><X aria-hidden className="h-5 w-5" /></button>
        </div>
      </header>
      {!minimized && (
        <>
          <div ref={logRef} role="log" tabIndex={0} aria-label="Messages" className="flex h-80 flex-col gap-3 overflow-y-auto p-4">
            {messages.map((message) => (
              <div key={message.id} className={clsx('max-w-[85%]', message.from === 'you' ? 'self-end' : 'self-start')}>
                <p className={clsx('rounded-card px-3 py-2', message.from === 'you' ? 'bg-brand text-brand-on' : 'bg-sunk')}>
                  <span className="sr-only">{message.from === 'you' ? 'You: ' : 'Support: '}</span>
                  {message.text}
                </p>
                <p className={clsx('mt-0.5 text-xs text-muted', message.from === 'you' && 'text-right')}>{time(message.at)}</p>
              </div>
            ))}
            {typing && <p className="text-sm text-muted">Support is typing…</p>}
          </div>
          <form onSubmit={send} className="flex gap-2 border-t border-line p-3">
            <input ref={inputRef} aria-label="Your message" placeholder="Type your message" value={draft} onChange={(event) => setDraft(event.target.value)} className="control" />
            <button type="submit" aria-label="Send" className="grid w-12 shrink-0 place-items-center rounded-control bg-brand text-brand-on hover:bg-brand-hover">
              <Send aria-hidden className="h-5 w-5" />
            </button>
          </form>
        </>
      )}
    </section>
  );
}
