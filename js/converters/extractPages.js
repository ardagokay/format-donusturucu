// ExtractPages.js - Sayfa Çıkarma
export class ExtractPagesConverter {
    constructor() {
        this.multiple = false;
        this.accept = 'application/pdf';
    }

    async convert(files, options = { pages: [] }) {
        const file = files[0];
        const { PDFDocument } = PDFLib;
        
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        const newPdf = await PDFDocument.create();
        
        // Eğer sayfa belirtilmemişse ilk 3 sayfayı al
        const pagesToExtract = options.pages.length > 0 
            ? options.pages 
            : [0, 1, 2].filter(i => i < pdfDoc.getPageCount());
        
        const copiedPages = await newPdf.copyPages(pdfDoc, pagesToExtract);
        copiedPages.forEach(page => newPdf.addPage(page));

        const pdfBytes = await newPdf.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        
        return {
            blob: blob,
            filename: 'extracted.pdf'
        };
    }
}