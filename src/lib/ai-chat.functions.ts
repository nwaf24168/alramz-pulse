import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { generateText } from "ai";
import { z } from "zod";
import { createLovableAiGatewayProvider } from "./ai-gateway.server";

const MessageSchema = z.object({
  role: z.enum(["user", "assistant", "system"]),
  content: z.string(),
});
const InputSchema = z.object({
  messages: z.array(MessageSchema).min(1),
});

const SYSTEM_PROMPT = `أنت مساعد ذكي داخل منصة "راحة العميل" لشركة الرمز للعقارات.
- أجب باللغة العربية بشكل دقيق ومختصر.
- نطاقك محصور بـ: مركز الاتصالات، NPS (جدد/بعد عام)، طلبات الصيانة، تذاكر Zendesk، التقارير.
- لا تخترع أرقامًا. إذا لم تكن متأكدًا من قيمة، اطلب من المستخدم الذهاب للصفحة المعنية.
- ساعد المستخدم بشرح المؤشرات (NPS، CSAT)، اقتراح خطوات، وتلخيص الأنماط.`;

export const aiChatComplete = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => InputSchema.parse(d))
  .handler(async ({ data }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("Missing LOVABLE_API_KEY");
    const gateway = createLovableAiGatewayProvider(key);
    const { text } = await generateText({
      model: gateway("google/gemini-3-flash-preview"),
      system: SYSTEM_PROMPT,
      messages: data.messages.map((m) => ({ role: m.role, content: m.content })),
    });
    return { content: text };
  });
