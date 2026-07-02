/// <reference types="vite/client" />

// The desktop bridge is injected by the Electron preload script. In the browser
// it is undefined, so every caller must use optional chaining. Keeping the type
// here lets the same components compile and run in both runtimes.
interface DesktopBridge {
  minimize: () => void
  maximize: () => void
  close: () => void
}

interface Window {
  desktop?: DesktopBridge
}

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
