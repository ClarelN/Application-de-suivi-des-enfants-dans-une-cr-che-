import { useCallback } from "react";
import toast from "react-hot-toast";
import api, { apiErrorMessage, listFrom } from "../services/api";
import { useApi } from "./useApi";

/**
 * Liste CRUD adossée à une ressource REST (`/groupes`, `/tarifs`…).
 * L'état local n'est mis à jour qu'à partir des réponses du serveur :
 * en cas d'échec, l'écran reste fidèle à la base et l'erreur est affichée.
 */
export function useResource(path, { query = "" } = {}) {
  const { data: items, setData: setItems, loading, error, reload } =
    useApi(`${path}${query}`, { select: listFrom, initial: [] });

  const save = useCallback(async (id, payload, successMessage) => {
    try {
      const { data } = id
        ? await api.put(`${path}/${id}`, payload)
        : await api.post(path, payload);
      setItems((list) => (id ? list.map((item) => (item.id === id ? data.data : item)) : [...list, data.data]));
      if (successMessage) toast.success(successMessage);
      return data.data;
    } catch (err) {
      toast.error(apiErrorMessage(err, "Enregistrement impossible."));
      return null;
    }
  }, [path, setItems]);

  const remove = useCallback(async (id, successMessage) => {
    try {
      await api.delete(`${path}/${id}`);
      setItems((list) => list.filter((item) => item.id !== id));
      if (successMessage) toast.success(successMessage);
      return true;
    } catch (err) {
      toast.error(apiErrorMessage(err, "Suppression impossible."));
      return false;
    }
  }, [path, setItems]);

  return { items, loading, error, reload, save, remove };
}
