import { lazy } from 'react';
import { Navigate, type RouteObject } from 'react-router-dom';
import App from '@/App';

const ComparePage = lazy(() => import('@/pages/ComparePage'));
const EventSourcePage = lazy(() => import('@/pages/EventSourcePage'));
const FetchEventSourcePage = lazy(
  () => import('@/pages/FetchEventSourcePage'),
);

const routes: RouteObject[] = [
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <Navigate to='/compare' replace /> },
      { path: 'compare', element: <ComparePage /> },
      { path: 'event-source', element: <EventSourcePage /> },
      { path: 'fetch-event-source', element: <FetchEventSourcePage /> },
      { path: '*', element: <Navigate to='/compare' replace /> },
    ],
  },
];

export default routes;
