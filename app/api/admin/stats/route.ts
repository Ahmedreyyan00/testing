import { NextRequest, NextResponse } from 'next/server';
import { watchHistory } from '@/lib/data';
import { requireAdmin } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    requireAdmin(request);

    // Calculate stats
    const totalWatchedVideos = watchHistory.length;
    const totalEstimatedPrice = `$${watchHistory.reduce((sum, item) => sum + item.reward, 0)} USD`;

    return NextResponse.json({
      totalWatchedVideos,
      totalEstimatedPrice
    });
  } catch (error: any) {
    if (error.message === 'Not authenticated') {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }
    if (error.message === 'Unauthorized - Admin access required') {
      return NextResponse.json(
        { error: 'Unauthorized - Admin access required' },
        { status: 403 }
      );
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

