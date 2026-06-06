const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

// failed_attempts.log lives at the repository root. We resolve it relative to
// this file (not process.cwd()) so the location is stable no matter where the
// process is launched from.
const FAILED_ATTEMPTS_LOG = path.resolve(__dirname, "..", "..", "failed_attempts.log");

// Constant-time comparison. A plain `===` short-circuits on the first byte that
// differs, which leaks the key one character at a time to anyone who can time
// the responses. timingSafeEqual runs in time that depends on length only, so
// we equalise the length first (and still do a dummy compare to avoid leaking
// the length difference through an early return).
function keysMatch(provided, expected) {
  const a = Buffer.from(String(provided));
  const b = Buffer.from(String(expected));
  if (a.length !== b.length) {
    crypto.timingSafeEqual(a, a);
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

function getClientIp(req) {
  // req.ip resolves to the proxy when one sits in front of us, so prefer the
  // left-most X-Forwarded-For entry. That header is client-controlled, so this
  // is only trustworthy when a known proxy sets it (configure `trust proxy`).
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || (req.socket && req.socket.remoteAddress) || "unknown";
}

function logFailedAttempt(ip, keyTried) {
  const line = JSON.stringify({
    timestamp: new Date().toISOString(),
    ip,
    keyTried: keyTried === undefined ? null : keyTried,
  });

  // Append asynchronously and swallow errors: a logging problem must never take
  // down the request path or crash the process.
  fs.appendFile(FAILED_ATTEMPTS_LOG, line + "\n", (err) => {
    if (err) {
      console.error(`authCheck: could not write ${FAILED_ATTEMPTS_LOG}: ${err.message}`);
    }
  });
}

const authCheck = (req, res, next) => {
  const expected = process.env.API_KEY;

  // Fail closed. If the server was started without an API_KEY we reject
  // everything rather than silently letting requests through, and we make the
  // misconfiguration loud in the logs.
  if (!expected) {
    console.error("authCheck: API_KEY is not configured; rejecting all requests.");
    logFailedAttempt(getClientIp(req), req.headers["x-api-key"]);
    return res.status(401).json({ error: "Unauthorized" });
  }

  const provided = req.headers["x-api-key"];

  if (typeof provided === "string" && keysMatch(provided, expected)) {
    return next();
  }

  logFailedAttempt(getClientIp(req), provided);
  return res.status(401).json({ error: "Unauthorized" });
};

module.exports = authCheck;

/*
 * Is logging the attempted key safe? (per the exercise prompt)
 *
 * It's useful for incident response: a failed key is by definition not our
 * valid one, so recording it helps spot brute-force tools, scanners and leaked
 * credentials being replayed against us.
 *
 * But I would not log it raw in production, for three reasons:
 *   1. "Failed" is not the same as "harmless". A real client could send the
 *      correct key yet still fail for another reason (trailing whitespace, a
 *      future change to the matching logic) and we'd then write a live secret
 *      to disk in plaintext.
 *   2. Attackers replay credentials stolen from elsewhere, so the log quietly
 *      becomes a collection of other people's working secrets, which is a
 *      liability and a target in its own right.
 *   3. Logs are lower-trust than a secrets store: they get shipped to
 *      aggregators, copied into backups and read by more people. Plaintext
 *      secrets there widen the blast radius and run afoul of PCI-DSS / GDPR.
 *
 * In production I'd store a SHA-256 (or a short prefix + length) of the
 * attempted value instead, which still lets you correlate repeated attempts
 * without ever persisting a usable secret, and keep the log access-controlled
 * and rotated. I'm logging the raw value here only because the brief asks for
 * it explicitly.
 */
