import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import {
  ArrowRight,
  Menu,
  X,
  MapPin,
  Mail,
  Phone,
  Linkedin,
  Target,
  BarChart3,
  FileText,
  Truck,
  Quote,
  TrendingUp,
  Sparkles,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import portrait from "@/assets/faisal-portrait.jpg";
import { ScrollProgress } from "@/components/fx/scroll-progress";
import { spotlightMove } from "@/components/fx/spotlight";

// Helper function to hash personal data with SHA-256 for Meta Conversions API
async function sha256(value: string): Promise<string> {
  const clean = value.trim().toLowerCase();
  const msgBuffer = new TextEncoder().encode(clean);
  const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

// ---------- Motion helpers ----------
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
};

function Reveal({
  children,
  className,
  delay = 0,
  y = 24,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

// ---------- Smooth scroll + scrollspy ----------
function scrollToHash(hash: string) {
  const id = hash.replace(/^#/, "");
  if (!id) return;
  const el = document.getElementById(id);
  if (!el) return;
  const headerOffset = 96;
  const startY = window.scrollY;
  const targetY = el.getBoundingClientRect().top + startY - headerOffset;
  const distance = targetY - startY;
  const duration = Math.min(1800, Math.max(900, Math.abs(distance) * 0.9));
  const startTime = performance.now();
  const easeInOutCubic = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const step = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    window.scrollTo(0, startY + distance * easeInOutCubic(progress));
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  history.replaceState(null, "", `#${id}`);
}

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string>(ids[0] ?? "");
  useEffect(() => {
    const els = ids
      .map((id) => document.getElementById(id))
      .filter((e): e is HTMLElement => !!e);
    if (!els.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ids.join(",")]);
  return active;
}

function NavLink({
  href,
  onClick,
  className,
  children,
}: {
  href: string;
  onClick?: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      onClick={(e) => {
        if (href.startsWith("#")) {
          e.preventDefault();
          scrollToHash(href);
        }
        onClick?.();
      }}
      className={className}
    >
      {children}
    </a>
  );
}

export const Route = createFileRoute("/")({
  component: Landing,
});

const NAV = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Case Study", href: "#case-study" },
  { label: "Contact", href: "#contact" },
];

const MARQUEE_ITEMS = [
  { metric: "$10M+", label: "Verified Ecommerce Revenue" },
  { metric: "Prime", label: "Eligible Fast Delivery" },
  { metric: "100K+", label: "Units Shipped Worldwide" },
  { metric: "100%", label: "Satisfaction Guaranteed" },
];

function Landing() {
  return (
    <div className="animate-page-in min-h-screen bg-background text-foreground">
      <Header />
      <main>
        <Hero />
        <Marquee />
        <About />
        <Services />
        <CaseStudy />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto mb-14 flex max-w-7xl items-center gap-5 px-6"
    >
      <motion.span
        className="h-px flex-1 origin-right bg-gradient-to-l from-hairline to-transparent"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      />
      <h2 className="rounded-full border border-hairline bg-surface/70 px-5 py-2 font-display text-xs font-semibold uppercase tracking-[0.32em] text-primary shadow-card backdrop-blur md:text-[13px]">
        {children}
      </h2>
      <motion.span
        className="h-px flex-1 origin-left bg-gradient-to-r from-hairline to-transparent"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      />
    </motion.div>
  );
}

function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection(NAV.map((n) => n.href.replace("#", "")));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <ScrollProgress />
      <motion.header
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6 md:pt-4"
      >
        <div
          className={`mx-auto max-w-6xl rounded-full transition-all duration-500 ${
            scrolled
              ? "glass shadow-[0_18px_50px_-20px_rgba(0,0,0,0.9)]"
              : "border border-transparent"
          }`}
        >
          <div
            className={`flex items-center justify-between pl-5 pr-2.5 transition-all duration-300 md:pl-7 md:pr-3 ${
              scrolled ? "h-14" : "h-16 md:h-[4.5rem]"
            }`}
          >
            <NavLink href="#home" className="flex items-center">
              <img
                src="/logo.png"
                alt="Ecom with Faisal"
                className="h-8 w-auto object-contain md:h-10"
              />
            </NavLink>

            <nav className="hidden items-center gap-1 md:flex">
              {NAV.map((n) => {
                const isActive = active === n.href.replace("#", "");
                return (
                  <NavLink
                    key={n.href}
                    href={n.href}
                    className={`relative isolate rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                      isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {n.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute inset-0 -z-10 rounded-full bg-primary/10 ring-1 ring-inset ring-primary/25"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                  </NavLink>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <NavLink
                href="#contact"
                className="btn-primary hidden rounded-full px-5 py-2.5 text-[11px] font-bold tracking-[0.2em] md:block"
              >
                LET'S TALK
              </NavLink>
              <motion.button
                aria-label="Menu"
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.92 }}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-surface text-primary transition-colors hover:border-primary hover:shadow-[var(--shadow-glow-sm)] md:hidden"
              >
                {open ? <X size={18} /> : <Menu size={18} />}
              </motion.button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="glass mx-auto mt-2 max-w-6xl origin-top rounded-3xl shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)] md:hidden"
            >
              <nav className="flex flex-col gap-1 p-3">
                {NAV.map((n) => {
                  const isActive = active === n.href.replace("#", "");
                  return (
                    <NavLink
                      key={n.href}
                      href={n.href}
                      onClick={() => setOpen(false)}
                      className={`rounded-2xl px-4 py-3 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-surface hover:text-foreground"
                      }`}
                    >
                      {n.label}
                    </NavLink>
                  );
                })}
                <NavLink
                  href="#contact"
                  onClick={() => setOpen(false)}
                  className="btn-primary mt-2 rounded-2xl px-4 py-3 text-center text-sm font-semibold"
                >
                  Let's Talk
                </NavLink>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
    </>
  );
}

function Hero() {
  return (
    <section
      id="home"
      className="relative overflow-hidden pt-32 pb-20 scroll-mt-24 md:pt-44 md:pb-32"
    >
      <div className="aurora pointer-events-none absolute inset-0" />
      <div className="dot-pattern pointer-events-none absolute inset-0 opacity-50" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-background" />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-6 lg:grid-cols-12 lg:gap-8">
        {/* Left copy */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="lg:col-span-5"
        >
          <motion.div
            variants={fadeUp}
            className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-1.5 text-xs font-medium text-foreground/90 backdrop-blur"
          >
            <motion.span
              animate={{ rotate: [0, 15, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <Sparkles size={12} className="text-primary" />
            </motion.span>
            Hello, i'm
          </motion.div>
          <motion.h1
            variants={fadeUp}
            className="mt-6 font-display text-5xl font-extrabold leading-[1.02] tracking-tight md:text-6xl xl:text-7xl"
          >
            Syed M. Faisal Ammar
            <br />
            <span className="text-gradient-primary accent-serif text-[1.08em] leading-[1.1]">
              Ecommerce Expert
            </span>
          </motion.h1>
          <motion.p
            variants={fadeUp}
            className="mt-7 max-w-lg text-base leading-relaxed text-muted-foreground md:text-lg"
          >
            Helping e-commerce brands and private label investors generate
            <span className="font-semibold text-foreground"> $50K–$300K+/Month </span>
            through precision PPC, automated logistics, and dominant listing
            optimization.
          </motion.p>
          <motion.div variants={fadeUp} className="mt-9 flex flex-wrap items-center gap-3">
            <motion.a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                scrollToHash("#contact");
              }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              className="btn-primary group inline-flex items-center gap-2 rounded-full px-7 py-4 text-sm font-semibold"
            >
              Scale Your Store Now
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </motion.a>
            <motion.a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                scrollToHash("#contact");
              }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              className="btn-ghost group inline-flex items-center gap-2 rounded-full px-7 py-4 text-sm font-semibold backdrop-blur"
            >
              Schedule A Call
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </motion.a>
          </motion.div>
        </motion.div>

        {/* Center portrait */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex items-center justify-center lg:col-span-4"
        >
          <motion.div
            className="relative aspect-[3/4] w-full max-w-sm md:max-w-md"
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          >
            {/* Concentric rings + glow */}
            <div className="absolute -inset-6 rounded-full bg-primary/15 blur-3xl" />
            <div className="absolute inset-x-0 top-6 bottom-10 rounded-full border border-primary/20" />
            <div className="absolute inset-x-8 top-14 bottom-16 rounded-full border border-primary/10" />
            {/* Frame */}
            <div className="absolute inset-x-2 bottom-0 top-14 rounded-t-[220px] bg-gradient-to-b from-primary/70 via-hairline to-transparent p-[1.5px]">
              <div className="relative h-full w-full overflow-hidden rounded-t-[219px] bg-surface">
                <img
                  src={portrait}
                  alt="Faisal Abdul, Amazon Ecommerce expert"
                  width={912}
                  height={1104}
                  className="h-full w-full object-cover object-top"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-background/70 to-transparent" />
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Right metrics */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-3"
        >
          <div className="surface-card border-beam rounded-3xl p-6 backdrop-blur">
            <p className="eyebrow !text-muted-foreground">Track Record</p>
            <div className="mt-5 divide-y divide-hairline">
              <Metric value="$4.5M+" label="Revenue Generated" />
              <Metric value="40+" label="Brands Scaled" />
              <Metric value="8.5x+" label="Average ROAS Achieved" />
            </div>
            <div className="mt-6 flex items-center gap-2 rounded-2xl border border-primary/20 bg-primary/10 px-3.5 py-2.5 text-xs font-medium text-foreground/90">
              <TrendingUp size={14} className="text-primary" />
              Growth-first, retainer-lean
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Metric({ value, label }: { value: string; label: string }) {
  return (
    <div className="py-4 first:pt-0 last:pb-0">
      <div className="font-display text-3xl font-extrabold tracking-tight text-foreground md:text-4xl">
        {value}
      </div>
      <div className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </div>
    </div>
  );
}

function Marquee() {
  const items = MARQUEE_ITEMS.map((item, i) => (
    <div key={i} className="flex shrink-0 items-center gap-10 md:gap-14">
      <div className="flex items-center gap-3 whitespace-nowrap">
        <span className="font-display text-2xl font-extrabold tracking-tight text-gradient-primary md:text-3xl">
          {item.metric}
        </span>
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground md:text-[13px]">
          {item.label}
        </span>
      </div>
      <span className="h-1.5 w-1.5 shrink-0 rotate-45 bg-primary/60" aria-hidden="true" />
    </div>
  ));

  return (
    <section className="relative overflow-hidden border-y border-hairline bg-surface/40 py-5 md:py-6">
      <div className="marquee-mask relative flex overflow-hidden">
        <div className="marquee-track items-center gap-10 pr-10 md:gap-14 md:pr-14">
          {items}
          {items}
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="relative py-24 scroll-mt-24 md:py-32">
      <SectionLabel>About</SectionLabel>
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-14 px-6 lg:grid-cols-2 lg:gap-20">
        <Reveal className="lg:sticky lg:top-32 lg:self-start">
          <p className="eyebrow">What I Do</p>
          <h2 className="mt-4 font-display text-4xl font-bold leading-[1.08] md:text-5xl">
            The workflow behind
            <br />
            <span className="text-gradient-primary accent-serif text-[1.08em]">
              7-figure storefronts.
            </span>
          </h2>
          <div className="mt-7 space-y-5 text-base leading-[1.75] text-muted-foreground md:text-[17px]">
            <p>
              I help eCommerce brands and service businesses scale revenue and
              generate high-quality leads using data-driven Meta and Google Ads
              strategies.
            </p>
            <p>
              With 5+ years of experience and managing over $1M+ in ad spend, I
              focus on increasing ROAS, reducing CPA, and building scalable
              campaigns that deliver consistent results.
            </p>
            <p>
              From strategy to execution and optimization, I build systems that
              help businesses grow faster and more profitably.
            </p>
          </div>
        </Reveal>

        <div>
          <Reveal>
            <p className="eyebrow">Client Results</p>
            <h3 className="mt-4 font-display text-3xl font-bold leading-tight md:text-4xl">
              What My Clients Say About Results
            </h3>
          </Reveal>

          <motion.div
            className="mt-8 space-y-4"
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-60px" }}
          >
            {[
              {
                quote:
                  "Faisal completely transformed our Amazon launch. Our PPC ad spend dropped by 32% while our total organic keyword indexing jumped straight to the top 3 spots within 45 days. Absolutely incredible communication.",
                initials: "MK",
                name: "Marcus K.",
                role: "Founder, Premium Kitchenware Brand",
                stat: "+287%",
                statLabel: "Rev. in 90d",
              },
              {
                quote:
                  "We were burning $18K/month on PPC with barely a 1.6x return. Faisal rebuilt our campaign structure from scratch and hit a 6.1x ROAS in the second month. He genuinely understands the algorithm.",
                initials: "SA",
                name: "Sarah A.",
                role: "CEO, Wellness Supplements",
                stat: "6.1x",
                statLabel: "ROAS in 60d",
              },
              {
                quote:
                  "Our listings finally look and read like a real brand. A+ content, backend terms, image sequencing — everything got surgically upgraded. Conversion jumped from 8% to 21% on the hero SKU.",
                initials: "DR",
                name: "David R.",
                role: "Owner, Outdoor Gear Co.",
                stat: "21%",
                statLabel: "New CVR",
              },
            ].map((t) => (
              <motion.figure
                key={t.name}
                variants={fadeUp}
                whileHover={{ y: -4 }}
                transition={{ type: "spring", stiffness: 300, damping: 22 }}
                onPointerMove={spotlightMove}
                className="surface-card spotlight rounded-3xl p-6 transition-[border-color,box-shadow] duration-300 hover:border-primary/40 hover:shadow-card-hover md:p-7"
              >
                <Quote size={26} className="text-primary/80" />
                <blockquote className="mt-4 text-[15px] leading-relaxed text-foreground/90">
                  "{t.quote}"
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-4 border-t border-hairline pt-5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary/30 to-primary/10 font-display text-xs font-bold text-primary ring-1 ring-inset ring-primary/30">
                    {t.initials}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold">{t.name}</div>
                    <div className="text-xs text-muted-foreground">{t.role}</div>
                  </div>
                  <div className="ml-auto shrink-0 text-right">
                    <div className="text-gradient-primary font-display text-xl font-bold">
                      {t.stat}
                    </div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      {t.statLabel}
                    </div>
                  </div>
                </figcaption>
              </motion.figure>
            ))}
          </motion.div>

          <motion.div
            className="mt-4 grid grid-cols-3 gap-3"
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
          >
            {[
              { k: "45d", v: "Top-3 rank" },
              { k: "-32%", v: "Ad spend" },
              { k: "4.2x", v: "Sustained ROAS" },
            ].map((s) => (
              <motion.div
                key={s.v}
                variants={fadeUp}
                whileHover={{ y: -3 }}
                className="surface-card rounded-2xl p-4 text-center"
              >
                <div className="font-display text-xl font-bold text-foreground md:text-2xl">
                  {s.k}
                </div>
                <div className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                  {s.v}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

const SERVICES = [
  {
    icon: BarChart3,
    title: "PPC Management Services for Amazon",
    bullets: [
      "A/B Testing",
      "Achieve High ROI",
      "Reduce ACoS & Optimize ROAS",
      "Boost CVR & CTR",
      "Adjust Bids Strategically",
      "Structure Campaigns Efficiently",
      "Tailor Ad Strategies",
      "Budget-friendly Strategies",
    ],
  },
  {
    icon: Target,
    title: "Private Label A-Z Launch",
    bullets: [
      "Viable Product Selection",
      "Advanced Market Research",
      "Product Development and Its Validation",
      "Product Sourcing and Logistics Management",
      "Design and Packaging",
      "Off Amazon Marketing Plan for Product",
      "Product Launch and Ranking",
    ],
  },
  {
    icon: FileText,
    title: "Account Management Services for Amazon",
    bullets: [
      "Amazon Account Setup",
      "Listing Setup",
      "Campaign Management",
      "Daily Account Monitoring",
      "Advertising & Promotion",
      "Account Health Support",
      "Review Management",
      "Reporting",
    ],
  },
] as const;

function Services() {
  return (
    <section id="services" className="relative overflow-hidden py-24 scroll-mt-24 md:py-32">
      <SectionLabel>Services</SectionLabel>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[480px] aurora opacity-60" />

      <div className="relative mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Services</p>
              <h2 className="mt-4 font-display text-4xl font-bold leading-[1.08] md:text-5xl">
                Helping Brands Stand Out &amp;{" "}
                <span className="text-gradient-primary accent-serif text-[1.08em]">Scale</span>
              </h2>
            </div>
          </div>
        </Reveal>

        <motion.div
          className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-3"
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
        >
          {SERVICES.map(({ icon: Icon, title, bullets }) => (
            <motion.div
              key={title}
              variants={fadeUp}
              whileHover={{ y: -8 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              onPointerMove={spotlightMove}
              className="surface-card spotlight group relative flex overflow-hidden rounded-[28px] p-7 transition-[border-color,box-shadow] duration-500 hover:border-primary/45 hover:shadow-card-hover md:p-8"
            >
              <div className="relative flex h-full w-full flex-col">
                <motion.div
                  whileHover={{ rotate: 8, scale: 1.08 }}
                  transition={{ type: "spring", stiffness: 300, damping: 15 }}
                  className="flex h-13 w-13 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/25 to-primary/5 text-primary shadow-[var(--shadow-glow-sm)] ring-1 ring-inset ring-primary/30"
                >
                  <Icon size={22} />
                </motion.div>
                <h3 className="mt-7 font-display text-xl font-bold leading-snug text-foreground">
                  {title}
                </h3>
                <ul className="mt-5 flex-1 space-y-3 text-sm text-muted-foreground">
                  {bullets.map((b) => (
                    <li key={b} className="flex items-start gap-3">
                      <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-primary shadow-[0_0_8px_var(--primary)]" />
                      <span className="text-foreground/90">{b}</span>
                    </li>
                  ))}
                </ul>
                <a
                  href="https://wa.me/923467558646"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/link mt-7 inline-flex items-center gap-1.5 self-start border-b border-primary/30 pb-0.5 text-sm font-semibold text-primary transition hover:border-primary hover:text-primary"
                >
                  Talk to an Expert{" "}
                  <span
                    aria-hidden="true"
                    className="transition-transform group-hover/link:translate-x-1"
                  >
                    →
                  </span>
                </a>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

const CASES = [
  {
    tag: "Kitchenware",
    title: "The Kitchenware Private Label Scale",
    problem:
      "An established kitchen brand stuck at $12,000/month with zero ad scaling and declining organic ranks.",
    strategy:
      "Re-architected backend search terms, pruned toxic non-converting phrases from broad match campaigns, and launched aggressive Exact Match keyword ranking loops.",
    result: "$68,500/mo",
    resultSub: "in 90 days · 4.2x ROAS",
    stats: [
      { k: "$12K", v: "Starting MRR" },
      { k: "$68.5K", v: "New MRR" },
      { k: "4.2x", v: "Sustained ROAS" },
    ],
  },
  {
    tag: "Electronics",
    title: "Electronics Accessory Turnaround",
    problem:
      "Bleeding cash on high-ACoS generic keywords with bad conversion rates caused by poorly optimized image ordering and lackluster copy.",
    strategy:
      "Implemented thorough competitor listing reviews, rewrote A+ feature bullets, and split-tested main CTR images alongside targeted video ads.",
    result: "23% ACoS",
    resultSub: "down from 74% · $110K+ unlocked",
    stats: [
      { k: "74%", v: "Old ACoS" },
      { k: "23%", v: "New ACoS" },
      { k: "$110K+", v: "Seasonal Rev." },
    ],
  },
] as const;

function CaseStudy() {
  return (
    <section id="case-study" className="relative py-24 scroll-mt-24 md:py-32">
      <SectionLabel>Case Study</SectionLabel>
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="max-w-2xl">
            <p className="eyebrow">Case Studies</p>
            <h2 className="mt-4 font-display text-4xl font-bold leading-[1.08] md:text-5xl">
              Real accounts.{" "}
              <span className="text-gradient-primary accent-serif text-[1.08em]">
                Real receipts.
              </span>
            </h2>
          </div>
        </Reveal>

        <motion.div
          className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-2"
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
        >
          {CASES.map((c, i) => (
            <motion.article
              key={c.title}
              variants={fadeUp}
              whileHover={{ y: -6 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              onPointerMove={spotlightMove}
              className="surface-card spotlight group relative flex flex-col overflow-hidden rounded-[32px] p-7 transition-[border-color,box-shadow] duration-500 hover:border-primary/40 hover:shadow-card-hover md:p-10"
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

              <div className="flex items-center justify-between">
                <span className="rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
                  {c.tag}
                </span>
                <span className="text-xs font-medium tracking-wider text-muted-foreground">
                  Case 0{i + 1}
                </span>
              </div>

              <h3 className="mt-7 font-display text-2xl font-bold leading-tight md:text-3xl">
                {c.title}
              </h3>

              <div className="mt-7 space-y-6 text-sm">
                <Block label="Problem" value={c.problem} />
                <Block label="Strategy" value={c.strategy} />
              </div>

              <div className="mt-8 rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/15 to-primary/5 p-5 md:p-6">
                <p className="eyebrow">Result</p>
                <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <div className="text-gradient-primary font-display text-4xl font-extrabold md:text-5xl">
                    {c.result}
                  </div>
                  <div className="text-xs font-medium text-muted-foreground">{c.resultSub}</div>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3 border-t border-hairline pt-6">
                {c.stats.map((s) => (
                  <div key={s.v}>
                    <div className="font-display text-lg font-bold text-foreground md:text-xl">
                      {s.k}
                    </div>
                    <div className="mt-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                      {s.v}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-auto pt-8">
                <Link
                  to="/case-study/$id"
                  params={{ id: `0${i + 1}` }}
                  className="group/btn btn-ghost inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-primary hover:!bg-primary hover:text-primary-foreground"
                >
                  Learn more
                  <ArrowRight className="h-4 w-4 transition group-hover/btn:translate-x-1" />
                </Link>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function Block({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] font-semibold uppercase tracking-[0.25em] text-primary/80">
        {label}
      </div>
      <p className="mt-2 leading-relaxed text-foreground/85">{value}</p>
    </div>
  );
}

function Contact() {
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setLoading(true);

    const rawName = String(data.get("name") ?? "").trim();
    const rawEmail = String(data.get("email") ?? "").trim();
    const rawPhone = String(data.get("phone") ?? "").trim();
    const rawSubject = (data.get("subject") ? String(data.get("subject")) : null) as string | null;
    const rawMessage = String(data.get("message") ?? "").trim();

    // 1. Unique deduplication event ID
    const eventId = `lead_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    // 2. Fire Meta Browser Pixel
    if (typeof window !== "undefined" && (window as any).fbq) {
      (window as any).fbq(
        "track",
        "Lead",
        {
          content_name: "Contact Form Submission",
          content_category: rawSubject || "Growth Plan Inquiry",
        },
        { eventID: eventId }
      );
    }

    // 3. Format customer fields according to Meta CAPI requirements
    const nameParts = rawName.split(/\s+/);
    const firstName = nameParts[0] || "";
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : undefined;

    // Remove non-numeric characters except leading plus
    const formattedPhone = rawPhone.replace(/[^0-9+]/g, "");

    // 4. Hash user details and fire CAPI via Cloudflare Worker
    try {
      const hashedEmail = rawEmail ? await sha256(rawEmail) : undefined;
      const hashedPhone = formattedPhone ? await sha256(formattedPhone) : undefined;
      const hashedFirstName = firstName ? await sha256(firstName) : undefined;
      const hashedLastName = lastName ? await sha256(lastName) : undefined;

      fetch("https://meta-capi.hafeezbaad.workers.dev", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventName: "Lead",
          eventId: eventId,
          eventSourceUrl: typeof window !== "undefined" ? window.location.href : "",
          userData: {
            em: hashedEmail ? [hashedEmail] : undefined,
            ph: hashedPhone ? [hashedPhone] : undefined,
            fn: hashedFirstName ? [hashedFirstName] : undefined,
            ln: hashedLastName ? [hashedLastName] : undefined,
          },
          customData: {
            content_name: "Contact Form Submission",
            content_category: rawSubject || "Growth Plan Inquiry",
          },
        }),
      });
    } catch (err) {
      console.error("CAPI Lead dispatch failed:", err);
    }

    // 5. Send data to Supabase and Formspree
    try {
      void supabase
        .from("contact_submissions")
        .insert({
          name: rawName,
          email: rawEmail,
          phone: formattedPhone || null,
          subject: rawSubject,
          message: rawMessage,
        })
        .then(({ error }) => {
          if (error) console.error("[contact] save failed", error.message);
        });

      const res = await fetch("https://formspree.io/f/xojgpoqk", {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });

      if (res.ok) {
        toast.success("Thank you! Your message has been sent successfully.");
        form.reset();
      } else {
        const json = await res.json().catch(() => ({}));
        toast.error(json?.errors?.[0]?.message || "Something went wrong. Please try again.");
      }
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="relative overflow-hidden py-24 scroll-mt-24 md:py-32">
      <SectionLabel>Contact</SectionLabel>
      <div className="aurora pointer-events-none absolute inset-x-0 bottom-0 h-[520px] opacity-60" />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 gap-12 px-6 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="eyebrow">Get In Touch</p>
          <h2 className="mt-4 font-display text-4xl font-bold leading-[1.05] md:text-6xl">
            Let's Scale Your
            <br />
            <span className="text-gradient-primary accent-serif text-[1.08em]">Business</span>
          </h2>
          <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground">
            Book a free strategy call and discover how we can increase your
            revenue or generate consistent, high-quality leads using custom
            distribution strategies.
          </p>

          <div className="mt-10 space-y-4">
            <ContactRow icon={MapPin} label="Location" value="Faisalabad, Pakistan" />
            <ContactRow icon={Mail} label="Email" value="faisalammar6622@gmail.com" />
            <ContactRow icon={Phone} label="Phone" value="+92 3467558646" />
          </div>

          <div className="mt-10 flex items-center gap-3">
            <span className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
              Follow
            </span>
            <div className="h-px flex-1 bg-hairline" />
            <a
              aria-label="LinkedIn"
              href="https://www.linkedin.com/in/faisal-ammar-ppc-expert/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-surface text-foreground/80 transition-all hover:-translate-y-0.5 hover:border-primary hover:text-primary hover:shadow-[var(--shadow-glow-sm)]"
            >
              <Linkedin size={16} />
            </a>
            <a
              aria-label="WhatsApp"
              href="https://wa.me/message/LRNRODZZFXCFD1"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-surface text-foreground/80 transition-all hover:-translate-y-0.5 hover:border-primary hover:text-primary hover:shadow-[var(--shadow-glow-sm)]"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.048 0C5.423 0 .064 5.359.064 11.987c0 2.104.551 4.14 1.595 5.943L0 24l6.305-1.654a11.882 11.882 0 005.74 1.47h.006c6.623 0 11.988-5.359 11.988-11.986 0-3.2-1.246-6.206-3.595-8.464" />
              </svg>
            </a>
          </div>
        </div>

        <form
          action="https://formspree.io/f/xojgpoqk"
          method="POST"
          onSubmit={onSubmit}
          className="surface-card border-beam rounded-[32px] p-7 backdrop-blur sm:p-8 md:p-10"
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field label="Full Name" name="name" placeholder="Your name" required />
            <Field
              label="Email Address"
              name="email"
              type="email"
              placeholder="you@example.com"
              required
            />
            <Field label="Phone Number" name="phone" placeholder="+92 346 5767577" />
            <Field label="Subject" name="subject" placeholder="How can I help?" />
          </div>
          <div className="mt-5">
            <label
              htmlFor="contact-message"
              className="text-[10px] font-semibold uppercase tracking-[0.25em] text-muted-foreground"
            >
              Message
            </label>
            <textarea
              id="contact-message"
              name="message"
              rows={5}
              required
              placeholder="Write message"
              className="mt-2 w-full resize-none rounded-2xl border border-hairline bg-background/60 px-4 py-3.5 text-sm text-foreground shadow-inner transition placeholder:text-muted-foreground/50 hover:border-hairline/80 focus:border-primary focus:bg-background focus:outline-none focus:ring-4 focus:ring-primary/15"
            />
          </div>
          <motion.button
            type="submit"
            disabled={loading}
            whileHover={{ y: loading ? 0 : -2 }}
            whileTap={{ scale: loading ? 1 : 0.97 }}
            className="btn-primary group mt-6 flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Sending…
              </>
            ) : (
              <>
                Get My Free Growth Plan
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </>
            )}
          </motion.button>
        </form>
      </div>
    </section>
  );
}

function ContactRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof MapPin;
  label: string;
  value: string;
}) {
  return (
    <div className="surface-card flex items-center gap-4 rounded-2xl p-4 transition-colors hover:border-primary/40">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/25 to-primary/5 text-primary ring-1 ring-inset ring-primary/30">
        <Icon size={18} />
      </div>
      <div className="min-w-0">
        <div className="text-[10px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">
          {label}
        </div>
        <div className="mt-1 break-words text-sm font-medium text-foreground">{value}</div>
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  placeholder,
  type = "text",
  required = false,
}: {
  label: string;
  name: string;
  placeholder: string;
  type?: string;
  required?: boolean;
}) {
  const id = useId();
  return (
    <div>
      <label
        htmlFor={id}
        className="text-[10px] font-semibold uppercase tracking-[0.25em] text-muted-foreground"
      >
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        className="mt-2 w-full rounded-2xl border border-hairline bg-background/60 px-4 py-3.5 text-sm text-foreground shadow-inner transition placeholder:text-muted-foreground/50 hover:border-hairline/80 focus:border-primary focus:bg-background focus:outline-none focus:ring-4 focus:ring-primary/15"
      />
    </div>
  );
}

function Footer() {
  return (
    <footer className="relative border-t border-hairline bg-background">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-7 px-6 py-12">
        <div className="font-display text-lg font-bold tracking-tight">
          <span className="text-gradient-primary">Ecommerce</span>withFaisal
        </div>
        <nav className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
          {NAV.map((n) => (
            <NavLink
              key={n.href}
              href={n.href}
              className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface hover:text-primary"
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex w-full flex-col items-center justify-between gap-2 border-t border-hairline pt-6 text-xs text-muted-foreground md:flex-row">
          <div>© {new Date().getFullYear()} Faisal. All rights reserved.</div>
          <div>Built for founders who ship.</div>
        </div>
      </div>
    </footer>
  );
}
