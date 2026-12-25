import { useEffect, useReducer, useState } from "react";
import { boardContext } from "./BoardContext";
import { boardReducer } from "@/hooks/BoardReducer";
import { fetchBoards } from "@/lib/api";
import { showToast } from "@/Utils/utils";
import Loading from "@/components/Loading/Loading";
import ErrorMessage from "@/components/ErrorMessage/ErrorMessage";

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
    return <Loading />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={fetchBoardsFromDB} />;
  }

  return <boardContext.Provider value={{ boards, setBoards }}>{children}</boardContext.Provider>;
}
