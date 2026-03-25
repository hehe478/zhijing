import fs from "node:fs";
import path from "node:path";

import Database from "better-sqlite3";

export type RunRecord = {
  id: number;
  batchId: string;
  providerId: string;
  providerKind: "api" | "ui";
  executionMode: "fixture" | "live";
  platform: string;
  prompt: string;
  trackedBrandMentioned: boolean;
  firstMention: string | null;
  detectedBrands: string[];
  responseText: string;
  createdAt: string;
};

type InsertRunInput = Omit<RunRecord, "id" | "createdAt">;
type BatchSummaryRecord = {
  batchId: string;
  providerId: string;
  providerKind: "api" | "ui";
  savedRuns: number;
  failedRuns: number;
  totalRuns: number;
  failures: Array<{ prompt: string; message: string }>;
  createdAt: string;
};
type RunRow = {
  id: number;
  batch_id: string | null;
  provider_id: string | null;
  provider_kind: "api" | "ui" | null;
  execution_mode: "fixture" | "live" | null;
  platform: string;
  prompt: string;
  tracked_brand_mentioned: number;
  first_mention: string | null;
  detected_brands: string;
  response_text: string;
  created_at: string;
};
type BatchSummaryRow = {
  batch_id: string;
  provider_id: string;
  provider_kind: "api" | "ui";
  saved_runs: number;
  failed_runs: number;
  total_runs: number;
  failures_json: string;
  created_at: string;
};

const dataDir = path.join(process.cwd(), "data");
const databasePath = path.join(dataDir, "demo.sqlite");

let database: Database.Database | null = null;

function ensureColumn(
  db: Database.Database,
  tableName: string,
  columnName: string,
  definition: string
): void {
  const columns = db
    .prepare(`PRAGMA table_info(${tableName})`)
    .all() as Array<{ name: string }>;

  if (!columns.some((column) => column.name === columnName)) {
    db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definition}`);
  }
}

function getDatabase(): Database.Database {
  if (database) {
    return database;
  }

  fs.mkdirSync(dataDir, { recursive: true });

  database = new Database(databasePath);
  database.pragma("journal_mode = WAL");
  database.exec(`
    CREATE TABLE IF NOT EXISTS runs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      batch_id TEXT NOT NULL DEFAULT 'legacy-batch',
      provider_id TEXT NOT NULL DEFAULT 'unknown-provider',
      provider_kind TEXT NOT NULL DEFAULT 'ui',
      execution_mode TEXT NOT NULL DEFAULT 'fixture',
      platform TEXT NOT NULL,
      prompt TEXT NOT NULL,
      tracked_brand_mentioned INTEGER NOT NULL,
      first_mention TEXT,
      detected_brands TEXT NOT NULL,
      response_text TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  database.exec(`
    CREATE TABLE IF NOT EXISTS batches (
      batch_id TEXT PRIMARY KEY,
      provider_id TEXT NOT NULL,
      provider_kind TEXT NOT NULL,
      saved_runs INTEGER NOT NULL,
      failed_runs INTEGER NOT NULL,
      total_runs INTEGER NOT NULL,
      failures_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  ensureColumn(
    database,
    "runs",
    "batch_id",
    "TEXT NOT NULL DEFAULT 'legacy-batch'"
  );
  ensureColumn(
    database,
    "runs",
    "provider_id",
    "TEXT NOT NULL DEFAULT 'unknown-provider'"
  );
  ensureColumn(database, "runs", "provider_kind", "TEXT NOT NULL DEFAULT 'ui'");
  ensureColumn(
    database,
    "runs",
    "execution_mode",
    "TEXT NOT NULL DEFAULT 'fixture'"
  );

  return database;
}

export function insertRun(input: InsertRunInput): void {
  const db = getDatabase();
  const statement = db.prepare(`
    INSERT INTO runs (
      batch_id,
      provider_id,
      provider_kind,
      execution_mode,
      platform,
      prompt,
      tracked_brand_mentioned,
      first_mention,
      detected_brands,
      response_text
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  statement.run(
    input.batchId,
    input.providerId,
    input.providerKind,
    input.executionMode,
    input.platform,
    input.prompt,
    input.trackedBrandMentioned ? 1 : 0,
    input.firstMention,
    JSON.stringify(input.detectedBrands),
    input.responseText
  );
}

export function listRuns(): RunRecord[] {
  const db = getDatabase();
  const statement = db.prepare<[], RunRow>(`
    SELECT
      id,
      batch_id,
      provider_id,
      provider_kind,
      execution_mode,
      platform,
      prompt,
      tracked_brand_mentioned,
      first_mention,
      detected_brands,
      response_text,
      created_at
    FROM runs
    ORDER BY id DESC
  `);

  return statement.all().map((row) => ({
    id: row.id,
    batchId: row.batch_id ?? "legacy-batch",
    providerId: row.provider_id ?? "unknown-provider",
    providerKind: row.provider_kind ?? "ui",
    executionMode: row.execution_mode ?? "fixture",
    platform: row.platform,
    prompt: row.prompt,
    trackedBrandMentioned: Boolean(row.tracked_brand_mentioned),
    firstMention: row.first_mention,
    detectedBrands: JSON.parse(row.detected_brands) as string[],
    responseText: row.response_text,
    createdAt: row.created_at
  }));
}

export function listRunsByBatchId(batchId: string): RunRecord[] {
  const db = getDatabase();
  const statement = db.prepare<[string], RunRow>(`
    SELECT
      id,
      batch_id,
      provider_id,
      provider_kind,
      execution_mode,
      platform,
      prompt,
      tracked_brand_mentioned,
      first_mention,
      detected_brands,
      response_text,
      created_at
    FROM runs
    WHERE batch_id = ?
    ORDER BY id DESC
  `);

  return statement.all(batchId).map((row) => ({
    id: row.id,
    batchId: row.batch_id ?? "legacy-batch",
    providerId: row.provider_id ?? "unknown-provider",
    providerKind: row.provider_kind ?? "ui",
    executionMode: row.execution_mode ?? "fixture",
    platform: row.platform,
    prompt: row.prompt,
    trackedBrandMentioned: Boolean(row.tracked_brand_mentioned),
    firstMention: row.first_mention,
    detectedBrands: JSON.parse(row.detected_brands) as string[],
    responseText: row.response_text,
    createdAt: row.created_at
  }));
}

export function insertBatchSummary(
  input: Omit<BatchSummaryRecord, "createdAt">
): void {
  const db = getDatabase();
  const statement = db.prepare(`
    INSERT OR REPLACE INTO batches (
      batch_id,
      provider_id,
      provider_kind,
      saved_runs,
      failed_runs,
      total_runs,
      failures_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  statement.run(
    input.batchId,
    input.providerId,
    input.providerKind,
    input.savedRuns,
    input.failedRuns,
    input.totalRuns,
    JSON.stringify(input.failures)
  );
}

export function getLatestBatchSummary(): BatchSummaryRecord | null {
  const db = getDatabase();
  const statement = db.prepare<[], BatchSummaryRow>(`
    SELECT
      batch_id,
      provider_id,
      provider_kind,
      saved_runs,
      failed_runs,
      total_runs,
      failures_json,
      created_at
    FROM batches
    ORDER BY created_at DESC
    LIMIT 1
  `);
  const row = statement.get();

  if (!row) {
    return null;
  }

  return {
    batchId: row.batch_id,
    providerId: row.provider_id,
    providerKind: row.provider_kind,
    savedRuns: row.saved_runs,
    failedRuns: row.failed_runs,
    totalRuns: row.total_runs,
    failures: JSON.parse(row.failures_json) as Array<{
      prompt: string;
      message: string;
    }>,
    createdAt: row.created_at
  };
}
