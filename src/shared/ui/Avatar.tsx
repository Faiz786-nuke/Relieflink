import { EyeOff } from 'lucide-react';
import { clsx } from 'clsx';

const SIZES = { sm: 'h-8 w-8 text-sm', md: 'h-11 w-11 text-base', lg: 'h-24 w-24 text-4xl' };

interface AvatarProps {
  name: string;
  photo?: string;
  anonymous?: boolean;
  size?: keyof typeof SIZES;
}

/** Decorative: the name is always written next to it. */
export function Avatar({ name, photo, anonymous, size = 'md' }: AvatarProps) {
  const shape = clsx('shrink-0 rounded-full', SIZES[size]);
  if (photo) return <img src={photo} alt="" className={clsx(shape, 'object-cover')} />;
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]!.toUpperCase()).join('');
  return (
    <span aria-hidden className={clsx(shape, 'grid select-none place-items-center bg-brand-soft font-display font-semibold text-brand')}>
      {anonymous ? <EyeOff className="h-1/2 w-1/2" /> : initials}
    </span>
  );
}
