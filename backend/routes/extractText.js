import express from 'express';
import Tesseract from 'tesseract.js';
import { PDFExtract } from 'pdf.js-extract';
import { writeFile, unlink, mkdir } from 'fs/promises';
import { join } from 'path';
import axios from 'axios';
import multer from 'multer';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (validTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, and PDF are allowed.'), false);
    }
  },
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

router.post('/extract-text', upload.single('file'), async (req, res) => {
  console.log('Received request at /api/extract-text');
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded.' });
  }

  let outputFile;
  try {
    let text = '';
    const outputDir = join(process.cwd(), 'temp');

    // Ensure temp directory exists
    await mkdir(outputDir, { recursive: true });

    if (req.file.mimetype === 'application/pdf') {
      // Validate PDF buffer
      if (!req.file.buffer || req.file.buffer.length === 0) {
        throw new Error('Invalid or empty PDF buffer');
      }
      console.log('PDF buffer length:', req.file.buffer.length);

      // Try direct text extraction with pdf.js-extract
      console.log('Attempting direct PDF text extraction with pdf.js-extract...');
      const pdfExtract = new PDFExtract();
      const data = await pdfExtract.extractBuffer(req.file.buffer, { firstPage: 1, lastPage: 1 });
      text = data.pages
        .flatMap(page => page.content.map(item => item.str))
        .join(' ')
        .trim();

      if (!text) {
        console.warn('pdf.js-extract extracted no text; likely a scanned PDF');
        console.log('Falling back to Tesseract OCR on PDF...');

        // Save PDF to temporary file for Tesseract OCR
        outputFile = join(outputDir, `temp-${Date.now()}.pdf`);
        console.log('Saving PDF to temporary file:', outputFile);
        await writeFile(outputFile, req.file.buffer);

        // Use Tesseract to perform OCR directly on the PDF
        const { data: { text: extractedText } } = await Tesseract.recognize(
          outputFile,
          'eng',
          { logger: (m) => console.log('Tesseract:', m) }
        );
        text = extractedText;

        if (!text.trim()) {
          throw new Error('No text extracted; PDF may be incompatible or contain no recognizable text');
        }
      }
    } else {
      // Handle images directly
      console.log('Processing image directly...');
      if (!req.file.buffer || req.file.buffer.length === 0) {
        throw new Error('Invalid or empty image buffer');
      }
      const { data: { text: extractedText } } = await Tesseract.recognize(
        req.file.buffer,
        'eng',
        { logger: (m) => console.log('Tesseract:', m) }
      );
      text = extractedText;
    }

    // Clean up extracted text
    const cleanedText = text
      .replace(/\n\s*\n/g, '\n')
      .replace(/[^\w\s,.\/-]/g, '')
      .trim();

    if (!cleanedText) {
      return res.status(400).json({ error: 'No text could be extracted from the file.' });
    }

    console.log('Extracted text:', cleanedText);
    res.json({ extractedText: cleanedText });
  } catch (error) {
    console.error('Text extraction error:', error.message);
    res.status(500).json({ error: `Failed to extract text: ${error.message}` });
  } finally {
    // Clean up temporary file if it exists
    if (outputFile) {
      try {
        await unlink(outputFile);
        console.log('Temporary file deleted:', outputFile);
      } catch (err) {
        if (err.code !== 'ENOENT') {
          console.error('Failed to delete temp file:', err.message);
        }
      }
    }
  }
});

router.post('/generate-caption', async (req, res) => {
  console.log('Received request at /api/generate-caption');
  const { extractedText } = req.body;

  if (!extractedText) {
    return res.status(400).json({ error: 'No extracted text provided.' });
  }

  const prompt = `You are an AI assistant helping users craft professional and engaging LinkedIn posts.

Based on the following extracted text from a certificate, generate a concise and professional LinkedIn caption:

Extracted Text: ${extractedText}

Instructions:
- Identify key details such as certificate name, issuing organization, recipient name, and skills (if mentioned).
- Create a natural, enthusiastic, and professional LinkedIn post.
- Keep it concise (100-150 words).
- Include relevant hashtags (e.g., #Certification, #ProfessionalDevelopment).
- If a URL is not provided, exclude it.
- Avoid bullet points and use varied sentence structure.
- Make it human-like and engaging.
`;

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
        max_tokens: 200,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'http://localhost:5173',
          'X-Title': 'LinkedIn Caption Generator'
        }
      }
    );

    const caption = response.data.choices?.[0]?.message?.content;
    if (caption) {
      res.json({ caption });
    } else {
      res.status(500).json({ error: 'No response from AI.' });
    }
  } catch (error) {
    console.error('Caption generation error:', error.response?.data || error.message);
    res.status(500).json({ error: `Failed to generate caption: ${error.message}` });
  }
});

export default router;