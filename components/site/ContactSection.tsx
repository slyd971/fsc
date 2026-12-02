import {
  ArrowUpRight,
  Instagram,
  Mail,
  MessageCircle,
  Phone,
} from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { siteData, type ContactMethod } from "@/data/site";
import { siteDataEnSeed } from "@/data/site-en-seed";
import type { Locale } from "@/lib/i18n";
import { withLocalePath } from "@/lib/i18n";
import { getUiCopy } from "@/lib/ui-copy";

const iconMap: Record<ContactMethod["icon"], typeof Instagram> = {
  instagram: Instagram,
  "message-circle": MessageCircle,
  phone: Phone,
  mail: Mail,
};

export function ContactSection({
  locale = "fr",
  content,
}: {
  locale?: Locale;
  content?: typeof siteData.contact & {
    eyebrow?: string;
    backgroundWord?: string;
    primaryCta?: { label: string; href: string };
    secondaryCta?: { label: string; href: string };
  };
}) {
  const contact =
    content ??
    (locale === "en"
      ? { ...siteData.contact, ...siteDataEnSeed.contact }
      : siteData.contact);
  const copy = getUiCopy(locale).contact;
  const whatsappMethod =
    contact.methods.find((method) => method.href.includes("wa.me")) ??
    contact.methods.find((method) => method.label === "WhatsApp");
  const eyebrow = content?.eyebrow ?? copy.kicker;
  const primaryCta = content?.primaryCta ?? {
    label: copy.whatsapp,
    href: whatsappMethod?.href ?? "/#contact",
  };
  const secondaryCta = content?.secondaryCta ?? {
    label: copy.seeRoads,
    href: "/trips",
  };

  return (
    <section
      className="theme-border relative overflow-hidden border-t px-4 py-14 sm:px-8 sm:py-22 lg:px-12 lg:py-28"
      id="contact"
    >
      <div className="theme-section-contact-bg absolute inset-0" />
      <div className="theme-section-contact-overlay absolute inset-0" />
      <div className="grain-overlay" />
      <div className="paper-texture opacity-60" />

      <div className="section-shell relative z-10">
        <Reveal>
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-end lg:gap-16">
              <div>
                <div className="editorial-kicker">{eyebrow}</div>
                <h2 className="section-title theme-text-strong mt-4 max-w-[14ch]">
                  {contact.title}
                </h2>
                <p className="text-muted mt-4 max-w-xl text-sm leading-6 sm:mt-5 sm:text-base sm:leading-7 md:text-lg md:leading-8">
                  {contact.description}
                </p>

                <div className="mt-6 flex flex-wrap gap-2.5 sm:mt-8 sm:gap-3">
                  {primaryCta ? (
                    <a
                      href={primaryCta.href}
                      className="button-editorial button-editorial-primary premium-sheen premium-hover-lift"
                    >
                      <MessageCircle className="h-4 w-4" />
                      {primaryCta.label}
                    </a>
                  ) : null}
                  <a
                    href={withLocalePath(secondaryCta.href, locale)}
                    className="button-editorial button-editorial-secondary premium-sheen"
                  >
                    {secondaryCta.label}
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              </div>

              <div className="theme-border border-t">
                {contact.methods.map((method) => {
                  const Icon = iconMap[method.icon];

                  return (
                    <a
                      key={method.label}
                      href={method.href}
                      className="theme-border group flex items-center gap-4 border-b py-4 transition sm:gap-5 sm:py-5"
                    >
                      <Icon className="h-5 w-5 shrink-0 text-[var(--accent)]" />
                      <div className="min-w-0 flex-1">
                        <div className="text-muted-soft text-[10px] uppercase tracking-[0.24em]">{method.label}</div>
                        <div className="theme-text-strong mt-1 truncate text-base transition group-hover:text-[var(--accent)] sm:text-lg">
                          {method.value}
                        </div>
                      </div>
                      <ArrowUpRight className="text-muted-soft h-4 w-4 shrink-0 transition group-hover:text-[var(--accent)]" />
                    </a>
                  );
                })}
              </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
