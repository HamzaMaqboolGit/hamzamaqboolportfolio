import mysql, { type Pool, type PoolConnection, type RowDataPacket, type ResultSetHeader } from "mysql2/promise";
import { randomBytes } from "node:crypto";
import { mysqlConfig } from "./mysql-config";

type Row = Record<string, any>;
type Delegate = {
  findMany(args?: any): Promise<Row[]>;
  findFirst(args?: any): Promise<Row | null>;
  findUnique(args?: any): Promise<Row | null>;
  count(args?: any): Promise<number>;
  create(args: any): Promise<Row | null>;
  createMany(args: any): Promise<{ count: number }>;
  update(args: any): Promise<Row | null>;
  delete(args: any): Promise<Row>;
  deleteMany(args?: any): Promise<{ count: number }>;
  upsert(args: any): Promise<Row | null>;
};
type Database = Record<string, Delegate> & {
  $queryRaw(sql: string, params?: any[]): Promise<Row[]>;
  $disconnect(): Promise<void>;
  $transaction<T>(callback: ((tx: Database) => Promise<T>) | Promise<unknown>[]): Promise<T>;
};
const globalDb = globalThis as unknown as { mysqlPool?: Pool };
const pool = globalDb.mysqlPool ?? mysql.createPool(mysqlConfig());
if (process.env.NODE_ENV !== "production") globalDb.mysqlPool = pool;

const tableMap: Record<string, string> = {
  admin: "Admin", session: "Session", category: "Category", project: "Project",
  projectRevision: "ProjectRevision", projectImage: "ProjectImage", media: "Media",
  mediaAsset: "MediaAsset", mediaFolder: "MediaFolder", content: "Content",
  contentBlock: "ContentBlock", experience: "Experience", skill: "Skill", service: "Service",
  testimonial: "Testimonial", achievement: "Achievement", statistic: "Statistic",
  workflowStep: "WorkflowStep", faq: "Faq", socialLink: "SocialLink", setting: "Setting",
  siteSetting: "SiteSetting", inquiry: "Inquiry", contactMessage: "ContactMessage",
  bookingInquiry: "BookingInquiry", rateLimit: "RateLimit", notification: "Notification",
  notificationSound: "NotificationSound", auditLog: "AuditLog", scheduledPublish: "ScheduledPublish",
  spamEvent: "SpamEvent", analyticsEvent: "AnalyticsEvent", adminPreference: "AdminPreference",
  seoMetadata: "SeoMetadata", role: "Role", permission: "Permission", user: "User",
  userRole: "UserRole", rolePermission: "RolePermission",
  contactReply: "ContactReply", emailDeliveryLog: "EmailDeliveryLog", emailTemplate: "EmailTemplate",
};
const jsonColumns = new Set(["gallery", "stack", "tags"]);
const newId = () => randomBytes(16).toString("hex");
const serialize = (value: any, key: string) => jsonColumns.has(key) ? JSON.stringify(value ?? []) : value;
function hydrate(row: Row) {
  for (const key of ["gallery", "stack", "tags"])
    if (typeof row[key] === "string") { try { row[key] = JSON.parse(row[key]); } catch { row[key] = []; } }
  return row;
}
function whereSql(where: Row | undefined, params: any[]) {
  if (!where || !Object.keys(where).length) return "";
  const clauses = Object.entries(where).map(([column, value]) => {
    if (value && typeof value === "object" && !Array.isArray(value) && !(value instanceof Date)) {
      const parts: string[] = [];
      for (const [operator, operand] of Object.entries(value)) {
        if (operator === "not") {
          if (operand === null) parts.push(`\`${column}\` IS NOT NULL`);
          else { parts.push(`\`${column}\` <> ?`); params.push(serialize(operand, column)); }
        } else if (operator === "in" || operator === "notIn") {
          const values = Array.isArray(operand) ? operand : [];
          if (!values.length) { parts.push(operator === "in" ? "1 = 0" : "1 = 1"); continue; }
          parts.push(`\`${column}\` ${operator === "in" ? "IN" : "NOT IN"} (${values.map(() => "?").join(",")})`);
          values.forEach((item) => params.push(serialize(item, column)));
        } else if (["gt", "gte", "lt", "lte"].includes(operator)) {
          parts.push(`\`${column}\` ${({ gt: ">", gte: ">=", lt: "<", lte: "<=" } as any)[operator]} ?`);
          params.push(serialize(operand, column));
        } else if (operator === "startsWith") { parts.push(`\`${column}\` LIKE ?`); params.push(`${String(operand)}%`); }
      }
      return parts.join(" AND ");
    }
    if (value === null) return `\`${column}\` IS NULL`;
    params.push(serialize(value, column));
    return `\`${column}\` = ?`;
  });
  return ` WHERE ${clauses.join(" AND ")}`;
}
function orderSql(orderBy: any) {
  const entries = Array.isArray(orderBy) ? orderBy : orderBy ? [orderBy] : [];
  return entries.length ? ` ORDER BY ${entries.map((entry: Row) => { const [key, direction] = Object.entries(entry)[0]; return `\`${key}\` ${String(direction).toUpperCase() === "ASC" ? "ASC" : "DESC"}`; }).join(", ")}` : "";
}
async function queryRows<T extends Row = Row>(client: Pool | PoolConnection, sql: string, params: any[] = []) {
  const [result] = await client.query<RowDataPacket[]>(sql, params);
  // mysql2 returns a ResultSetHeader for INSERT/UPDATE/DELETE statements.
  // `$queryRaw` is intentionally usable for both reads and writes, so only
  // hydrate rows when the driver actually returned an array.
  return (Array.isArray(result) ? (result as Row[]).map(hydrate) : []) as T[];
}
function delegate(model: string, client: Pool | PoolConnection = pool) {
  const table = tableMap[model];
  if (!table) throw new Error(`Unknown database model: ${model}`);
  return {
    async findMany(args: any = {}) {
      const params: any[] = [];
      const result = await queryRows(client, `SELECT * FROM \`${table}\`${whereSql(args.where, params)}${orderSql(args.orderBy)}${args.take ? ` LIMIT ${Math.max(0, Number(args.take))}` : ""}`, params);
      if (args.include?.images && model === "project") for (const item of result) item.images = await delegate("projectImage", client).findMany({ where: { projectId: item.id }, orderBy: args.include.images.orderBy, take: args.include.images.take });
      if (args.include?.category && model === "project") for (const item of result) item.category = item.categoryId ? await delegate("category", client).findUnique({ where: { id: item.categoryId } }) : null;
      return result;
    },
    async findFirst(args: any = {}) { return (await this.findMany({ ...args, take: 1 }))[0] || null; },
    async findUnique(args: any) { return this.findFirst(args); },
    async count(args: any = {}) { const params: any[] = []; const result = await queryRows(client, `SELECT COUNT(*) AS count FROM \`${table}\`${whereSql(args.where, params)}`, params); return Number(result[0]?.count || 0); },
    async create(args: any) {
      const data = Object.fromEntries(Object.entries({ id: newId(), ...(args.data || {}) }).filter(([, value]) => value !== undefined).map(([key, value]) => [key, serialize(value, key)]));
      const columns = Object.keys(data); const values = columns.map((key) => (data as any)[key]);
      await client.execute(`INSERT INTO \`${table}\` (${columns.map((key) => `\`${key}\``).join(",")}) VALUES (${columns.map(() => "?").join(",")})`, values);
      return this.findUnique({ where: { id: data.id } });
    },
    async createMany(args: any) { for (const item of args.data || []) await this.create({ data: item }); return { count: (args.data || []).length }; },
    async update(args: any) {
      const data = Object.fromEntries(Object.entries(args.data || {}).filter(([, value]) => value !== undefined).map(([key, value]) => [key, serialize(value, key)]));
      const columns = Object.keys(data); const values = columns.map((key) => (data as any)[key]); const whereParams: any[] = [];
      if (columns.length) await client.execute(`UPDATE \`${table}\` SET ${columns.map((key) => `\`${key}\` = ?`).join(",")}${whereSql(args.where, whereParams)}`, [...values, ...whereParams]);
      return this.findUnique({ where: args.where });
    },
    async delete(args: any) { const current = await this.findUnique(args); if (!current) throw Object.assign(new Error("Record not found"), { code: "P2025" }); const params: any[] = []; await client.execute(`DELETE FROM \`${table}\`${whereSql(args.where, params)}`, params); return current; },
    async deleteMany(args: any = {}) { const params: any[] = []; const [result] = await client.execute<ResultSetHeader>(`DELETE FROM \`${table}\`${whereSql(args.where, params)}`, params); return { count: result.affectedRows }; },
    async upsert(args: any) { const current = await this.findUnique({ where: args.where }); return current ? this.update({ where: args.where, data: args.update || {} }) : this.create({ data: { ...(args.create || {}), ...args.where } }); },
  };
}
export const db = Object.fromEntries(Object.keys(tableMap).map((model) => [model, delegate(model)])) as Database;
db.$queryRaw = (sql: string, params: any[] = []) => queryRows(pool, sql, params);
db.$disconnect = () => pool.end();
db.$transaction = async <T>(callback: ((tx: any) => Promise<T>) | Promise<unknown>[]) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const txDb = Object.fromEntries(Object.keys(tableMap).map((model) => [model, delegate(model, connection)]));
    const result = Array.isArray(callback) ? await Promise.all(callback) : await (callback as any)(txDb);
    await connection.commit();
    return result as T;
  }
  catch (error) { await connection.rollback(); throw error; }
  finally { connection.release(); }
};
export { pool };
