import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { LinkButton } from '../components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="container-nf flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <Compass className="h-10 w-10 text-brand" aria-hidden="true" />
      <p className="eyebrow mt-4">404</p>
      <h1 className="mt-2 text-3xl">This page is not in the specimen book.</h1>
      <p className="mt-3 max-w-md text-base text-muted">
        The link may be old, or the route may have moved. The playground, analyzer and docs are all
        still here.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <LinkButton to="/">Back home</LinkButton>
        <LinkButton to="/playground" variant="secondary">
          Open playground
        </LinkButton>
      </div>
      <p className="mt-4 text-sm text-muted">
        Or{' '}
        <Link to="/docs" className="font-semibold text-brand underline underline-offset-2">
          read the docs
        </Link>
        .
      </p>
    </div>
  );
}
