import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
export const dynamic = 'force-dynamic';
export async function GET() {
  const result = await query("SELECT value->>'html_content' as html FROM dynamic_contents WHERE content_type = 'ai_result' ORDER BY created_at DESC LIMIT 1");
  if (result.rows.length === 0 || !result.rows[0].html) {
    return NextResponse.json({ html: "<div style='text-align: center; padding: 100px; font-weight: 900; font-style: italic;'>VERİ YOK</div>" });
  }
  return NextResponse.json({ html: result.rows[0].html });
}