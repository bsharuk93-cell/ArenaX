"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toaster";

export function SupportSection() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      toast("Message sent! Our team will reach out soon.", "success");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch {
      toast("Could not send message. Try again later.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="support" className="container py-12">
      <div className="grid gap-8 rounded-3xl border border-white/10 bg-ink-800/60 p-6 backdrop-blur md:grid-cols-2 md:p-10">
        <div>
          <h2 className="text-2xl font-bold text-white">Need help? Contact us</h2>
          <p className="mt-3 text-sm text-white/60">
            Our support team is available 24/7 for tournament disputes, wallet issues, and account
            help. Reach us and we&apos;ll respond within a few hours.
          </p>
          <div className="mt-6 space-y-3 text-sm text-white/70">
            <p>📧 support@arenax.gg</p>
            <p>💬 Live chat inside the app</p>
            <p>⚡ Average response time: under 2 hours</p>
          </div>
        </div>
        <form onSubmit={submit} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Name" name="name" value={form.name} onChange={update("name")} required />
            <Input
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={update("email")}
              required
            />
          </div>
          <Input label="Subject" name="subject" value={form.subject} onChange={update("subject")} required />
          <Textarea
            label="Message"
            name="message"
            rows={4}
            value={form.message}
            onChange={update("message")}
            required
          />
          <Button type="submit" loading={loading} className="w-full">
            Send Message
          </Button>
        </form>
      </div>
    </section>
  );
}
