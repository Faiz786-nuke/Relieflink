/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "browser" keeps all data in browser storage. Anything else uses the server. */
  readonly VITE_DATA_SOURCE?: string;
}
