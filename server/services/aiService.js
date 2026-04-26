const { basePrompt, modes } = require("./philosophyPrompts");

async function generateResponse(message, mode = "default") {
  const systemPrompt = basePrompt + (modes[mode] || "");

  return `Kamil (${mode} mode):

You said: "${message}"

Think deeply:
Are you reacting emotionally, or acting with reason?

What would wisdom suggest here?`;
}

module.exports = { generateResponse };
