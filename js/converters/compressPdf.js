// CompressPdf.js - PDF Sıkıştırma
export class CompressPdfConverter {
    constructor() {
        this.multiple = false;
        this.accept = 'application/pdf';
    }

    async convert(files) {
        const file = files[0];
        const { PDFDocument } = PDFLib;
        
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        
        // Temel sıkıştırma - metadata temizleme
        pdfDoc.setTitle('');
        pdfDoc.setAuthor('');
        pdfDoc.setSubject('');
        pdfDoc.setKeywords([]);
        pdfDoc.setProducer('');
        pdfDoc.setCreator('');

        const pdfBytes = await pdfDoc.save({
            useObjectStreams: true,
            addDefaultPage: false,
            objectsPerTick: 50,
        });
        
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        
        return {
            blob: blob,
            filename: 'compressed.pdf'
        };
    }
}