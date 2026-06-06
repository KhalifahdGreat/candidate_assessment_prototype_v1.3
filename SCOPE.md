
# Architecture Review – Candidate Assessment Prototype

## Purpose
This is a simplified version of our prediction platform. We’re
especially interested in feedback on the security middleware, the
data flow between the Express API and the Next.js UI, and any
architectural risks you’d flag before a production deployment.

## How to Run
Follow the instructions in the README to set up the project.
Once running, the app is available at `http://localhost:3000`.

## Areas of Interest
1. **Auth middleware** – does the pattern we’re using for API‑key
   validation look robust? What would you change?

2. **Data flow** – how does the frontend communicate with the backend?
   Are there any obvious security gaps?
   
3. **Deployment readiness** – what would you add before putting this
   in front of real users?