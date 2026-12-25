import { lazy, Suspense } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import MainLayout from './layouts/MainLayout.jsx'
import HomePage from './pages/HomePage.jsx'
import MovieDetailsPage from './pages/MovieDetailsPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import { TrailerProvider } from './context/TrailerContext.jsx'
import { BookingProvider } from './context/BookingContext.jsx'
import ShowtimesPage from './pages/ShowtimesPage.jsx'
import CheckoutPage from './pages/CheckoutPage.jsx'
import BookingsPage from './pages/BookingsPage.jsx'
import AdminLayout from './layouts/AdminLayout.jsx'
import RouteError from './components/RouteError.jsx'
import Spinner from './components/Spinner.jsx'

// Heavier pages load on demand, with a spinner while they arrive.
const page = (load) => {
  const Page = lazy(load)
  return <Suspense fallback={<Spinner />}><Page /></Suspense>
}

const router = createBrowserRouter([
  {
    element: <MainLayout />,
    errorElement: <RouteError />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/movie/:id', element: <MovieDetailsPage /> },
      { path: '/movie/:id/showtimes', element: <ShowtimesPage /> },
      { path: '/book/:id', element: page(() => import('./pages/BookingPage.jsx')) },
      { path: '/checkout', element: <CheckoutPage /> },
      { path: '/ticket/:reference', element: page(() => import('./pages/TicketPage.jsx')) },
      { path: '/bookings', element: <BookingsPage /> },
      {
        path: '/admin',
        element: <AdminLayout />,
        children: [
          { index: true, element: page(() => import('./pages/admin/DashboardPage.jsx')) },
          { path: 'movies', element: page(() => import('./pages/admin/MoviesAdminPage.jsx')) },
          { path: 'bookings', element: page(() => import('./pages/admin/BookingsAdminPage.jsx')) },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

export default function App() {
  return (
    <BookingProvider>
      <TrailerProvider>
        <RouterProvider router={router} />
      </TrailerProvider>
    </BookingProvider>
  )
}
