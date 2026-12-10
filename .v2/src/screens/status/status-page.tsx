import { Link } from 'react-router';

import { FluentScope } from '@/lib/fluent/scope';
import { Button } from '@/components/fluent/button';

// ── Status Page ──
// Shared layout for the not-found and error pages (fluent-web #678). Standalone, outside the
// app shell, so it also works for signed-out users and when the shell itself fails to load.

interface StatusPageProps {
  overline: string;
  title: string;
  body: string;
}

function StatusPage({ overline, title, body }: StatusPageProps) {
  return (
    <FluentScope data-mode='hardware'>
      <div className='flex min-h-dvh flex-col bg-bg-default text-fg-primary'>
        <header className='px-6 py-5'>
          <Link className='text-title' to='/'>
            fluent
          </Link>
        </header>

        <main className='flex flex-1 items-center justify-center px-6 pb-24'>
          <div className='flex max-w-md flex-col items-center gap-3 text-center'>
            <p className='text-overline text-fg-secondary'>{overline}</p>
            <h1 className='text-display'>{title}</h1>
            <p className='text-body text-fg-secondary'>{body}</p>
            <Button asChild className='mt-5'>
              <Link to='/'>Go home</Link>
            </Button>
          </div>
        </main>
      </div>
    </FluentScope>
  );
}

// ── Not Found ──

export function NotFoundPage() {
  return (
    <StatusPage
      body='The page you are looking for does not exist.'
      overline='Error 404'
      title='Page not found'
    />
  );
}

// ── Error ──

/** Never shows the technical error; the ticket requires translatable copy only. */
export function ErrorPage() {
  return (
    <StatusPage
      body='An unexpected error occurred. Please try again.'
      overline='Error'
      title='Something went wrong'
    />
  );
}

/** Demo route (#/error) that fails on purpose so the error page can be previewed. */
export function BrokenPage(): never {
  throw new Error('Demo: this page failed to load.');
}
