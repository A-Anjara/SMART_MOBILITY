import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { API_URL } from "../config/api";

export default function AccueilChatbot({ placement = "fixed" }) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      sender: "bot",
      text: "Bonjour ! Je suis Kodiaragna, votre assistant Smart Mobility. Comment puis-je vous aider ?",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, isOpen]);

  async function handleSend(e) {
    e.preventDefault();
    const clean = input.trim();
    if (!clean || loading) return;

    const userMsg = { id: Date.now(), sender: "user", text: clean };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/chat/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: clean }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Erreur serveur");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: "bot",
          text: data.message || "",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: "bot",
          text: "Impossible de joindre le serveur pour le moment.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  // Lanceur visible : l'utilisateur comprend immédiatement qu'il peut discuter.
  if (!isOpen) {
    return (
      <aside
        aria-label="Assistant Kodiaragna"
        className={
          placement === "inline"
            ? "flex items-center justify-center"
            : "pointer-events-none fixed bottom-5 right-5 z-30 flex flex-col items-end gap-2 sm:bottom-7 sm:right-7"
        }
      >
        <div className="pointer-events-auto hidden max-w-56 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs leading-relaxed text-slate-600 shadow-xl sm:block">
          Besoin d'aide ?<br />
          <strong className="text-slate-800">Parlez à Kodiaragna</strong>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Ouvrir l’assistant Kodiaragna"
          className="pointer-events-auto flex min-h-14 items-center gap-3 rounded-full border border-[#334155] bg-[#334155] px-5 text-sm font-extrabold text-white shadow-2xl shadow-slate-900/30 transition hover:-translate-y-0.5 hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-teal-700"
        >
          <span className="relative flex size-9 items-center justify-center rounded-full bg-[#FDE047] text-xs font-black text-[#334155]">
            501
            <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-[#334155] bg-emerald-500" />
          </span>
          <span>Discuter avec Kodiaragna</span>
        </button>
      </aside>
    );
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center p-4">
      <div className="pointer-events-auto flex w-full max-w-md flex-col overflow-hidden rounded-2xl border-2 border-[#334155] bg-[#FFFDF9]/95 text-[#334155] shadow-2xl backdrop-blur-md">
        {/* En-tête */}
        <div className="flex items-center justify-between bg-[#334155] px-2 py-1 text-[#FFFDF9]">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-[#FDE047] text-xs font-black text-[#334155]">
              501
            </span>
            <div>
              <h2 className="text-sm font-extrabold leading-tight">
                Kodiaragna
              </h2>
              <p className="text-[11px] text-slate-300">SMART MOBILITY 501</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Réduire l'assistant"
            className="rounded-lg px-2 py-1 text-xs font-bold text-slate-200 hover:bg-slate-700"
          >
            —
          </button>
        </div>

        {/* Zone d'affichage des messages */}
        <div className="flex h-64 flex-col gap-2.5 overflow-y-auto p-3.5 text-sm">
                    {messages.map((m) => (
            <div
              key={m.id}
              className={`max-w-[85%] rounded-2xl px-3.5 py-2 leading-relaxed ${
                m.sender === "user"
                  ? "self-end whitespace-pre-line bg-[#FDE047] font-semibold text-[#334155]"
                  : "self-start border border-slate-200 bg-white text-[#334155] shadow-sm"
              }`}
            >
              {m.sender === "user" ? (
                m.text
              ) : (
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    p: ({ children }) => <p className="mb-1.5 last:mb-0">{children}</p>,
                    ul: ({ children }) => <ul className="mb-1.5 list-disc pl-4 space-y-0.5 last:mb-0">{children}</ul>,
                    ol: ({ children }) => <ol className="mb-1.5 list-decimal pl-4 space-y-0.5 last:mb-0">{children}</ol>,
                    li: ({ children }) => <li>{children}</li>,
                    strong: ({ children }) => <strong className="font-extrabold text-[#0F172A]">{children}</strong>,
                    h1: ({ children }) => <h3 className="mb-1 text-sm font-extrabold">{children}</h3>,
                    h2: ({ children }) => <h3 className="mb-1 text-sm font-extrabold">{children}</h3>,
                    h3: ({ children }) => <h3 className="mb-1 text-sm font-extrabold">{children}</h3>,
                    code: ({ children }) => (
                      <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-xs text-slate-800">
                        {children}
                      </code>
                    ),
                    table: ({ children }) => (
                      <div className="my-1.5 overflow-x-auto">
                        <table className="min-w-full border-collapse border border-slate-300 text-xs">
                          {children}
                        </table>
                      </div>
                    ),
                    th: ({ children }) => (
                      <th className="border border-slate-300 bg-slate-100 px-2 py-1 text-left font-bold">
                        {children}
                      </th>
                    ),
                    td: ({ children }) => (
                      <td className="border border-slate-300 px-2 py-1">{children}</td>
                    ),
                  }}
                >
                  {m.text}
                </ReactMarkdown>
              )}
            </div>
          ))}
          {loading && (
            <div className="self-start rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-xs italic text-slate-400 shadow-sm">
              Kodiaragna réfléchit...
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Champ de saisie et bouton d'envoi */}
        <form
          onSubmit={handleSend}
          className="flex items-center gap-2 border-t border-slate-200 bg-white p-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            placeholder="Écrivez votre message..."
            className="flex-1 rounded-xl border border-slate-300 bg-[#FFFDF9] px-3 py-2 text-sm text-[#334155] placeholder:text-slate-400 focus:border-[#334155] focus:outline-none disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-[#FDE047] px-4 py-2 text-sm font-extrabold text-[#334155] transition hover:brightness-95 disabled:opacity-60"
          >
            Envoyer
          </button>
        </form>
      </div>
    </div>
  );
}
