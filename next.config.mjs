import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));

export default {
  reactStrictMode: true,
  turbopack: { root },
  outputFileTracingRoot: root,
  // Preserve the approved WebP pixels and intrinsic resolution from the Vite site.
  // Re-encoding/resizing these assets would change the visual comparison baseline.
  images: { unoptimized: true },
};
