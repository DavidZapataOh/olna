import * as z from 'zod';
import { joinWaitlist } from '@/lib/waitlist/join';

// Attribution is best effort: a long or malformed value is trimmed or dropped, never a reason to refuse a signup.
const clipped = (max: number) =>
  z
    .string()
    .trim()
    .transform((value) => value.slice(0, max))
    .optional()
    .catch(undefined);

const tag = clipped(200);

const body = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  newsletter: z.boolean().default(false),
  company: z.string().optional(),
  source: z.enum(['hero', 'close']),
  utm: z.object({ source: tag, medium: tag, campaign: tag, content: tag, term: tag }).optional().catch(undefined),
  referrer: z.string().optional().catch(undefined),
  landingPath: clipped(500),
});

function hostOf(referrer: string | undefined) {
  return referrer && URL.canParse(referrer) ? new URL(referrer).hostname : undefined;
}

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return Response.json({ status: 'invalid' }, { status: 400 });
  }

  const parsed = body.safeParse(json);
  if (!parsed.success) return Response.json({ status: 'invalid' }, { status: 422 });

  const { company, referrer, ...lead } = parsed.data;
  // A filled honeypot gets the same answer as a real signup so bots learn nothing.
  if (company) return Response.json({ status: 'ok' });

  try {
    await joinWaitlist({ ...lead, referrerHost: hostOf(referrer) });
  } catch {
    // The driver's error message carries the query parameters, so the error itself is never logged.
    console.error('waitlist: could not store the lead');
    return Response.json({ status: 'error' }, { status: 500 });
  }
  return Response.json({ status: 'ok' });
}
