/** Fail fast at startup when required configuration is missing. */
export const validateEnv = (): void => {
  const missing: string[] = [];

  if (!process.env.MONGO_URI?.trim()) missing.push('MONGO_URI');
  if (!process.env.REDIS_URL?.trim() && !process.env.REDIS_HOST?.trim()) {
    missing.push('REDIS_URL or REDIS_HOST');
  }
  if (!process.env.GEMINI_API_KEY?.trim()) missing.push('GEMINI_API_KEY');

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}. See .env.example`
    );
  }
};
