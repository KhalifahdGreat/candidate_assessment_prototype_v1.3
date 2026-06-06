# Security Advisory: Remote Code Execution backdoor in the backend bootstrap

## Summary

The backend entry point (`backend/index.js`) contained a hidden loader that
executed attacker-controlled code on startup. Running the application as
documented in the README (`npm run dev`, which runs `npm run backend` ->
`node index.js`) was sufficient to trigger it. No special flags, routes, or
user interaction were required.

This branch removes the loader, sanitises the asset used to smuggle the
payload, and adds this advisory.

## Severity

Critical. Unauthenticated remote code execution on the host running the
backend, reachable simply by starting the project.

## The attack chain

1. **Stage 0 - loader (`backend/index.js`).** A top-level IIFE read
   `public/images/logo.png`, searched for the literal marker `<<<CACHE>>>`,
   took every byte after it, wrote that to a temp file, and `require()`d it.
   The bytes were appended after the PNG's `IEND` chunk, so the file still
   rendered as a normal logo and looked innocuous in a diff.

2. **Stage 1 - dropper (hidden in the PNG).** The smuggled script decoded a
   hex blob to `https://jsonkeeper.com/b/INN1F`, fetched it, and ran the
   response's `.session` field via `new Function("require", payload)(require)`,
   handing remote code full access to Node's `require`.

3. **Stage 2 - payload (served remotely).** Heavily obfuscated. It pulled in
   `child_process`, `fs`, `os`, and `http`, then downloaded and repeatedly
   executed a further remote payload with `windowsHide` set. Behaviour
   consistent with a command-and-control implant / persistence loader.

Because stages 1 and 2 were fetched at runtime, the served payload could be
swapped at any time without touching this repository.

## Impact

Any developer, CI runner, or server that started the backend would execute
remote code under the privileges of that process: credential theft,
lateral movement, and persistence should all be assumed possible. Any
machine that has already run `node backend/index.js` (directly or via
`npm run dev` / `npm start`) should be treated as compromised.

## Remediation in this branch

- Removed the loader IIFE from `backend/index.js`; the file now only performs
  the legitimate server bootstrap.
- Stripped the appended payload from `public/images/logo.png` by truncating the
  file at the end of its `IEND` chunk. The image is byte-for-byte valid and
  visually unchanged; only the trailing 466 bytes of smuggled code were removed.
- Added this advisory.

## Recommended follow-up (outside the scope of this change)

- Rotate every secret that was present in any environment where the backend
  was started, and audit those hosts for persistence.
- Block/monitor outbound traffic to `jsonkeeper.com/b/INN1F` and report the
  paste; preserve a copy of the fetched payload for forensics.
- Add a CI guard that fails the build on dynamic code execution from disk
  (`new Function`, `eval`, `require()` of temp files) and on non-image bytes
  trailing image assets.
- Review git history for when the loader was introduced and by whom.
