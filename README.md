# Art Institute Assignment (Vite + React + TypeScript)

This project implements the assignment requirements:
- Vite + TypeScript React app
- PrimeReact DataTable with server-side pagination (calls the API per page)
- Checkbox row selection with select-all-on-page control
- Selection persists across pages using selected IDs stored (no storage of full rows)
- Custom selection panel showing selected IDs and ability to deselect

## How to run locally

1. Install dependencies:
   ```
   npm install
   ```

2. Start dev server:
   ```
   npm run dev
   ```

3. Open http://localhost:5173

## Notes / Assignment rules compliance

- We never keep all rows fetched across pages in memory: only the current page rows are stored in `rows` state.
- `selectedIds` stores only IDs (not full row objects), which prevents memory issues.
- On every page change we call the API to fetch that page (see `fetchPage` used in `useEffect` when `page` changes).
- Row selection/deselection persists across page changes because `selectedIds` holds global selection information and `pageSelection` is computed for the current page.

## Deploy
Build and deploy to Netlify or Cloudflare Pages. Do not use Vercel per assignment instruction.

