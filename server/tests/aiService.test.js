const test = require("node:test"); const assert = require("node:assert");
const { generateResponse, cleanMode } = require("../services/aiService");
test("unknown mode falls back to default", ()=>assert.equal(cleanMode("nope"), "default"));
test("empty message prompts user", async ()=>assert.match(await generateResponse(""), /Ask me/));
test("offline reply works without API key", async ()=>{ delete process.env.AI_API_KEY; assert.match(await generateResponse("I feel stuck","stoic"), /control/); });
