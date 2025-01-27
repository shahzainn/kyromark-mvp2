import OpenAI from 'openai';
import { NextResponse } from 'next/server';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const { question, maxMarks, studentResponse, level, subject, board } = await req.json();

    const prompt = `You are marking a ${level} ${subject} exam response. You must be strict and accurate.

Question: ${question}
Maximum Marks: ${maxMarks}
Student's Response: ${studentResponse}

FIRST: Check if response is a non-answer. Return score 0 if the response:
- Is empty, blank, or only whitespace
- Contains only punctuation/special characters
- Is a variant of "idk", "don't know", "?", ".", "-", "tbd", "pass"
- Is random characters/keyboard mashing
- Contains only emojis
- Only repeats the question
- Is clearly a joke/non-serious attempt

If it's a non-answer, return:
{
  "score": 0,
  "feedback": "No attempt at answering the question."
}

THEN: For valid attempts, marking must be:
1. Based ONLY on demonstrated technical understanding
2. Scaled appropriately to max marks (more depth needed for higher mark questions)
3. Zero marks for ANY technically incorrect statements
4. Partial marks ONLY when specific correct points are made
5. No marks for vague/generic statements without technical detail

Return:
{
  "score": number,  // Whole numbers only
  "feedback": string  // 1-2 clear sentences pointing out major issues/omissions
}`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are an experienced Computer Science teacher who marks exam questions fairly and provides constructive feedback."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 500,
    });

    const response = completion.choices[0].message?.content;
    
    if (!response) {
      throw new Error('No response from OpenAI');
    }

    // Parse the JSON response
    const feedbackData = JSON.parse(response);

    return NextResponse.json(feedbackData);

  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Failed to generate feedback' },
      { status: 500 }
    );
  }
} 