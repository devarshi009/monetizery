import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';

export async function POST(request: Request) {
  const payload = await request.json();
  const db = await getDb();
  const result = await db.collection('quotes').insertOne(payload);
  return NextResponse.json({ id: result.insertedId.toString() });
}

export async function GET() {
  const db = await getDb();
  const quotes = await db.collection('quotes').find({}).sort({ _id: -1 }).limit(20).toArray();
  return NextResponse.json(quotes);
}
