import type { Boards, Columns, Task } from "@/types/Types";
import CreateTask from "../CreateTask/CreateTask";
import Draggable from "../Draggable/Draggable";
import { DragDropProvider } from "@dnd-kit/react";
import Droppable from "../Droppable/Droppable";
import { useBoardContext } from "@/context/BoardContext";
import { useState } from "react";
import { updateTask } from "@/lib/api";
import { showToast } from "@/Utils/utils";

const COLUMNS: Columns[] = [
  { id: "todo", title: "Todo" },
  { id: "in-progress", title: "in Progress" },
  { id: "done", title: "Done" },
];

type TasksProps = {
  currentBoard: Boards;
};

function Tasks({ currentBoard }: TasksProps) {
  const { setBoards } = useBoardContext();
  const [isDragging, setIsDragging] = useState(false);
  return (
    <div className="flex flex-wrap gap-4 justify-center items-stretch">
      <DragDropProvider
        onDragStart={() => {
          setIsDragging(true);
        }}
        onDragEnd={async (event) => {
          setIsDragging(false);
          if (event.canceled || !event.operation.target) return;
          const { source, target } = event.operation;

          const taskId = String(source?.id);
          const newStatus = target.id as Task["status"];
          const currentTask = currentBoard.tasks.find((task) => task.id === taskId);

          if (!currentTask || currentTask.status === newStatus) return;

          setBoards({
            type: "UPDATE_TASK",
            payload: { ...currentTask, status: newStatus },
          });

          try {
            const updatedStatus = await updateTask(taskId, {
              status: newStatus,
            });
            setBoards({
              type: "UPDATE_TASK",
              payload: updatedStatus,
            });
          } catch (error) {
            setBoards({
              type: "UPDATE_TASK",
              payload: currentTask,
            });
            showToast("error", "Task konnte nicht verschoben werden");
          }
        }}
      >
        {COLUMNS.map((column) => {
          const tasks = currentBoard?.tasks.filter((task) => task.status === column.id);

          return (
            <Droppable id={column.id} key={column.id} isGlobalDragging={isDragging}>
              <div className="  border-black border-b w-full flex justify-between items-center py-3 px-4">
                <div className="flex gap-2 items-center">
                  <h5 className="font-semibold text-sm">{column.title}</h5>
                  <span className="text-muted-foreground text-sm">{tasks?.length}</span>
                </div>
                <CreateTask taskEdit={false} column={column} />
              </div>

              <div className="text-muted-foreground text-xs w-full">
                {tasks?.length === 0 ? (
                  <div className="text-muted-foreground text-xs text-center py-4">Keine Tasks vorhanden</div>
                ) : (
                  tasks?.map((task) => <Draggable task={task} key={task.id} />)
                )}
              </div>
            </Droppable>
          );
        })}
      </DragDropProvider>
    </div>
  );
}

export default Tasks;
