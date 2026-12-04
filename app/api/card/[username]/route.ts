import { NextRequest } from 'next/server';
import { handleSvgCardRequest } from '@/lib/api/svg-route';
import { cardTypeSchema } from '@/lib/validation/schemas';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ username: string }> }
) {
  const { username } = await context.params;
  const rawType = req.nextUrl.searchParams.get('type') || 'stats';
  const parsed = cardTypeSchema.safeParse(rawType);
  return handleSvgCardRequest(req, username, parsed.success ? parsed.data : 'stats');
}
