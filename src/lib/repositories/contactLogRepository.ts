import { eq, desc } from 'drizzle-orm';
import { getDb } from '../db';
import { contactLogs, ContactLog, NewContactLog } from '../db/schema';

export class ContactLogRepository {
  async findByContactId(contactId: number): Promise<ContactLog[]> {
    const db = getDb();
    const result = await db
      .select()
      .from(contactLogs)
      .where(eq(contactLogs.contactId, contactId))
      .orderBy(desc(contactLogs.contactedAt));
    return result;
  }

  async create(data: NewContactLog): Promise<ContactLog> {
    const db = getDb();
    const result = await db.insert(contactLogs).values(data).returning();
    return result[0];
  }

  async delete(id: number): Promise<void> {
    const db = getDb();
    await db.delete(contactLogs).where(eq(contactLogs.id, id));
  }

  async getRecentContacts(limit: number = 3): Promise<ContactLog[]> {
    const db = getDb();
    const result = await db
      .select()
      .from(contactLogs)
      .orderBy(desc(contactLogs.contactedAt))
      .limit(limit);
    return result;
  }
}
