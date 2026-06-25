export function isCronRequest(request: Request): boolean {
  const cronSecret = process.env.CRON_SECRET?.trim();
  if (!cronSecret) return false;

  const authorization = request.headers.get("authorization")?.trim();
  if (authorization === `Bearer ${cronSecret}`) return true;

  const cronSecretHeader = request.headers.get("x-cron-secret")?.trim();
  return cronSecretHeader === cronSecret;
}
