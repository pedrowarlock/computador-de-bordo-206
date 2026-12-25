const notificationEmail = Deno.env.get("COMMENT_NOTIFICATION_TO");
const senderEmail = Deno.env.get("COMMENT_NOTIFICATION_FROM");
const resendApiKey = Deno.env.get("RESEND_API_KEY");
const webhookSecret = Deno.env.get("COMMENT_NOTIFICATION_WEBHOOK_SECRET");
const siteUrl = "https://pedrowarlock.github.io/computador-de-bordo-206/";

function jsonResponse(body: object, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function constantTimeEqual(left: string, right: string) {
  const encoder = new TextEncoder();
  const leftDigestPromise = crypto.subtle.digest("SHA-256", encoder.encode(left));
  const rightDigestPromise = crypto.subtle.digest("SHA-256", encoder.encode(right));
  return Promise.all([leftDigestPromise, rightDigestPromise]).then(
    ([leftDigest, rightDigest]) => {
      const leftBytes = new Uint8Array(leftDigest);
      const rightBytes = new Uint8Array(rightDigest);
      let difference = 0;
      for (let index = 0; index < leftBytes.length; index += 1) {
        difference |= leftBytes[index] ^ rightBytes[index];
      }
      return difference === 0;
    },
  );
}

function escapeHtml(value: string) {
  const entities: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return value.replace(/[&<>"']/g, (character) => entities[character]);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

Deno.serve(async (request) => {
  if (request.method !== "POST") {
    return new Response("Method not allowed.", { status: 405 });
  }
  if (!webhookSecret || webhookSecret.length < 32) {
    console.error("Comment notification webhook secret is missing or too short.");
    return new Response("Notification endpoint is not configured.", { status: 500 });
  }
  const suppliedSecret =
    request.headers.get("x-comment-notification-secret") ?? "";
  if (!await constantTimeEqual(suppliedSecret, webhookSecret)) {
    return new Response("Unauthorized.", { status: 401 });
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 16_384) {
    return new Response("Payload too large.", { status: 413 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return new Response("Invalid JSON payload.", { status: 400 });
  }

  if (
    !isRecord(payload)
    || payload.type !== "INSERT"
    || payload.schema !== "public"
    || payload.table !== "comments"
    || !isRecord(payload.record)
  ) {
    return new Response("Unsupported database event.", { status: 400 });
  }

  const comment = payload.record;
  if (
    typeof comment.id !== "string"
    || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      .test(comment.id)
    || typeof comment.name !== "string"
    || comment.name.length < 1
    || comment.name.length > 50
    || typeof comment.message !== "string"
    || comment.message.length < 1
    || comment.message.length > 1000
    || (comment.parent_id !== null && typeof comment.parent_id !== "string")
    || typeof comment.created_at !== "string"
    || !Number.isFinite(Date.parse(comment.created_at))
  ) {
    return new Response("Invalid comment record.", { status: 400 });
  }

  if (!notificationEmail || !senderEmail || !resendApiKey) {
    console.error("Comment notification email settings are incomplete.");
    return new Response("Email delivery is not configured.", { status: 500 });
  }

  const name = comment.name.trim();
  const message = comment.message.trim();
  const isReply = comment.parent_id !== null;
  const subject = isReply
    ? `Nova resposta no simulador Peugeot 206 — ${name}`
    : `Novo comentário no simulador Peugeot 206 — ${name}`;
  const createdAt = new Date(comment.created_at).toLocaleString("pt-BR", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  });
  const text = [
    isReply ? "Uma nova resposta foi enviada." : "Um novo comentário foi enviado.",
    "",
    `Nome: ${name}`,
    `Data: ${createdAt}`,
    "",
    message,
    "",
    `Abrir o site: ${siteUrl}`,
  ].join("\n");
  const html = [
    `<p>${isReply ? "Uma nova resposta" : "Um novo comentário"} foi enviado.</p>`,
    `<p><strong>Nome:</strong> ${escapeHtml(name)}<br>`,
    `<strong>Data:</strong> ${escapeHtml(createdAt)}</p>`,
    `<blockquote style="white-space:pre-wrap">${escapeHtml(message)}</blockquote>`,
    `<p><a href="${siteUrl}">Abrir o site</a></p>`,
  ].join("");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `comment-${comment.id}`,
    },
    body: JSON.stringify({
      from: senderEmail,
      to: [notificationEmail],
      subject,
      text,
      html,
    }),
  });

  if (!response.ok) {
    const details = await response.text();
    console.error(
      `Resend rejected comment notification (HTTP ${response.status}): ${details}`,
    );
    return new Response("Email provider rejected the notification.", {
      status: 502,
    });
  }

  return jsonResponse({ sent: true }, 200);
});
