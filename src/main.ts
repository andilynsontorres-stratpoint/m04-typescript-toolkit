// M04 — demo entrypoint.
// Runs the ported self-checks, then exercises the Task domain types and Result<T, E>.
// Both `tsx src/main.ts` and `node src/main.ts` (native type stripping) execute this
// same file, which is what the module's evidence compares.

import { runSelfChecks } from "./checks.ts";
import { describeTaskStatus, err, ok } from "./types.ts";
import type { CreateTaskInput, Result, Task, UpdateTaskInput } from "./types.ts";

function createTask(input: CreateTaskInput): Result<Task, string> {
  if (input.title.trim().length === 0) return err("title must not be empty");

  const now = new Date().toISOString();
  return ok({
    id: 1,
    title: input.title,
    description: input.description,
    status: input.status ?? "todo",
    dueDate: input.dueDate,
    priority: input.priority,
    userId: input.userId,
    createdAt: now,
    updatedAt: now,
  });
}

function applyUpdate(task: Task, patch: UpdateTaskInput): Task {
  return { ...task, ...patch, updatedAt: new Date().toISOString() };
}

await runSelfChecks();

console.log("\nTask domain demo");

const created = createTask({ title: "Port the M02 toolkit", userId: 7, priority: 2 });
if (!created.ok) throw new Error(`unexpected failure: ${created.error}`);

const task = created.value;
console.log(`created #${task.id} "${task.title}" — ${describeTaskStatus(task.status)}`);

const updated = applyUpdate(task, { status: "in_progress" });
console.log(`updated status: ${describeTaskStatus(updated.status)}`);

const rejected = createTask({ title: "   ", userId: 7 });
// `rejected.ok` is false, so `.error` is a `string` here — the union narrows, no cast.
console.log(`blank title -> ${rejected.ok ? "accepted (bug)" : rejected.error}`);
if (rejected.ok) process.exitCode = 1;
