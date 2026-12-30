import { describe, expect, it } from 'vitest'
import { extractTextFromPdf } from './resumeParser.js'

describe('resume PDF parsing', () => {
  it('rejects non-PDF files before parsing', async () => {
    await expect(extractTextFromPdf({ name: 'resume.docx', size: 100 }))
      .rejects.toThrow('Choose a PDF')
  })

  it('rejects PDFs above the upload size limit', async () => {
    await expect(extractTextFromPdf({ name: 'resume.pdf', size: 5 * 1024 * 1024 + 1 }))
      .rejects.toThrow('5 MB or smaller')
  })
})
