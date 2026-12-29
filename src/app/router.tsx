import { lazy, type ComponentType } from 'react';
import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { AppLayout } from './layout/AppLayout';
import { NotFoundPage, RouteErrorPage } from './layout/ErrorPages';

const page = (path: string, load: () => Promise<{ default: ComponentType }>): RouteObject => {
  const Page = lazy(load);
  return { path, element: <Page /> };
};

export const routes: RouteObject[] = [
  {
    element: <AppLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      page('/', () => import('@/features/marketing/HomePage')),
      page('/campaigns', () => import('@/features/campaigns/CampaignsPage')),
      page('/leaderboard', () => import('@/features/leaderboard/LeaderboardPage')),
      page('/impact', () => import('@/features/impact/ImpactPage')),
      page('/badges', () => import('@/features/badges/BadgesPage')),
      page('/request-humanity', () => import('@/features/relief-requests/RequestHelpPage')),
      page('/contact', () => import('@/features/support/ContactPage')),
      page('/login', () => import('@/features/auth/LoginPage')),
      page('/register', () => import('@/features/auth/RegisterPage')),
      page('/dashboard', () => import('@/features/dashboard/DashboardPage')),
      page('/profile', () => import('@/features/profile/ProfilePage')),
      page('/privacy-policy', () => import('@/features/legal/PrivacyPolicyPage')),
      page('/terms-of-service', () => import('@/features/legal/TermsPage')),
      page('/security', () => import('@/features/legal/SecurityPage')),
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

export const router = createBrowserRouter(routes);
