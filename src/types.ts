// M04 — Task domain types.
// These mirror the Day 0 scaffold's contract (`task-api/prisma/schema.prisma` and
// `task-api/src/schemas/task.ts`) but are hand-modelled here: M04 types the domain,
// it does not import Prisma or Zod.

/** The only statuses the Task API accepts. A union, not an enum: enums are not erasable. */
export type TaskStatus = "todo" | "in_progress" | "done";

/**
 * A persisted task. Timestamps are ISO-8601 strings at this boundary; Prisma stores
 * `Date` values and the API serialises them.
 */
export type Task = {
  id: number;
  title: string;
  description?: string;
  status: TaskStatus;
  dueDate?: string;
  priority?: number;
  userId: number;
  createdAt: string;
  updatedAt: string;
};

/**
 * What a client may send when creating a task. Derived from `Task` so the two cannot
 * drift: the server owns `id` and the timestamps, and `status` has a server default.
 */
export type CreateTaskInput = Omit<Task, "id" | "status" | "createdAt" | "updatedAt"> & {
  status?: TaskStatus;
};

/**
 * What a client may change on an existing task. `Partial<Pick<...>>` rather than
 * `Partial<Omit<Task, ...>>`: the allow-list is explicit, so `id`, `userId` and the
 * timestamps stay immutable instead of being merely "omitted for now".
 */
export type UpdateTaskInput = Partial<
  Pick<Task, "title" | "description" | "status" | "dueDate" | "priority">
>;

/** A discriminated union: checking `ok` narrows both branches. */
export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

export function ok<T>(value: T): Result<T, never> {
  return { ok: true, value };
}

export function err<E>(error: E): Result<never, E> {
  return { ok: false, error };
}

/** Exhaustiveness guard: add a `TaskStatus` without handling it and this stops compiling. */
export function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${String(value)}`);
}

export function describeTaskStatus(status: TaskStatus): string {
  switch (status) {
    case "todo":
      return "not started";
    case "in_progress":
      return "being worked on";
    case "done":
      return "finished";
    default:
      return assertNever(status);
  }
}
