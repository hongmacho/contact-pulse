import { initializeDb } from '@/lib/db';
import { ContactLogRepository } from '@/lib/repositories/contactLogRepository';
import { ContactRepository } from '@/lib/repositories/contactRepository';
import { NextRequest, NextResponse } from 'next/server';

interface CreateLogBody {
  contactedAt: string; // ISO date string
  method: 'text' | 'call' | 'visit' | 'other';
  note?: string;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    initializeDb();
    const logRepo = new ContactLogRepository();

    const { id: idStr } = await params;
    const id = parseInt(idStr, 10);
    if (isNaN(id)) {
      return NextResponse.json(
        {
          success: false,
          error: '유효한 ID를 입력해주세요.',
        },
        { status: 400 }
      );
    }

    const logs = await logRepo.findByContactId(id);

    return NextResponse.json({
      success: true,
      data: logs,
    });
  } catch (error) {
    console.error('Error fetching contact logs:', error);
    return NextResponse.json(
      {
        success: false,
        error: '연락 기록을 가져올 수 없습니다.',
      },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    initializeDb();
    const logRepo = new ContactLogRepository();
    const contactRepo = new ContactRepository();

    const { id: idStr } = await params;
    const id = parseInt(idStr, 10);
    if (isNaN(id)) {
      return NextResponse.json(
        {
          success: false,
          error: '유효한 ID를 입력해주세요.',
        },
        { status: 400 }
      );
    }

    // Check if contact exists
    const contact = await contactRepo.findById(id);
    if (!contact) {
      return NextResponse.json(
        {
          success: false,
          error: '지인을 찾을 수 없습니다.',
        },
        { status: 404 }
      );
    }

    const body: CreateLogBody = await request.json();

    if (!body.contactedAt || !body.method) {
      return NextResponse.json(
        {
          success: false,
          error: '필수 필드를 입력해주세요.',
        },
        { status: 400 }
      );
    }

    const log = await logRepo.create({
      contactId: id,
      contactedAt: new Date(body.contactedAt),
      method: body.method,
      note: body.note || '',
    });

    return NextResponse.json(
      {
        success: true,
        data: log,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating contact log:', error);
    return NextResponse.json(
      {
        success: false,
        error: '연락 기록을 생성할 수 없습니다.',
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    initializeDb();
    const logRepo = new ContactLogRepository();

    await params; // Consume params to match Next.js 16 signature
    const logId = request.nextUrl.searchParams.get('logId');
    if (!logId) {
      return NextResponse.json(
        {
          success: false,
          error: '로그 ID를 입력해주세요.',
        },
        { status: 400 }
      );
    }

    await logRepo.delete(parseInt(logId, 10));

    return NextResponse.json({
      success: true,
      message: '연락 기록이 삭제되었습니다.',
    });
  } catch (error) {
    console.error('Error deleting contact log:', error);
    return NextResponse.json(
      {
        success: false,
        error: '연락 기록을 삭제할 수 없습니다.',
      },
      { status: 500 }
    );
  }
}
