import Groq from 'groq-sdk';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdf = require('pdf-parse');
import mammoth from 'mammoth';
import PDFDocument from 'pdfkit';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';

// Lazy-init Groq client
let groqClient;
function getGroq() {
  if (!groqClient) groqClient = new Groq({ apiKey: process.env.GROQ_API_KEY });
  return groqClient;
}

// Helper: call Groq and parse JSON
async function callGroqJSON(prompt) {
  const groq = getGroq();
  const response = await groq.chat.completions.create({
    model: 'llama-3.1-8b-instant',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.3,
    max_tokens: 2048,
  });
  const text = response.choices[0]?.message?.content?.trim();
  if (!text) throw new Error('Empty response from AI');
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('Failed to parse AI response');
  return JSON.parse(jsonMatch[0]);
}

// Helper: call Groq for text
async function callGroqText(prompt) {
  const groq = getGroq();
  const response = await groq.chat.completions.create({
    model: 'llama-3.1-8b-instant',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.4,
    max_tokens: 2048,
  });
  return response.choices[0]?.message?.content?.trim() || '';
}

// Extract text from uploaded file
const extractTextFromFile = async (buffer, mimetype) => {
  if (mimetype === 'application/pdf') {
    const data = await pdf(buffer);
    return data.text;
  } else {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }
};

// ==================== TEMPLATE DEFINITIONS ====================
const TEMPLATES = {
  standard: [
    { id: 'modern', name: 'Modern', description: 'Clean modern layout with accent colors', category: 'standard' },
    { id: 'professional', name: 'Professional', description: 'Traditional professional format', category: 'standard' },
    { id: 'minimal', name: 'Minimal', description: 'Simple and elegant minimal design', category: 'standard' },
  ],
  latex: [
    { id: 'software_engineer', name: 'Software Engineer', description: 'Optimized for software engineering roles', category: 'latex' },
    { id: 'data_science', name: 'Data Science', description: 'Tailored for data science & ML positions', category: 'latex' },
    { id: 'research_resume', name: 'Research', description: 'Academic and research-focused layout', category: 'latex' },
  ],
};

// ==================== GET /api/resume/templates ====================
export const getTemplates = (req, res) => {
  res.json(TEMPLATES);
};

// ==================== POST /api/resume/improve-content ====================
export const improveContent = async (req, res) => {
  try {
    const { resumeData, jobDescription } = req.body;
    if (!resumeData) return res.status(400).json({ message: 'Resume data is required' });

    const prompt = `You are a professional resume writer. Improve the following resume content to be more impactful, ATS-friendly, and professional.

RESUME DATA:
${JSON.stringify(resumeData, null, 2)}

${jobDescription ? `TARGET JOB DESCRIPTION:\n${jobDescription}` : ''}

Return ONLY a valid JSON object with the SAME structure but improved content:
{
  "name": "${resumeData.name || ''}",
  "email": "${resumeData.email || ''}",
  "phone": "${resumeData.phone || ''}",
  "linkedin": "${resumeData.linkedin || ''}",
  "github": "${resumeData.github || ''}",
  "summary": "improved 2-3 sentence professional summary",
  "skills": ["improved skill list"],
  "experience": [
    {
      "company": "company name",
      "role": "role",
      "duration": "duration",
      "points": ["improved bullet point with action verb and quantified achievement"]
    }
  ],
  "projects": [
    {
      "title": "project title",
      "description": "improved project description with impact",
      "technologies": "tech stack"
    }
  ],
  "education": [
    {
      "degree": "degree",
      "university": "university",
      "year": "year",
      "cgpa": "cgpa"
    }
  ],
  "certifications": ["cert1"]
}

RULES:
- Use strong action verbs (Developed, Architected, Implemented, Optimized)
- Add quantified metrics where possible
- Keep factual info accurate, only improve wording
- Tailor language to ATS scanning`;

    const improved = await callGroqJSON(prompt);
    res.json(improved);
  } catch (error) {
    console.error('Content improvement error:', error);
    res.status(500).json({ message: error.message || 'Failed to improve content' });
  }
};

// ==================== POST /api/resume/generate-from-template ====================
export const generateFromTemplate = async (req, res) => {
  try {
    const { templateCategory, templateId, resumeData, jobDescription } = req.body;
    if (!templateId || !resumeData) return res.status(400).json({ message: 'Template and resume data are required' });

    // Generate score + suggestions
    const scorePrompt = `Analyze this resume against the job description and return ONLY valid JSON:
RESUME: ${JSON.stringify(resumeData)}
JOB DESCRIPTION: ${jobDescription || 'General software role'}

{
  "resumeScore": <0-100>,
  "missingSkills": ["skill1", "skill2"],
  "suggestions": ["suggestion1", "suggestion2", "suggestion3"]
}`;

    let analysis = { resumeScore: 0, missingSkills: [], suggestions: [] };
    try { analysis = await callGroqJSON(scorePrompt); } catch { /* non-critical */ }

    // Generate PDF based on template style
    res.setHeader('Content-Type', 'application/json');

    // We return the analysis + confirmation, PDF is generated via /download endpoint
    res.json({
      success: true,
      resumeData,
      templateCategory,
      templateId,
      resumeScore: analysis.resumeScore || 0,
      missingSkills: analysis.missingSkills || [],
      suggestions: analysis.suggestions || [],
    });
  } catch (error) {
    console.error('Template generation error:', error);
    res.status(500).json({ message: error.message || 'Failed to generate resume' });
  }
};

// ==================== POST /api/resume/download-template ====================
export const downloadTemplate = async (req, res) => {
  try {
    const { templateCategory, templateId, resumeData, format } = req.body;
    if (!resumeData) return res.status(400).json({ message: 'Resume data is required' });

    if (format === 'docx') {
      return generateDocx(resumeData, res);
    }

    // PDF generation
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="resume_${resumeData.name?.replace(/\s+/g, '_') || 'generated'}.pdf"`);

    if (templateCategory === 'latex') {
      return generateLatexStylePDF(templateId, resumeData, res);
    } else {
      return generateStandardPDF(templateId, resumeData, res);
    }
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ message: error.message || 'Failed to generate download' });
  }
};

// ==================== STANDARD PDF TEMPLATES ====================
function generateStandardPDF(templateId, data, res) {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  doc.pipe(res);

  const colors = {
    modern: { primary: '#2563eb', secondary: '#1e40af', accent: '#3b82f6', text: '#1f2937', light: '#6b7280' },
    professional: { primary: '#1e3a5f', secondary: '#2d5986', accent: '#4a90d9', text: '#111827', light: '#6b7280' },
    minimal: { primary: '#111827', secondary: '#374151', accent: '#6b7280', text: '#111827', light: '#9ca3af' },
  };
  const c = colors[templateId] || colors.modern;

  // Header
  if (templateId === 'modern') {
    doc.rect(0, 0, 612, 80).fill(c.primary);
    doc.fontSize(24).font('Helvetica-Bold').fillColor('#ffffff').text(data.name || '', 50, 20, { align: 'center' });
    const contact = [data.email, data.phone, data.linkedin, data.github].filter(Boolean).join('  |  ');
    doc.fontSize(9).font('Helvetica').fillColor('#e0e0e0').text(contact, 50, 50, { align: 'center' });
    doc.y = 95;
  } else if (templateId === 'professional') {
    doc.fontSize(22).font('Helvetica-Bold').fillColor(c.primary).text(data.name || '', { align: 'center' });
    doc.moveDown(0.2);
    doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor(c.accent).lineWidth(2).stroke();
    doc.moveDown(0.3);
    const contact = [data.email, data.phone, data.linkedin, data.github].filter(Boolean).join('  •  ');
    doc.fontSize(9).font('Helvetica').fillColor(c.light).text(contact, { align: 'center' });
    doc.moveDown(0.5);
  } else {
    doc.fontSize(20).font('Helvetica-Bold').fillColor(c.primary).text(data.name || '', { align: 'left' });
    const contact = [data.email, data.phone, data.linkedin, data.github].filter(Boolean).join('  |  ');
    doc.fontSize(8.5).font('Helvetica').fillColor(c.light).text(contact);
    doc.moveDown(0.3);
    doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor('#e5e7eb').lineWidth(0.5).stroke();
    doc.moveDown(0.5);
  }

  const addSection = (title) => {
    doc.moveDown(0.3);
    if (templateId === 'modern') {
      doc.fontSize(12).font('Helvetica-Bold').fillColor(c.primary).text(title.toUpperCase());
      doc.moveTo(50, doc.y + 2).lineTo(200, doc.y + 2).strokeColor(c.accent).lineWidth(1.5).stroke();
    } else if (templateId === 'professional') {
      doc.fontSize(12).font('Helvetica-Bold').fillColor(c.primary).text(title);
      doc.moveTo(50, doc.y + 1).lineTo(545, doc.y + 1).strokeColor(c.accent).lineWidth(0.5).stroke();
    } else {
      doc.fontSize(10).font('Helvetica-Bold').fillColor(c.secondary).text(title.toUpperCase(), { characterSpacing: 1.5 });
    }
    doc.moveDown(0.3);
  };

  // Summary
  if (data.summary) {
    addSection('Professional Summary');
    doc.fontSize(9.5).font('Helvetica').fillColor(c.text).text(data.summary);
  }

  // Skills
  if (data.skills?.length) {
    addSection('Skills');
    doc.fontSize(9.5).font('Helvetica').fillColor(c.text).text(
      Array.isArray(data.skills) ? data.skills.join('  •  ') : data.skills
    );
  }

  // Experience
  if (data.experience?.length) {
    addSection('Experience');
    data.experience.forEach(exp => {
      doc.fontSize(10).font('Helvetica-Bold').fillColor(c.text).text(`${exp.role || ''} — ${exp.company || ''}`);
      doc.fontSize(8.5).font('Helvetica-Oblique').fillColor(c.light).text(exp.duration || '');
      (exp.points || []).forEach(pt => {
        doc.fontSize(9.5).font('Helvetica').fillColor(c.text).text(`• ${pt}`, { indent: 12 });
      });
      doc.moveDown(0.2);
    });
  }

  // Projects
  if (data.projects?.length) {
    addSection('Projects');
    data.projects.forEach(proj => {
      doc.fontSize(10).font('Helvetica-Bold').fillColor(c.text).text(proj.title || '');
      if (proj.technologies) doc.fontSize(8.5).font('Helvetica-Oblique').fillColor(c.light).text(proj.technologies);
      if (proj.description) doc.fontSize(9.5).font('Helvetica').fillColor(c.text).text(proj.description);
      doc.moveDown(0.2);
    });
  }

  // Education
  if (data.education?.length) {
    addSection('Education');
    data.education.forEach(edu => {
      doc.fontSize(10).font('Helvetica-Bold').fillColor(c.text).text(edu.degree || '');
      doc.fontSize(9.5).font('Helvetica').fillColor(c.light)
        .text(`${edu.university || ''}${edu.cgpa ? ' | CGPA: ' + edu.cgpa : ''} | ${edu.year || ''}`);
      doc.moveDown(0.15);
    });
  }

  // Certifications
  if (data.certifications?.length) {
    addSection('Certifications');
    data.certifications.forEach(cert => {
      doc.fontSize(9.5).font('Helvetica').fillColor(c.text).text(`• ${cert}`);
    });
  }

  doc.end();
}

// ==================== LATEX-STYLE PDF TEMPLATES ====================
function generateLatexStylePDF(templateId, data, res) {
  const doc = new PDFDocument({ margin: 48, size: 'A4' });
  doc.pipe(res);

  // LaTeX-style uses serif-like fonts, tighter spacing, academic feel
  const textColor = '#000000';
  const headerColor = '#1a1a1a';
  const ruleColor = '#333333';

  // Common header for all LaTeX templates
  doc.fontSize(18).font('Helvetica-Bold').fillColor(headerColor)
    .text(data.name || '', { align: 'center' });
  doc.moveDown(0.15);
  const contactParts = [data.email, data.phone, data.linkedin, data.github].filter(Boolean);
  doc.fontSize(9).font('Helvetica').fillColor('#444444')
    .text(contactParts.join('  |  '), { align: 'center' });
  doc.moveDown(0.2);
  doc.moveTo(48, doc.y).lineTo(547, doc.y).strokeColor(ruleColor).lineWidth(0.8).stroke();
  doc.moveDown(0.4);

  const addLatexSection = (title) => {
    doc.moveDown(0.2);
    if (templateId === 'software_engineer') {
      doc.fontSize(11).font('Helvetica-Bold').fillColor(headerColor).text(title.toUpperCase(), { characterSpacing: 0.8 });
      doc.moveTo(48, doc.y + 1).lineTo(547, doc.y + 1).strokeColor(ruleColor).lineWidth(0.4).stroke();
    } else if (templateId === 'data_science') {
      doc.fontSize(11.5).font('Helvetica-Bold').fillColor('#1a365d').text(title);
      doc.moveTo(48, doc.y + 1).lineTo(300, doc.y + 1).strokeColor('#2b6cb0').lineWidth(0.6).stroke();
    } else {
      doc.fontSize(10.5).font('Helvetica-Bold').fillColor(headerColor).text(title, { characterSpacing: 1 });
      doc.moveTo(48, doc.y).lineTo(547, doc.y).strokeColor('#999999').lineWidth(0.3).stroke();
    }
    doc.moveDown(0.25);
  };

  // Template-specific section ordering
  if (templateId === 'software_engineer') {
    // Education first for SWE
    if (data.education?.length) {
      addLatexSection('Education');
      data.education.forEach(edu => {
        doc.fontSize(10).font('Helvetica-Bold').fillColor(textColor).text(`${edu.degree || ''}`);
        doc.fontSize(9).font('Helvetica').fillColor('#555555')
          .text(`${edu.university || ''}${edu.cgpa ? '  •  CGPA: ' + edu.cgpa : ''}  •  ${edu.year || ''}`);
        doc.moveDown(0.15);
      });
    }

    if (data.skills?.length) {
      addLatexSection('Technical Skills');
      doc.fontSize(9.5).font('Helvetica').fillColor(textColor)
        .text(Array.isArray(data.skills) ? data.skills.join(',  ') : data.skills);
    }

    if (data.experience?.length) {
      addLatexSection('Experience');
      data.experience.forEach(exp => {
        doc.fontSize(10).font('Helvetica-Bold').fillColor(textColor)
          .text(`${exp.role || ''} — ${exp.company || ''}`, { continued: false });
        doc.fontSize(8.5).font('Helvetica-Oblique').fillColor('#666666').text(exp.duration || '');
        (exp.points || []).forEach(pt => {
          doc.fontSize(9.5).font('Helvetica').fillColor(textColor).text(`• ${pt}`, { indent: 10 });
        });
        doc.moveDown(0.2);
      });
    }

    if (data.projects?.length) {
      addLatexSection('Projects');
      data.projects.forEach(proj => {
        const titleLine = proj.technologies ? `${proj.title} — ${proj.technologies}` : proj.title;
        doc.fontSize(10).font('Helvetica-Bold').fillColor(textColor).text(titleLine || '');
        if (proj.description) doc.fontSize(9.5).font('Helvetica').fillColor(textColor).text(proj.description);
        doc.moveDown(0.15);
      });
    }
  } else if (templateId === 'data_science') {
    // Summary first for data science
    if (data.summary) {
      addLatexSection('Professional Summary');
      doc.fontSize(9.5).font('Helvetica').fillColor(textColor).text(data.summary);
    }

    if (data.skills?.length) {
      addLatexSection('Technical Skills');
      doc.fontSize(9.5).font('Helvetica').fillColor(textColor)
        .text(Array.isArray(data.skills) ? data.skills.join(',  ') : data.skills);
    }

    if (data.experience?.length) {
      addLatexSection('Experience');
      data.experience.forEach(exp => {
        doc.fontSize(10).font('Helvetica-Bold').fillColor(textColor)
          .text(`${exp.role || ''} — ${exp.company || ''}`);
        doc.fontSize(8.5).font('Helvetica-Oblique').fillColor('#666666').text(exp.duration || '');
        (exp.points || []).forEach(pt => {
          doc.fontSize(9.5).font('Helvetica').fillColor(textColor).text(`• ${pt}`, { indent: 10 });
        });
        doc.moveDown(0.2);
      });
    }

    if (data.projects?.length) {
      addLatexSection('Projects');
      data.projects.forEach(proj => {
        doc.fontSize(10).font('Helvetica-Bold').fillColor(textColor).text(proj.title || '');
        if (proj.technologies) doc.fontSize(8.5).font('Helvetica-Oblique').fillColor('#666666').text(`Technologies: ${proj.technologies}`);
        if (proj.description) doc.fontSize(9.5).font('Helvetica').fillColor(textColor).text(proj.description);
        doc.moveDown(0.15);
      });
    }

    if (data.education?.length) {
      addLatexSection('Education');
      data.education.forEach(edu => {
        doc.fontSize(10).font('Helvetica-Bold').fillColor(textColor)
          .text(`${edu.degree || ''} — ${edu.university || ''}`);
        doc.fontSize(9).font('Helvetica').fillColor('#555555')
          .text(`${edu.year || ''}${edu.cgpa ? '  •  CGPA: ' + edu.cgpa : ''}`);
        doc.moveDown(0.1);
      });
    }
  } else {
    // Research template — education + research first
    if (data.summary) {
      addLatexSection('Research Interests');
      doc.fontSize(9.5).font('Helvetica').fillColor(textColor).text(data.summary);
    }

    if (data.education?.length) {
      addLatexSection('Education');
      data.education.forEach(edu => {
        doc.fontSize(10).font('Helvetica-Bold').fillColor(textColor).text(edu.degree || '');
        doc.fontSize(9).font('Helvetica').fillColor('#555555')
          .text(`${edu.university || ''}  •  ${edu.year || ''}${edu.cgpa ? '  •  CGPA: ' + edu.cgpa : ''}`);
        doc.moveDown(0.1);
      });
    }

    if (data.experience?.length) {
      addLatexSection('Research Experience');
      data.experience.forEach(exp => {
        doc.fontSize(10).font('Helvetica-Bold').fillColor(textColor)
          .text(`${exp.role || ''} — ${exp.company || ''}`);
        doc.fontSize(8.5).font('Helvetica-Oblique').fillColor('#666666').text(exp.duration || '');
        (exp.points || []).forEach(pt => {
          doc.fontSize(9.5).font('Helvetica').fillColor(textColor).text(`• ${pt}`, { indent: 10 });
        });
        doc.moveDown(0.2);
      });
    }

    if (data.projects?.length) {
      addLatexSection('Publications & Projects');
      data.projects.forEach(proj => {
        doc.fontSize(10).font('Helvetica-Bold').fillColor(textColor).text(proj.title || '');
        if (proj.description) doc.fontSize(9.5).font('Helvetica').fillColor(textColor).text(proj.description);
        if (proj.technologies) doc.fontSize(8.5).font('Helvetica-Oblique').fillColor('#666666').text(proj.technologies);
        doc.moveDown(0.15);
      });
    }

    if (data.skills?.length) {
      addLatexSection('Technical Skills');
      doc.fontSize(9.5).font('Helvetica').fillColor(textColor)
        .text(Array.isArray(data.skills) ? data.skills.join(',  ') : data.skills);
    }
  }

  // Certifications for all templates
  if (data.certifications?.length) {
    addLatexSection(templateId === 'research_resume' ? 'Certifications & Awards' : 'Certifications');
    data.certifications.forEach(cert => {
      doc.fontSize(9.5).font('Helvetica').fillColor(textColor).text(`• ${cert}`);
    });
  }

  doc.end();
}

// ==================== DOCX GENERATION ====================
function generateDocx(data, res) {
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  res.setHeader('Content-Disposition', `attachment; filename="resume_${data.name?.replace(/\s+/g, '_') || 'generated'}.docx"`);

  const children = [];
  children.push(new Paragraph({ text: data.name || '', heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER }));
  const contact = [data.email, data.phone, data.linkedin, data.github].filter(Boolean).join(' | ');
  children.push(new Paragraph({ children: [new TextRun({ text: contact, size: 20 })], alignment: AlignmentType.CENTER }));

  if (data.summary) {
    children.push(new Paragraph({ text: 'Professional Summary', heading: HeadingLevel.HEADING_1 }));
    children.push(new Paragraph({ text: data.summary }));
  }
  if (data.skills?.length) {
    children.push(new Paragraph({ text: 'Skills', heading: HeadingLevel.HEADING_1 }));
    children.push(new Paragraph({ text: Array.isArray(data.skills) ? data.skills.join(' • ') : data.skills }));
  }
  if (data.experience?.length) {
    children.push(new Paragraph({ text: 'Experience', heading: HeadingLevel.HEADING_1 }));
    data.experience.forEach(exp => {
      children.push(new Paragraph({ children: [new TextRun({ text: `${exp.role} — ${exp.company}`, bold: true })] }));
      children.push(new Paragraph({ children: [new TextRun({ text: exp.duration || '', italics: true })] }));
      (exp.points || []).forEach(pt => children.push(new Paragraph({ text: `• ${pt}` })));
    });
  }
  if (data.projects?.length) {
    children.push(new Paragraph({ text: 'Projects', heading: HeadingLevel.HEADING_1 }));
    data.projects.forEach(proj => {
      children.push(new Paragraph({ children: [new TextRun({ text: proj.title || '', bold: true })] }));
      if (proj.technologies) children.push(new Paragraph({ children: [new TextRun({ text: proj.technologies, italics: true })] }));
      if (proj.description) children.push(new Paragraph({ text: proj.description }));
    });
  }
  if (data.education?.length) {
    children.push(new Paragraph({ text: 'Education', heading: HeadingLevel.HEADING_1 }));
    data.education.forEach(edu => {
      children.push(new Paragraph({ children: [new TextRun({ text: edu.degree || '', bold: true })] }));
      children.push(new Paragraph({ text: `${edu.university || ''}${edu.cgpa ? ' | CGPA: ' + edu.cgpa : ''} | ${edu.year || ''}` }));
    });
  }
  if (data.certifications?.length) {
    children.push(new Paragraph({ text: 'Certifications', heading: HeadingLevel.HEADING_1 }));
    data.certifications.forEach(c => children.push(new Paragraph({ text: `• ${c}` })));
  }

  const docFile = new Document({ sections: [{ children }] });
  Packer.toBuffer(docFile).then(buffer => res.send(buffer));
}

// ==================== EXISTING ENDPOINTS (kept for backward compat) ====================

export const extractSkills = async (req, res) => {
  try {
    const { jobDescription } = req.body;
    if (!jobDescription?.trim()) return res.status(400).json({ message: 'Job description is required' });

    const prompt = `Analyze the following job description and extract the top 10-15 required technical and professional skills.

JOB DESCRIPTION:
${jobDescription}

Return ONLY a valid JSON object (no markdown, no code blocks):
{
  "skills": ["skill1", "skill2"],
  "jobTitle": "detected job title",
  "experienceLevel": "entry/mid/senior"
}

Extract 10-15 specific relevant skills ordered by importance.`;

    const data = await callGroqJSON(prompt);
    res.json(data);
  } catch (error) {
    console.error('Skill extraction error:', error);
    res.status(500).json({ message: error.message || 'Failed to extract skills' });
  }
};

export const generateResumeV2 = async (req, res) => {
  try {
    const { selectedSkills, jobDescription, resumeText } = req.body;
    if (!selectedSkills?.length) return res.status(400).json({ message: 'Selected skills are required' });
    if (!jobDescription?.trim()) return res.status(400).json({ message: 'Job description is required' });
    if (!resumeText?.trim()) return res.status(400).json({ message: 'Resume text is required' });

    const prompt = `You are an expert ATS resume writer. Generate an optimized resume, match score, and suggestions.

RESUME: ${resumeText}
JOB DESCRIPTION: ${jobDescription}
SKILLS TO HIGHLIGHT: ${selectedSkills.join(', ')}

Return ONLY valid JSON:
{
  "name": "full name",
  "email": "email",
  "phone": "phone",
  "summary": "tailored 2-3 sentence summary",
  "skills": ${JSON.stringify(selectedSkills)},
  "experience": [{"company":"","role":"","duration":"","points":[""]}],
  "education": [{"institution":"","degree":"","year":"","cgpa":""}],
  "achievements": [""],
  "resumeScore": 0,
  "missingSkills": [""],
  "suggestions": [""]
}`;

    const data = await callGroqJSON(prompt);
    res.json(data);
  } catch (error) {
    console.error('Resume generation error:', error);
    res.status(500).json({ message: error.message || 'Failed to generate resume' });
  }
};

export const generateResume = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Resume file is required' });
    const { jobDescription } = req.body;
    if (!jobDescription) return res.status(400).json({ message: 'Job description is required' });

    const resumeText = await extractTextFromFile(req.file.buffer, req.file.mimetype);

    const prompt = `You are a professional resume writer. Rewrite this resume to match the job.

RESUME: ${resumeText}
JOB DESCRIPTION: ${jobDescription}

Return ONLY valid JSON:
{"name":"","email":"","phone":"","summary":"","skills":[],"experience":[{"company":"","role":"","duration":"","points":[]}],"education":[{"institution":"","degree":"","year":"","cgpa":""}],"achievements":[]}`;

    const data = await callGroqJSON(prompt);
    res.json(data);
  } catch (error) {
    console.error('Resume generation error:', error);
    res.status(500).json({ message: error.message || 'Failed to generate resume' });
  }
};

export const parseResumeFile = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Resume file is required' });
    const resumeText = await extractTextFromFile(req.file.buffer, req.file.mimetype);
    res.json({ resumeText });
  } catch (error) {
    console.error('File parse error:', error);
    res.status(500).json({ message: error.message || 'Failed to parse file' });
  }
};

export const downloadResume = async (req, res) => {
  try {
    const { resumeData, format } = req.body;
    if (!resumeData || !format) return res.status(400).json({ message: 'Resume data and format are required' });
    if (format === 'docx') return generateDocx(resumeData, res);
    generateStandardPDF('professional', resumeData, res);
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ message: error.message || 'Failed to generate download' });
  }
};
