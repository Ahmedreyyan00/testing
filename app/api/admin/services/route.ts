import { NextRequest, NextResponse } from 'next/server';
import { serviceSettings, updateServiceSettings } from '@/lib/data';
import { requireAdmin } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    requireAdmin(request);

    return NextResponse.json(serviceSettings);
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

export async function POST(request: NextRequest) {
  try {
    requireAdmin(request);

    const { serviceNum, videoId, price } = await request.json();

    if (!serviceNum || !videoId || !price) {
      return NextResponse.json(
        { error: 'Service number, video ID, and price are required' },
        { status: 400 }
      );
    }

    // Update service settings
    updateServiceSettings(serviceNum, videoId, price);

    return NextResponse.json({
      message: 'Service settings updated successfully',
      settings: serviceSettings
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

