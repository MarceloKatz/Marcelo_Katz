"use client";

import { useState } from "react";

// Clave pública de Web3Forms: el destino es el mail con el que se generó
const WEB3FORMS_ACCESS_KEY = "c879515b-ef39-4a38-85cf-b6c5a102005d";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("sending");

    const formData = new FormData(form);
    const honeypot = formData.get("website");
    if (honeypot) {
      setStatus("ok");
      return;
    }

    try {
      const data = Object.fromEntries(formData);

      // 1. Envío directo desde el navegador a Web3Forms (el plan gratis no acepta llamadas desde servidor)
      // Va como FormData (no JSON) para que el navegador no haga preflight CORS
      const web3 = new FormData();
      web3.append("access_key", WEB3FORMS_ACCESS_KEY);
      web3.append("subject", `[Web Marcelo Katz] Consulta de: ${data.name || "Usuario"}`);
      web3.append("from_name", "Web Marcelo Katz");
      web3.append("Nombre", String(data.name));
      web3.append("email", String(data.email));
      web3.append("Asunto", String(data.subject || "Consulta desde la Web"));
      web3.append("Mensaje", String(data.message));

      let sent = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: web3,
      })
        .then((res) => res.ok)
        .catch(() => false);

      // 2. Respaldo: envío directo desde el navegador a FormSubmit (evita bloqueos de IP proxy)
      if (!sent) {
        sent = await fetch("https://formsubmit.co/ajax/mkatz6951@gmail.com", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            _subject: `[Web Marcelo Katz] Consulta de: ${data.name || "Usuario"}`,
            Nombre: data.name,
            Email: data.email,
            Asunto: data.subject || "Consulta desde la Web",
            Mensaje: data.message,
            _replyto: data.email,
            _template: "table",
          }),
        })
          .then((res) => res.ok)
          .catch(() => false);
      }

      if (!sent) {
        setStatus("error");
        return;
      }

      setStatus("ok");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="bg-white p-6 sm:p-10 rounded-3xl border border-gray-200 shadow-xl space-y-8">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
          Enviame un mensaje directo
        </h2>
        <p className="text-sm text-gray-500">
          Completá el formulario y nos pondremos en contacto a la brevedad.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">


        {/* Campos de texto */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="name" className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Nombre y Apellido <span className="text-[#7B61FF]">*</span>
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              placeholder="Ej: Laura Martínez"
              className="w-full text-sm bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-[#7B61FF] focus:bg-white transition-all"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Correo Electrónico <span className="text-[#7B61FF]">*</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="tuemail@ejemplo.com"
              className="w-full text-sm bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-[#7B61FF] focus:bg-white transition-all"
            />
          </div>
        </div>

        <div>
          <label htmlFor="subject" className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
            Asunto
          </label>
          <input
            id="subject"
            name="subject"
            type="text"
            placeholder="Asunto de tu consulta..."
            className="w-full text-sm bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-[#7B61FF] focus:bg-white transition-all"
          />
        </div>

        <div>
          <label htmlFor="message" className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
            Mensaje <span className="text-[#7B61FF]">*</span>
          </label>
          <textarea
            id="message"
            name="message"
            required
            rows={5}
            placeholder="Escribí tu mensaje o consulta aquí..."
            className="w-full text-sm bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-[#7B61FF] focus:bg-white transition-all resize-y"
          />
        </div>

        {/* Honeypot anti-spam */}
        <div className="hidden" aria-hidden="true">
          <label>
            Si eres humano, deja este campo en blanco.
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        <button
          type="submit"
          disabled={status === "sending"}
          className="w-full bg-[#7B61FF] hover:bg-[#684ee3] text-white text-xs font-bold uppercase tracking-wider py-4 rounded-xl transition-all shadow-lg hover:shadow-xl disabled:opacity-50"
        >
          {status === "sending" ? "ENVIANDO MENSAJE..." : "ENVIAR MENSAJE"}
        </button>

        {status === "ok" && (
          <div className="p-4 rounded-xl text-center text-sm font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 animate-in fade-in">
            ¡Muchas gracias! Tu mensaje fue recibido correctamente. Te responderemos a la brevedad.
          </div>
        )}

        {status === "error" && (
          <div className="p-4 rounded-xl text-center text-sm font-semibold bg-red-50 text-red-800 border border-red-200 animate-in fade-in">
            No pudimos enviar tu mensaje. Probá de nuevo en unos minutos o escribinos por{" "}
            <a href="https://wa.me/5491136317717" target="_blank" rel="noopener noreferrer" className="underline">
              WhatsApp
            </a>
            .
          </div>
        )}
      </form>
    </div>
  );
}
