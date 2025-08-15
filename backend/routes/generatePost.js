// routes/generatePost.js
import express from 'express';
import axios from 'axios';

const router = express.Router();

router.post('/generate-post', async (req, res) => {
  const {
    companyName,
    certificateName,
    issuedBy,
    completionDate,
    skillsUsed = [],
    personalMessage,
    hashtags = [],
    highlights = [],
    url,
  } = req.body;

  const prompt = `You are an AI assistant helping users craft professional and engaging LinkedIn posts.

Generate a natural LinkedIn post paragraph based on the following details:

Company Name: ${companyName}
Certificate Name: ${certificateName}
Issued By: ${issuedBy}
Completion Date: ${completionDate}
Skills/Tools Used: ${skillsUsed.join(', ')}
Personal Message: ${personalMessage}
Highlights: ${highlights.join(', ')}
Hashtags: ${hashtags.join(', ')}
URL: ${url || 'N/A'}

Instructions:

Start with a confident and warm tone like "I'm honored to share that". or "I'm successfully completed" or "I'm excited to announce that or "I'm proud to share that". or "I'm thrilled to share that". 

Highlight the certification and its relevance.

Include tools/skills naturally.

Use hashtags smoothly at the end.

Vary sentence structure. Make it human-like.

Do not use bullet points.

add some expresive emojis.

just give the post paragraph.
`; // same prompt as before

  try {
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'meta-llama/llama-3-8b-instruct',
        messages: [
          { role: 'system', content: 'You are a helpful assistant that writes polished LinkedIn posts.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.8,
        max_tokens: 300
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'http://localhost:5173',
          'X-Title': 'LinkedIn Post Generator'
        }
      }
    );

    const post = response.data.choices?.[0]?.message?.content;
    if (post) {
      res.json({ post });
    } else {
      res.status(500).json({ error: 'No response from AI.' });
    }
  } catch (error) {
    console.error('OpenRouter error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to generate post.' });
  }
});

export default router;
