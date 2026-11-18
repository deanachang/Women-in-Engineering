# Women in Engineering TU/e — website

React + Vite + React Router. No design yet, just structure.

## Run it

```bash
yarn          # install packages (first time only)
yarn dev      # start dev server → http://localhost:5173
```

Without a `.env` file the site uses sample data from `src/data/mockData.js`.

## Folder structure

```
src/
  main.jsx            entry point (router setup)
  App.jsx             all page routes
  index.css           bare layout styles
  components/
    Layout.jsx        navbar + page + footer wrapper
    Navbar.jsx        tabs (edit TABS here) + search bar
    SearchBar.jsx
    Footer.jsx
  pages/
    Home.jsx
    Activities.jsx
    SignUps.jsx       list of open sign-up forms
    SignUpForm.jsx    the form itself (built from the sheet)
    About.jsx         about us + board
    Search.jsx        search results
    NotFound.jsx
  lib/sheets.js       talks to Google Sheets
  data/mockData.js    sample data
google-apps-script/
  Code.gs             backend to paste into Google Apps Script
```

## Connect Google Sheets

1. Create a **Content** spreadsheet with tabs `Activities`, `Board`, `Forms` (headers are listed at the top of `Code.gs`).
2. Create a separate, empty **Responses** spreadsheet. Copy its ID from the URL (the long part between `/d/` and `/edit`).
3. In the Content sheet: Extensions → Apps Script. Paste `Code.gs`, put the Responses ID in `RESPONSES_SHEET_ID`, save.
4. Deploy → New deployment → type **Web app** → Execute as **Me**, access **Anyone** → Deploy. Approve the permissions. Copy the URL ending in `/exec`.
5. Copy `.env.example` to `.env` and paste the URL after `VITE_SHEETS_API_URL=`.
6. Restart `yarn dev`.

Editing the Content sheet updates the site on the next page load. Each sign-up form gets its own tab in the Responses sheet.

If you change `Code.gs` later: Deploy → Manage deployments → edit → New version (same URL stays).
