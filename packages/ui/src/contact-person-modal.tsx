"use client";

import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  CalendarCheck2,
  CheckCircle2,
  ExternalLink,
  Mail,
  MessageCircle,
  Phone,
  X,
} from "lucide-react";

type ContactPersonModalProps = {
  open: boolean;
  onClose: () => void;
  featureName?: string;
  appName?: string;
};

const contact = {
  email: "info@catalystforge.web.id",
  phone: "+62 851-2114-5387",
  whatsappUrl: "https://wa.me/6285121145387",
};

const implementationSteps = [
  "Mapping workflow dan role user",
  "Setup backend, database, dan akses",
  "Deploy VPS/domain sampai siap demo",
];

const subscribeToNothing = () => () => {};

export function ContactPersonModal({
  open,
  onClose,
  featureName = "fitur ini",
  appName = "demo app",
}: ContactPersonModalProps) {
  // False while rendering on the server, true in the browser: the portal
  // needs document.body, which only exists on the client.
  const mounted = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, open]);

  if (!open || !mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex min-h-dvh items-center justify-center overflow-y-auto bg-black/70 px-4 py-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
    >
      <button
        aria-label="Tutup popup kontak"
        className="absolute inset-0 h-full w-full cursor-default"
        onClick={onClose}
        type="button"
      />
      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-slate-950 text-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-white/10 p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
              Catalyst Forge
            </p>
            <h2 className="mt-2 text-xl font-bold" id="contact-modal-title">
              Hubungi Kami
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Tutup popup kontak"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-5">
          <p className="text-sm leading-6 text-slate-300">
            <span className="font-semibold text-white">{featureName}</span> di{" "}
            {appName} ini membutuhkan setup backend, database, role, workflow,
            dan automation yang sesuai proses bisnis kamu. Hubungi CatalystForge
            agar kami bantu lanjutkan ke versi siap pakai.
          </p>

          <div className="rounded-2xl border border-cyan-400/15 bg-cyan-400/10 p-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-300/15 text-cyan-200">
                <CalendarCheck2 className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-white">
                  Next step yang ideal
                </p>
                <p className="mt-1 text-sm leading-6 text-slate-300">
                  Kita review kebutuhan, tentukan prioritas fitur, lalu susun
                  estimasi pekerjaan yang realistis.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            {implementationSteps.map((step) => (
              <div
                className="flex items-center gap-3 text-sm font-semibold text-slate-200"
                key={step}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                {step}
              </div>
            ))}
          </div>

          <div className="grid gap-3">
            <a
              href={contact.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/15"
            >
              <span className="flex items-center gap-3">
                <MessageCircle className="h-5 w-5" />
                Chat WhatsApp
              </span>
              <ExternalLink className="h-4 w-4" />
            </a>
            <a
              href={`mailto:${contact.email}`}
              className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-slate-200 transition hover:bg-white/[0.08]"
            >
              <Mail className="h-5 w-5 text-cyan-300" />
              {contact.email}
            </a>
            <a
              href="tel:+6285121145387"
              className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-slate-200 transition hover:bg-white/[0.08]"
            >
              <Phone className="h-5 w-5 text-cyan-300" />
              {contact.phone}
            </a>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/[0.06] hover:text-white"
          >
            Lanjut lihat demo
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
