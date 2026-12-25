# CINEMAX

Front-end only movie ticket booking demo (React, Vite, React Three Fiber, React Router, Tailwind CSS, Lucide).

## Run
    npm install
    npm run dev      # http://localhost:5173
    npm run build && npm run preview

Needs Node 20.19+ or 22.12+.

## Where things are
- src/data/          films, languages, cinemas, showtimes, seats, seat colours
- public/posters/    one 600x900 WebP poster per film, named by film id
- src/components/3d/ the 120-seat hall (10 rows x 12) and CameraRig (seat view)
- src/components/ui/ seat panel, legend, camera buttons, summary
- src/pages/         movies, details, showtimes, seats, checkout, tickets, admin
- src/store/         movie catalogue (samples plus admin changes in localStorage)
- Flow: details, /movie/:id/showtimes, /book/:id, /checkout, /ticket/:reference, /bookings
- Admin: /admin, /admin/movies, /admin/bookings (no sign-in, demo only)

## Replacing a poster
Save a 2:3 image over public/posters/<film-id>.webp.

## Demo limits
- All films and cinemas are fictional. Trailer links are Blender Foundation open movies.
- No backend, sign-in, real payment or personal data. Checkout is simulated.
- On static hosting, rewrite unknown paths to index.html so deep links work.
