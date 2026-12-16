/** GTEC 섹션 제목: 영문 대제목 + 국문 설명 */
export function SectionTitle({ en, ko, children }: { en: string; ko?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-4">
      <div>
        <h1 className="text-[42px] font-bold leading-none tracking-[-0.5px] text-ink">{en}</h1>
        {ko && <p className="mt-3 text-base text-muted-foreground">{ko}</p>}
      </div>
      {children}
    </div>
  );
}
