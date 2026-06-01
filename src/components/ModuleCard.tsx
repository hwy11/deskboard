import type { CSSProperties, ReactNode } from 'react';

interface ModuleCardProps {
  title: string;
  accent: string;
  children: ReactNode;
}

export function ModuleCard({ title, accent, children }: ModuleCardProps) {
  return (
    <section className="module-card" style={{ '--accent': accent } as CSSProperties}>
      <header className="module-card__header">
        <h2>{title}</h2>
      </header>
      <div className="module-card__body">{children}</div>
    </section>
  );
}
