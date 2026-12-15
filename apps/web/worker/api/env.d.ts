interface Env {
  HIRA_API_KEY?: string;
  SYNC_SECRET?: string;
  HIRA_ENDPOINT?: string;
  ALLOWED_ORIGINS?: string;
}

declare namespace Cloudflare {
  interface Env {
    HIRA_API_KEY?: string;
    SYNC_SECRET?: string;
    HIRA_ENDPOINT?: string;
    ALLOWED_ORIGINS?: string;
  }
}
