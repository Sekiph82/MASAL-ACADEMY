// trip.js: tiny, so the adventure can load it without the whole school. During a Field Trip a question's choices are numbers 1, 2, 3, 4,
// and txt says what is printed on each block: 3/4, 2:30, $1.25 or 65.
export const face = (p, v) => (p?.txt ? (p.txt[v] ?? v) : v);
