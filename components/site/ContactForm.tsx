"use client";

import { useState, type FormEvent } from "react";
import { siteData } from "@/data/site";
import { siteDataEnSeed } from "@/data/site-en-seed";
import type { Locale } from "@/lib/i18n";
import { getUiCopy } from "@/lib/ui-copy";

function buildWhatsappUrl(href: string | undefined, text: string) {
  const phone = href?.match(/wa\.me\/(\d+)/)?.[1];
  return phone ? `https://wa.me/${phone}?text=${encodeURIComponent(text)}` : null;
}

function buildMailtoUrl(href: string | undefined, subject: string, body: string) {
  const address = href?.replace(/^mailto:/, "").split("?")[0];
  return address
    ? `mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    : null;
}

export function ContactForm({
  locale = "fr",
  interests,
  whatsappHref,
  emailHref,
}: {
  locale?: Locale;
  interests?: readonly string[];
  whatsappHref?: string;
  emailHref?: string;
}) {
  const copy = getUiCopy(locale).contactForm;
  const formInterests = interests ?? (locale === "en" ? siteDataEnSeed.contact.formInterests : siteData.contact.formInterests);
  const [status, setStatus] = useState<"idle" | "sent" | "invalid">("idle");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const field = (name: string) => String(data.get(name) ?? "").trim();
    const name = field("name");
    const message = field("message");

    if (!name || !message) {
      setStatus("invalid");
      return;
    }

    const subject = field("subject") || `French Soca Crew — ${field("interest")}`;
    const details = [
      `${copy.name}: ${name}`,
      field("email") && `Email: ${field("email")}`,
      field("phone") && `${copy.phone}: ${field("phone")}`,
      field("interest") && `${copy.interestedIn}: ${field("interest")}`,
      `${copy.subject}: ${subject}`,
    ].filter(Boolean);
    const body = `${details.join("\n")}\n\n${message}`;

    const target =
      buildWhatsappUrl(whatsappHref, body) ?? buildMailtoUrl(emailHref, subject, body);

    if (!target) {
      setStatus("invalid");
      return;
    }

    window.open(target, "_blank", "noopener,noreferrer");
    setStatus("sent");
  }

  return (
    <form className="editorial-panel premium-hover-lift premium-sheen p-3.5 md:p-5" onSubmit={handleSubmit} noValidate>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="editorial-kicker">{copy.kicker}</div>
        <div className="theme-border theme-panel-dark text-muted rounded-full border px-3 py-1.5 text-[9px] uppercase tracking-[0.24em]">
          {copy.reply}
        </div>
      </div>
      <p className="text-muted mt-3.5 max-w-md text-xs leading-5 sm:mt-4 sm:text-sm sm:leading-6">
        {copy.intro}
      </p>
      <div className="mt-3.5 grid gap-2.5 md:mt-4 md:grid-cols-2">
        <Field name="name" label={copy.name} type="text" placeholder={copy.fullName} autoComplete="name" required />
        <Field name="email" label="Email" type="email" placeholder="name@email.com" autoComplete="email" />
        <Field name="phone" label={copy.phone} type="tel" placeholder={copy.bestNumber} autoComplete="tel" />
        <Field name="subject" label={copy.subject} type="text" placeholder={copy.subjectPlaceholder} />
      </div>

      <div className="mt-2.5">
        <label htmlFor="contact-interest" className="mb-2 block text-[11px] uppercase tracking-[0.24em] text-white/48">
          {copy.interestedIn}
        </label>
        <select id="contact-interest" name="interest" className="form-field w-full px-3 py-2.5 outline-none">
          {formInterests.map((interest) => (
            <option key={interest} value={interest} className="bg-black">
              {interest}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-2.5">
        <label htmlFor="contact-message" className="mb-2 block text-[11px] uppercase tracking-[0.24em] text-white/48">
          {copy.message}
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={3}
          required
          placeholder={copy.messagePlaceholder}
          className="form-field w-full px-3 py-2.5 outline-none"
        />
      </div>

      <button type="submit" className="button-editorial button-editorial-primary premium-sheen premium-hover-lift mt-4 sm:mt-5">
        {copy.cta}
      </button>

      {status !== "idle" ? (
        <p role="status" className="text-muted mt-3 text-xs leading-5 sm:text-sm">
          {status === "sent" ? copy.sentNote : copy.required}
        </p>
      ) : null}
    </form>
  );
}

function Field({
  name,
  label,
  type,
  placeholder,
  autoComplete,
  required,
}: {
  name: string;
  label: string;
  type: string;
  placeholder: string;
  autoComplete?: string;
  required?: boolean;
}) {
  const id = `contact-${name}`;
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[11px] uppercase tracking-[0.24em] text-white/48">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        className="form-field w-full px-3 py-2.5 outline-none"
      />
    </div>
  );
}
