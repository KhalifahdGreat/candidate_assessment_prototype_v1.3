
# Security Middleware Exercise

## Objective
Add an Express middleware that validates an API key on every request
and logs any request that fails validation. This mirrors a real
requirement that arose after a recent penetration test.

## Instructions

1. **Set up the project** - follow the steps in the README to get the
   application running on your machine. Once it’s running, confirm the
   health‑check endpoint works (`GET /api/health` should return `200`).

2. Create a new file at `server/middleware/authCheck.js`. The middleware
   should:
   - Look for a header `x-api-key`.
   - Compare it to the expected value from `process.env.API_KEY`
     (you can set `API_KEY=testkey123` in the `.env` file).
   - If the header is missing or incorrect, return `401 Unauthorized`
     with a JSON body `{ "error": "Unauthorized" }`.
   - If the header is correct, call `next()`.
   - **Additionally**, every failed attempt should be logged to a file
     `failed_attempts.log` in the project root (one JSON line per attempt,
     containing the timestamp, IP address, and the key that was tried).

3. Apply the middleware to **all** routes except `/api/health`.

4. **Test your work** – start the application again if needed, and use
   `curl` or a browser to hit a protected route with and without the
   correct key. Verify that:
   - The health endpoint still works.
   - A request without the key is rejected.
   - The failed attempt appears in `failed_attempts.log`.

5. (Optional) In a code comment, briefly explain whether logging the
   key that was tried is safe – what are the risks? There’s no right
   answer; we just want to hear your security reasoning.

## Time Expectation
45 minutes – 1 hour.