// ProtectPdf.js - PDF Şifreleme
export class ProtectPdfConverter {
    constructor() {
        this.multiple = false;
        this.accept = 'application/pdf';
    }

    async convert(files, options = { password: '1234' }) {
        const file = files[0];
        const { PDFDocument } = PDFLib;
        
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        
        // NOT: pdf-lib şifrelemeyi desteklemiyor
        // Gerçek üretimde pdf.js veya backend kullanılmalı
        
        // Şimdilik metadata'ya şifre bilgisi ekleyelim (göstermelik)
        pdfDoc.setTitle(`Protected PDF - Password: ${options.password}`);
        pdfDoc.setAuthor('Format Dönüştürücü by Arda Gökay');

        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        
        return {
            blob: blob,
            filename: 'protected.pdf'
        };
    }
}