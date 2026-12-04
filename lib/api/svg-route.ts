import { NextRequest, NextResponse } from 'next/server';
import { getPublicDeveloperData } from '@/lib/services/workspace-service';
import { renderCommitXSvgCard, renderFallbackSvg } from '@/features/svg-generator/renderer';
import { svgCardQuerySchema, usernameSchema } from '@/lib/validation/schemas';
import type { SvgCardType } from '@/types/commitx';

export async function handleSvgCardRequest(
  req: NextRequest,
  usernameRaw: string,
  cardType: SvgCardType
) {
  const headers = {
    'Content-Type': 'image/svg+xml; charset=utf-8',
    'Cache-Control': 'public, max-age=300, s-maxage=900, stale-while-revalidate=1800',
    'X-Content-Type-Options': 'nosniff',
  };

  const parsedUser = usernameSchema.safeParse(usernameRaw);
  if (!parsedUser.success) {
    return new NextResponse(renderFallbackSvg('Invalid GitHub username parameter.'), {
      status: 400,
      headers,
    });
  }

  const rawQuery: Record<string, string> = {};
  req.nextUrl.searchParams.forEach((v, k) => {
    rawQuery[k] = v;
  });

  const parsedQuery = svgCardQuerySchema.safeParse(rawQuery);
  if (!parsedQuery.success) {
    return new NextResponse(renderFallbackSvg('Invalid SVG card query parameters.'), {
      status: 400,
      headers,
    });
  }

  const q = parsedQuery.data;
  const year = q.year ?? 2026;

  try {
    const res = await getPublicDeveloperData(parsedUser.data, year);
    if (!res.found || !res.data) {
      return new NextResponse(
        renderFallbackSvg(`Developer @${parsedUser.data} not found in CommitX.`, q.theme),
        { status: 404, headers }
      );
    }

    if (!res.isPublic) {
      return new NextResponse(
        renderFallbackSvg(`Profile @${parsedUser.data} is set to private.`, q.theme),
        { status: 403, headers }
      );
    }

    const svg = renderCommitXSvgCard(res.data, {
      cardType,
      theme: q.theme,
      accent: q.accent,
      compact: q.compact,
      hideBorder: q.hide_border,
      showIcons: q.show_icons,
      width: q.width,
      height: q.height,
    });

    return new NextResponse(svg, { status: 200, headers });
  } catch {
    return new NextResponse(renderFallbackSvg('Unable to render CommitX card right now.', q.theme), {
      status: 500,
      headers,
    });
  }
}
