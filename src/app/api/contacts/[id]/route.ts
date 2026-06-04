import { initializeDb } from '@/lib/db';
import { ContactRepository } from '@/lib/repositories/contactRepository';
import { NextRequest, NextResponse } from 'next/server';

interface UpdateContactBody {
  name?: string;
  relationshipType?: 'family' | 'friend' | 'colleague' | 'mentor';
  contactGoalDays?: number;
  notes?: string;
  avatarColor?: string;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    initializeDb();
    const repo = new ContactRepository();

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

    const contact = await repo.findById(id);

    if (!contact) {
      return NextResponse.json(
        {
          success: false,
          error: '지인을 찾을 수 없습니다.',
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: contact,
    });
  } catch (error) {
    console.error('Error fetching contact:', error);
    return NextResponse.json(
      {
        success: false,
        error: '지인 정보를 가져올 수 없습니다.',
      },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    initializeDb();
    const repo = new ContactRepository();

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

    const body: UpdateContactBody = await request.json();

    const contact = await repo.update(id, body);

    return NextResponse.json({
      success: true,
      data: contact,
    });
  } catch (error) {
    console.error('Error updating contact:', error);
    return NextResponse.json(
      {
        success: false,
        error: '지인 정보를 업데이트할 수 없습니다.',
      },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    initializeDb();
    const repo = new ContactRepository();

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

    const body: UpdateContactBody = await request.json();

    const contact = await repo.update(id, body);

    return NextResponse.json({
      success: true,
      data: contact,
    });
  } catch (error) {
    console.error('Error updating contact:', error);
    return NextResponse.json(
      {
        success: false,
        error: '지인 정보를 업데이트할 수 없습니다.',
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
    const repo = new ContactRepository();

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

    await repo.delete(id);

    return NextResponse.json({
      success: true,
      message: '지인이 삭제되었습니다.',
    });
  } catch (error) {
    console.error('Error deleting contact:', error);
    return NextResponse.json(
      {
        success: false,
        error: '지인을 삭제할 수 없습니다.',
      },
      { status: 500 }
    );
  }
}
