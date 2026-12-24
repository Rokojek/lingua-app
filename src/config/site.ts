/** The folder the app is served from, e.g. "/lingua-app" on GitHub Pages. */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** next/link adds the folder itself. Photos, recordings and the manifest need this. */
export const publicUrl = (path: string) =>
  path.startsWith("/") ? `${basePath}${path}` : path;
