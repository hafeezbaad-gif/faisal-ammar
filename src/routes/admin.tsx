import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, Mail, MailOpen, Trash2, LogOut, RefreshCw, X } from "lucide-react";
import { spotlightMove } from "@/components/fx/spotlight";

type Submission = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
};

export const Route = createFileRoute("/admin")({
  ssr: false,
  component: AdminPage,
  head: () => ({
    meta: [
      { title: "Admin Panel — EcommercewithFaisal" },
      { name: "description", content: "Private admin panel for managing contact messages." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Admin Panel — EcommercewithFaisal" },
      { property: "og:description", content: "Private admin panel for managing contact messages." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

function AdminPage() {
  const [checking, setChecking] = useState(true);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setSignedIn(!!data.user);
      setChecking(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setSignedIn(!!session?.user);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  if (checking) {
    return (
      <div className="aurora flex min-h-screen items-center justify-center">
        <Loader2 className="animate-spin text-primary drop-shadow-[0_0_12px_var(--primary)]" />
      </div>
    );
  }

  return signedIn ? <Inbox /> : <SignIn />;
}

function SignIn() {
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: String(data.get("email")),
      password: String(data.get("password")),
    });
    setLoading(false);
    if (error) toast.error(error.message);
  };

  return (
    <div className="aurora animate-page-in relative flex min-h-screen items-center justify-center overflow-hidden px-6">
      <div className="dot-pattern pointer-events-none absolute inset-0 opacity-50" aria-hidden />
      <form
        onSubmit={onSubmit}
        className="surface-card border-beam relative w-full max-w-md rounded-[32px] p-8 backdrop-blur sm:p-10"
      >
        <p className="eyebrow">Admin</p>
        <h1 className="mt-4 font-display text-3xl font-bold">Sign In</h1>
        <div className="mt-8 space-y-5">
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">
              Email
            </span>
            <input
              name="email"
              type="email"
              required
              className="mt-2 w-full rounded-2xl border border-hairline bg-background/60 px-4 py-3.5 text-sm shadow-inner outline-none transition placeholder:text-muted-foreground/50 focus:border-primary focus:bg-background focus:ring-4 focus:ring-primary/15"
            />
          </label>
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">
              Password
            </span>
            <input
              name="password"
              type="password"
              required
              className="mt-2 w-full rounded-2xl border border-hairline bg-background/60 px-4 py-3.5 text-sm shadow-inner outline-none transition placeholder:text-muted-foreground/50 focus:border-primary focus:bg-background focus:ring-4 focus:ring-primary/15"
            />
          </label>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="btn-primary mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading && <Loader2 size={16} className="animate-spin" />}
          Sign In
        </button>
      </form>
    </div>
  );
}

function Inbox() {
  const [rows, setRows] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState<Submission | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("contact_submissions")
      .select("*")
      .order("created_at", { ascending: false });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setRows((data ?? []) as Submission[]);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const toggleRead = async (row: Submission) => {
    const { error } = await supabase
      .from("contact_submissions")
      .update({ is_read: !row.is_read })
      .eq("id", row.id);
    if (error) return toast.error(error.message);
    setRows((r) => r.map((x) => (x.id === row.id ? { ...x, is_read: !row.is_read } : x)));
  };

  const remove = async (row: Submission) => {
    if (!confirm("Delete this message?")) return;
    const { error } = await supabase.from("contact_submissions").delete().eq("id", row.id);
    if (error) return toast.error(error.message);
    setRows((r) => r.filter((x) => x.id !== row.id));
    setActive((a) => (a?.id === row.id ? null : a));
    toast.success("Message deleted");
  };

  const openRow = async (row: Submission) => {
    setActive(row);
    if (!row.is_read) await toggleRead(row);
  };

  const unread = rows.filter((r) => !r.is_read).length;

  return (
    <div className="animate-page-in mx-auto min-h-screen w-full max-w-5xl px-4 py-12 sm:px-6 md:py-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Admin</p>
          <h1 className="mt-3 font-display text-3xl font-bold md:text-4xl">Contact Messages</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {rows.length} total · {unread} unread
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => void load()}
            className="btn-ghost inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium hover:text-primary"
          >
            <RefreshCw size={14} /> Refresh
          </button>
          <button
            onClick={() => void supabase.auth.signOut()}
            className="btn-ghost inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium hover:text-primary"
          >
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </div>

      <div className="mt-10 space-y-3">
        {loading &&
          [0, 1, 2].map((n) => (
            <div key={n} className="surface-card flex items-center gap-4 rounded-2xl p-5">
              <div className="min-w-0 flex-1 space-y-3">
                <div className="skeleton h-4 w-1/3 rounded-full" />
                <div className="skeleton h-3 w-3/4 rounded-full" />
                <div className="skeleton h-3 w-1/2 rounded-full" />
              </div>
              <div className="skeleton h-9 w-9 rounded-full" />
              <div className="skeleton h-9 w-9 rounded-full" />
            </div>
          ))}
        {!loading && rows.length === 0 && (
          <div className="surface-card flex flex-col items-center gap-4 rounded-3xl px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/25 to-primary/5 text-primary ring-1 ring-inset ring-primary/30">
              <MailOpen size={22} />
            </div>
            <p className="text-sm text-muted-foreground">No messages yet.</p>
          </div>
        )}
        {rows.map((row) => (
          <div
            key={row.id}
            className={`spotlight flex flex-wrap items-center gap-4 rounded-2xl border p-5 transition-[border-color,box-shadow,background-color] duration-300 hover:shadow-card-hover ${
              row.is_read
                ? "border-hairline bg-surface/50 hover:border-hairline"
                : "border-primary/40 bg-surface shadow-[inset_3px_0_0_0_var(--primary)]"
            }`}
            onPointerMove={spotlightMove}
          >
            <button onClick={() => void openRow(row)} className="min-w-0 flex-1 text-left">
              <div className="flex items-center gap-2">
                <span className="font-semibold">{row.name}</span>
                {!row.is_read && (
                  <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
                    New
                  </span>
                )}
              </div>
              <div className="mt-1 truncate text-sm text-muted-foreground">
                {row.subject ? `${row.subject} — ` : ""}
                {row.message}
              </div>
              <div className="mt-1 text-xs text-muted-foreground/70">
                {row.email} · {new Date(row.created_at).toLocaleString()}
              </div>
            </button>
            <div className="flex gap-2">
              <button
                aria-label={row.is_read ? "Mark unread" : "Mark read"}
                onClick={() => void toggleRead(row)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline transition hover:border-primary hover:bg-primary/10 hover:text-primary"
              >
                {row.is_read ? <Mail size={15} /> : <MailOpen size={15} />}
              </button>
              <button
                aria-label="Delete"
                onClick={() => void remove(row)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline transition hover:border-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {active && (
        <div
          className="animate-in fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm duration-200 sm:p-6"
          onClick={() => setActive(null)}
        >
          <div
            className="surface-card animate-in fade-in zoom-in-95 max-h-[80vh] w-full max-w-xl overflow-y-auto rounded-[28px] p-6 duration-200 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold">{active.name}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {active.email}
                  {active.phone ? ` · ${active.phone}` : ""}
                </p>
                <p className="mt-1 text-xs text-muted-foreground/70">
                  {new Date(active.created_at).toLocaleString()}
                </p>
              </div>
              <button
                aria-label="Close"
                onClick={() => setActive(null)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-hairline transition hover:border-primary hover:bg-primary/10 hover:text-primary"
              >
                <X size={15} />
              </button>
            </div>
            {active.subject && <p className="mt-6 text-sm font-semibold">{active.subject}</p>}
            <p className="mt-3 whitespace-pre-wrap leading-relaxed text-foreground/85">
              {active.message}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
