import { NextRequest } from 'next/server';
import { handleSvgCardRequest } from '@/lib/api/svg-route';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ username: string }> }
) {
  const { username } = await context.params;
  return handleSvgCardRequest(req, username, 'contributions');
}
