// Kamil self-improvement: proposes changes, never applies them.
// A human (Zain) reviews and merges. No auto-deploy, no secret access.
const fs = require("fs"); const path = require("path");
function proposeImprovements(feedback = []) {
  const notes = Array.isArray(feedback) ? feedback.slice(-50) : [];
  const proposals = [];
  const text = notes.join(" ").toLowerCase();
  if (text.includes("too long")) proposals.push({ file:"server/services/philosophyPrompts.js", change:"Reduce max reply length in basePrompt from 180 to 120 words.", reason:"Users said replies too long." });
  if (text.includes("poetry") || text.includes("poem")) proposals.push({ file:"server/services/philosophyPrompts.js", change:"Strengthen poetry mode examples and imagery guidance.", reason:"Users ask for poetry." });
  if (!proposals.length) proposals.push({ file:"server/services/philosophyPrompts.js", change:"Review recent chats, tighten prompts, add one new reflective question style.", reason:"Routine weekly review." });
  return { generatedAt:new Date().toISOString(), requiresHumanApproval:true, proposals };
}
function writeProposalFile(dir = path.join(__dirname, "..", "proposals")) {
  fs.mkdirSync(dir, { recursive:true });
  const file = path.join(dir, `proposal-${Date.now()}.json`);
  fs.writeFileSync(file, JSON.stringify(proposeImprovements(), null, 2));
  return file;
}
module.exports = { proposeImprovements, writeProposalFile };
