import { NextResponse } from 'next/server';
import { readTrace } from '@/lib/storage';

/**
 * GET /api/traces/[id] - Get a specific trace by ID
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const trace = await readTrace(id);

    if (!trace) {
      return NextResponse.json(
        { error: 'Trace not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(trace);
  } catch (error) {
    console.error('Error fetching trace:', error);
    return NextResponse.json(
      { error: 'Failed to fetch trace' },
      { status: 500 }
    );
  }
}
