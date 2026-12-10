import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Paperclip, Plus, Search, Send } from "lucide-react";
import toast from "react-hot-toast";
import Shell from "../../components/layout/Shell";
import Dialog from "../../components/ui/Dialog";
import { AsyncContent, Empty } from "../../components/ui/States";
import { useApi } from "../../hooks/useApi";
import api, { apiErrorMessage, listFrom } from "../../services/api";
import { getUser } from "../../services/session";
import { fullName, initials } from "../../utils/format";
import { ROLES, T } from "../../constants/theme";

const ROLE_LABEL = { administrateur: "Administration", educateur: "Éducateur", parent: "Parent" };
const MAX_FILE_MB = 50;

function shortDate(value) {
  if (!value) return "";
  const date = new Date(value.replace(" ", "T"));
  const days = Math.floor((Date.now() - date) / 86_400_000);
  if (days < 1 && date.getDate() === new Date().getDate()) {
    return date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  }
  if (days < 7) return date.toLocaleDateString("fr-FR", { weekday: "short" });
  return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" });
}

function Avatar({ person, color }) {
  return (
    <span aria-hidden="true" style={{ width: 38, height: 38, borderRadius: "50%", background: `${color}22`, color,
      display: "grid", placeItems: "center", fontWeight: 800, fontSize: 12, flexShrink: 0 }}>
      {initials(person)}
    </span>
  );
}

function Attachment({ message, mine }) {
  if (!message.fichier_url) return null;
  if (message.fichier_type === "image") {
    return <img src={message.fichier_url} alt={message.fichier_nom ?? "Image jointe"} style={{ maxWidth: 240, borderRadius: 10, marginTop: 6, display: "block" }} />;
  }
  return (
    <a href={message.fichier_url} target="_blank" rel="noreferrer"
      style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 6, fontSize: 12, fontWeight: 700, color: mine ? "#fff" : T.tealDark }}>
      <Paperclip size={12} aria-hidden="true" /> {message.fichier_nom ?? "Pièce jointe"}
    </a>
  );
}

function Thread({ contact, me, accent, onSent }) {
  const thread = useApi(`/messages/conversation/${contact.id}`, { select: listFrom, initial: [] });
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);
  const fileRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [thread.data.length]);

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim() && !file) return;
    if (file && file.size > MAX_FILE_MB * 1024 * 1024) return toast.error(`Fichier trop lourd (${MAX_FILE_MB} Mo maximum).`);

    const body = new FormData();
    body.append("destinataire_id", contact.id);
    if (text.trim()) body.append("corps", text.trim());
    if (file) body.append("fichier", file);

    setSending(true);
    try {
      const { data } = await api.post("/messages", body);
      thread.setData((list) => [...list, data.data]);
      setText("");
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
      onSent(contact, data.data);
    } catch (err) {
      toast.error(apiErrorMessage(err, "Le message n'a pas été envoyé."));
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 10 }} aria-live="polite">
        <AsyncContent loading={thread.loading} error={thread.error} onRetry={thread.reload}
          isEmpty={!thread.data.length} empty={`Écrivez votre premier message à ${contact.prenom}.`}>
          {thread.data.map((m) => {
            const mine = m.expediteur_id === me.id;
            return (
              <div key={m.id} style={{ alignSelf: mine ? "flex-end" : "flex-start", maxWidth: "78%" }}>
                <div style={{ background: mine ? accent : T.bg, color: mine ? "#fff" : T.text1, padding: "9px 13px",
                  borderRadius: mine ? "14px 14px 4px 14px" : "14px 14px 14px 4px", fontSize: 14, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                  {m.sujet && <strong style={{ display: "block", fontSize: 12, marginBottom: 2 }}>{m.sujet}</strong>}
                  {m.corps}
                  <Attachment message={m} mine={mine} />
                </div>
                <div style={{ fontSize: 11, color: T.text3, marginTop: 3, textAlign: mine ? "right" : "left" }}>
                  {shortDate(m.envoye_le)}{mine && m.lu ? ", lu" : ""}
                </div>
              </div>
            );
          })}
          <div ref={endRef} />
        </AsyncContent>
      </div>

      <form onSubmit={send} style={{ borderTop: `1px solid ${T.border}`, padding: 12, display: "flex", gap: 8, alignItems: "flex-end" }}>
        <label style={{ cursor: "pointer", padding: 9, color: file ? accent : T.text2, display: "flex" }} title="Joindre un fichier">
          <Paperclip size={18} aria-hidden="true" />
          <span className="visually-hidden">Joindre un fichier</span>
          <input ref={fileRef} type="file" hidden onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </label>
        <div style={{ flex: 1 }}>
          {file && <div style={{ fontSize: 12, color: T.text2, marginBottom: 4 }}>{file.name}</div>}
          <label htmlFor="msg-text" className="visually-hidden">Message</label>
          <textarea id="msg-text" rows={1} value={text} onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) send(e); }}
            placeholder="Votre message (Entrée pour envoyer, Maj+Entrée pour aller à la ligne)"
            style={{ width: "100%", padding: "10px 12px", borderRadius: 12, border: `1.5px solid ${T.border}`, fontSize: 14, resize: "none" }} />
        </div>
        <button type="submit" disabled={sending || (!text.trim() && !file)} aria-label="Envoyer"
          style={{ padding: 10, borderRadius: 12, border: "none", background: accent, color: "#fff", cursor: "pointer",
            display: "flex", opacity: sending || (!text.trim() && !file) ? 0.5 : 1 }}>
          <Send size={18} aria-hidden="true" />
        </button>
      </form>
    </>
  );
}

export default function Messagerie({ role = "edu" }) {
  const me = getUser() ?? {};
  const accent = ROLES[role].color;
  const conversations = useApi("/messages", { initial: [] });
  const contacts = useApi("/messages/contacts", { initial: [] });
  const [active, setActive] = useState(null);
  const [search, setSearch] = useState("");
  const [picking, setPicking] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return conversations.data.filter((c) => !q || fullName(c.contact).toLowerCase().includes(q));
  }, [conversations.data, search]);

  const open = (contact) => {
    setActive(contact);
    setPicking(false);
    // Ouvrir la conversation marque les messages comme lus côté serveur.
    conversations.setData((list) => list.map((c) => (c.contact.id === contact.id ? { ...c, non_lus: 0 } : c)));
  };

  const onSent = (contact, message) => {
    conversations.setData((list) => [
      { contact, dernier_message: message, non_lus: 0 },
      ...list.filter((c) => c.contact.id !== contact.id),
    ]);
  };

  return (
    <Shell role={role} title="Messagerie">
      <div className={`msg-layout${active ? " has-active" : ""}`}>
        <aside className="msg-list" aria-label="Conversations">
          <div style={{ padding: 12, borderBottom: `1px solid ${T.border}`, display: "flex", gap: 8 }}>
            <div style={{ position: "relative", flex: 1 }}>
              <Search size={14} aria-hidden="true" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: T.text3 }} />
              <input type="search" aria-label="Rechercher une conversation" value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher…" style={{ width: "100%", padding: "8px 10px 8px 30px", borderRadius: 10, border: `1.5px solid ${T.border}`, fontSize: 13 }} />
            </div>
            <button type="button" onClick={() => setPicking(true)} aria-label="Nouvelle conversation" title="Nouvelle conversation"
              style={{ padding: 8, borderRadius: 10, border: "none", background: accent, color: "#fff", cursor: "pointer", display: "flex" }}>
              <Plus size={18} aria-hidden="true" />
            </button>
          </div>
          <div style={{ overflowY: "auto", flex: 1 }}>
            <AsyncContent loading={conversations.loading} error={conversations.error} onRetry={conversations.reload}
              isEmpty={!filtered.length} empty="Aucune conversation. Démarrez-en une avec le bouton +.">
              <ul style={{ listStyle: "none" }}>
                {filtered.map(({ contact, dernier_message: last, non_lus: unread }) => (
                  <li key={contact.id}>
                    <button type="button" onClick={() => open(contact)} aria-current={active?.id === contact.id}
                      style={{ width: "100%", display: "flex", gap: 10, padding: "12px 14px", border: "none", textAlign: "left", cursor: "pointer",
                        borderBottom: `1px solid ${T.border}`, background: active?.id === contact.id ? `${accent}14` : "transparent" }}>
                      <Avatar person={contact} color={accent} />
                      <span style={{ flex: 1, minWidth: 0 }}>
                        <span style={{ display: "flex", justifyContent: "space-between", gap: 6 }}>
                          <strong style={{ fontSize: 13 }}>{fullName(contact)}</strong>
                          <span style={{ fontSize: 11, color: T.text3, flexShrink: 0 }}>{shortDate(last?.envoye_le)}</span>
                        </span>
                        <span style={{ display: "flex", justifyContent: "space-between", gap: 6, marginTop: 2 }}>
                          <span style={{ fontSize: 12, color: T.text2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                            fontWeight: unread ? 700 : 400 }}>
                            {last?.expediteur_id === me.id ? "Vous : " : ""}{last?.corps || last?.fichier_nom || ""}
                          </span>
                          {unread > 0 && (
                            <span style={{ background: accent, color: "#fff", borderRadius: 10, fontSize: 11, fontWeight: 800, padding: "0 7px" }}
                              aria-label={`${unread} non lu${unread > 1 ? "s" : ""}`}>
                              {unread}
                            </span>
                          )}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </AsyncContent>
          </div>
        </aside>

        <section className="msg-thread" aria-label={active ? `Conversation avec ${fullName(active)}` : "Conversation"}>
          {active ? (
            <>
              <header style={{ padding: "12px 16px", borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", gap: 10 }}>
                <button type="button" className="msg-back" onClick={() => setActive(null)} aria-label="Retour aux conversations"
                  style={{ border: "none", background: "none", cursor: "pointer", color: T.text2 }}>
                  <ArrowLeft size={18} />
                </button>
                <Avatar person={active} color={accent} />
                <div>
                  <h2 style={{ fontSize: 14, fontWeight: 800 }}>{fullName(active)}</h2>
                  <p style={{ fontSize: 12, color: T.text2 }}>{ROLE_LABEL[active.role] ?? ""}</p>
                </div>
              </header>
              <Thread key={active.id} contact={active} me={me} accent={accent} onSent={onSent} />
            </>
          ) : (
            <Empty>Choisissez une conversation pour l'afficher.</Empty>
          )}
        </section>
      </div>

      <Dialog open={picking} title="Nouvelle conversation" onClose={() => setPicking(false)}>
        <AsyncContent loading={contacts.loading} error={contacts.error} onRetry={contacts.reload}
          isEmpty={!contacts.data.length} empty="Aucun contact disponible pour votre profil.">
          <ul style={{ listStyle: "none", maxHeight: 360, overflowY: "auto" }}>
            {contacts.data.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => open(c)}
                  style={{ width: "100%", display: "flex", gap: 10, alignItems: "center", padding: "10px 4px", border: "none",
                    borderBottom: `1px solid ${T.border}`, background: "none", cursor: "pointer", textAlign: "left" }}>
                  <Avatar person={c} color={accent} />
                  <span>
                    <strong style={{ display: "block", fontSize: 14 }}>{fullName(c)}</strong>
                    <span style={{ fontSize: 12, color: T.text2 }}>{ROLE_LABEL[c.role]}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </AsyncContent>
      </Dialog>
    </Shell>
  );
}
