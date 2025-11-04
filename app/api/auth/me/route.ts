import { NextRequest, NextResponse } from 'next/server';
import { users } from '@/lib/data';
import { requireAuth } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const decoded = requireAuth(request);

    // Find user
    const user = users.find(u => u.id === decoded.userId);
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin
      }
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Invalid token' },
      { status: 401 }
    );
  }
}

