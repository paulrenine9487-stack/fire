const DEV_FALLBACK_SECRET = "deeksha_crackers_dev_local_secret_2026";

/**
 * Returns the JWT signing/verification secret.
 * In production, JWT_SECRET is strictly required with no hardcoded fallback.
 */
function getJwtSecret() {
  const envSecret = (process.env.JWT_SECRET || "").trim();
  if (envSecret) {
    return envSecret;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("FATAL: JWT_SECRET environment variable must be set in production.");
  }

  return DEV_FALLBACK_SECRET;
}

/**
 * Validates JWT configuration at server startup.
 */
function assertJwtConfigured() {
  getJwtSecret();
}

module.exports = { getJwtSecret, assertJwtConfigured };
