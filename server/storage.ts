import { db } from "./db";
import {
  users,
  dataSources,
  queries,
  cachedData,
  type User,
  type InsertUser,
  type DataSource,
  type InsertDataSource,
  type Query,
  type InsertQuery,
  type CachedData,
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getDataSources(): Promise<DataSource[]>;
  getDataSource(id: number): Promise<DataSource | undefined>;
  createDataSource(data: InsertDataSource): Promise<DataSource>;
  updateDataSource(id: number, data: Partial<InsertDataSource>): Promise<DataSource | undefined>;
  deleteDataSource(id: number): Promise<void>;

  getQueries(): Promise<Query[]>;
  createQuery(data: InsertQuery & { answer?: string }): Promise<Query>;
  
  getCachedData(dataSourceId: number, dataType: string): Promise<CachedData | undefined>;
  setCachedData(dataSourceId: number, dataType: string, data: unknown): Promise<CachedData>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getDataSources(): Promise<DataSource[]> {
    return db.select().from(dataSources).orderBy(desc(dataSources.createdAt));
  }

  async getDataSource(id: number): Promise<DataSource | undefined> {
    const [source] = await db.select().from(dataSources).where(eq(dataSources.id, id));
    return source;
  }

  async createDataSource(data: InsertDataSource): Promise<DataSource> {
    const [source] = await db.insert(dataSources).values({
      ...data,
      isConnected: 1,
    }).returning();
    return source;
  }

  async updateDataSource(id: number, data: Partial<InsertDataSource>): Promise<DataSource | undefined> {
    const [source] = await db
      .update(dataSources)
      .set(data)
      .where(eq(dataSources.id, id))
      .returning();
    return source;
  }

  async deleteDataSource(id: number): Promise<void> {
    await db.delete(dataSources).where(eq(dataSources.id, id));
  }

  async getQueries(): Promise<Query[]> {
    return db.select().from(queries).orderBy(desc(queries.createdAt)).limit(50);
  }

  async createQuery(data: InsertQuery & { answer?: string }): Promise<Query> {
    const [query] = await db.insert(queries).values({
      question: data.question,
      dataSources: data.dataSources,
      answer: data.answer,
    }).returning();
    return query;
  }

  async getCachedData(dataSourceId: number, dataType: string): Promise<CachedData | undefined> {
    const [data] = await db
      .select()
      .from(cachedData)
      .where(eq(cachedData.dataSourceId, dataSourceId))
      .where(eq(cachedData.dataType, dataType));
    return data;
  }

  async setCachedData(dataSourceId: number, dataType: string, data: unknown): Promise<CachedData> {
    const existing = await this.getCachedData(dataSourceId, dataType);
    if (existing) {
      const [updated] = await db
        .update(cachedData)
        .set({ data, fetchedAt: new Date() })
        .where(eq(cachedData.id, existing.id))
        .returning();
      return updated;
    }
    const [created] = await db.insert(cachedData).values({
      dataSourceId,
      dataType,
      data,
    }).returning();
    return created;
  }
}

export const storage = new DatabaseStorage();
