import { initializeDb } from '@/lib/db';
import { ContactRepository } from '@/lib/repositories/contactRepository';
import { NextResponse } from 'next/server';

interface HealthScore {
  id: number;
  name: string;
  daysSince: number;
  goalDays: number;
  percentage: number;
  status: 'healthy' | 'warning' | 'critical';
}

export async function GET() {
  try {
    initializeDb();
    const contactRepo = new ContactRepository();

    const contacts = await contactRepo.findAll();

    // Calculate health scores for all contacts
    const healthScores: HealthScore[] = [];
    for (const contact of contacts) {
      const daysSince = await contactRepo.getDaysSinceLastContact(contact.id);
      const percentage =
        daysSince === -1 ? 0 : (daysSince / contact.contactGoalDays) * 100;

      let status: 'healthy' | 'warning' | 'critical' = 'healthy';
      if (percentage > 100) {
        status = 'critical';
      } else if (percentage > 70) {
        status = 'warning';
      }

      healthScores.push({
        id: contact.id,
        name: contact.name,
        daysSince: daysSince === -1 ? 0 : daysSince,
        goalDays: contact.contactGoalDays,
        percentage,
        status,
      });
    }

    // Sort by percentage descending (worst first)
    healthScores.sort((a, b) => b.percentage - a.percentage);

    // Get suggested contacts (top 3 with highest percentage)
    const suggestedContacts = healthScores.slice(0, 3);

    // Get critical contacts
    const criticalContacts = healthScores.filter((h) => h.status === 'critical');

    // Calculate overall health index
    const overallHealthIndex =
      healthScores.length > 0
        ? healthScores.reduce((sum, h) => sum + (100 - h.percentage), 0) /
          healthScores.length
        : 100;

    // Format suggested contacts with proper structure
    const formattedSuggested = suggestedContacts.map((h) => ({
      id: h.id,
      name: h.name,
      relationshipType: h.name, // This will be filled from actual contact data
      daysSinceLastContact: h.daysSince,
      contactGoalDays: h.goalDays,
      avatarColor: '#3b82f6', // Default color
    }));

    // Fetch actual contact data to get relationship types and avatar colors
    const suggestedWithDetails = await Promise.all(
      formattedSuggested.map(async (suggested) => {
        const contact = await contactRepo.findById(suggested.id);
        return {
          ...suggested,
          relationshipType: contact?.relationshipType || 'friend',
          avatarColor: contact?.avatarColor || '#3b82f6',
        };
      })
    );

    // Format critical contacts
    const formattedCritical = await Promise.all(
      criticalContacts.map(async (h) => {
        const contact = await contactRepo.findById(h.id);
        return {
          id: h.id,
          name: h.name,
          relationshipType: contact?.relationshipType || 'friend',
          daysSinceLastContact: h.daysSince,
          contactGoalDays: h.goalDays,
        };
      })
    );

    // Calculate contacts this month
    const contactLogRepo = new (await import('@/lib/repositories/contactLogRepository')).ContactLogRepository();
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    let contactsThisMonth = 0;

    for (const contact of contacts) {
      const logs = await contactLogRepo.findByContactId(contact.id);
      for (const log of logs) {
        const logDate = new Date(log.contactedAt);
        if (logDate.getFullYear() === currentYear && logDate.getMonth() === currentMonth) {
          contactsThisMonth++;
        }
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        suggestedContacts: suggestedWithDetails,
        overdueContacts: formattedCritical,
        totalContacts: contacts.length,
        contactsThisMonth,
        overallHealthIndex: Math.round(overallHealthIndex),
        healthyContacts: healthScores.filter((h) => h.status === 'healthy').length,
        warningContacts: healthScores.filter((h) => h.status === 'warning').length,
      },
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    return NextResponse.json(
      {
        success: false,
        error: '대시보드 정보를 가져올 수 없습니다.',
      },
      { status: 500 }
    );
  }
}
