import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { name, email, subject, message } = await req.json();

    if (!name || !email || !message) {
      return NextResponse.json(
        { ok: false, error: "Faltan campos requeridos" },
        { status: 400 },
      );
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      console.error("Falta RESEND_API_KEY: no se puede enviar el email");
      return NextResponse.json(
        { ok: false, error: "Envío de email no configurado" },
        { status: 503 },
      );
    }

    const recipient = process.env.CONTACT_EMAIL_TO || "mkatz6951@gmail.com";
    // Sin dominio verificado en Resend solo se puede enviar desde onboarding@resend.dev
    const sender =
      process.env.CONTACT_EMAIL_FROM || "Web Marcelo Katz <onboarding@resend.dev>";

    // Enviar vía Resend
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from: sender,
        to: [recipient],
        reply_to: email,
        subject: `[Web Marcelo Katz] Consulta de: ${name} (${subject || "General"})`,
        text: [
          `Nombre: ${name}`,
          `Email: ${email}`,
          `Asunto: ${subject || "Consulta desde el sitio web"}`,
          "",
          "Mensaje:",
          message,
        ].join("\n"),
      }),
    });

    if (!res.ok) {
      console.error("Error al enviar email via Resend:", res.status, await res.text());
      return NextResponse.json({ ok: false }, { status: 502 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
