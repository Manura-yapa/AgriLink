/**
 * Base URL for backend API requests.
 * Falls back to the browser's current host on port 5000 so LAN clients (e.g. PC2)
 * reach PC1's backend automatically even if PC1's IP changes.
 */
export const API_BASE_URL =
  import.meta.env.VITE_API_URL || `http://${window.location.hostname}:5000`;
