import { SupportSection } from "@/components/home/SupportSection";
import { Card } from "@/components/ui/Card";

export const metadata = { title: "Support" };

const faqs = [
  {
    q: "How do I join a tournament?",
    a: "Open any tournament, tap Join, pick your slot, and you're registered. Make sure your wallet has enough balance for paid entries.",
  },
  {
    q: "When are prizes paid?",
    a: "Prizes are credited to your wallet within 24 hours of result publication for completed matches.",
  },
  {
    q: "How do I withdraw my winnings?",
    a: "Go to your Wallet, tap Withdraw, enter the amount, and submit. Admins approve withdrawals after verification.",
  },
  {
    q: "What happens if a match is cancelled?",
    a: "Entry fees for cancelled matches are automatically refunded to your wallet balance.",
  },
];

export default function SupportPage() {
  return (
    <div className="py-8">
      <div className="container">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">Support Center</h1>
        <p className="mt-1 text-sm text-white/50">
          Get help with tournaments, wallet, and your account.
        </p>
      </div>

      <SupportSection />

      <div className="container pb-12">
        <h2 className="mb-4 text-xl font-bold text-white">Frequently Asked Questions</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {faqs.map((f) => (
            <Card key={f.q}>
              <h3 className="font-semibold text-white">{f.q}</h3>
              <p className="mt-2 text-sm text-white/60">{f.a}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
