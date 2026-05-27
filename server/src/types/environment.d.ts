declare namespace NodeJS {
  interface ProcessEnv {
    NODE_ENV?: 'development' | 'production' | 'test';
    PORT?: string;
    MONGO_URI: string;
    REDIS_URL?: string;
    REDIS_HOST?: string;
    REDIS_PORT?: string;
    REDIS_PASSWORD?: string;
    REDIS_TLS?: string;
    GEMINI_API_KEY?: string;
    GEMINI_MODEL?: string;
    CORS_ORIGIN?: string;
  }
}
