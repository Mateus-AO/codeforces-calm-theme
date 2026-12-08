// The fixed review page set (mirrored in PAGES.md). Do not change URLs between
// iterations. `scroll` is the element (or y offset) for the scrolled shot;
// `auth` is 'user' (needs login) or 'guest' (session cookies parked);
// `baseline` adds a Disabled shot; `fallback` is used only if `url` is unreachable.
const CF = 'https://codeforces.com';

export const PAGES = [
  { id: 'home', title: 'Home', url: `${CF}/`, scroll: '#pageContent .topic:nth-of-type(3)', baseline: true },
  { id: 'problemset', title: 'Problemset', url: `${CF}/problemset`, scroll: 1100 },
  { id: 'problem', title: 'Problem with formulas (1A)', url: `${CF}/problemset/problem/1/A`, scroll: '.sample-tests', baseline: true },
  { id: 'imgproblem', title: 'Problem with a statement image', url: `${CF}/problemset/problem/2225/E`, scroll: '.problem-statement img' },
  { id: 'standings', title: 'Contest 1 standings', url: `${CF}/contest/1/standings`, scroll: 1100 },
  { id: 'standings-busy', title: 'Busy standings (contest 1950, page 40)', url: `${CF}/contest/1950/standings/page/40`, scroll: 1100 },
  { id: 'status', title: 'Problemset status', url: `${CF}/problemset/status`, scroll: 1100 },
  { id: 'submission', title: 'Submission with code', url: `${CF}/problemset/submission/2089/401255517`, scroll: '#program-source-text' },
  { id: 'blog', title: 'Blog entry with nested comments', url: `${CF}/blog/entry/157569`, scroll: '.comments' },
  { id: 'profile', title: 'Profile of tourist', url: `${CF}/profile/tourist`, scroll: '#usersRatingGraphPlaceholder' },
  { id: 'ratings', title: 'Ratings', url: `${CF}/ratings`, scroll: 1100 },
  { id: 'gyms', title: 'Gyms', url: `${CF}/gyms`, scroll: 1100 },
  { id: 'groups', title: 'Groups', url: `${CF}/groups`, scroll: 1100 },
  { id: 'settings', title: 'Settings (general)', url: `${CF}/settings/general`, auth: 'user', scroll: 700 },
  { id: 'enter', title: 'Login', url: `${CF}/enter`, auth: 'guest' },
  { id: 'register', title: 'Register', url: `${CF}/register`, auth: 'guest', scroll: 500 },
  // mirror.codeforces.com may be unreachable from some networks; then the
  // script captures m1.codeforces.com (the lite mirror, which shows its login
  // page to logged-out visitors) and says so in index.md.
  { id: 'mirror', title: 'Mirror home', url: 'https://mirror.codeforces.com/', fallback: 'https://m1.codeforces.com/', scroll: '#pageContent .topic:nth-of-type(3)' },
];
