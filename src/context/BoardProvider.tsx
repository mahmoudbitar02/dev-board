import { useEffect, useReducer, useState } from "react";
import { boardContext } from "./BoardContext";
import { boardReducer } from "@/hooks/BoardReducer";
import { fetchBoards } from "@/lib/api";
import { showToast } from "@/Utils/utils";
import { Button } from "@/components/ui/button";

export function BoardProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [boards, setBoards] = useReducer(boardReducer, []);

  async function fetchBoardsFromDB() {
    setLoading(true);
    setError(null);

    try {
      const response = await fetchBoards();
      setBoards({ type: "SET_BOARDS", payload: response });
    } catch (error) {
      showToast("error", "Fehler beim Laden der Boards");
      setError(`Fehler beim Laden der Boards. Bitte versuchen Sie es später erneut. `);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchBoardsFromDB();
  }, []);

  if (loading) {
    return <div className="text-center mt-15 text-3xl">Loading...</div>;
  }

  if (error) {
    return (
      <div className="text-red-500 text-center mt-15 text-3xl">
        <div>{error}</div>
        <Button className="mt-5 hover:cursor-pointer" variant="outline" onClick={fetchBoardsFromDB}>
          Erneut versuchen
        </Button>
      </div>
    );
  }

  return <boardContext.Provider value={{ boards, setBoards }}>{children}</boardContext.Provider>;
}
