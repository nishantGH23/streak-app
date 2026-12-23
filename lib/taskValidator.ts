import { groqChat } from "./groq";

export async function validateTaskWithAI(
  title: string,
  description: string,
  difficulty: string
): Promise<{ isRelevant: boolean; reason: string }> {
  try {
    const prompt = `
You are an **AI task validator** for a gamified productivity app.

First check that the task is clear, realistic, and meaningful for learning, fitness, creativity, self-care, or work.
Reject jokes, trivial actions like blinking, vague tasks, and impossible tasks at every reward tier.

For a valid task, estimate its effort from the title and description independently of the selected difficulty.
- EASY effort includes small habits or chores such as making the bed or stretching for 5 minutes.
- MEDIUM effort requires sustained focus or effort for at least 20 minutes, typically 30–90 minutes, such as a 45-minute workout.
- HARD effort involves challenging, sustained work requiring skill or planning, such as developing and testing a feature over 3 hours.

The selected difficulty is the reward tier the user wants. Users may always choose a lower reward.
- EASY effort allows EASY only.
- MEDIUM effort allows EASY or MEDIUM.
- HARD effort allows EASY, MEDIUM, or HARD.

Return isRelevant true and reason "Task valid" for every allowed choice, even when the task is much harder than the selected tier.
Return isRelevant false and reason "Difficulty mismatch" only when the selected tier exceeds the task's effort.
For example, developing and testing a feature over 3 hours at EASY is valid. Stretching for 5 minutes at HARD is a difficulty mismatch.

Respond **strictly in JSON format only**:
{
  "isRelevant": true or false,
  "reason": "Choose only from: 'Task valid', 'Invalid task', 'Inappropriate task', 'Difficulty mismatch'"
}
`;

    const cleanText = await groqChat(prompt, JSON.stringify({ title, description, difficulty }), true);

    let parsed;
    try {
      parsed = JSON.parse(cleanText);

      // Validate the JSON structure
      if (
        typeof parsed.isRelevant !== "boolean" ||
        typeof parsed.reason !== "string" ||
        !["Task valid", "Invalid task", "Inappropriate task", "Difficulty mismatch"].includes(parsed.reason)
      ) {
        throw new Error("Malformed AI output");
      }
    } catch {
      parsed = { isRelevant: false, reason: "Invalid AI response" };
    }

    return parsed;
  } catch (error) {
    console.error("AI validation error:", error);
    return { isRelevant: false, reason: "AI validation failed" };
  }
}
