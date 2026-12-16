import type { Boards } from "@/types/Types";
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
