import { NextResponse } from 'next/server';
import amqp from 'amqplib';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    if (!file) return NextResponse.json({ error: 'Dosya yok' }, { status: 400 });
    const buffer = Buffer.from(await file.arrayBuffer());
    const base64File = buffer.toString('base64');
    const connection = await amqp.connect(process.env.RABBITMQ_URL || 'amqp://localhost');
    const channel = await connection.createChannel();
    await channel.assertQueue('ai_tasks', { durable: true });
    const payload = { filename: file.name, content: base64File, timestamp: new Date() };
    channel.sendToQueue('ai_tasks', Buffer.from(JSON.stringify(payload)), { persistent: true });
    setTimeout(() => connection.close(), 500);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'RabbitMQ Error' }, { status: 500 });
  }
}