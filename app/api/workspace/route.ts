import { NextRequest, NextResponse } from 'next/server';
import { getWorkspaceForCurrentUser } from '@/lib/services/workspace-service';

export async function GET(req: NextRequest) {
  const yearParam = Number(req.nextUrl.searchParams.get('year') || '2026');
  const year = Number.isInteger(yearParam) && yearParam >= 2008 && yearParam <= 2030 ? yearParam : 2026;
  const data = await getWorkspaceForCurrentUser(year);
  return NextResponse.json(data);
}
