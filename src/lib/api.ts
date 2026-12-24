import type { Boards, CreateTask, Task } from "@/types/Types";
import { supabase } from "./db";

export async function fetchBoards(): Promise<Boards[]> {
  const { data, error } = await supabase.from("board").select("*, tasks(*)").order("created_at", { ascending: true });
  if (error) {
    console.error("Error fetching boards:", error);
    throw error;
  }
  console.log("Fetched boards:", data);
  return data;
}

export async function createBoard(title: string): Promise<Boards> {
  const { data, error } = await supabase.from("board").insert({ title }).select("*,tasks(*)").single();
  if (error) {
    console.error("Error creating board:", error);
    throw error;
  }
  return data;
}

export async function deleteBoard(boardId: string): Promise<void> {
  const { error } = await supabase.from("board").delete().eq("id", boardId);

  if (error) {
    throw error;
  }
}

export async function updateBoardTitle(boardId: string, boardTitle: string): Promise<Boards> {
  const { data, error } = await supabase.from("board").update({ title: boardTitle }).eq("id", boardId).select("*,tasks(*)").single();
  if (error) {
    throw error;
  }
  return data;
}

export async function createTask(task: CreateTask): Promise<Task> {
  const { data, error } = await supabase.from("tasks").insert(task).select("*").single();
  if (error) {
    throw error;
  }
  return data;
}
