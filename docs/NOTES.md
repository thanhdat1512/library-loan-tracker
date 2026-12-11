# Implementation Notes: Library Loan Tracker (MOB-025)

## 1. Scenario
A fictional community library, "Riverside Library", needs a small offline tool for a librarian
to see which books are on loan, when they are due, and which are overdue. All books, authors
and borrower names are invented.

## 2. Tools
| Choice | Why |
|---|---|
| React Native + Expo + TypeScript | Listed in the brief; one codebase for Android, iOS and web |
| `expo export -p web` | Produces a static site, giving the **live prototype link** (Vercel/Netlify) |
| AsyncStorage | Local persistence; uses localStorage on web, native storage on device |
| Vitest | Fast unit tests for the pure business logic |
| Core React Native components only | No navigation library needed for 3 tabs; fewer moving parts |

## 3. Device capability needs (Day 1)
- **Local storage**: required (persist loans). No permission prompt.
- Network, camera, location, notifications: **not required**. Local reminder notifications are listed as future work.

## 4. Data model
```ts
Book = { id, title, author, category }                       // constant mock list
Loan = { id, bookId, borrower, loanedOn, dueOn, returnedOn } // only loans are persisted
```
Decisions:
- **Overdue is derived**, never stored: `overdue = returnedOn === null && today > dueOn`. It can never go stale.
- **No `isLoaned` flag on Book.** An *active loan* is a Loan with `returnedOn === null`; this is the single source of truth.
- **Dates are `YYYY-MM-DD` calendar strings**, compared in UTC day numbers. No time-zone or daylight-saving bugs. A book due today is not overdue.
- Loan history is kept (returns set `returnedOn`; records are not deleted).

## 5. Business rules (`src/logic/loans.ts`)
Pure functions returning `Result<T>` (`{ok:true,value}` or `{ok:false,error}`), so the UI only shows `error` and everything is unit-testable. Inputs are never mutated.

| Rule | Behaviour |
|---|---|
| One active loan per book | A second loan on a loaned book is rejected |
| Borrower name | Required, trimmed, whitespace collapsed, max 60 characters |
| Due date | Must be a **real** date (`2026-02-31` rejected), not in the past, at most 60 days ahead |
| Return | Sets `returnedOn`; returning twice or an unknown id is rejected |

Duplicates are blocked in three layers: (1) the UI shows *Return* instead of *Loan* for a loaned book, (2) `createLoan` re-checks against the latest state, (3) stored data is sanitised on load.
`LoanContext` keeps a ref mirror of the latest loans so a rapid double tap cannot create two loans.

## 6. Cancellation and invalid input
- **Cancel** closes the sheet without saving anything. If the user typed something, a "Discard this loan?" confirmation appears. Android back / Esc behaves the same.
- **Return** asks for confirmation.
- Errors are shown inline in the form (empty name, invalid/past/too-far date, duplicate). Nothing is saved on error.
- Quick buttons (+7 / +14 / +30 days) reduce typing mistakes.
- Custom confirmation dialog is used because `Alert.alert` has no buttons on web.

## 7. Persistence
- Loans are saved on every change, after the initial load finished (`hydrated` flag), so an empty list can never overwrite stored data.
- `parseLoans` validates stored JSON defensively: corrupt JSON gives an empty list; malformed items are dropped; a second active loan for the same book is ignored.
- If a save fails, a banner is shown.
- "Today" refreshes when the app returns to the foreground and every minute, so overdue status stays correct overnight.

## 8. Small-screen behaviour
Navigation tabs sit at the top (a hosting-provider badge can float over a bottom tab bar on phones). Flexible layout (no fixed widths), `numberOfLines` on long titles, wrapping filter chips and buttons, 44 px+ touch targets, `KeyboardAvoidingView` and a scrollable bottom sheet for the form, safe-area insets, content capped at 720 px on wide screens. Checked at 375x812 in the browser; layout is fluid down to 320 px.

## 9. Acceptance checks and results
| Check from the brief | How tested | Result |
|---|---|---|
| Search | `search.test.ts`: title, author, category, case, extra spaces, no match; manual | Pass |
| Loan transition (available to on loan) | `loans.test.ts`; manual | Pass |
| Return transition (on loan to available) | `loans.test.ts`; manual | Pass |
| Invalid dates | 8 invalid cases (empty, text, `2026-02-31`, month 13, past, too far...) | Pass |
| Overdue | due yesterday = 1 day; due today = not overdue; returned = never overdue | Pass |
| Persistence after restart | `storage.test.ts` (round-trip and corruption); manual page reload kept the loan | Pass |
| Prevent duplicate active loans | unit test + UI shows Return instead of Loan | Pass |
| Cancellation | manual: Cancel / discard confirmation leaves data unchanged | Pass |

Automated: **51 tests**, statement coverage of logic/utils/storage about **92%** (`npm run test:coverage`).
Manual run: web build tested in the in-app browser at desktop and 375x812 sizes.
**Not tested:** a physical device or Android emulator (only the web build was run).

## 10. Limitations and future work
- No editing or deleting loans, no member accounts, no renewals.
- Free-text borrower names (no member list); due date is typed (a native date picker would be nicer).
- Local reminder notifications for due dates; barcode scan; optional cloud sync.

## 11. Use of AI
An AI assistant helped scaffold and write the code and documents. The design decisions above (derived overdue status,
date handling, layered duplicate prevention, defensive loading) are explained so the author can walk through and defend them.
