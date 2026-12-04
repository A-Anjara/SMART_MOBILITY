import { useEffect, useRef, useState } from "react";
import { API_URL } from "../config/api";

export default function AccueilChatbot() {
  const [isOpen, setIsOpen] = useState(true);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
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

  // Pilule réduite en bas au centre
  if (!isOpen) {
    return (
      <div className="pointer-events-none fixed inset-x-0 bottom-16 z-20 flex justify-center px-4">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="pointer-events-auto flex items-center gap-3 rounded-full border-2 border-[#334155] bg-[#FDE047] px-3 py-2 text-sm font-extrabold text-[#334155] shadow-lg transition hover:scale-105"
        >
          <span className="size-2.5 rounded-full bg-emerald-600" />
          -&gt;
        </button>
      </div>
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
              className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2 leading-relaxed ${
                m.sender === "user"
                  ? "self-end bg-[#FDE047] font-semibold text-[#334155]"
                  : "self-start border border-slate-200 bg-white text-[#334155] shadow-sm"
              }`}
            >
              {m.text}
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
