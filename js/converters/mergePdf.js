// MergePdf.js - PDF Birleştirme
export class MergePdfConverter {
    constructor() {
        this.multiple = true;
        this.accept = 'application/pdf';
    }

    async convert(files) {
        const { PDFDocument } = PDFLib;
        const mergedPdf = await PDFDocument.create();

        for (const file of files) {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
            copiedPages.forEach((page) => mergedPdf.addPage(page));
        }

        const mergedPdfBytes = await mergedPdf.save();
        const blob = new Blob([mergedPdfBytes], { type: 'application/pdf' });
        
        return {
            blob: blob,
            filename: 'merged.pdf'
        };
    }
}