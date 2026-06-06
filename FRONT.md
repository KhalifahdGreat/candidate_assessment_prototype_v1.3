
# For Front‑End Developer – Crypto Price Ticker

## Objective
Build a real‑time crypto price ticker widget that displays live
prices from our backend API.

## Steps

1. **Set up the project** – follow the instructions in the README to
   get the application running on your machine. Once it’s running,
   open `http://localhost:3000` to see the dashboard.

2. In `components/`, create a new file named `PriceTicker.js`.
   The component should:

   - Fetch the latest prices from `/api/prices` (a GET endpoint that
     returns a JSON array of `{ symbol, price }` objects).
   - Display each symbol and price in a clean, responsive grid.
   - Auto‑refresh the data every 10 seconds.
   - Highlight any price that has increased since the last update
     (green background) and any that has decreased (red background).
   - Show a loading spinner while the data is being fetched.

3. Import the `PriceTicker` component into `pages/index.js` and
   place it below the existing dashboard header.

4. **Test your work** – verify that prices appear, the background
   colours change correctly, and the auto‑refresh works.

5. (Optional) Add a toggle button that switches between a grid view
   and a list view.

## Time Expectation
45 minutes – 1 hour.

## Notes
- The `/api/prices` endpoint returns mock data – you don’t need to
  modify the backend.
- Use any styling approach you prefer (Tailwind classes are already
  available, but you can use plain CSS if you like).
