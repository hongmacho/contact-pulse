import { sql } from 'drizzle-orm';
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const contacts = sqliteTable('contacts', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  relationshipType: text('relationship_type', {
    enum: ['family', 'friend', 'colleague', 'mentor'],
  }).notNull(),
  contactGoalDays: integer('contact_goal_days').notNull().default(30),
  notes: text('notes').default(''),
  avatarColor: text('avatar_color').default('#3b82f6'),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
});

export const contactLogs = sqliteTable('contact_logs', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  contactId: integer('contact_id')
    .notNull()
    .references(() => contacts.id, { onDelete: 'cascade' }),
  contactedAt: integer('contacted_at', { mode: 'timestamp' }).notNull(),
  method: text('method', {
    enum: ['text', 'call', 'visit', 'other'],
  }).notNull(),
  note: text('note').default(''),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
});

export type Contact = typeof contacts.$inferSelect;
export type NewContact = typeof contacts.$inferInsert;
export type ContactLog = typeof contactLogs.$inferSelect;
export type NewContactLog = typeof contactLogs.$inferInsert;
