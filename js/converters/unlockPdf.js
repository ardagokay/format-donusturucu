// UnlockPdf.js - PDF Şifre Kaldırma
export class UnlockPdfConverter {
    constructor() {
        this.multiple = false;
        this.accept = 'application/pdf';
    }

    async convert(files, options = { password: '' }) {
        const file = files[0];
        const { PDFDocument } = PDFLib;
        
        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdfDoc = await PDFDocument.load(arrayBuffer, {
                ignoreEncryption: true
            });
            
            // Metadata temizle
            pdfDoc.setTitle('');
            pdfDoc.setAuthor('');

            const pdfBytes = await pdfDoc.save();
            const blob = new Blob([pdfBytes], { type: 'application/pdf' });
            
            return {
                blob: blob,
                filename: 'unlocked.pdf'
            };
        } catch (error) {
            throw new Error('PDF şifreli ve açılamıyor. Şifresiz PDF kullanın.');
        }
    }
}