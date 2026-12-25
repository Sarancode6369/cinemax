// Every film here is fictional. None of these are real releases.
// Trailer URLs are placeholders: they point to Blender Foundation open movies
// so the player has something real to load.
const TRAILERS = {
  bunny: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
  sintel: 'https://www.youtube.com/watch?v=eRsGyueVLvQ',
  steel: 'https://www.youtube.com/watch?v=R6MlUcmOul8',
}

export const posterFor = (id) => `/posters/${id}.webp`

// cinemas: r = The Regal, h = Harbourlight, m = Marigold, o = Orbit IMAX Hall
const CINEMA_IDS = { r: 'regal', h: 'harbourlight', m: 'marigold', o: 'orbit' }

const movie = (id, title, genres, duration, language, subtitles, certificate, score, status, releaseDate, popularity, trailer, cinemas, description) => ({
  id, title, genres, duration, language, subtitles, certificate, score, status, releaseDate, popularity,
  description, trailerUrl: TRAILERS[trailer], poster: posterFor(id), art: posterFor(id),
  cinemaIds: [...cinemas].map((c) => CINEMA_IDS[c]),
})

export const movies = [
  movie('iron-harbour', 'Irumbu Karai', ['Action', 'Crime'], 144, 'Tamil', ['English', 'Tamil'], 'A', 7.9, 'now', '2026-12-04', 97, 'steel', 'rhm',
    'A crane operator sees something he should not have from forty metres up, and the whole port wants him down.'),
  movie('margazhi-pookkal', 'Margazhi Pookkal', ['Romance', 'Drama'], 145, 'Tamil', ['English', 'Tamil'], 'U', 8.5, 'now', '2026-12-18', 94, 'sintel', 'rmo',
    'A veena student and a flower seller keep meeting at the same dawn concert through one December season in Chennai.'),
  movie('nizhal-saatchi', 'Nizhal Saatchi', ['Thriller', 'Mystery'], 132, 'Tamil', ['English', 'Tamil'], 'UA 16+', 8.6, 'now', '2026-12-11', 92, 'steel', 'rhmo',
    'A Madurai investigator has one witness to a disappearance: a shadow caught on a temple street camera.'),
  movie('kalyana-galatta', 'Kalyana Galatta', ['Comedy', 'Family'], 128, 'Tamil', ['English', 'Tamil'], 'U', 7.8, 'now', '2026-12-18', 89, 'bunny', 'rhm',
    'The groom is missing, the cook has quit and two thousand guests arrive at six. The bride’s uncle has a plan.'),
  movie('iravu-veedu', 'Iravu Veedu', ['Horror', 'Mystery'], 118, 'Tamil', ['English'], 'A', 7.4, 'now', '2026-11-27', 80, 'sintel', 'hmo',
    'A family returns to their locked Chettinad mansion and finds one oil lamp already lit.'),
  movie('neon-monsoon', 'Neon Monsoon', ['Sci-Fi', 'Thriller'], 138, 'Hindi', ['English', 'Hindi'], 'UA 16+', 8.7, 'now', '2026-12-11', 98, 'steel', 'rhmo',
    'In a Mumbai where it has rained for three hundred days, a signal repair worker finds a message hidden in the city’s billboards, addressed to her and dated next week.'),
  movie('crimson-orbit', 'Crimson Orbit', ['Sci-Fi', 'Adventure'], 152, 'English', ['English', 'Tamil', 'Hindi'], 'UA 13+', 8.4, 'now', '2026-12-18', 95, 'steel', 'rmo',
    'A salvage crew circling a red giant has one orbit left to pull a lost research station out before the star swallows it.'),
  movie('zero-meridian', 'Zero Meridian', ['Action', 'Thriller'], 127, 'English', ['English', 'Tamil', 'Telugu'], 'UA 16+', 8.0, 'now', '2026-12-11', 90, 'steel', 'rhmo',
    'A courier has ninety minutes to cross a locked-down city with a package that three governments say does not exist.'),
  movie('sky-foundry', 'Sky Foundry', ['Fantasy', 'Adventure'], 104, 'Telugu', ['English', 'Telugu'], 'U', 8.9, 'now', '2026-12-18', 93, 'bunny', 'rmo',
    'A young apprentice in a floating workshop that casts new stars sets off to recover the one she dropped.'),
  movie('nanna-bata', 'Nanna Bata', ['Drama', 'Family'], 139, 'Telugu', ['English', 'Telugu'], 'U', 8.2, 'now', '2026-12-04', 84, 'sintel', 'rhm',
    'A Godavari farmer and the son who left for the city walk the old family boundary one last time before it is sold.'),
  movie('kaayal', 'Kaayal', ['Thriller', 'Crime'], 136, 'Malayalam', ['English', 'Malayalam'], 'UA 16+', 8.5, 'now', '2026-12-11', 88, 'steel', 'rhm',
    'During a backwater flood, a night-patrol officer finds a boat drifting with its lamp lit and nobody aboard.'),
  movie('last-lighthouse', 'The Last Lighthouse', ['Drama', 'Mystery'], 126, 'English', ['English'], 'UA 13+', 8.1, 'now', '2026-11-27', 82, 'sintel', 'rh',
    'The keeper of a decommissioned lighthouse keeps lighting the lamp every night. A young surveyor sent to shut it down wants to know who he thinks is out there.'),
  movie('midnight-raga', 'Midnight Raga', ['Musical', 'Romance'], 134, 'Hindi', ['English', 'Hindi'], 'U', 8.3, 'now', '2026-12-04', 87, 'sintel', 'rm',
    'Two night-shift radio hosts who have never met build one song together, a verse at a time, across the airwaves.'),
  movie('hollow-pines', 'Hollow Pines', ['Horror', 'Mystery'], 109, 'English', ['English'], 'A', 7.2, 'now', '2026-11-20', 74, 'sintel', 'ho',
    'Every tree on the Whitlock estate has been counted. This morning there is one more.'),
  movie('rooftop-kites', 'Rooftop Kites', ['Comedy', 'Family'], 118, 'Hindi', ['English', 'Hindi'], 'U', 7.8, 'now', '2026-11-13', 79, 'bunny', 'rm',
    'Three generations of one Jaipur family fight the neighbours, and each other, for the Sankranti kite crown.'),
  movie('glass-desert', 'Glass Desert', ['Adventure', 'Thriller'], 131, 'English', ['English', 'Tamil'], 'UA 16+', null, 'soon', '2027-01-15', 88, 'steel', 'rhmo',
    'A cartographer crosses a desert fused to glass to find the expedition that drew the only map of it.'),
  movie('second-innings', 'Second Innings', ['Sports', 'Drama'], 141, 'Malayalam', ['English', 'Malayalam'], 'U', null, 'soon', '2027-02-05', 76, 'bunny', 'rm',
    'A retired fast bowler agrees to coach a village side that has not won a match in eleven years.'),
  movie('tidebreaker', 'Tidebreaker', ['Action', 'Fantasy'], 149, 'Kannada', ['English', 'Kannada', 'Tamil'], 'UA 13+', null, 'soon', '2027-03-19', 90, 'sintel', 'rhmo',
    'When the sea stops going out, a fisherman’s daughter goes down to ask it why.'),
  movie('brass-hours', 'Brass Hours', ['Fantasy', 'Mystery'], 122, 'English', ['English'], 'UA 7+', null, 'soon', '2027-04-09', 71, 'sintel', 'ro',
    'A clock repairer discovers that one of her customers has been winding back the same afternoon for years.'),
]

export const featuredIds = ['iron-harbour', 'neon-monsoon', 'nizhal-saatchi', 'zero-meridian', 'margazhi-pookkal']
