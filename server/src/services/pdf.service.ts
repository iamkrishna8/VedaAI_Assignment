import PDFDocument from 'pdfkit';
import type { AssignmentDocument } from '../models/assignment.model';
import type { IGeneratedPaper } from '../types/assignment.types';

const extractMetaFromInstructions = (
  instructions: string | undefined
): {
  subject: string;
  className: string;
  duration: string;
} => {
  const raw = instructions ?? '';

  return {
    subject: raw.match(/Subject:\s*(.+)/i)?.[1]?.trim() ?? 'English',
    className: raw.match(/Class:\s*(.+)/i)?.[1]?.trim() ?? '5th',
    duration: raw.match(/Time allowed:\s*(.+)/i)?.[1]?.trim() ?? '45 minutes',
  };
};

const generatePdfBuffer = async ({
  assignment,
  paper,
}: {
  assignment: AssignmentDocument;
  paper: IGeneratedPaper;
}) => {
  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({ autoFirstPage: true, margin: 48 });
    const chunks: Buffer[] = [];

    doc.on('data', (chunk: Buffer) =>
      chunks.push(Buffer.from(chunk))
    );
    doc.on('error', reject);
    doc.on('end', () => resolve(Buffer.concat(chunks)));

    const { subject, className, duration } = extractMetaFromInstructions(
      assignment.instructions
    );

    // Header
    doc
      .fontSize(18)
      .font('Helvetica-Bold')
      .text('VedaAI - Question Paper', { align: 'center' });
    doc.moveDown(0.5);
    doc
      .fontSize(11)
      .font('Helvetica')
      .text(`School: School Partner`, { align: 'left' });
    doc.text(`Title: ${assignment.title}`);
    doc.text(`Subject: ${subject}`);
    doc.text(`Class: ${className}`);
    doc.text(`Duration: ${duration}`);
    doc.text(`Total Marks: ${assignment.totalMarks}`);
    doc.text(`Due Date: ${assignment.dueDate.toDateString()}`);

    doc.moveDown(1.25);

    // Sections + Questions
    for (const section of paper.sections ?? []) {
      const label = section.label ?? '';
      doc
        .fontSize(13)
        .font('Helvetica-Bold')
        .text(`Section ${label}${section.title ? ` - ${section.title}` : ''}`);
      doc.moveDown(0.25);

      for (let i = 0; i < (section.questions ?? []).length; i++) {
        const q = section.questions[i];
        doc
          .fontSize(11)
          .font('Helvetica')
          .text(
            `${section.label}${i + 1}. ${q.text}`.replace(/\s+$/g, ''),
            { lineGap: 2 }
          );
        doc
          .fontSize(9)
          .fillColor('#444444')
          .text(
            `Difficulty: ${q.difficulty} | Marks: ${q.marks}${
              q.type ? ` | Type: ${q.type}` : ''
            }`,
            { continued: false }
          );
        doc.fillColor('#000000');
        doc.moveDown(0.35);
      }

      doc.moveDown(0.4);
      doc.strokeColor('#E5E7EB').lineWidth(1).moveTo(0, doc.y).lineTo(540, doc.y).stroke();
      doc.moveDown(0.4);
    }

    // Answer key
    doc.moveDown(0.2);
    doc
      .fontSize(14)
      .font('Helvetica-Bold')
      .text('Answer Key');
    doc.moveDown(0.2);

    for (const section of paper.sections ?? []) {
      doc.fontSize(11).font('Helvetica-Bold').text(`Section ${section.label}`);
      doc.moveDown(0.1);

      for (let i = 0; i < (section.questions ?? []).length; i++) {
        const q = section.questions[i];
        if (!q.correctAnswer) continue;
        doc
          .fontSize(11)
          .font('Helvetica')
          .text(`${section.label}${i + 1}. ${q.correctAnswer}`);
      }
      doc.moveDown(0.4);
    }

    doc.end();
  });
};

export const generateAssignmentPdfBase64 = async ({
  assignment,
  paper,
}: {
  assignment: AssignmentDocument;
  paper: IGeneratedPaper;
}) => {
  const buf = await generatePdfBuffer({ assignment, paper });
  return buf.toString('base64');
};

