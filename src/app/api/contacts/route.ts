import { initializeDb } from '@/lib/db';
import { ContactRepository } from '@/lib/repositories/contactRepository';
import { NextRequest, NextResponse } from 'next/server';

interface CreateContactBody {
  name: string;
  relationshipType: 'family' | 'friend' | 'colleague' | 'mentor';
  contactGoalDays: number;
  notes?: string;
  avatarColor?: string;
}

export async function GET(request: NextRequest) {
  try {
    initializeDb();
    const repo = new ContactRepository();

    const searchParams = request.nextUrl.searchParams;
    const relationshipType = searchParams.get('relationshipType') || undefined;
    const sortBy = (searchParams.get('sortBy') as 'lastContact' | 'name' | 'healthScore') || 'lastContact';
    const order = (searchParams.get('order') as 'asc' | 'desc') || 'desc';

    const contacts = await repo.findAll({
      relationshipType: relationshipType || undefined,
      sortBy,
      order,
    });

    return NextResponse.json({
      success: true,
      data: contacts,
    });
  } catch (error) {
    console.error('Error fetching contacts:', error);
    return NextResponse.json(
      {
        success: false,
        error: '지인 목록을 가져올 수 없습니다.',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    initializeDb();
    const repo = new ContactRepository();

    const body: CreateContactBody = await request.json();

    if (!body.name || !body.relationshipType || !body.contactGoalDays) {
      return NextResponse.json(
        {
          success: false,
          error: '필수 필드를 입력해주세요.',
        },
        { status: 400 }
      );
    }

    const contact = await repo.create({
      name: body.name,
      relationshipType: body.relationshipType,
      contactGoalDays: body.contactGoalDays,
      notes: body.notes || '',
      avatarColor: body.avatarColor || '#3b82f6',
    });

    return NextResponse.json(
      {
        success: true,
        data: contact,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating contact:', error);
    return NextResponse.json(
      {
        success: false,
        error: '지인을 생성할 수 없습니다.',
      },
      { status: 500 }
    );
  }
}
