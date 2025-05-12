import { NextResponse } from 'next/server';

const GPT_API_KEY = process.env.OPENAI_API_KEY;
const GPT_API_URL = 'https://api.openai.com/v1/chat/completions';

export async function POST(req: Request) {
  if (!GPT_API_KEY) {
    return NextResponse.json(
      { error: 'GPT API key not configured' },
      { status: 500 }
    );
  }

  try {
    const body = await req.json();
    const { messages } = body;

    const response = await fetch(GPT_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GPT_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4.1-nano-2025-04-14',
        messages,
        temperature: 0.3,
        response_format: { type: "json_object" },
        max_tokens: 1000
      })
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('GPT API Error:', error);
      throw new Error(error.error?.message || 'Failed to get response from GPT');
    }

    const data = await response.json();
    
    try {
      let feedback;
      if (typeof data.choices[0].message.content === 'string') {
        feedback = JSON.parse(data.choices[0].message.content);
      } else {
        feedback = data.choices[0].message.content;
      }

      // Basic type validation
      if (typeof feedback !== 'object' || feedback === null) {
        throw new Error('Invalid feedback format - not an object');
      }

      // Ensure required fields exist with correct types
      if (typeof feedback.mark !== 'number' ||
          typeof feedback.totalMarks !== 'number' ||
          typeof feedback.grade !== 'string' ||
          typeof feedback.overallFeedback !== 'string') {
        throw new Error('Invalid feedback format - missing or invalid required fields');
      }

      // Allow empty arrays for pointsAwarded and improvements
      if (!Array.isArray(feedback.pointsAwarded)) feedback.pointsAwarded = [];
      if (!Array.isArray(feedback.improvements)) feedback.improvements = [];

      return NextResponse.json(feedback);
    } catch (e) {
      console.error('Parse error:', e);
      console.error('Raw content:', data.choices[0].message.content);
      throw new Error('Failed to parse GPT response');
    }
  } catch (error: any) {
    console.error('Error in mark-answer route:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}