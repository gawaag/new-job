import { DatabaseSync } from "node:sqlite";
import bcrypt from "bcryptjs";
import { DB_PATH, ensureDirs } from "./paths";
import { normalizeResume, resumeToCvData } from "./resume";
import type { CvData, Job, JobStatus, ResumeData, User, UserJob } from "./types";

let db: DatabaseSync | null = null;

export function getDb() {
  if (db) return db;
  ensureDirs();
  db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  migrate(db);
  seedAdmin(db);
  return db;
}

function migrate(database: DatabaseSync) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL DEFAULT '',
      role TEXT NOT NULL DEFAULT 'user',
      target_title TEXT NOT NULL DEFAULT '',
      target_location TEXT NOT NULL DEFAULT '',
      target_country TEXT NOT NULL DEFAULT 'France',
      target_contract TEXT NOT NULL DEFAULT '',
      cv_color TEXT NOT NULL DEFAULT 'ardoise',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      expires_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS cvs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL UNIQUE,
      filename TEXT NOT NULL,
      stored_path TEXT NOT NULL,
      raw_text TEXT NOT NULL,
      parsed_json TEXT NOT NULL,
      uploaded_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source TEXT NOT NULL,
      source_id TEXT NOT NULL,
      title TEXT NOT NULL,
      company TEXT NOT NULL DEFAULT '',
      location TEXT NOT NULL DEFAULT '',
      contract TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      url TEXT NOT NULL,
      posted_at TEXT NOT NULL DEFAULT '',
      scraped_at TEXT NOT NULL,
      closed INTEGER NOT NULL DEFAULT 0,
      easy_apply INTEGER,
      UNIQUE(source, source_id)
    );
    CREATE TABLE IF NOT EXISTS user_jobs (
      user_id INTEGER NOT NULL,
      job_id INTEGER NOT NULL,
      selected INTEGER NOT NULL DEFAULT 1,
      match_score INTEGER NOT NULL DEFAULT 0,
      tailored_json TEXT,
      cover_letter TEXT,
      generated_at TEXT,
      status TEXT NOT NULL DEFAULT 'open',
      letter_variant INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (user_id, job_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS scrape_runs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      started_at TEXT NOT NULL,
      finished_at TEXT,
      status TEXT NOT NULL,
      jobs_found INTEGER NOT NULL DEFAULT 0,
      notes TEXT NOT NULL DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
  addColumn(database, "users", "cv_color", "TEXT NOT NULL DEFAULT 'ardoise'");
  addColumn(database, "users", "target_country", "TEXT NOT NULL DEFAULT 'France'");
  addColumn(database, "users", "target_contract", "TEXT NOT NULL DEFAULT ''");
  addColumn(database, "jobs", "closed", "INTEGER NOT NULL DEFAULT 0");
  addColumn(database, "jobs", "easy_apply", "INTEGER");
  addColumn(database, "user_jobs", "status", "TEXT NOT NULL DEFAULT 'open'");
  addColumn(database, "user_jobs", "letter_variant", "INTEGER NOT NULL DEFAULT 0");
}

function addColumn(database: DatabaseSync, table: string, column: string, definition: string) {
  const cols = database.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
  if (!cols.some((col) => col.name === column)) {
    database.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

function seedAdmin(database: DatabaseSync) {
  const email = (process.env.ADMIN_EMAIL || "proprietaire@offrescv.local").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "changez-moi";
  const existing = database.prepare("SELECT id FROM users WHERE email = ?").get(email) as
    | { id: number }
    | undefined;
  if (existing) return;
  const hash = bcrypt.hashSync(password, 10);
  database
    .prepare(
      `INSERT INTO users (email, password_hash, name, role, created_at)
       VALUES (?, ?, ?, 'admin', ?)`,
    )
    .run(email, hash, "Propriétaire", new Date().toISOString());
}

export function getUserByEmail(email: string) {
  return getDb()
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(email.toLowerCase()) as (User & { password_hash: string }) | undefined;
}

export function getUserById(id: number) {
  return getDb()
    .prepare(
      "SELECT id, email, name, role, target_title, target_location, target_country, target_contract, cv_color, created_at FROM users WHERE id = ?",
    )
    .get(id) as User | undefined;
}

export function createUser(email: string, password: string, name: string) {
  const hash = bcrypt.hashSync(password, 10);
  const result = getDb()
    .prepare(
      `INSERT INTO users (email, password_hash, name, role, created_at)
       VALUES (?, ?, ?, 'user', ?)`,
    )
    .run(email.toLowerCase(), hash, name, new Date().toISOString());
  return Number(result.lastInsertRowid);
}

export function updateUserProfile(
  userId: number,
  fields: {
    name?: string;
    target_title?: string;
    target_location?: string;
    target_country?: string;
    target_contract?: string;
    cv_color?: string;
  },
) {
  const user = getUserById(userId);
  if (!user) return;
  getDb()
    .prepare(
      "UPDATE users SET name = ?, target_title = ?, target_location = ?, target_country = ?, target_contract = ?, cv_color = ? WHERE id = ?",
    )
    .run(
      fields.name ?? user.name,
      fields.target_title ?? user.target_title,
      fields.target_location ?? user.target_location,
      fields.target_country ?? user.target_country ?? "France",
      fields.target_contract ?? user.target_contract ?? "",
      fields.cv_color ?? user.cv_color ?? "ardoise",
      userId,
    );
}

export function createSession(userId: number) {
  const token = crypto.randomUUID() + crypto.randomUUID();
  const expires = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString();
  getDb().prepare("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)").run(token, userId, expires);
  return token;
}

export function getSessionUser(token: string | undefined) {
  if (!token) return null;
  const row = getDb()
    .prepare(
      `SELECT users.id, users.email, users.name, users.role, users.target_title, users.target_location, users.target_country, users.target_contract, users.cv_color, users.created_at, sessions.expires_at
       FROM sessions JOIN users ON users.id = sessions.user_id
       WHERE sessions.token = ?`,
    )
    .get(token) as (User & { expires_at: string }) | undefined;
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    getDb().prepare("DELETE FROM sessions WHERE token = ?").run(token);
    return null;
  }
  const { expires_at: _expiresAt, ...user } = row;
  void _expiresAt;
  return user;
}

export function deleteSession(token: string | undefined) {
  if (!token) return;
  getDb().prepare("DELETE FROM sessions WHERE token = ?").run(token);
}

export function saveCv(userId: number, filename: string, storedPath: string, rawText: string, parsed: CvData | ResumeData) {
  const resume = normalizeResume({ ...parsed, raw_text: rawText || (parsed as ResumeData).raw_text || (parsed as CvData).raw_text });
  getDb()
    .prepare(
      `INSERT INTO cvs (user_id, filename, stored_path, raw_text, parsed_json, uploaded_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         filename = excluded.filename,
         stored_path = excluded.stored_path,
         raw_text = excluded.raw_text,
         parsed_json = excluded.parsed_json,
         uploaded_at = excluded.uploaded_at`,
    )
    .run(userId, filename, storedPath, rawText, JSON.stringify(resume), new Date().toISOString());
}

export function updateCvParsed(userId: number, parsed: CvData | ResumeData) {
  getDb()
    .prepare("UPDATE cvs SET parsed_json = ? WHERE user_id = ?")
    .run(JSON.stringify(normalizeResume(parsed)), userId);
}

export function getCv(userId: number) {
  const row = getDb().prepare("SELECT * FROM cvs WHERE user_id = ?").get(userId) as
    | {
        id: number;
        user_id: number;
        filename: string;
        stored_path: string;
        raw_text: string;
        parsed_json: string;
        uploaded_at: string;
      }
    | undefined;
  if (!row) return null;
  const resume = normalizeResume(JSON.parse(row.parsed_json));
  if (!resume.raw_text) resume.raw_text = row.raw_text;
  return { ...row, resume, parsed: resumeToCvData(resume) };
}

export function upsertJob(job: Omit<Job, "id" | "scraped_at">) {
  const easyApply = job.easy_apply === 1 || job.easy_apply === true ? 1 : job.easy_apply === 0 || job.easy_apply === false ? 0 : null;
  getDb()
    .prepare(
      `INSERT INTO jobs (source, source_id, title, company, location, contract, description, url, posted_at, scraped_at, easy_apply)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(source, source_id) DO UPDATE SET
         title = excluded.title,
         company = excluded.company,
         location = excluded.location,
         contract = excluded.contract,
         description = CASE WHEN length(excluded.description) > length(jobs.description) THEN excluded.description ELSE jobs.description END,
         url = excluded.url,
         posted_at = excluded.posted_at,
         scraped_at = excluded.scraped_at,
         easy_apply = CASE WHEN excluded.easy_apply IS NOT NULL THEN excluded.easy_apply ELSE jobs.easy_apply END`,
    )
    .run(
      job.source,
      job.source_id,
      job.title,
      job.company,
      job.location,
      job.contract,
      job.description,
      job.url,
      job.posted_at,
      new Date().toISOString(),
      easyApply,
    );
  const row = getDb()
    .prepare("SELECT id FROM jobs WHERE source = ? AND source_id = ?")
    .get(job.source, job.source_id) as { id: number };
  return row.id;
}

export function getJob(id: number) {
  return getDb().prepare("SELECT * FROM jobs WHERE id = ?").get(id) as Job | undefined;
}

export function hasJob(source: string, sourceId: string) {
  return Boolean(getDb().prepare("SELECT id FROM jobs WHERE source = ? AND source_id = ?").get(source, sourceId));
}

export function hasJobUrl(url: string) {
  return Boolean(getDb().prepare("SELECT id FROM jobs WHERE url = ?").get(url));
}

export function listJobs() {
  return getDb().prepare("SELECT * FROM jobs ORDER BY scraped_at DESC").all() as Job[];
}

export function upsertUserJob(userId: number, jobId: number, score: number) {
  getDb()
    .prepare(
      `INSERT INTO user_jobs (user_id, job_id, selected, match_score)
       VALUES (?, ?, 1, ?)
       ON CONFLICT(user_id, job_id) DO UPDATE SET match_score = excluded.match_score`,
    )
    .run(userId, jobId, score);
}

export function setSelected(userId: number, jobId: number, selected: boolean) {
  getDb()
    .prepare("UPDATE user_jobs SET selected = ? WHERE user_id = ? AND job_id = ?")
    .run(selected ? 1 : 0, userId, jobId);
}

export function saveTailored(userId: number, jobId: number, tailored: CvData, letter: string, variant = 0) {
  getDb()
    .prepare(
      `UPDATE user_jobs SET tailored_json = ?, cover_letter = ?, generated_at = ?, letter_variant = ? WHERE user_id = ? AND job_id = ?`,
    )
    .run(JSON.stringify(tailored), letter, new Date().toISOString(), variant, userId, jobId);
}

export function setUserJobStatus(userId: number, jobId: number, status: JobStatus) {
  getDb().prepare("UPDATE user_jobs SET status = ? WHERE user_id = ? AND job_id = ?").run(status, userId, jobId);
}

export function setJobClosed(jobId: number, closed: boolean) {
  getDb().prepare("UPDATE jobs SET closed = ? WHERE id = ?").run(closed ? 1 : 0, jobId);
}

export function getUserJob(userId: number, jobId: number) {
  return getDb()
    .prepare("SELECT * FROM user_jobs WHERE user_id = ? AND job_id = ?")
    .get(userId, jobId) as UserJob | undefined;
}

export function listUserJobs(userId: number, includeRemoved = false) {
  const rows = getDb()
    .prepare(
      `SELECT jobs.*, user_jobs.selected, user_jobs.match_score, user_jobs.generated_at, user_jobs.status, user_jobs.letter_variant
       FROM user_jobs JOIN jobs ON jobs.id = user_jobs.job_id
       WHERE user_jobs.user_id = ?
         AND (? = 1 OR (user_jobs.status = 'open' AND jobs.closed = 0))
       ORDER BY user_jobs.selected DESC, user_jobs.match_score DESC, jobs.scraped_at DESC`,
    )
    .all(userId, includeRemoved ? 1 : 0) as Array<
    Job & { selected: number; match_score: number; generated_at: string | null; status: JobStatus; letter_variant: number }
  >;
  return rows.map((row) => ({ ...row }));
}

export function listUsers() {
  return getDb()
    .prepare(
      `SELECT users.id, users.email, users.name, users.role, users.target_title, users.target_location, users.target_country, users.target_contract, users.cv_color, users.created_at,
              cvs.filename AS cv_filename, cvs.uploaded_at AS cv_uploaded_at
       FROM users LEFT JOIN cvs ON cvs.user_id = users.id
       ORDER BY users.created_at DESC`,
    )
    .all() as Array<User & { cv_filename: string | null; cv_uploaded_at: string | null }>;
}

export function listUsersWithCv() {
  return getDb()
    .prepare(
      `SELECT users.id, users.email, users.name, users.role, users.target_title, users.target_location, users.target_country, users.target_contract, users.cv_color, users.created_at
       FROM users JOIN cvs ON cvs.user_id = users.id`,
    )
    .all() as User[];
}

export function startScrapeRun() {
  const result = getDb()
    .prepare("INSERT INTO scrape_runs (started_at, status, notes) VALUES (?, 'running', '')")
    .run(new Date().toISOString());
  return Number(result.lastInsertRowid);
}

export function finishScrapeRun(id: number, status: string, jobsFound: number, notes: string) {
  getDb()
    .prepare("UPDATE scrape_runs SET finished_at = ?, status = ?, jobs_found = ?, notes = ? WHERE id = ?")
    .run(new Date().toISOString(), status, jobsFound, notes, id);
}

export function listScrapeRuns() {
  return getDb().prepare("SELECT * FROM scrape_runs ORDER BY id DESC LIMIT 30").all() as Array<{
    id: number;
    started_at: string;
    finished_at: string | null;
    status: string;
    jobs_found: number;
    notes: string;
  }>;
}

export function countJobs() {
  const row = getDb().prepare("SELECT COUNT(*) AS n FROM jobs").get() as { n: number };
  return row.n;
}
