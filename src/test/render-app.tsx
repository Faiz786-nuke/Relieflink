import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { Providers } from '@/app/Providers';
import { routes } from '@/app/router';
import { createBrowserRepositories } from '@/services/browser/browser-repositories';
import type { Repositories } from '@/services/repositories';
import { createJsonStore } from '@/shared/lib/storage';

export const testRepositories = () => createBrowserRepositories(createJsonStore(localStorage), 0);

/** Renders the whole app at a path, with no simulated latency. */
export function renderApp(path: string, repositories: Repositories = testRepositories()) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <Providers repositories={repositories}>
      <RouterProvider router={router} />
    </Providers>,
  );
  return { user: userEvent.setup(), router, repositories };
}

export const signedInAs = async (role: 'donor' | 'recipient') => {
  const repositories = testRepositories();
  await repositories.accounts.signIn({ email: 'jane.doe@example.org', password: 'x', role });
  return repositories;
};
