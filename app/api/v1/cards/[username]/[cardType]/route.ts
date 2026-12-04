import { NextRequest } from 'next/server';
import { handleSvgCardRequest } from '@/lib/api/svg-route';
import { cardTypeSchema } from '@/lib/validation/schemas';
import { NextResponse } from 'next/server';
import { renderFallbackSvg } from '@/features/svg-generator/renderer';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ username: string; cardType: string }> }
) {
  const { username, cardType } = await context.params;
  const parsedType = cardTypeSchema.safeParse(cardType);
  if (!parsedType.success) {
    return new NextResponse(renderFallbackSvg(`Unsupported card type: ${cardType}`), {
      status: 400,
      headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' },
    });
  }
  return handleSvgCardRequest(req, username, parsedType.data);
}
