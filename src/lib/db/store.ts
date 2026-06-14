// 可変インメモリ・ストア（Phase 1b 以降が end-to-end で動くためのモック）。
// プロセス内のみ・dev再起動で初期化。実保管は Supabase。すべて合成データ。
// 認可（自分/担当/同意）は各 server action 側で再検証する（フロントの出し分けに頼らない）。

import {
  goals as seedGoals,
  tasks as seedTasks,
  privateNotes as seedNotes,
} from "./dummy";
import type {
  AiInsight,
  CheckIn,
  DepartureReport,
  Goal,
  PrivateNote,
  Task,
  TaskCategory,
  TaskState,
  TaskStatus,
} from "../types";

const goals: Goal[] = [...seedGoals];
const tasks: Task[] = [...seedTasks];
const privateNotes: PrivateNote[] = [...seedNotes];

const taskStatuses: TaskStatus[] = [
  { id: "ts-1", taskId: "t-1", userId: "u-a", state: "done", updatedAt: "2026-06-05" },
  { id: "ts-2", taskId: "t-2", userId: "u-a", state: "doing", updatedAt: "2026-06-05" },
  { id: "ts-3", taskId: "t-3", userId: "u-a", state: "todo", updatedAt: "2026-06-05" },
];

// シードのセルフチェック（u-a）。共有/非共有を混在させ、低い日も含む（追い詰めない見せ方の検証用）。
const checkIns: CheckIn[] = [
  { id: "ci-1", userId: "u-a", type: "arrival", date: "2026-06-02", moodScore: 4, conditionNote: "よく眠れた", sharedWithStaff: true },
  { id: "ci-2", userId: "u-a", type: "arrival", date: "2026-06-03", moodScore: 3, conditionNote: "ふつう", sharedWithStaff: true },
  { id: "ci-3", userId: "u-a", type: "arrival", date: "2026-06-04", moodScore: 2, conditionNote: "少し疲れ", sharedWithStaff: true },
  { id: "ci-4", userId: "u-a", type: "arrival", date: "2026-06-05", moodScore: 3, sharedWithStaff: true },
  { id: "ci-5", userId: "u-a", type: "arrival", date: "2026-06-06", moodScore: 4, sharedWithStaff: true },
  { id: "ci-6", userId: "u-a", type: "arrival", date: "2026-06-09", moodScore: 2, conditionNote: "（本人のみ）", sharedWithStaff: false },
];

const departureReports: DepartureReport[] = [];
const aiInsights: AiInsight[] = [];

let seq = 100;
const nextId = (p: string) => `${p}-${(seq += 1)}`;

// ===== goals / tasks =====
export const listGoalsForUser = (userId: string) =>
  goals.filter((g) => g.userId === userId);

export const listTasksForGoal = (goalId: string) =>
  tasks.filter((t) => t.goalId === goalId).sort((a, b) => a.order - b.order);

export const listTasksForUser = (userId: string) =>
  tasks.filter((t) => t.userId === userId).sort((a, b) => a.order - b.order);

export function createGoal(input: {
  userId: string;
  title: string;
  createdBy: string;
}): Goal {
  const goal: Goal = {
    id: nextId("g"),
    userId: input.userId,
    title: input.title,
    createdBy: input.createdBy,
    status: "active",
  };
  goals.push(goal);
  return goal;
}

export function createTask(input: {
  goalId: string;
  userId: string;
  category: TaskCategory;
  title: string;
  createdBy: string;
}): Task {
  const order =
    tasks.filter((t) => t.goalId === input.goalId).length + 1;
  const task: Task = { id: nextId("t"), order, ...input };
  tasks.push(task);
  return task;
}

// ===== task_status =====
export const getTaskState = (taskId: string): TaskState =>
  taskStatuses.find((s) => s.taskId === taskId)?.state ?? "todo";

export const listTaskStatusesForUser = (userId: string) =>
  taskStatuses.filter((s) => s.userId === userId);

export function setTaskState(
  taskId: string,
  userId: string,
  state: TaskState,
  updatedAt: string,
): void {
  const existing = taskStatuses.find((s) => s.taskId === taskId);
  if (existing) {
    existing.state = state;
    existing.updatedAt = updatedAt;
    return;
  }
  taskStatuses.push({ id: nextId("ts"), taskId, userId, state, updatedAt });
}

// ===== check_ins =====
export const listCheckIns = (userId: string) =>
  checkIns
    .filter((c) => c.userId === userId)
    .sort((a, b) => a.date.localeCompare(b.date));

export function addCheckIn(input: Omit<CheckIn, "id">): CheckIn {
  const ci: CheckIn = { id: nextId("ci"), ...input };
  checkIns.push(ci);
  return ci;
}

// ===== departure_report =====
export const listDepartureReports = (userId: string) =>
  departureReports
    .filter((r) => r.userId === userId)
    .sort((a, b) => a.date.localeCompare(b.date));

export function addDepartureReport(
  input: Omit<DepartureReport, "id">,
): DepartureReport {
  const r: DepartureReport = { id: nextId("dr"), ...input };
  departureReports.push(r);
  return r;
}

// ===== private_notes（本人のみ）=====
export const listPrivateNotes = (userId: string) =>
  privateNotes.filter((n) => n.userId === userId);

export function addPrivateNote(
  userId: string,
  body: string,
  createdAt: string,
): PrivateNote {
  const n: PrivateNote = { id: nextId("pn"), userId, body, createdAt };
  privateNotes.push(n);
  return n;
}

// ===== ai_insights =====
export const listAiInsights = (userId: string) =>
  aiInsights.filter((a) => a.userId === userId);

export function addAiInsight(input: Omit<AiInsight, "id">): AiInsight {
  const a: AiInsight = { id: nextId("ai"), ...input };
  aiInsights.push(a);
  return a;
}
