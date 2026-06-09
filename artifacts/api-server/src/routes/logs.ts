import { Router } from "express";
import { db, logEntriesTable } from "@workspace/db";
import { eq, and, gte, lte, desc } from "drizzle-orm";
import { GetLogsQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const parse = GetLogsQueryParams.safeParse(req.query);
    const params = parse.success ? parse.data : {};

    let query = db.select().from(logEntriesTable).$dynamic();
    const conditions = [];

    if (params.severity) conditions.push(eq(logEntriesTable.severity, params.severity as any));
    if (params.from) conditions.push(gte(logEntriesTable.timestamp, new Date(params.from)));
    if (params.to) conditions.push(lte(logEntriesTable.timestamp, new Date(params.to)));
    if (params.module) conditions.push(eq(logEntriesTable.module, params.module));

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const logs = await query.orderBy(desc(logEntriesTable.timestamp)).limit(500);
    res.json(logs);
  } catch {
    res.status(500).json({ error: "Failed to get logs" });
  }
});

export default router;
