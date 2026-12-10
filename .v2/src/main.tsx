import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createHashRouter, RouterProvider } from 'react-router';

import { AcceptInvitationPage, ResetPasswordPage, SignInPage } from '@/screens/auth/auth-pages';
import { PassageReview } from '@/screens/passage/passage-review';
import { ProjectWorkspace } from '@/screens/project/project-workspace';
import { BrokenPage, ErrorPage, NotFoundPage } from '@/screens/status/status-page';

import './index.css';

// Hash routes (#/passage) so deep links work on GitHub Pages, which has no server-side routing.
// Any unknown hash shows the not-found page; any screen that throws shows the error page.
const router = createHashRouter([
  {
    errorElement: <ErrorPage />,
    children: [
      { path: '/', element: <ProjectWorkspace /> },
      { path: '/passage', element: <PassageReview /> },
      { path: '/login', element: <SignInPage /> },
      { path: '/reset-password', element: <ResetPasswordPage /> },
      { path: '/accept-invitation', element: <AcceptInvitationPage /> },
      { path: '/error', element: <BrokenPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
