import { NextResponse } from 'next/server';
import { getPaste } from '@/lib/paste-storage';

export async function GET(request, { params }) {
  try {
    const { id } = params;
    const url = new URL(request.url);
    const password = url.searchParams.get('password');
    
    const paste = getPaste(id, password);

    if (!paste) {
      return NextResponse.json(
        { error: 'Paste not found or expired' },
        { status: 404 }
      );
    }

    if (paste.requiresPassword) {
      return NextResponse.json(
        { requiresPassword: true },
        { status: 401 }
      );
    }

    return NextResponse.json(paste);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch paste' },
      { status: 500 }
    );
  }
}