import type { WaitlistPaymentRepository } from "@/application/ports/waitlist-payment-repository";
import type { WaitlistRepository } from "@/application/ports/waitlist-repository";

export async function collectBookedMeetingSlots(
  waitlist: WaitlistRepository,
  waitlistPayments: WaitlistPaymentRepository,
): Promise<string[]> {
  const cutoff = Date.now() - 30 * 60 * 1000;
  const nowIso = new Date().toISOString();

  const [signups, heldSlots] = await Promise.all([
    waitlist.list(),
    waitlistPayments.listActiveHeldSlots(nowIso),
  ]);

  const confirmedSlots = signups
    .filter((s) => s.status !== "declined" && Boolean(s.meetingAt))
    .map((s) => s.meetingAt as string);

  const combined = new Set<string>();
  for (const iso of [...confirmedSlots, ...heldSlots]) {
    const t = new Date(iso).getTime();
    if (!Number.isNaN(t) && t >= cutoff) {
      combined.add(iso);
    }
  }
  return [...combined];
}
