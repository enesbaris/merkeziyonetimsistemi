import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
export const dynamic = 'force-dynamic';
export async function GET() {
  const result = await query('SELECT * FROM system_logs ORDER BY created_at DESC LIMIT 20');
  return NextResponse.json(result.rows);
}