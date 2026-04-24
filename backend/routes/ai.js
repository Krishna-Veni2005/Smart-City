const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const admin = require('../config/firebaseAdmin');

// AI SDKs
const Anthropic = require('@anthropic-ai/sdk');
const OpenAI = require('openai');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const anthropic = new Anthropic({ apiKey: process.env.CLAUDE_API_KEY || 'mock' });
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || 'mock' });
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'mock');

const SYSTEM_PROMPT = "You are the SmartHub AI City Assistant. You help users with city services, bills, navigation, and general information.";

router.post('/', verifyToken, async (req, res) => {
  const { messages, modelProvider } = req.body;
  const userId = req.user.uid;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  // Save incoming user message to Firestore
  try {
     const lastMessage = messages[messages.length - 1];
     if (lastMessage && lastMessage.role === 'user') {
       await admin.firestore()
         .collection('users')
         .doc(userId)
         .collection('chatHistory')
         .add({
           role: 'user',
           content: lastMessage.content,
           timestamp: admin.firestore.FieldValue.serverTimestamp()
         });
     }
  } catch (err) {
     console.error("Firestore save exception:", err);
  }

  let fullResponse = "";

  try {
    if (modelProvider === 'openai') {
      const stream = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          ...messages
        ],
        stream: true,
      });
      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content || '';
        if (text) {
          fullResponse += text;
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }
    } 
    else if (modelProvider === 'gemini') {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro", systemInstruction: SYSTEM_PROMPT });
      const geminiMessages = messages.map(m => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }]
      }));
      const stream = await model.generateContentStream({
          contents: geminiMessages
      });
      for await (const chunk of stream) {
        const text = chunk.text();
        if (text) {
          fullResponse += text;
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }
    }
    else {
      // Default to Claude
      const stream = await anthropic.messages.create({
        model: 'claude-3-5-sonnet-20240620',
        system: SYSTEM_PROMPT,
        max_tokens: 1024,
        messages: messages.map(m => ({ role: m.role, content: m.content })),
        stream: true
      });
      for await (const chunk of stream) {
        if (chunk.type === 'content_block_delta' && chunk.delta.text) {
          const text = chunk.delta.text;
          fullResponse += text;
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();

    // Save outgoing AI message to Firestore
    try {
         await admin.firestore()
           .collection('users')
           .doc(userId)
           .collection('chatHistory')
           .add({
             role: 'assistant',
             content: fullResponse,
             timestamp: admin.firestore.FieldValue.serverTimestamp()
           });
    } catch (err) {
         console.error("Firestore save exception:", err);
    }

  } catch (error) {
    console.error("AI Streaming error:", error);
    res.write(`data: ${JSON.stringify({ text: `\n\n[System Error: ${error.message || 'API request failed'}]` })}\n\n`);
    res.write('data: [DONE]\n\n');
    res.end();
  }
});

module.exports = router;
