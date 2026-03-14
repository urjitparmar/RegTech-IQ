import type { RealtimeChannel } from "@supabase/supabase-js";
import toast from "react-hot-toast";
import { createSupabaseBrowserClient, hasSupabaseBrowserEnv } from "@/lib/supabase";

type RegulationInsertPayload = {
  new: {
    id: string;
    title: string;
  };
};

type AlertInsertPayload = {
  new: {
    id: string;
    title: string;
    severity: string;
  };
};

type TaskUpdatePayload = {
  new: {
    id: string;
    status: string;
  };
};

type AttestationInsertPayload = {
  new: {
    id: string;
    task_id: string;
  };
};

function getClient() {
  if (!hasSupabaseBrowserEnv()) {
    return null;
  }
  return createSupabaseBrowserClient();
}

export function subscribeToRegulations(onInsert: (payload: RegulationInsertPayload) => void) {
  const supabase = getClient();
  if (!supabase) return null;
  return supabase
    .channel("regulations")
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "regulations" },
      (payload) => {
        onInsert(payload as unknown as RegulationInsertPayload);
        toast.success("New regulation ingested.");
      },
    )
    .subscribe();
}

export function subscribeToAlerts(onInsert: (payload: AlertInsertPayload) => void) {
  const supabase = getClient();
  if (!supabase) return null;
  return supabase
    .channel("alerts")
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "alerts" },
      (payload) => {
        onInsert(payload as unknown as AlertInsertPayload);
        toast.success("New alert received.");
      },
    )
    .subscribe();
}

export function subscribeToTasks(onUpdate: (payload: TaskUpdatePayload) => void) {
  const supabase = getClient();
  if (!supabase) return null;
  return supabase
    .channel("tasks")
    .on(
      "postgres_changes",
      { event: "UPDATE", schema: "public", table: "compliance_tasks" },
      (payload) => {
        onUpdate(payload as unknown as TaskUpdatePayload);
      },
    )
    .subscribe();
}

export function subscribeToAttestations(onInsert: (payload: AttestationInsertPayload) => void) {
  const supabase = getClient();
  if (!supabase) return null;
  return supabase
    .channel("attestations")
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "attestations" },
      (payload) => {
        onInsert(payload as unknown as AttestationInsertPayload);
        toast.success("New attestation submitted.");
      },
    )
    .subscribe();
}

export function unsubscribeChannel(channel: RealtimeChannel | null | undefined) {
  if (!channel) return;
  const supabase = getClient();
  if (!supabase) return;
  void supabase.removeChannel(channel);
}

