export const SKILL_MESSAGES_KEY = "skillSwapMessages";

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function readSkillMessages() {
  try {
    const messages = JSON.parse(
      localStorage.getItem(SKILL_MESSAGES_KEY) || "[]"
    );

    if (!Array.isArray(messages)) {
      throw new TypeError("Saved messages must be an array.");
    }

    return messages.filter(isRecord);
  } catch (error) {
    console.error("Unable to load saved messages:", error);
    return [];
  }
}
