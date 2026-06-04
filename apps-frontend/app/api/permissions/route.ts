import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getRedisClient } from '@/lib/redis';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const redis = await getRedisClient();
    const cachedGroups = await redis.get('permissions_cache');
    
    if (cachedGroups) {
      return NextResponse.json(JSON.parse(cachedGroups));
    }
  } catch (err) {
    console.error('Redis GET Error:', err);
  }

  const result = await query('SELECT * FROM groups ORDER BY id ASC');
  
  try {
    const redis = await getRedisClient();
    await redis.set('permissions_cache', JSON.stringify(result.rows), { EX: 60 });
  } catch (err) {
    console.error('Redis SET Error:', err);
  }

  return NextResponse.json(result.rows);
}

export async function POST(request: Request) {
  const { groupId, newMetadata } = await request.json();
  await query('UPDATE groups SET metadata = $1::jsonb WHERE id = $2', [JSON.stringify(newMetadata), groupId]);
  await query('CALL log_system_event($1::text, $2::integer, $3::jsonb)', ['PERMISSION_UPDATE', 1, JSON.stringify({ group: groupId, data: newMetadata })]);
  
  try {
    const redis = await getRedisClient();
    await redis.del('permissions_cache');
  } catch (err) {
    console.error('Redis DEL Error:', err);
  }

  return NextResponse.json({ success: true });
}