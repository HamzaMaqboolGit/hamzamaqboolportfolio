import { db } from "./db";
import { modules, moduleWhere } from "./modules";
// The model is selected exclusively from the server-owned allowlist, never from client input.
export function delegate(key: string) {
  const module = modules[key];
  if (!module) throw new Error("Unknown module");
  return (
    db as unknown as Record<
      string,
      {
        findMany: (args?: unknown) => Promise<Record<string, unknown>[]>;
        count: (args?: unknown) => Promise<number>;
        findUnique: (args: unknown) => Promise<Record<string, unknown> | null>;
        create: (args: unknown) => Promise<unknown>;
        update: (args: unknown) => Promise<unknown>;
        delete: (args: unknown) => Promise<unknown>;
      }
    >
  )[module.model];
}
export async function listModule(key: string) {
  return delegate(key).findMany({
    where: moduleWhere(key),
    orderBy: ["media", "contacts", "bookings"].includes(key)
      ? { createdAt: "desc" }
      : modules[key].fields.some((f) => f.key === "position")
        ? { position: "asc" }
        : { id: "asc" },
  });
}
