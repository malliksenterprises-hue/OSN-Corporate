// Explicitly opt in once all participating staff app clients use the same Cognito domain.
/** @param {boolean} sharedSession @returns {Record<string, string>} */
export function staffLoginPrompt(sharedSession) {
  return sharedSession ? {} : { prompt: "login" };
}
