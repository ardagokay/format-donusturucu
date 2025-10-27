// WatermarkPdf.js - Filigran Ekleme
export class WatermarkPdfConverter {
    constructor() {
        this.multiple = false;
        this.accept = 'application/pdf';
    }

    async convert(files, options = { text: 'WATERMARK' }) {
        const file = files[0];
        const { PDFDocument, rgb, degrees } = PDFLib;
        
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        const pages = pdfDoc.getPages();
        
        const watermarkText = options.text || 'Format Dönüştürücü by Arda Gökay';
        
        for (const page of pages) {
            const { width, height } = page.getSize();
            
            page.drawText(watermarkText, {
                x: width / 2 - 100,
                y: height / 2,
                size: 50,
                color: rgb(0.7, 0.7, 0.7),
                opacity: 0.3,
                rotate: degrees(-45),
            });
        }

        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        
        return {
            blob: blob,
            filename: 'watermarked.pdf'
        };
    }
}