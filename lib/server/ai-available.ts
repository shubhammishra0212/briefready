/*
 * Is the AI step offered on this deployment? Only when it is switched on,
 * has a key, and has a rate limiter. Server only (reads env vars); the answer
 * is passed to the page as a plain boolean, never the values themselves.
 */
export function isAiAvailable(): boolean {
  return (
    process.env.AI_ENABLED === "true" &&
    Boolean(process.env.ANTHROPIC_API_KEY) &&
    Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN)
  );
}
