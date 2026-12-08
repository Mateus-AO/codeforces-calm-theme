# Review pages

These URLs were picked in iteration 1 and stay fixed for every iteration. The script reads them from [`scripts/pages.mjs`](scripts/pages.mjs).

| Id | Page | URL | Notes |
|---|---|---|---|
| `home` | Home | https://codeforces.com/ | Also has a Disabled baseline shot. |
| `problemset` | Problemset | https://codeforces.com/problemset | |
| `problem` | Problem with formulas | https://codeforces.com/problemset/problem/1/A | Also has a Disabled baseline shot. |
| `imgproblem` | Problem with a statement image | https://codeforces.com/problemset/problem/2225/E | Picked as the first geometry problem whose statement has a PNG image. |
| `standings` | Contest standings | https://codeforces.com/contest/1/standings | |
| `standings-busy` | Busy standings | https://codeforces.com/contest/1950/standings/page/40 | Mid-table page of a Div. 4 round, so most rows mix accepted and rejected cells. |
| `status` | Status | https://codeforces.com/problemset/status | |
| `submission` | Submission with syntax-highlighted code | https://codeforces.com/problemset/submission/2089/401255517 | An accepted C++ submission. |
| `blog` | Blog entry with nested comments | https://codeforces.com/blog/entry/157569 | 111 comments, several of them nested three levels deep. |
| `profile` | Legendary grandmaster profile | https://codeforces.com/profile/tourist | Rating graph and activity heatmap. |
| `ratings` | Ratings | https://codeforces.com/ratings | |
| `gyms` | Gym | https://codeforces.com/gyms | |
| `groups` | Groups | https://codeforces.com/groups | |
| `settings` | Settings | https://codeforces.com/settings/general | Needs a logged-in profile. |
| `enter` | Login | https://codeforces.com/enter | Captured logged out. |
| `register` | Register | https://codeforces.com/register | Captured logged out. |
| `mirror` | Mirror home | https://mirror.codeforces.com/ | See the note below. |

## Interaction states

The script captures these states in Dark and in Soft light:

| State | Page | What the script does |
|---|---|---|
| `hover-link` | Home | Hovers the first blog title link. |
| `hover-row` | Problemset | Hovers a row of the problems table. |
| `focus-input` | Problemset | Focuses the minimum difficulty input in the sidebar filter and types `1500`. |
| `dropdown` | Home | Types `touri` into the **Find user** box and hovers the second autocomplete suggestion. |

The script also captures the toolbar popup in each mode.

## Mirror note

On the capture machine, `mirror.codeforces.com` (95.163.252.67) did not accept TCP connections. `curl` timed out after 30 seconds, while `codeforces.com` and `m1.codeforces.com` answered.

When the mirror does not answer within 20 seconds, the script captures `https://m1.codeforces.com/` instead. That host is the Codeforces lite mirror, which the extension also themes. It has its own markup and its own light and dark toggle, and it sends logged-out visitors to its `/enter` page. The login session of `codeforces.com` does not carry over to it, so the fallback shot shows that login page. The page title in `index.md` then says `(fallback: m1.codeforces.com)`.
