// Target values for each lighting mode. LightRig fades between them.
export const MODES = {
  cinema: {
    label: 'Cinema', neutral: 0, ambient: 0.5, hemi: 0.45, sun: 0.45, env: 0.25, screen: 3.4, spot: 30, wall: 6,
    silver: 0.75, crimson: 0.7, red: 0.9, white: 0.2, step: 1.05, beam: 0.5, bloom: 0.45, rim: 0.12, selfLit: 0.16, haze: 1, exposure: 1.05,
  },
  preview: {
    label: 'Preview', neutral: 0.85, ambient: 2.4, hemi: 2, sun: 2.8, env: 0.7, screen: 1.8, spot: 90, wall: 10,
    silver: 0.8, crimson: 0.8, red: 0.9, white: 1.5, step: 1, beam: 0.12, bloom: 0.22, rim: 0.08, selfLit: 0.02, haze: 0.3, exposure: 1.1,
  },
  luxury: {
    label: 'Luxury', neutral: 0, ambient: 0.65, hemi: 0.9, sun: 0.55, env: 0.45, screen: 2.4, spot: 170, wall: 24,
    silver: 1.3, crimson: 2, red: 1.8, white: 0.55, step: 1.1, beam: 1, bloom: 0.62, rim: 0.45, selfLit: 0.08, haze: 0.8, exposure: 1.05,
  },
}
