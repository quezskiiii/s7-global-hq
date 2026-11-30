"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { MessagesSquare, Send, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState, ErrorState, LoadingState } from "./states";
import { MAX_MESSAGE_LENGTH } from "@/lib/community-rules";

interface ChatMessage {
  id: number;
  authorName: string;
  body: string;
  createdAt: number;
  mine: boolean;
}

type Status = "loading" | "ready" | "error";

export function CommunityBoard({ canModerate }: { canModerate: boolean }) {
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState("");

  const load = useCallback(async (silent: boolean): Promise<void> => {
    try {
      const res = await fetch("/api/community", { cache: "no-store" });
      if (!res.ok) throw new Error("Could not load the chat.");
      const data: unknown = await res.json();
      const list =
        typeof data === "object" && data !== null && "messages" in data
          ? (data as { messages: ChatMessage[] }).messages
          : [];
      setMessages(list);
      setStatus("ready");
    } catch {
      if (!silent) {
        setError("Could not load the chat. Try again in a moment.");
        setStatus("error");
      }
    }
  }, []);

  useEffect(() => {
    void load(false);
    const timer = setInterval(() => void load(true), 10_000);
    return () => clearInterval(timer);
  }, [load]);

  async function onPost(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setPosting(true);
    setPostError("");
    try {
      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: draft }),
      });
      if (!res.ok) {
        const data: unknown = await res.json().catch(() => null);
        const msg =
          typeof data === "object" && data !== null && "error" in data
            ? String((data as { error: unknown }).error)
            : "Could not post. Try again.";
        throw new Error(msg);
      }
      setDraft("");
      await load(true);
    } catch (err) {
      setPostError(err instanceof Error ? err.message : "Could not post.");
    } finally {
      setPosting(false);
    }
  }

  async function onDelete(id: number): Promise<void> {
    await fetch(`/api/community/${id}`, { method: "DELETE" });
    await load(true);
  }

  return (
    <div className="grid gap-4">
      <Card>
        <CardContent className="grid gap-3 p-4">
          <form onSubmit={onPost} className="grid gap-2">
            <Textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={MAX_MESSAGE_LENGTH}
              rows={3}
              placeholder="Say hello, ask about a move, or share a Maps win…"
              aria-label="Write a message"
            />
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500">
                {draft.length}/{MAX_MESSAGE_LENGTH}
              </span>
              {postError && (
                <span className="text-xs text-red-400">{postError}</span>
              )}
              <Button
                type="submit"
                className="ml-auto"
                disabled={posting || draft.trim() === ""}
              >
                <Send className="h-4 w-4" aria-hidden />
                {posting ? "Posting…" : "Post"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {status === "loading" && <LoadingState label="Loading the chat…" />}
      {status === "error" && <ErrorState message={error} />}
      {status === "ready" && messages.length === 0 && (
        <EmptyState
          title="No messages yet"
          body="Be the first to say hello — ask a question or share what you're working on."
        />
      )}
      {status === "ready" &&
        messages.map((m) => (
          <Card key={m.id}>
            <CardContent className="grid gap-1 p-4">
              <div className="flex items-center gap-2 text-sm">
                <MessagesSquare
                  className="h-4 w-4 text-cyan-400"
                  aria-hidden
                />
                <span className="font-semibold text-slate-100">
                  {m.authorName}
                </span>
                <span className="text-xs text-slate-500">
                  {new Date(m.createdAt).toLocaleString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </span>
                {(m.mine || canModerate) && (
                  <button
                    type="button"
                    onClick={() => void onDelete(m.id)}
                    className="ml-auto inline-flex items-center gap-1 text-xs text-slate-400 hover:text-red-300"
                    aria-label="Delete message"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden /> Delete
                  </button>
                )}
              </div>
              <p className="text-sm whitespace-pre-line text-slate-300">
                {m.body}
              </p>
            </CardContent>
          </Card>
        ))}
    </div>
  );
}
