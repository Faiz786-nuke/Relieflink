import { ChevronDown, MessageCircle } from 'lucide-react';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/Dialog';
import { useChat } from './ChatProvider';
import { FAQS } from './faqs';

export function FaqDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { openChat } = useChat();
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Frequently asked questions"
      size="lg"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-semibold">Still have questions?</p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink variant="secondary" to="/contact#message" onClick={onClose}>Send a message</ButtonLink>
            {/* The dialog blocks everything behind it, so it closes before chat opens. */}
            <Button onClick={() => { onClose(); openChat(); }}><MessageCircle aria-hidden className="h-5 w-5" /> Live chat</Button>
          </div>
        </div>
      }
    >
      <div className="-my-3 divide-y divide-line">
        {FAQS.map((faq) => (
          <details key={faq.question} className="group">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-sm py-3 font-semibold hover:text-brand [&::-webkit-details-marker]:hidden">
              {faq.question}
              <ChevronDown aria-hidden className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-180" />
            </summary>
            <p className="max-w-prose pb-4 text-muted">{faq.answer}</p>
          </details>
        ))}
      </div>
    </Dialog>
  );
}
