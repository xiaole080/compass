// DB行のTypeScriptミラー（supabase/migrations/0001_schema.sql に対応）。
// すべて合成データ前提。要配慮個人情報は実値を入れない。

export type Role = "user" | "staff" | "admin";
export type TaskCategory = "health" | "self_understanding" | "skill";
export type TaskState = "todo" | "doing" | "done";
export type CheckinType = "arrival" | "departure";
export type ConsentScope = "collect" | "store" | "ai_use";

export interface Profile {
  id: string;
  authUserId: string;
  role: Role;
  displayName: string;
}

export interface Assignment {
  id: string;
  userId: string;
  staffId: string;
  active: boolean;
}

export interface Goal {
  id: string;
  userId: string;
  title: string;
  description?: string;
  targetDate?: string;
  createdBy?: string;
  status: string;
}

export interface Task {
  id: string;
  goalId: string;
  userId: string;
  category: TaskCategory;
  title: string;
  description?: string;
  createdBy?: string;
  order: number;
}

export interface TaskStatus {
  id: string;
  taskId: string;
  userId: string;
  state: TaskState;
  updatedAt: string;
}

export interface CheckIn {
  id: string;
  userId: string;
  type: CheckinType;
  date: string;
  moodScore: number; // 1–5
  conditionNote?: string;
  sharedWithStaff: boolean;
}

export interface DepartureReport {
  id: string;
  userId: string;
  date: string;
  completedTaskIds: string[];
  reflection?: string;
  sharedWithStaff: boolean;
}

export interface PrivateNote {
  id: string;
  userId: string;
  body: string;
  createdAt: string;
}

export interface Consent {
  id: string;
  userId: string;
  scope: ConsentScope;
  granted: boolean;
  version: string;
}

export interface AiInsight {
  id: string;
  userId: string;
  generatedFor?: string;
  summary: string;
  sourceRefs: string[];
  model: string;
  disclaimer: string;
}
