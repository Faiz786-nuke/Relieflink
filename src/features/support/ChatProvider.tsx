import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { ChatPanel } from './ChatPanel';

const ChatContext = createContext<{ openChat: () => void } | null>(null);

export function ChatProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const value = useMemo(() => ({ openChat: () => setOpen(true) }), []);
  return (
    <ChatContext.Provider value={value}>
      {children}
      {open && <ChatPanel onClose={() => setOpen(false)} />}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const chat = useContext(ChatContext);
  if (!chat) throw new Error('useChat must be used within ChatProvider');
  return chat;
}
