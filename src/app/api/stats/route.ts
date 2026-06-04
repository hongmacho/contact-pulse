import { initializeDb } from '@/lib/db';
import { ContactRepository } from '@/lib/repositories/contactRepository';
import { ContactLogRepository } from '@/lib/repositories/contactLogRepository';
import { NextResponse } from 'next/server';

interface StatsByRelationship {
  type: string;
  count: number;
  contactCount: number;
}

interface TopContact {
  id: number;
  name: string;
  contactCount: number;
}

export async function GET() {
  try {
    initializeDb();
    const contactRepo = new ContactRepository();
    const logRepo = new ContactLogRepository();

    const contacts = await contactRepo.findAll();

    // Group by relationship type
    const statsByRelationship: Record<string, StatsByRelationship> = {
      family: { type: 'family', count: 0, contactCount: 0 },
      friend: { type: 'friend', count: 0, contactCount: 0 },
      colleague: { type: 'colleague', count: 0, contactCount: 0 },
      mentor: { type: 'mentor', count: 0, contactCount: 0 },
    };

    const topContacts: TopContact[] = [];

    for (const contact of contacts) {
      // Count contacts by type
      statsByRelationship[contact.relationshipType].count++;

      // Get logs for this contact
      const logs = await logRepo.findByContactId(contact.id);
      const logCount = logs.length;

      statsByRelationship[contact.relationshipType].contactCount += logCount;

      topContacts.push({
        id: contact.id,
        name: contact.name,
        contactCount: logCount,
      });
    }

    // Sort top contacts by contact count
    topContacts.sort((a, b) => b.contactCount - a.contactCount);

    // Get month-by-month stats for the current year
    const monthlyStats = new Array(12).fill(0);
    for (const contact of contacts) {
      const logs = await logRepo.findByContactId(contact.id);
      for (const log of logs) {
        const month = new Date(log.contactedAt).getMonth();
        monthlyStats[month]++;
      }
    }

    // Format response to match frontend expectations
    const contactByType: Record<string, number> = {
      family: 0,
      friend: 0,
      colleague: 0,
      mentor: 0,
    };

    for (const [type, stats] of Object.entries(statsByRelationship)) {
      contactByType[type] = stats.contactCount;
    }

    // Calculate total contacts this year
    const totalContactsThisYear = monthlyStats.reduce((sum, count) => sum + count, 0);

    // Get contacts that are overdue (not contacted in their goal days)
    const overdueCutoff = new Date();
    overdueCutoff.setDate(overdueCutoff.getDate() - 30); // Default cutoff for "overdue"
    let silentContactCount = 0;

    for (const contact of contacts) {
      const daysSince = await contactRepo.getDaysSinceLastContact(contact.id);
      if (daysSince > contact.contactGoalDays) {
        silentContactCount++;
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        totalContactsThisYear,
        topContacts: topContacts.slice(0, 3),
        contactByType,
        silentContacts: silentContactCount,
      },
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      {
        success: false,
        error: '통계를 가져올 수 없습니다.',
      },
      { status: 500 }
    );
  }
}
