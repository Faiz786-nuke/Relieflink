import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { Button, ButtonLink } from '@/shared/ui/Button';

export function NotFoundPage() {
  usePageTitle('Page not found');
  return (
    <div className="page py-20">
      <h1 className="text-5xl">Page not found</h1>
      <p className="mt-3 max-w-prose text-lg text-muted">The address may be mistyped, or the page has moved.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <ButtonLink to="/">Go to the home page</ButtonLink>
        <ButtonLink variant="secondary" to="/campaigns">View campaigns</ButtonLink>
      </div>
    </div>
  );
}

export function RouteErrorPage() {
  usePageTitle('Something went wrong');
  return (
    <main className="page py-20">
      <h1 className="text-5xl">This page stopped working</h1>
      <p className="mt-3 max-w-prose text-lg text-muted">Reloading usually fixes it. Your cart and account are safe.</p>
      <Button className="mt-6" onClick={() => window.location.reload()}>Reload the page</Button>
    </main>
  );
}
