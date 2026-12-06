import type { IncomingMessage, ServerResponse } from 'http';
import { app } from '../server-api';

export default function handler(
  req: IncomingMessage & { url?: string },
  res: ServerResponse
) {
  if (req.url) {
    try {
      const parsed = new URL(req.url, 'http://localhost');
      const rewrittenPath = parsed.searchParams.get('__eduvai_path');
      if (rewrittenPath !== null) {
        parsed.searchParams.delete('__eduvai_path');
        const qs = parsed.searchParams.toString();
        const cleanSubPath = rewrittenPath.replace(/^\/+/, '');
        req.url = `/api/${cleanSubPath}${qs ? `?${qs}` : ''}`;
      }
    } catch {
      // Preserve original req.url on parse fallback
    }
  }

  return (app as unknown as (req: IncomingMessage, res: ServerResponse) => void)(
    req,
    res
  );
}
