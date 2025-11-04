import { NextRequest, NextResponse } from 'next/server';
import { watchHistory } from '@/lib/data';
import { requireAuth } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const decoded = requireAuth(request);

    // Get watch history for this user
    const userHistory = watchHistory.filter(item => item.userId === decoded.userId);

    return NextResponse.json(userHistory);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Not authenticated' },
      { status: 401 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const decoded = requireAuth(request);

    const { videoId, title, reward } = await request.json();

    if (!videoId || !title || !reward) {
      return NextResponse.json(
        { error: 'Video ID, title, and reward are required' },
        { status: 400 }
      );
    }

    // Add to watch history
    watchHistory.push({
      userId: decoded.userId,
      videoId,
      title,
      reward,
      date: new Date().toISOString()
    });

    return NextResponse.json({
      message: 'Watch history updated successfully'
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: error.message === 'Not authenticated' ? 401 : 500 }
    );
  }
}

