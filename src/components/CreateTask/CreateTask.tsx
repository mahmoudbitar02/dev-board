import { ChevronDownIcon, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { Field, FieldGroup } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import InputButton from "../InputButton/InputButton";
import { useUsernameContext } from "@/context/UserContext";
import MyButton from "../MyButton/MyButton";
import type { Task, TaskForm } from "@/types/Types";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { useBoardContext } from "@/context/BoardContext";
import { showToast } from "@/Utils/utils";
import { useParams } from "react-router-dom";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Calendar } from "../ui/calendar";
import { format } from "date-fns";
import { de } from "react-day-picker/locale";
import { createTask, updateTask } from "@/lib/api";

const initialTaskState: TaskForm = {
  title: "",
  description: "",
  userName: "niemand",
  status: "todo",
  deadline: "",
};

function CreateTask({ column, taskEdit, task }: { column?: { id: string; title: string }; taskEdit: boolean; task?: Task }) {
  const { id } = useParams();
  const { boards, setBoards } = useBoardContext();
  const { username } = useUsernameContext();
  const [taskData, setTaskData] = useState<TaskForm>(initialTaskState);
  const [open, setOpen] = useState(false);
  const currentBoard = boards.find((board) => board.id === id);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      if (taskEdit && task) {
        setTaskData(task);
      } else {
        setTaskData(initialTaskState);
      }
    }
  }, [taskEdit, task, open]);

  function handleChange(field: keyof typeof initialTaskState, value: string) {
    setTaskData((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSaveTask() {
    if (!currentBoard) return;

    if (!taskEdit) {
      if (!column) return;
      setLoading(true);

      try {
        const createdTask = await createTask({
          ...taskData,
          boardId: currentBoard.id,

          status: column.id.toLowerCase() as "todo" | "in-progress" | "done",
        });
        setBoards({ type: "ADD_TASK", payload: createdTask });
        setTaskData(initialTaskState);
        showToast("success", `Task "${createdTask.title}" wurde erfolgreich erstellt`);
        setOpen(false);
      } catch (error) {
        showToast("error", "task konnte nicht erstellt werden");
      } finally {
        setLoading(false);
      }
    } else {
      if (!task) return;
      setLoading(true);
      try {
        const updated = await updateTask(task.id, {
          title: taskData.title,
          description: taskData.description,
          userName: taskData.userName,
          deadline: taskData.deadline,
        });

        setBoards({ type: "UPDATE_TASK", payload: updated });
        showToast("success", `Task "${taskData.title}" wurde aktualisiert`);
        setOpen(false);
      } catch (error) {
        showToast("error", "Task konnte nicht geupdated, versuche später nochmal");
      }
      {
        setLoading(false);
      }
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger
          render={
            <button className=" ">
              {!taskEdit ? (
                <div className="hover:bg-primary-hover p-2 hover:cursor-pointer rounded-lg">
                  <Plus className="w-4 h-4" />
                </div>
              ) : (
                <span className="hover:underline hover:cursor-pointer font-medium">{task?.title}</span>
              )}
            </button>
          }
        ></DialogTrigger>
        <DialogContent className="w-full max-w-lg! px-6 py-10 ">
          <DialogHeader>
            <DialogTitle>Neue Task erstellen</DialogTitle>
            <DialogDescription>Fill out the details for your new task.</DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <Label htmlFor="title">Title</Label>
              <InputButton id="title" value={taskData.title} setValue={(value) => handleChange("title", value)} placeholder="Task title" />
            </Field>
            <Field>
              <Label htmlFor="beschreibung">Beschreibung</Label>
              <InputButton
                textarea
                id="beschreibung"
                value={taskData.description}
                setValue={(value) => handleChange("description", value)}
                placeholder="Was soll erledigt werden?"
                maxLength={150}
              />
            </Field>
            <Field>
              <Label htmlFor="userName">User</Label>

              <Select id="userName" onValueChange={(value) => handleChange("userName", String(value))} value={taskData.userName}>
                <SelectTrigger className="w-full py-5 mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="niemand">Niemand</SelectItem>
                    <SelectItem value={username}>{username}</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>

            <Field>
              <Label htmlFor="deadline">Deadline</Label>

              <Popover>
                <PopoverTrigger
                  render={
                    <Button
                      variant={"outline"}
                      data-empty={!taskData.deadline}
                      className="w-full justify-between text-left font-normal data-[empty=true]:text-muted-foreground py-5 mt-1"
                    >
                      {taskData.deadline ? format(taskData.deadline, "dd.MM.yyyy") : <span>Pick a date</span>}
                      <ChevronDownIcon data-icon="inline-end" />
                    </Button>
                  }
                />
                <PopoverContent className="w-auto p-0 " align="start">
                  <Calendar
                    mode="single"
                    selected={taskData.deadline ? new Date(taskData.deadline) : undefined}
                    onSelect={(value) => handleChange("deadline", value ? value.toISOString() : "")}
                    defaultMonth={taskData.deadline ? new Date(taskData.deadline) : undefined}
                    locale={de}
                  />
                </PopoverContent>
              </Popover>
            </Field>

            {/* <Field>
            <Label htmlFor="deadline">Deadline</Label>
            <InputButton
              type="date"
              id="deadline"
              value={taskData.deadline}
              setValue={(value) => handleChange("deadline", value)}
              placeholder="Wann soll es erledigt werden?"
            />
          </Field> */}
          </FieldGroup>

          <div className="flex justify-end gap-2">
            <DialogClose
              render={
                <Button
                  className=" text-black hover:cursor-pointer p-5"
                  value=""
                  onClick={() => {
                    setTaskData(initialTaskState);
                  }}
                  variant="outline"
                >
                  Abbrechen
                </Button>
              }
            />
            <MyButton
              onSave={handleSaveTask}
              value=""
              disabled={!taskData.title.trim() || !taskData.description.trim() || !taskData.deadline || loading}
              buttonText={taskEdit ? "Speichern" : "Erstellen"}
              variant="default"
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default CreateTask;
