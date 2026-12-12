import { users, tickets, type User, type InsertUser, type Ticket, type InsertTicket } from "../shared/schema.js";
import { eq, sql } from "drizzle-orm";
import { db } from "./db.js";

export interface IStorage {
  /* Users */
  getUserById(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(data: InsertUser): Promise<User>;
  updateUserStripeCustomerId(userId: string, stripeCustomerId: string): Promise<User>;

  /* Tickets */
  getTicketById(id: string): Promise<Ticket | undefined>;
  getTicketBySessionId(sessionId: string): Promise<Ticket | undefined>;
  getTicketByQrToken(token: string): Promise<Ticket | undefined>;
  createTicket(data: InsertTicket): Promise<Ticket>;
  updateTicketPayment(ticketId: string, data: Partial<Ticket>): Promise<Ticket>;
  checkInTicket(ticketId: string): Promise<Ticket>;
  markEmailSent(ticketId: string): Promise<void>;
  getUserTickets(userId: string): Promise<Ticket[]>;

  /* Stripe (read from stripe schema) */
  getStripePrice(priceId: string): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  /* ── Users ─────────────────────────────────────── */
  async getUserById(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(data: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(data).returning();
    return user;
  }

  async updateUserStripeCustomerId(userId: string, stripeCustomerId: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ stripeCustomerId })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  /* ── Tickets ───────────────────────────────────── */
  async getTicketById(id: string): Promise<Ticket | undefined> {
    const [ticket] = await db.select().from(tickets).where(eq(tickets.id, id));
    return ticket;
  }

  async getTicketBySessionId(sessionId: string): Promise<Ticket | undefined> {
    const [ticket] = await db
      .select()
      .from(tickets)
      .where(eq(tickets.stripeSessionId, sessionId));
    return ticket;
  }

  async getTicketByQrToken(token: string): Promise<Ticket | undefined> {
    const [ticket] = await db
      .select()
      .from(tickets)
      .where(eq(tickets.qrCodeData, token));
    return ticket;
  }

  async createTicket(data: InsertTicket): Promise<Ticket> {
    const [ticket] = await db.insert(tickets).values(data).returning();
    return ticket;
  }

  async checkInTicket(ticketId: string): Promise<Ticket> {
    const [ticket] = await db
      .update(tickets)
      .set({ checkedIn: true, checkedInAt: new Date() })
      .where(eq(tickets.id, ticketId))
      .returning();
    return ticket;
  }

  async markEmailSent(ticketId: string): Promise<void> {
    await db.update(tickets).set({ emailSent: true }).where(eq(tickets.id, ticketId));
  }

  async updateTicketPayment(ticketId: string, data: Partial<Ticket>): Promise<Ticket> {
    const [ticket] = await db
      .update(tickets)
      .set(data as any)
      .where(eq(tickets.id, ticketId))
      .returning();
    return ticket;
  }

  async getUserTickets(userId: string): Promise<Ticket[]> {
    return await db
      .select()
      .from(tickets)
      .where(eq(tickets.userId, userId))
      .orderBy(tickets.createdAt);
  }

  /* ── Stripe (read-only from stripe schema) ─────── */
  async getStripePrice(priceId: string): Promise<any> {
    try {
      const result = await db.execute(
        sql`SELECT * FROM stripe.prices WHERE id = ${priceId}`
      );
      return result.rows[0] || null;
    } catch {
      return null;
    }
  }
}

export const storage = new DatabaseStorage();
