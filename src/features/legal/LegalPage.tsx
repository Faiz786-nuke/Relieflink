import type { ReactNode } from 'react';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { PageHeader } from '@/shared/ui/layout';

export interface LegalSection {
  title: string;
  body: string;
  points?: string[];
}

const anchor = (title: string) => title.toLowerCase().replace(/[^a-z]+/g, '-');

export function LegalPage({ title, intro, updated, sections, children }: { title: string; intro: string; updated: string; sections: LegalSection[]; children: ReactNode }) {
  usePageTitle(title);
  return (
    <>
      <PageHeader title={title} intro={<>{intro}<span className="mt-2 block text-base">{updated}</span></>} />
      <div className="page grid gap-10 py-10 lg:grid-cols-[15rem_1fr]">
        <nav aria-label="On this page" className="self-start lg:sticky lg:top-24">
          <ul className="space-y-1 border-l-2 border-line">
            {sections.map((section) => (
              <li key={section.title}><a href={`#${anchor(section.title)}`} className="block rounded-sm py-1.5 pl-4 text-muted hover:text-brand">{section.title}</a></li>
            ))}
          </ul>
        </nav>
        <div className="max-w-prose space-y-10">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 id={anchor(section.title)} className="scroll-mt-24 text-2xl">{section.title}</h2>
              <p className="mt-2">{section.body}</p>
              {section.points && <ul className="mt-3 list-disc space-y-1.5 pl-5 marker:text-brand">{section.points.map((point) => <li key={point}>{point}</li>)}</ul>}
            </section>
          ))}
          <section className="rounded-card bg-brand-soft p-5 sm:p-6">{children}</section>
        </div>
      </div>
    </>
  );
}
