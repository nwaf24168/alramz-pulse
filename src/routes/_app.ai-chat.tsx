import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Send, Bot, User as UserIcon, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/page-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { aiChatComplete } from "@/lib/ai-chat.functions";

export const Route = createFileRoute("/_app/ai-chat")({ component: AiChatPage });

type Msg = { role: "user" | "assistant"; content: string };

function AiChatPage() {
  const send = useServerFn(aiChatComplete);
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", content: "أهلاً بك. اسألني عن مؤشرات NPS أو CSAT أو الصيانة أو Zendesk." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  const submit = async () => {
    const text = input.trim();
    if (!text || loading) return;
    const next: Msg[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res = await send({ data: { messages: next } });
      setMessages([...next, { role: "assistant", content: res.content }]);
    } catch (e) {
      console.error(e);
      toast.error("تعذر إكمال الرد. حاول مرة أخرى.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeader title="المساعد الذكي" subtitle="مدعوم بـ Lovable AI — مقيّد بنطاق راحة العميل" />
      <Card className="h-[calc(100vh-220px)] flex flex-col">
        <CardContent className="flex-1 overflow-auto p-4 space-y-3">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-2 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
              <div className={`shrink-0 rounded-full p-2 ${m.role === "user" ? "bg-primary/10 text-primary" : "bg-muted"}`}>
                {m.role === "user" ? <UserIcon className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>
              <div className={`rounded-lg px-3 py-2 text-sm max-w-[80%] whitespace-pre-wrap ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-2 items-center text-muted-foreground text-sm">
              <Bot className="h-4 w-4" /> <Loader2 className="h-3 w-3 animate-spin" /> يكتب...
            </div>
          )}
          <div ref={endRef} />
        </CardContent>
        <div className="border-t p-3 flex gap-2 items-end">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="اكتب سؤالك..."
            className="min-h-[44px] max-h-32 resize-none"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); }
            }}
          />
          <Button onClick={submit} disabled={loading || !input.trim()} size="icon">
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </Card>
    </>
  );
}
