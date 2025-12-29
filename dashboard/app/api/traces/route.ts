import { NextResponse } from 'next/server';
import { readTraces, saveTrace } from '@/lib/storage';

/**
 * GET /api/traces - Get all traces
 */
export async function GET() {
  try {
    const traces = await readTraces();
    return NextResponse.json(traces);
  } catch (error) {
    console.error('Error fetching traces:', error);
    return NextResponse.json(
      { error: 'Failed to fetch traces' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/traces - Save a new trace
 */
export async function POST(request: Request) {
  try {
    const trace = await request.json();
    await saveTrace(trace);
    return NextResponse.json({ success: true, traceId: trace.traceId });
  } catch (error) {
    console.error('Error saving trace:', error);
    return NextResponse.json(
      { error: 'Failed to save trace' },
      { status: 500 }
    );
  }
}
