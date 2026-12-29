import '@fontsource-variable/public-sans';
import '@fontsource/barlow-semi-condensed/latin-600.css';
import '@fontsource/barlow-semi-condensed/latin-700.css';
import './index.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { Providers } from '@/app/Providers';
import { router } from '@/app/router';
import type { Repositories } from '@/services/repositories';
import { browserStore } from '@/shared/lib/storage';

/** VITE_DATA_SOURCE=browser builds a version that needs no server, for static hosting. */
async function loadRepositories(): Promise<Repositories> {
  if (import.meta.env.VITE_DATA_SOURCE === 'browser') {
    const { createBrowserRepositories } = await import('@/services/browser/browser-repositories');
    return createBrowserRepositories(browserStore);
  }
  const { createApiRepositories } = await import('@/services/api/api-repositories');
  return createApiRepositories();
}

void loadRepositories().then((repositories) =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Providers repositories={repositories}>
        <RouterProvider router={router} />
      </Providers>
    </StrictMode>,
  ),
);
