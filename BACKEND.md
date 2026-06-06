# Backend Engineer Test – AI Prediction API

## Objective
Build a simple AI prediction endpoint with caching, mimicking the
core service of our crypto prediction platform.

## Steps

1. **Set up the project** – follow the instructions in the README to
   get the application running on your machine. Once the server is
   running, verify the health‑check endpoint:
   `http://localhost:3000/api/health` should return `200`.

2. Create a new API route at `POST /api/predict`.
   The endpoint should accept a JSON body:
   ```json
   { "symbol": "BTC" }

3. Prediction logic – since this is a prototype, you can use a simple deterministic formula. For example:
   
   -Use the symbol’s ASCII code sum modulo some range to generate a base price.
   -Add a small random jitter (±5%) to simulate model variance.
   -Set confidence to a random value between 0.75 and 0.95.

4. Add an in‑memory cache with a 30‑second TTL.
   
   -If the same symbol is requested again within 30 seconds, return the cached response without generating a new prediction.
   -After the TTL expires, generate a fresh prediction and update the cache.

5. Test your work – use curl or a browser to hit the endpoint with different symbols. Verify that:    

   -The first request for a symbol returns a prediction.
   -A second request for the same symbol within 30 seconds returns the same predictedPrice and generatedAt (cached).
   -A request after 30 seconds returns a new prediction.

6. (Optional) Add a GET /api/predict?symbol=BTC that behaves the same way, for convenience.

## Notes 
 
The project already includes Express and a basic route setup; you only need to add the new route and the cache logic.
You can implement the cache as a plain JavaScript object or a Map.


