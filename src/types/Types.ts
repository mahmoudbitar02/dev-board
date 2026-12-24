import type { Database } from "./database.types";

export type TaskStatus = "todo" | "in-progress" | "done";

// export type Task = {
//   id: string;
//   title: string;
//   description: string;
//   userName: string;
//   status: TaskStatus;
//   deadline: string;
// };

export type Task = Database["public"]["Tables"]["tasks"]["Row"];
export type CreateTaskType = Database["public"]["Tables"]["tasks"]["Insert"];
export type TaskForm = Omit<CreateTaskType, "boardId">;
export type UpdateTask = Database["public"]["Tables"]["tasks"]["Update"];

export type Boards = Database["public"]["Tables"]["board"]["Row"] & { tasks: Task[] };
export type UpdateBoard = Database["public"]["Tables"]["board"]["Update"] & { tasks: Task[] };

// export type Boards = {
//   id: string;
//   title: string;
//   tasks: Task[];
// };

export type BoardAction =
  | { type: "SET_BOARDS"; payload: Boards[] }
  | { type: "ADD_BOARD"; payload: Boards }
  | { type: "REMOVE_BOARD"; payload: string }
  | { type: "UPDATE_BOARD"; payload: Boards | undefined }
  | { type: "REMOVE_TASK"; payload: string }
  | { type: "ADD_TASK"; payload: Task }
  | { type: "UPDATE_TASK"; payload: Task };

export type Columns = { id: string; title: string };
