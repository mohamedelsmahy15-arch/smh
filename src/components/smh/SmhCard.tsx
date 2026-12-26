import type { ReactNode } from 'react';

interface SmhCardProps {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'article' | 'form';
  id?: string;
  role?: string;
  'aria-live'?: 'off' | 'polite' | 'assertive';
  onSubmit?: (e: React.FormEvent<HTMLFormElement>) => void;
  noValidate?: boolean;
}

/**
 * Reusable SMH interactive card shell featuring the signature rising amber smoke
 * (.smh-smoke) and spinning conic electric gold border (.smh-edge) on hover.
 */
export function SmhCard({
  children,
  className = '',
  as = 'div',
  id,
  role,
  'aria-live': ariaLive,
  onSubmit,
  noValidate,
}: SmhCardProps) {
  const sharedProps = {
    id,
    role,
    'aria-live': ariaLive,
    className: `smh-card ${className}`.trim(),
  };

  const effects = (
    <>
      <span className="smh-smoke" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span className="smh-edge" aria-hidden="true" />
    </>
  );

  if (as === 'form') {
    return (
      <form {...sharedProps} onSubmit={onSubmit} noValidate={noValidate}>
        {effects}
        {children}
      </form>
    );
  }

  if (as === 'article') {
    return (
      <article {...sharedProps}>
        {effects}
        {children}
      </article>
    );
  }

  return (
    <div {...sharedProps}>
      {effects}
      {children}
    </div>
  );
}
