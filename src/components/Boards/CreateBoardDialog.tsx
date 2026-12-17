import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

import MyButton from "@/components/MyButton/MyButton";
import { useBoardContext } from "@/context/BoardContext";

import { Plus } from "lucide-react";
import InputButton from "@/components/InputButton/InputButton";
import { useState } from "react";

import { showToast } from "@/Utils/utils";
import { createBoard } from "@/lib/api";

function CreateBoardDialog() {
  const { boards, setBoards } = useBoardContext();
  const [boardName, setBoardName] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) {
      setBoardName("");
    }
  };

  async function handleCreateBoard() {
    const trimmedBoardName = boardName.trim();
    if (!trimmedBoardName) return;
    setLoading(true);

    try {
      const boardExists = boards.some((board) => board.title.toLocaleLowerCase() === trimmedBoardName.toLocaleLowerCase());

      if (boardExists) {
        showToast("error", "Ein Board mit diesem Namen existiert bereits");
        setOpen(false);

        return;
      } else {
        const newBoard = await createBoard(trimmedBoardName);
        showToast("success", `Board "${newBoard.title}" wurde erfolgreich erstellt`);
        setBoards({ type: "ADD_BOARD", payload: newBoard });
        handleOpenChange(false);
      }
    } catch (error) {
      showToast("error", "Fehler beim Erstellen des Boards");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      {loading && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/30">
          <p className="rounded-lg bg-white px-8 py-4 text-3xl">Board wird erstellt.</p>
        </div>
      )}
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogTrigger
          render={
            <Button className="text-black px-3 py-5 cursor-pointer">
              <Plus className="w-4 h-4" />
              Neues Board
            </Button>
          }
        />

        <DialogContent className="w-full max-w-lg!">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">Neues Board erstellen</DialogTitle>
            <DialogDescription>Gib dem Board einen Namen. Es werden automatisch drei Spalten angelegt (To Do, In Progress, Done).</DialogDescription>
          </DialogHeader>
          <InputButton id="boardName" value={boardName} setValue={setBoardName} placeholder="Board Name" />

          <div className="flex justify-end gap-2">
            <DialogClose
              render={
                <Button className="mt-4 text-black hover:cursor-pointer p-5" variant="outline">
                  Abbrechen
                </Button>
              }
            />

            <div className="mt-4">
              <MyButton
                onSave={handleCreateBoard}
                value={boardName}
                buttonText="Erstellen"
                variant="default"
                disabled={!boardName.trim() || loading}
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default CreateBoardDialog;
