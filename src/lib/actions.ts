"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSessionProfile } from "./auth/session";
import { assignments } from "./db/dummy";
import { isStaffOf } from "./authz";
import * as store from "./db/store";
import type { CheckinType, TaskCategory, TaskState } from "./types";

const today = () => new Date().toISOString().slice(0, 10);
const nowIso = () => new Date().toISOString();

// ===== User: 自分のタスク状態を更新（本人のみ・サーバ側で所有権検証）=====
export async function updateTaskState(
  taskId: string,
  userId: string,
  state: TaskState,
): Promise<void> {
  const me = getSessionProfile();
  if (!me || me.role !== "user" || me.id !== userId) throw new Error("forbidden");
  const owns = store.listTasksForUser(userId).some((t) => t.id === taskId);
  if (!owns) throw new Error("forbidden");
  store.setTaskState(taskId, userId, state, today());
  revalidatePath("/home");
}

// ===== Staff: 目標を作成（担当利用者のみ）=====
export async function createGoalAction(formData: FormData): Promise<void> {
  const me = getSessionProfile();
  const userId = String(formData.get("userId") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  if (!me || me.role !== "staff" || !isStaffOf(me.id, userId, assignments))
    throw new Error("forbidden");
  if (!title) redirect(`/users/${userId}`);
  store.createGoal({ userId, title, createdBy: me.id });
  revalidatePath(`/users/${userId}`);
}

// ===== Staff: タスクを作成・分解（担当利用者のみ）=====
export async function createTaskAction(formData: FormData): Promise<void> {
  const me = getSessionProfile();
  const userId = String(formData.get("userId") ?? "");
  const goalId = String(formData.get("goalId") ?? "");
  const category = String(formData.get("category") ?? "skill") as TaskCategory;
  const title = String(formData.get("title") ?? "").trim();
  if (!me || me.role !== "staff" || !isStaffOf(me.id, userId, assignments))
    throw new Error("forbidden");
  if (!title) redirect(`/users/${userId}`);
  store.createTask({ goalId, userId, category, title, createdBy: me.id });
  revalidatePath(`/users/${userId}`);
}

// ===== User: 出席/退所セルフチェック（本人のみ・共有可否は本人選択）=====
export async function submitCheckIn(formData: FormData): Promise<void> {
  const me = getSessionProfile();
  if (!me || me.role !== "user") throw new Error("forbidden");
  const type = String(formData.get("type") ?? "arrival") as CheckinType;
  const moodScore = Number(formData.get("moodScore") ?? 3);
  const conditionNote = String(formData.get("conditionNote") ?? "").trim();
  const sharedWithStaff = formData.get("sharedWithStaff") === "on";
  store.addCheckIn({
    userId: me.id,
    type,
    date: today(),
    moodScore: Math.min(5, Math.max(1, moodScore)),
    conditionNote: conditionNote || undefined,
    sharedWithStaff,
  });
  redirect("/home");
}

// ===== User: 退所時報告（本人のみ・共有可否は本人選択）=====
export async function submitDepartureReport(formData: FormData): Promise<void> {
  const me = getSessionProfile();
  if (!me || me.role !== "user") throw new Error("forbidden");
  const completedTaskIds = formData.getAll("completed").map(String);
  const reflection = String(formData.get("reflection") ?? "").trim();
  const sharedWithStaff = formData.get("sharedWithStaff") === "on";
  store.addDepartureReport({
    userId: me.id,
    date: today(),
    completedTaskIds,
    reflection: reflection || undefined,
    sharedWithStaff,
  });
  redirect("/home");
}

// ===== User: 本人専用メモ（本人のみ・支援員/AI不可視）=====
export async function addPrivateNoteAction(formData: FormData): Promise<void> {
  const me = getSessionProfile();
  if (!me || me.role !== "user") throw new Error("forbidden");
  const body = String(formData.get("body") ?? "").trim();
  if (body) store.addPrivateNote(me.id, body, nowIso());
  redirect("/notes");
}
