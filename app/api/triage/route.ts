import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { getAnthropic, MODEL } from '@/lib/anthropic';
import type { TriageResult } from '@/lib/types';

export const runtime = 'nodejs';
export const maxDuration = 60;

const TRIAGE_TOOL: Anthropic.Tool = {
  name: 'submit_triage',
  description:
    'Submit the structured triage assessment for the inbound customer message. Always call this tool exactly once.',
  input_schema: {
    type: 'object' as const,
    required: [
      'sentiment',
      'urgency',
      'category',
      'intent',
      'routeTo',
      'estimatedResponseMinutes',
      'language',
      'confidence',
      'keyPoints',
      'redFlags',
    ],
    properties: {
      sentiment: { type: 'string', enum: ['positive', 'neutral', 'negative', 'angry'] },
      urgency: { type: 'string', enum: ['low', 'medium', 'high', 'critical'] },
      category: {
        type: 'string',
        enum: [
          'sales_inquiry',
          'support_request',
          'complaint',
          'billing',
          'feedback',
          'spam',
          'other',
        ],
      },
      intent: {
        type: 'string',
        description: 'One-sentence summary of what the sender wants.',
      },
      routeTo: {
        type: 'string',
        description:
          'Suggested team or person — e.g. "Sales", "Tier 1 Support", "Billing", "Senior Account Manager".',
      },
      estimatedResponseMinutes: {
        type: 'integer',
        description: 'Recommended SLA in minutes (1 to 1440).',
      },
      language: {
        type: 'string',
        description: 'Language of the message (e.g. "English", "Arabic").',
      },
      confidence: {
        type: 'number',
        description: 'Confidence in the classification, 0.0 to 1.0.',
      },
      keyPoints: {
        type: 'array',
        items: { type: 'string' },
        description: '2-5 bullet-point key points extracted from the message.',
      },
      redFlags: {
        type: 'array',
        items: { type: 'string' },
        description:
          'Anything risky a human should know — legal threats, churn risk, abuse, data privacy. Empty array if none.',
      },
    },
  },
};

const SYSTEM = `You are an expert customer-message triage analyst for a SaaS support team.
You receive an inbound message from any channel (email, chat, social, form) and produce
a structured assessment used to route the message and set a response SLA.

Guidelines:
- Be decisive about urgency. "critical" = active churn risk, threats, security/legal issues, or
  outage reports. "high" = paying customer blocked or angry. "medium" = normal support.
  "low" = informational or low-impact.
- "routeTo" should be a concrete team or role, not a department abbreviation.
- "redFlags" surface anything a human MUST know before replying.
- "keyPoints" should be tight, factual extractions — no fluff.
- Detect language from the message itself.
- You MUST call the submit_triage tool exactly once with your assessment.`;

export async function POST(req: Request): Promise<Response> {
  try {
    const body = (await req.json()) as { message?: string };
    const message = (body.message ?? '').trim();
    if (!message) {
      return NextResponse.json({ error: 'message is required' }, { status: 400 });
    }
    if (message.length > 8000) {
      return NextResponse.json({ error: 'message too long (max 8000 chars)' }, { status: 400 });
    }

    const client = getAnthropic();
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 1500,
      system: [
        {
          type: 'text',
          text: SYSTEM,
          cache_control: { type: 'ephemeral' },
        },
      ],
      tools: [TRIAGE_TOOL],
      tool_choice: { type: 'tool', name: 'submit_triage' },
      messages: [{ role: 'user', content: `Analyze this inbound message:\n\n${message}` }],
    });

    const toolUse = response.content.find(
      (b): b is Anthropic.ToolUseBlock => b.type === 'tool_use',
    );

    if (!toolUse) {
      return NextResponse.json(
        { error: 'model did not return a triage tool call' },
        { status: 502 },
      );
    }

    const result = toolUse.input as TriageResult;

    return NextResponse.json({
      result,
      usage: {
        input: response.usage.input_tokens,
        output: response.usage.output_tokens,
        cacheRead: response.usage.cache_read_input_tokens ?? 0,
        cacheCreate: response.usage.cache_creation_input_tokens ?? 0,
      },
      stopReason: response.stop_reason,
    });
  } catch (err) {
    const errMessage = err instanceof Error ? err.message : 'unknown error';
    return NextResponse.json({ error: errMessage }, { status: 500 });
  }
}
