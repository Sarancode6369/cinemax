// Fictional venues for the demo.
export const cinemas = [
  { id: 'regal', name: 'The Regal', area: 'Old Town', screens: 6, score: 4.8 },
  { id: 'harbourlight', name: 'Harbourlight', area: 'Dockside', screens: 4, score: 4.6 },
  { id: 'marigold', name: 'Marigold', area: 'Central Market', screens: 8, score: 4.5 },
  { id: 'orbit', name: 'Orbit IMAX Hall', area: 'Tech Park', screens: 2, score: 4.9 },
].map((c) => ({ ...c, image: `/images/cinema-${c.id}.jpg` }))
