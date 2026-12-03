/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL REST API. Default: "/api/v1" (diteruskan Vite proxy saat dev). */
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
