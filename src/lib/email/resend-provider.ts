import "server-only";

export type SendEmailInput = {
  to: string;
  subject: string;
  html: string;
  text: string;
  meta?: { orderId: string; step: string };
};

export async function sendEmailViaResend(
  input: SendEmailInput,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const key = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  if (!key || !from) {
    if (input.meta) {
      console.warn("[email:resend] missing config", {
        ...input.meta,
        hasKey: Boolean(key),
        hasFrom: Boolean(from),
      });
    }
    return { ok: false, error: "missing_resend_config" };
  }

  const logPayload = {
    step: input.meta?.step ?? "send",
    orderId: input.meta?.orderId,
    toDomain: input.to.split("@")[1] ?? "unknown",
  };

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: input.subject,
        html: input.html,
        text: input.text,
      }),
    });
    const data = (await res.json()) as { message?: string };
    if (!res.ok) {
      console.error("[email:resend] http_error", {
        ...logPayload,
        status: res.status,
        message: data.message,
      });
      return {
        ok: false,
        error: data.message ?? `resend_http_${res.status}`,
      };
    }
    console.info("[email:resend] sent", logPayload);
    return { ok: true };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "send_failed";
    console.error("[email:resend] exception", { ...logPayload, error: msg });
    return { ok: false, error: msg };
  }
}
