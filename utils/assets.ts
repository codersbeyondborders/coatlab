/**
 * Utility function to get asset URLs with the correct base path
 * This ensures assets load correctly when the app is deployed to a subfolder
 * 
 * @param path - The asset path relative to the public folder (e.g., '/assets/images/logo.png')
 * @returns The full path with base URL (e.g., '/coatlab/assets/images/logo.png')
 */
export function getAssetUrl(path: string): string {
  // Remove leading slash if present to avoid double slashes
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  // Get base URL from Vite (e.g., '/coatlab/')
  const base = import.meta.env.BASE_URL;
  // Combine base URL with asset path
  return `${base}${cleanPath}`;
}

