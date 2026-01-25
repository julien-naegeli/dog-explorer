interface CompactSectionProps {
  title: string;
  children: React.ReactNode;
}

export function CompactSection({ title, children }: CompactSectionProps) {
  return (
    <div>
      <h4 className="text-xs font-semibold uppercase tracking-wider text-white/60 mb-3">
        {title}
      </h4>
      <div className="space-y-2.5">
        {children}
      </div>
    </div>
  );
}
