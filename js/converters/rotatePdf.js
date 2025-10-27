// RotatePdf.js - PDF Döndürme
export class RotatePdfConverter {
    constructor() {
        this.multiple = false;
        this.accept = 'application/pdf';
    }

    async convert(files, options = { angle: 90 }) {
        const file = files[0];
        const { PDFDocument, degrees } = PDFLib;
        
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        const pages = pdfDoc.getPages();
        
        const angle = options.angle || 90;
        
        pages.forEach(page => {
            page.setRotation(degrees(angle));
        });

        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        
        return {
            blob: blob,
            filename: 'rotated.pdf'
        };
    }
}