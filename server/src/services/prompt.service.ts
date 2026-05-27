import { AssignmentDocument } from '../models/assignment.model';

export const buildStructuredPrompt = (assignment: AssignmentDocument): string => {
  const types = assignment.questionTypes.join(', ') || 'mixed';
  const hasMcq = assignment.questionTypes.some((t) =>
    t.toLowerCase().includes('mcq')
  );
  const hasShort = assignment.questionTypes.some((t) =>
    t.toLowerCase().includes('short')
  );
  const hasLong = assignment.questionTypes.some((t) =>
    t.toLowerCase().includes('long')
  );

  const answerRules = [
    'CRITICAL: Every question object MUST include "correctAnswer" (saved to the database for the published answer key).',
    hasMcq
      ? '- MCQ: correctAnswer = single letter A, B, C, or D only. Put stem + options A) B) C) D) in "text".'
      : '',
    hasShort || hasLong
      ? '- Short / long: correctAnswer = complete model answer (1–4 sentences with key points).'
      : '',
    '- Never embed the answer inside "text" — only in "correctAnswer".',
  ]
    .filter(Boolean)
    .join('\n');

  return `
You are an expert exam paper generator.

Create a question paper as JSON only (no markdown, no extra text).

Assignment details:
- Title: ${assignment.title}
- Due date: ${assignment.dueDate.toISOString().split('T')[0]}
- Question types: ${types}
- Total questions required: ${assignment.totalQuestions}
- Total marks required: ${assignment.totalMarks}
- Teacher instructions: ${assignment.instructions || 'None'}
- Topic / input from teacher: ${assignment.inputText}

${answerRules}

Rules:
1. Use sections labeled "A", "B", "C", etc.
2. Each question: text, difficulty (easy | medium | hard), marks (number), type, correctAnswer (required string)
3. Sum of all question marks = ${assignment.totalMarks}
4. Total questions = ${assignment.totalQuestions}
5. Distribute difficulty across easy, medium, and hard

Return ONLY this JSON shape:
{
  "sections": [
    {
      "label": "A",
      "title": "Section title",
      "questions": [
        {
          "text": "What is 2+2? A) 3 B) 4 C) 5 D) 6",
          "difficulty": "easy",
          "marks": 2,
          "type": "mcq",
          "correctAnswer": "B"
        },
        {
          "text": "Define electroplating and explain its purpose.",
          "difficulty": "easy",
          "marks": 2,
          "type": "short",
          "correctAnswer": "Electroplating deposits a metal layer using electric current to prevent corrosion or improve appearance."
        }
      ]
    }
  ]
}
`.trim();
};
