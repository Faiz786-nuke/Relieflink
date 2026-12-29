import { AlertTriangle, MessageCircle } from 'lucide-react';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/Dialog';
import { Notice } from '@/shared/ui/layout';
import { useChat } from './ChatProvider';

const RESOURCES = [
  ['Find shelter', 'Local authorities and the Red Cross or Red Crescent publish open shelters soon after a disaster.'],
  ['Stay safe at home', 'Turn off gas and power if they may be damaged, and keep out of moving flood water.'],
  ['Protect your papers', 'Photograph your ID, insurance and any damage. You will need them to claim help.'],
  ['Look after each other', 'Shock and poor sleep are normal. Ask a relief worker about counselling, for adults and children.'],
];

export function SupportResourcesDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { openChat } = useChat();
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Support resources"
      footer={
        <div className="flex flex-wrap gap-3">
          <ButtonLink to="/request-humanity" onClick={onClose}>Request help</ButtonLink>
          <Button variant="secondary" onClick={() => { onClose(); openChat(); }}><MessageCircle aria-hidden className="h-5 w-5" /> Live chat</Button>
        </div>
      }
    >
      <Notice tone="danger" icon={AlertTriangle} title="In danger right now?">Call your local emergency number. Nobody monitors this demo.</Notice>
      <dl className="mt-3 divide-y divide-line">
        {RESOURCES.map(([title, text]) => <div key={title} className="py-3"><dt className="font-semibold">{title}</dt><dd className="text-muted">{text}</dd></div>)}
      </dl>
    </Dialog>
  );
}
