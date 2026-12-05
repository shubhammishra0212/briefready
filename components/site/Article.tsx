/* Layout for the long-form pages (How it works, Privacy): one heading column, one reading column. */
export function PageHead({ title, lead }: { title: string; lead: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[1200px] px-5 pt-14 pb-12 sm:px-8 sm:pt-20 sm:pb-16">
      <h1 className="display max-w-[820px] text-[42px] sm:text-[60px]">{title}</h1>
      <p className="mt-6 max-w-[620px] text-[18px] leading-relaxed text-muted sm:text-[19px]">
        {lead}
      </p>
    </div>
  );
}

export function Section({
  title,
  id,
  children,
}: {
  title: string;
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-6 border-t border-line">
      <div className="mx-auto grid max-w-[1200px] gap-4 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[minmax(0,340px)_minmax(0,680px)] lg:gap-16">
        <h2 className="font-serif text-[26px] leading-snug font-medium sm:text-[30px]">{title}</h2>
        <div className="space-y-4 text-[17px] leading-[1.7] text-ink/85">{children}</div>
      </div>
    </section>
  );
}
