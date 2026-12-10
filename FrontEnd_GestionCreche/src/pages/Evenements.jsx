import { Calendar } from "lucide-react";
import Shell from "../components/layout/Shell";
import { AsyncContent } from "../components/ui/States";
import { useApi } from "../hooks/useApi";
import { T } from "../constants/theme";
import { capitalize } from "../utils/format";

const dateFormat = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" });
const timeFormat = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" });

export default function Evenements({ role }) {
  const { data: evenements, loading, error, reload } = useApi("/evenements", { initial: [] });

  return (
    <Shell role={role} title="Événements">
      <AsyncContent loading={loading} error={error} onRetry={reload}
        isEmpty={!evenements.length} empty="Aucun événement à venir.">
        <ul style={{ listStyle: "none", display: "grid", gap: 12, maxWidth: 720 }}>
          {evenements.map((ev) => {
            const debut = new Date(ev.date_debut);
            const fin = new Date(ev.date_fin);
            return (
              <li key={ev.id} style={{ display: "flex", gap: 14, background: T.surface, border: `1px solid ${T.border}`,
                borderRadius:8, padding: "14px 16px" }}>
                <div style={{ width: 40, height: 40, borderRadius:6, background: T.encreLight, color: T.encre,
                  display: "grid", placeItems: "center", flexShrink: 0 }}>
                  <Calendar size={18} aria-hidden="true" />
                </div>
                <div>
                  <h2 style={{ fontSize: 15, fontWeight: 800, fontFamily:"var(--font-ui)" }}>{ev.titre}</h2>
                  <p style={{ fontSize: 13, color: T.text2 }}>
                    {capitalize(dateFormat.format(debut))}, {timeFormat.format(debut)}–{timeFormat.format(fin)}
                  </p>
                  {ev.description && <p style={{ fontSize: 13, marginTop: 6 }}>{ev.description}</p>}
                  {ev.places_max && <p style={{ fontSize: 12, color: T.text2, marginTop: 4 }}>{ev.places_max} places</p>}
                </div>
              </li>
            );
          })}
        </ul>
      </AsyncContent>
    </Shell>
  );
}
