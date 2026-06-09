import { db, logEntriesTable } from "@workspace/db";
import { randomUUID } from "crypto";

type Severity = "INFO" | "WARN" | "ERROR" | "CRITICAL";
type Module =
  | "SPIN_ENGINE"
  | "PAYMENT"
  | "FIFA_SYNC"
  | "AUTH"
  | "INVENTORY"
  | "XP"
  | "PHASE"
  | "SESSION"
  | "CLAIM"
  | "GENERAL";

export async function logEntry(
  severity: Severity,
  module: Module,
  message: string,
  opts?: { stack?: string; user_id?: string; request_id?: string }
): Promise<void> {
  try {
    await db.insert(logEntriesTable).values({
      id: randomUUID(),
      severity,
      module,
      message,
      stack: opts?.stack ?? null,
      user_id: opts?.user_id ?? null,
      request_id: opts?.request_id ?? null,
    });
  } catch {
    // Never throw from log
  }
}
