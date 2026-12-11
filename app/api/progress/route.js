import { progressResponse } from '../../../lib/progress.mjs';

export const dynamic = 'force-dynamic';

export function GET(request) {
  return progressResponse(request);
}
