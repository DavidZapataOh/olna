import { afterEach, describe, expect, it, vi } from 'vitest';
import { POST } from './route';

const email = vi.hoisted(() => 'laura@example.com');

vi.mock('@/lib/waitlist/join', () => ({
  joinWaitlist: vi.fn().mockRejectedValue(new Error(`Failed query: insert into "waitlist_leads"\nparams: ${email},hero`)),
}));

describe('POST /api/waitlist when the database fails', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('answers 500 without leaking the email to the client or the logs', async () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => {});

    const res = await POST(
      new Request('https://olna.co/api/waitlist', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, source: 'hero' }),
      }),
    );

    expect(res.status).toBe(500);
    expect(await res.text()).toBe('{"status":"error"}');
    expect(logged).toHaveBeenCalled();
    expect(JSON.stringify(logged.mock.calls)).not.toContain(email);
  });
});
