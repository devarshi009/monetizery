import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';

export async function POST(request: Request) {
  const payload = await request.json();
  const db = await getDb();
  const result = await db.collection('catalogs').insertOne(payload);
  return NextResponse.json({ id: result.insertedId.toString() });
}

export async function GET() {
  const db = await getDb();
  const catalogs = await db.collection('catalogs').find({}).sort({ _id: -1 }).limit(20).toArray();
  return NextResponse.json(catalogs);
}
