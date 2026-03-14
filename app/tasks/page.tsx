"use client";

import { useEffect, useMemo, useState } from "react";
import { DndContext, useDraggable, useDroppable, type DragEndEvent } from "@dnd-kit/core";
import toast from "react-hot-toast";
import { AppShell } from "@/components/layout/app-shell";
import { TaskCard } from "@/components/tasks/task-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { fetchJson } from "@/lib/api";
import { complianceTasks as mockTasks, regulations as mockRegulations } from "@/lib/mock-data";
import { subscribeToTasks, unsubscribeChannel } from "@/lib/realtime";
import type { ComplianceTask, ComplianceTaskStatus, Regulation, TasksResponse } from "@/lib/types";

type FilterMode = "all" | "mine" | "regulation";
type SortMode = "due" | "priority" | "created";

const currentUser = "Alice Chen";
const assignees = ["Alice Chen", "Bob Kumar", "Sarah Mills", "James Park"];

const columns: { key: ComplianceTaskStatus; label: string; headerClass: string }[] = [
  { key: "PENDING", label: "PENDING", headerClass: "bg-accent-blue/20 text-accent-blue" },
  { key: "IN_PROGRESS", label: "IN PROGRESS", headerClass: "bg-warning/20 text-warning" },
  { key: "DONE", label: "DONE", headerClass: "bg-accent-green/20 text-accent-green" },
  { key: "OVERDUE", label: "OVERDUE", headerClass: "bg-danger/20 text-danger" },
];

function DraggableTask({
  task,
  children,
}: {
  task: ComplianceTask;
  children: React.ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
  });

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={isDragging ? "opacity-60" : ""}
      {...listeners}
      {...attributes}
    >
      {children}
    </div>
  );
}

function DroppableColumn({
  id,
  children,
}: {
  id: ComplianceTaskStatus;
  children: React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div ref={setNodeRef} className={isOver ? "rounded-2xl bg-white/5 p-2" : ""}>
      {children}
    </div>
  );
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<ComplianceTask[]>(mockTasks);
  const [regulations, setRegulations] = useState<Regulation[]>(mockRegulations);
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const [filterRegulation, setFilterRegulation] = useState<string>("all");
  const [sortMode, setSortMode] = useState<SortMode>("due");
  const [listView, setListView] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalStatus, setModalStatus] = useState<ComplianceTaskStatus>("PENDING");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [taskRegulation, setTaskRegulation] = useState<string>("");
  const [taskAssignee, setTaskAssignee] = useState<string>(assignees[0]);
  const [taskDueDate, setTaskDueDate] = useState("");
  const [taskPriority, setTaskPriority] = useState<ComplianceTask["priority"]>("MEDIUM");
  const [taskError, setTaskError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const loadTasks = async () => {
    setIsLoading(true);
    try {
      const data = await fetchJson<TasksResponse>("/api/tasks");
      setTasks(data.tasks);
      setRegulations(data.regulations.length > 0 ? data.regulations : mockRegulations);
    } catch {
      setTasks(mockTasks);
      setRegulations(mockRegulations);
    } finally {
      setIsLoading(false);
    }
  };

  const statusCounts = useMemo(() => {
    return tasks.reduce<Record<ComplianceTaskStatus, number>>(
      (acc, task) => {
        acc[task.status] += 1;
        return acc;
      },
      { PENDING: 0, IN_PROGRESS: 0, DONE: 0, OVERDUE: 0 },
    );
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    let result = [...tasks];
    if (filterMode === "mine") {
      result = result.filter((task) => task.assignedTo === currentUser);
    }
    if (filterMode === "regulation" && filterRegulation !== "all") {
      result = result.filter((task) => task.regulationId === filterRegulation);
    }
    const byPriority = { HIGH: 0, MEDIUM: 1, LOW: 2 } as const;
    result.sort((a, b) => {
      if (sortMode === "due") {
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      if (sortMode === "priority") {
        return byPriority[a.priority] - byPriority[b.priority];
      }
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });
    return result;
  }, [tasks, filterMode, filterRegulation, sortMode]);

  const tasksByStatus = useMemo(() => {
    return columns.reduce<Record<ComplianceTaskStatus, ComplianceTask[]>>(
      (acc, column) => {
        acc[column.key] = filteredTasks.filter((task) => task.status === column.key);
        return acc;
      },
      { PENDING: [], IN_PROGRESS: [], DONE: [], OVERDUE: [] },
    );
  }, [filteredTasks]);

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    const nextStatus = over.id as ComplianceTaskStatus;

    const existingTask = tasks.find((task) => task.id === active.id);
    if (!existingTask || existingTask.status === nextStatus) {
      return;
    }

    setTasks((prev) =>
      prev.map((task) => (task.id === active.id ? { ...task, status: nextStatus } : task)),
    );

    try {
      await fetchJson(`/api/tasks/${String(active.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      toast.success("Task status updated.");
    } catch {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === active.id ? { ...task, status: existingTask.status } : task,
        ),
      );
      toast.error("Failed to update task status.");
    }
  };

  const openModal = (status: ComplianceTaskStatus) => {
    setModalStatus(status);
    setShowModal(true);
    setTaskError("");
  };

  const handleSubmit = async () => {
    if (!taskTitle.trim()) {
      setTaskError("Task title is required.");
      return;
    }
    if (!taskRegulation) {
      setTaskError("Select a regulation.");
      return;
    }
    if (!taskDueDate) {
      setTaskError("Due date is required.");
      return;
    }

    try {
      const task = await fetchJson<ComplianceTask>("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: taskTitle.trim(),
          description: taskDescription.trim(),
          assignedTo: taskAssignee,
          status: modalStatus,
          dueDate: taskDueDate,
          priority: taskPriority,
          regulationId: taskRegulation,
        }),
      });

      setTasks((prev) => [task, ...prev]);
      setShowModal(false);
      setTaskTitle("");
      setTaskDescription("");
      setTaskRegulation("");
      setTaskDueDate("");
      setTaskPriority("MEDIUM");
      toast.success("Task created.");
    } catch (error) {
      setTaskError(error instanceof Error ? error.message : "Failed to create task.");
    }
  };

  useEffect(() => {
    void loadTasks();
  }, []);

  useEffect(() => {
    const channel = subscribeToTasks((payload) => {
      const nextStatus = payload.new.status as ComplianceTaskStatus;
      setTasks((prev) =>
        prev.map((task) =>
          task.id === payload.new.id ? { ...task, status: nextStatus } : task,
        ),
      );
    });

    return () => {
      unsubscribeChannel(channel);
    };
  }, []);

  return (
    <AppShell
      title="Compliance Tasks"
      description="Move remediation work across teams with a transparent, prioritized task board."
    >
      <section className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/5 bg-[#111827] p-4 text-sm text-muted">
        <span>Total: {tasks.length}</span>
        <span>Pending: {statusCounts.PENDING}</span>
        <span>In Progress: {statusCounts.IN_PROGRESS}</span>
        <span>Done: {statusCounts.DONE}</span>
        <span>Overdue: {statusCounts.OVERDUE}</span>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/5 bg-[#111827] p-4">
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
          <select
            value={filterMode}
            onChange={(event) => setFilterMode(event.target.value as FilterMode)}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground"
          >
            <option value="all" className="text-black">All</option>
            <option value="mine" className="text-black">Assigned to me</option>
            <option value="regulation" className="text-black">By Regulation</option>
          </select>
          {filterMode === "regulation" ? (
            <select
              value={filterRegulation}
              onChange={(event) => setFilterRegulation(event.target.value)}
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground"
            >
              <option value="all" className="text-black">All regulations</option>
              {regulations.map((reg) => (
                <option key={reg.id} value={reg.id} className="text-black">{reg.title}</option>
              ))}
            </select>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
          <select
            value={sortMode}
            onChange={(event) => setSortMode(event.target.value as SortMode)}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground"
          >
            <option value="due" className="text-black">Sort by Due Date</option>
            <option value="priority" className="text-black">Sort by Priority</option>
            <option value="created" className="text-black">Sort by Created Date</option>
          </select>
          <Button variant="secondary" onClick={() => setListView((prev) => !prev)}>
            {listView ? "Kanban View" : "List View"}
          </Button>
        </div>
      </section>

      {listView ? (
        <Card className="border-white/5 bg-[#111827]">
          <CardContent className="overflow-x-auto py-4">
            <table className="w-full text-sm">
              <thead className="text-muted">
                <tr className="border-b border-white/5 text-left">
                  <th className="pb-3 font-medium">Task</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Priority</th>
                  <th className="pb-3 font-medium">Assignee</th>
                  <th className="pb-3 font-medium">Due Date</th>
                </tr>
              </thead>
              <tbody>
                {isLoading
                  ? Array.from({ length: 5 }).map((_, index) => (
                      <tr key={`task-skeleton-${index}`} className="border-b border-white/5">
                        <td className="py-3" colSpan={5}>
                          <Skeleton className="h-8 w-full" />
                        </td>
                      </tr>
                    ))
                  : filteredTasks.map((task) => {
                      const regulation = regulations.find((reg) => reg.id === task.regulationId);
                      return (
                        <tr key={task.id} className="border-b border-white/5 last:border-none">
                          <td className="py-3">
                            <p className="text-foreground">{task.title}</p>
                            <p className="text-xs text-muted">{regulation?.title}</p>
                          </td>
                          <td className="py-3 text-muted">{task.status}</td>
                          <td className="py-3 text-muted">{task.priority}</td>
                          <td className="py-3 text-muted">{task.assignedTo}</td>
                          <td className="py-3 text-muted">{task.dueDate}</td>
                        </tr>
                      );
                    })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      ) : (
        <DndContext onDragEnd={(event) => void handleDragEnd(event)}>
          <section className="grid gap-6 lg:grid-cols-4">
            {columns.map((column) => (
              <DroppableColumn key={column.key} id={column.key}>
                <div className="flex items-center justify-between rounded-2xl border border-white/5 bg-[#111827] px-4 py-3">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${column.headerClass}`}>
                    {column.label}
                  </span>
                  <Button variant="ghost" onClick={() => openModal(column.key)}>+</Button>
                </div>
                <div className="mt-4 space-y-4">
                  {isLoading
                    ? Array.from({ length: 3 }).map((_, index) => (
                        <Skeleton key={`kanban-skeleton-${column.key}-${index}`} className="h-28" />
                      ))
                    : tasksByStatus[column.key].map((task) => {
                        const regulation = regulations.find((reg) => reg.id === task.regulationId);
                        return (
                          <DraggableTask key={task.id} task={task}>
                            <TaskCard task={task} regulation={regulation} />
                          </DraggableTask>
                        );
                      })}
                </div>
              </DroppableColumn>
            ))}
          </section>
        </DndContext>
      )}

      {showModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-xl rounded-2xl border border-white/5 bg-[#111827] p-6">
            <h3 className="text-2xl font-semibold text-foreground">Create Task</h3>
            <p className="mt-1 text-sm text-muted">Status: {modalStatus}</p>
            <div className="mt-4 space-y-3">
              <Input placeholder="Task title" value={taskTitle} onChange={(event) => setTaskTitle(event.target.value)} />
              <Textarea placeholder="Description" value={taskDescription} onChange={(event) => setTaskDescription(event.target.value)} />
              <select
                value={taskRegulation}
                onChange={(event) => setTaskRegulation(event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground"
              >
                <option value="" className="text-black">Link to regulation</option>
                {regulations.map((regulation) => (
                  <option key={regulation.id} value={regulation.id} className="text-black">{regulation.title}</option>
                ))}
              </select>
              <select
                value={taskAssignee}
                onChange={(event) => setTaskAssignee(event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground"
              >
                {assignees.map((assignee) => (
                  <option key={assignee} value={assignee} className="text-black">{assignee}</option>
                ))}
              </select>
              <Input type="date" value={taskDueDate} onChange={(event) => setTaskDueDate(event.target.value)} />
              <select
                value={taskPriority}
                onChange={(event) => setTaskPriority(event.target.value as ComplianceTask["priority"])}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground"
              >
                <option value="HIGH" className="text-black">HIGH</option>
                <option value="MEDIUM" className="text-black">MEDIUM</option>
                <option value="LOW" className="text-black">LOW</option>
              </select>
              {taskError ? <p className="text-sm text-danger">{taskError}</p> : null}
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button>
              <Button onClick={() => void handleSubmit()}>Create Task</Button>
            </div>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}
