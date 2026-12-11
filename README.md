# Library Loan Tracker (MOB-025)

An **offline** mobile utility for a fictional community library ("Riverside Library").
Built with **React Native + Expo (TypeScript)**. All data is synthetic.

- Searchable mock catalogue of 30 books
- Loan and return books, with due dates and automatic **overdue** status
- Prevents duplicate active loans
- Data persists locally (AsyncStorage; localStorage on web), no network needed

**Repository:** https://github.com/thanhdat1512/library-loan-tracker

**Live prototype:** https://animated-starlight-911d37.netlify.app

Scan with a phone camera to try it on a real device (no install needed):

![QR code for the live demo](docs/screenshots/qr-live-demo.png)

## Screenshots

| Book list | Search | Invalid date | Overdue detail | Active loans |
|---|---|---|---|---|
| <img src="docs/screenshots/01-book-list.jpg" width="150"> | <img src="docs/screenshots/03-search.jpg" width="150"> | <img src="docs/screenshots/04-invalid-date.jpg" width="150"> | <img src="docs/screenshots/02-overdue-detail.jpg" width="150"> | <img src="docs/screenshots/06-active-loans.jpg" width="150"> |

## Run it

```bash
npm install
npm start          # then press w (web), a (Android emulator) or scan the QR with Expo Go
npm test           # 51 unit tests
npm run test:coverage
npm run typecheck
npm run build:web  # static site in ./dist (deploy to Vercel / Netlify)
```

## Project layout

```
App.tsx                      app shell: tabs, loan sheet, "today" refresh
src/types.ts                 Book, Loan, Result
src/data/books.ts            30 fictional books
src/utils/dates.ts           date validation + arithmetic (calendar-date strings)
src/logic/loans.ts           pure business rules (create/return/overdue/validate)
src/logic/search.ts          search + status filter
src/storage/loanStorage.ts   AsyncStorage + defensive parsing of stored data
src/store/LoanContext.tsx    React context: state, hydration, persistence
src/components, src/screens  UI
__tests__                    Vitest unit tests
docs/NOTES.md                implementation notes
docs/screenshots             screenshots used in the presentation
```

See [docs/NOTES.md](docs/NOTES.md) for design decisions, acceptance-check results and limitations.
