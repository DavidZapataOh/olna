import * as z from 'zod';
import { joinWaitlist } from '@/lib/waitlist/join';

const tag = z.string().trim().max(200).optional();

const body = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  newsletter: z.boolean().default(false),
  company: z.string().optional(),
  source: z.enum(['hero', 'close']),
  utm: z.object({ source: tag, medium: tag, campaign: tag, content: tag, term: tag }).optional(),
  referrer: z.string().max(2000).optional(),
  landingPath: z.string().max(500).optional(),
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

  await joinWaitlist({ ...lead, referrerHost: hostOf(referrer) });
  return Response.json({ status: 'ok' });
}
