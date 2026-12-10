import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createHashRouter, RouterProvider } from 'react-router';

import { PassageReview } from '@/screens/passage/passage-review';
import { ProjectWorkspace } from '@/screens/project/project-workspace';

import './index.css';

// Hash routes (#/passage) so deep links work on GitHub Pages, which has no server-side routing.
const router = createHashRouter([
  { path: '/', element: <ProjectWorkspace /> },
  { path: '/passage', element: <PassageReview /> },
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
