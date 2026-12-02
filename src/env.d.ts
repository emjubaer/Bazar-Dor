declare namespace NodeJS {
  interface ProcessEnv {
    BETTER_AUTH_SECRET: string;
    BETTER_AUTH_URL: string;
    NEXT_PUBLIC_BETTER_AUTH_URL: string;
    MONGODB_URL: string;
  }
}