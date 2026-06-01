import type { QuoteModule as QuoteModuleConfig } from '../core/types';

interface QuoteModuleProps {
  module: QuoteModuleConfig;
}

export function QuoteModule({ module }: QuoteModuleProps) {
  return (
    <div className="quote-module">
      {module.items.map((item, index) => (
        <blockquote key={`${item.text}-${index}`}>
          <p>{item.text}</p>
          {item.author ? <footer>{item.author}</footer> : null}
        </blockquote>
      ))}
    </div>
  );
}
