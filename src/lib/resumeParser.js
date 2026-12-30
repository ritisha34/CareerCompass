import * as pdfjs from 'pdfjs-dist'
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

const maxResumeBytes = 5 * 1024 * 1024

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl

export async function extractTextFromPdf(file) {
  if (!file || !file.name?.toLowerCase().endsWith('.pdf')) {
    throw new Error('Choose a PDF resume file.')
  }
  if (file.size > maxResumeBytes) {
    throw new Error('The PDF must be 5 MB or smaller.')
  }

  let loadingTask
  try {
    const data = await file.arrayBuffer()
    loadingTask = pdfjs.getDocument({ data })
    const document = await loadingTask.promise
    const pageTexts = []

    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber)
      const content = await page.getTextContent()
      pageTexts.push(content.items.map((item) => ('str' in item ? item.str : '')).join(' '))
    }

    const text = pageTexts.join('\n').trim()
    if (!text) {
      throw new Error('No selectable text was found. Scanned image-only PDFs are not supported yet.')
    }
    return text
  } catch (error) {
    if (error.message.startsWith('No selectable text')) throw error
    throw new Error(`The PDF could not be read. ${error.message}`)
  } finally {
    await loadingTask?.destroy()
  }
}
