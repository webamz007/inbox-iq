import { getAnthropic, MODEL } from '@/lib/anthropic';

export const runtime = 'nodejs';
export const maxDuration = 60;

const SYSTEM = `You are a senior customer-success writer at a polished SaaS company.
Given an inbound customer message, write a reply that is:
- warm but concise (no fluff, no apology theater),
- specific to what the customer asked,
- ends with a clear next step,
- written in the SAME language the customer used.

Do NOT include "Subject:", placeholders like [name], or quoted email headers.
Just the body of the reply, ready to send.`;

export async function POST(req: Request): Promise<Response> {
  try {
    const body = (await req.json()) as {
      message?: string;
      tone?: 'formal' | 'friendly' | 'apologetic';
      length?: 'short' | 'medium' | 'long';
    };
    const message = (body.message ?? '').trim();
    if (!message) {
      return new Response(JSON.stringify({ error: 'message is required' }), { status: 400 });
    }

    const tone = body.tone ?? 'friendly';
    const length = body.length ?? 'medium';

    const client = getAnthropic();

    const stream = client.messages.stream({
      model: MODEL,
      max_tokens: length === 'short' ? 250 : length === 'long' ? 900 : 500,
      system: [
        {
          type: 'text',
          text: SYSTEM,
          cache_control: { type: 'ephemeral' },
        },
      ],
      messages: [
        {
          role: 'user',
          content: `Tone: ${tone}\nLength: ${length}\n\nInbound message:\n\n${message}\n\nWrite the reply now.`,
        },
      ],
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of stream) {
            if (
              event.type === 'content_block_delta' &&
              event.delta.type === 'text_delta'
            ) {
              controller.enqueue(encoder.encode(event.delta.text));
            }
          }
          controller.close();
        } catch (err) {
          controller.error(err);
        }
      },
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error';
    return new Response(JSON.stringify({ error: message }), { status: 500 });
  }
}
