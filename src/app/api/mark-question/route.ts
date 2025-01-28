import OpenAI from 'openai';
import { NextResponse } from 'next/server';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const { question, maxMarks, studentResponse, level, subject, board } = await req.json();

    const prompt = `You are marking a ${level} ${subject} exam response as a teacher. 

Question: ${question}
Maximum Marks: ${maxMarks}
Student's Response: ${studentResponse}

STEP 1 - Non-Answer Check
For blank/non-serious responses, return:
{
  "score": 0,
  "feedback": "No valid response provided."
}

STEP 2 - Technical Assessment
Marking criteria:
1. Award marks only for demonstrated technical knowledge
2. Scale requirements to maximum marks:
   • 1-2 marks: Key technical point
   • 3-4 marks: Multiple technical points
   • 5+ marks: Comprehensive explanation
3. Zero marks for incorrect technical statements
4. Partial marks for specific correct points
5. No marks for vague statements without technical detail

Return:
{
  "score": number,  // Whole numbers only
  "feedback": string  // Brief note highlighting key missing/incorrect points
}

Feedback style:
- Concise and direct
- Focus on technical points missing/needed
- Professional tone appropriate for exam marking
- 1-2 short sentences maximum

Example feedback:
"Good outline of basic concepts. Include detail on [specific technical element] to improve."`;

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