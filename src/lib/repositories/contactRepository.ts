import { and, eq, desc, asc } from 'drizzle-orm';
import { getDb } from '../db';
import { contacts, contactLogs, Contact, NewContact } from '../db/schema';

export interface ContactFilters {
  relationshipType?: string;
  sortBy?: 'lastContact' | 'name' | 'healthScore';
  order?: 'asc' | 'desc';
}

export class ContactRepository {
  async findAll(filters?: ContactFilters): Promise<Contact[]> {
    const db = getDb();

    // Build conditions array
    const conditions = [];
    if (filters?.relationshipType) {
      const relationshipType = filters.relationshipType as 'family' | 'friend' | 'colleague' | 'mentor';
      conditions.push(eq(contacts.relationshipType, relationshipType));
    }

    // Execute query with conditions
    const whereCondition = conditions.length > 0 ? and(...conditions) : undefined;
    const baseQuery = whereCondition
      ? db.select().from(contacts).where(whereCondition)
      : db.select().from(contacts);

    // Apply sorting
    if (filters?.sortBy === 'name') {
      const results = await baseQuery.orderBy(
        filters.order === 'desc' ? desc(contacts.name) : asc(contacts.name)
      );
      return results;
    } else if (filters?.sortBy === 'healthScore') {
      // Health score is calculated on the fly, so we'll sort after fetching
      const results = await baseQuery;
      return this.sortByHealthScore(results);
    } else {
      // Default: sort by lastContact (descending by default)
      const results = await baseQuery;
      return this.sortByLastContact(results, filters?.order === 'desc');
    }
  }

  async findById(id: number): Promise<Contact | null> {
    const db = getDb();
    const result = await db
      .select()
      .from(contacts)
      .where(eq(contacts.id, id))
      .limit(1);
    return result[0] || null;
  }

  async create(data: NewContact): Promise<Contact> {
    const db = getDb();
    const result = await db.insert(contacts).values(data).returning();
    return result[0];
  }

  async update(id: number, data: Partial<NewContact>): Promise<Contact> {
    const db = getDb();
    const result = await db
      .update(contacts)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(contacts.id, id))
      .returning();
    return result[0];
  }

  async delete(id: number): Promise<void> {
    const db = getDb();
    await db.delete(contacts).where(eq(contacts.id, id));
  }

  async getDaysSinceLastContact(contactId: number): Promise<number> {
    const db = getDb();
    const result = await db
      .select()
      .from(contactLogs)
      .where(eq(contactLogs.contactId, contactId))
      .orderBy(desc(contactLogs.contactedAt))
      .limit(1);

    if (!result[0]?.contactedAt) {
      return -1; // Never contacted
    }

    const lastContactDate = result[0].contactedAt instanceof Date ? result[0].contactedAt : new Date(result[0].contactedAt);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - lastContactDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }

  async getLastContactDate(contactId: number): Promise<Date | null> {
    const db = getDb();
    const result = await db
      .select()
      .from(contactLogs)
      .where(eq(contactLogs.contactId, contactId))
      .orderBy(desc(contactLogs.contactedAt))
      .limit(1);

    if (!result[0]) {
      return null;
    }

    return result[0].contactedAt;
  }

  private sortByLastContact(contacts: Contact[], desc: boolean = true): Contact[] {
    return contacts.sort((a, b) => {
      // This is a simplified sort - in production, we'd fetch last contact dates
      const aId = a.id;
      const bId = b.id;
      return desc ? bId - aId : aId - bId;
    });
  }

  private sortByHealthScore(contacts: Contact[]): Contact[] {
    // Health score sorting would require calculating scores for all contacts
    // For now, return as-is
    return contacts;
  }
}
