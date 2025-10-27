// OrganizePdf.js - PDF Düzenleme
export class OrganizePdfConverter {
    constructor() {
        this.multiple = false;
        this.accept = 'application/pdf';
    }

    async convert(files, options = { order: [] }) {
        const file = files[0];
        const { PDFDocument } = PDFLib;
        
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        const newPdf = await PDFDocument.create();
        
        // Eğer sıralama belirtilmemişse ters çevir
        const pageCount = pdfDoc.getPageCount();
        const order = options.order.length > 0 
            ? options.order 
            : Array.from({length: pageCount}, (_, i) => pageCount - 1 - i);
        
        const copiedPages = await newPdf.copyPages(pdfDoc, order);
        copiedPages.forEach(page => newPdf.addPage(page));

        const pdfBytes = await newPdf.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        
        return {
            blob: blob,
            filename: 'organized.pdf'
        };
    }
}