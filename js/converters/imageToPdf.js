// ImageToPdf.js - Görsel → PDF Dönüştürücü
export class ImageToPdfConverter {
    constructor(imageType) {
        this.imageType = imageType;
        this.multiple = true;
        this.accept = `image/${imageType},image/jpg,image/jpeg,image/png,image/webp`;
    }

    async convert(files) {
        const { PDFDocument } = PDFLib;
        const pdfDoc = await PDFDocument.create();

        for (const file of files) {
            const imageBytes = await file.arrayBuffer();
            let image;

            try {
                if (file.type.includes('png')) {
                    image = await pdfDoc.embedPng(imageBytes);
                } else if (file.type.includes('jpg') || file.type.includes('jpeg')) {
                    image = await pdfDoc.embedJpg(imageBytes);
                } else {
                    // WebP veya diğer formatlar için canvas kullan
                    const dataUrl = await this.convertToDataUrl(file);
                    const base64 = dataUrl.split(',')[1];
                    const imgBytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
                    
                    if (file.type.includes('webp')) {
                        // WebP'yi JPG'ye dönüştür
                        const jpgDataUrl = await this.webpToJpg(dataUrl);
                        const jpgBase64 = jpgDataUrl.split(',')[1];
                        const jpgBytes = Uint8Array.from(atob(jpgBase64), c => c.charCodeAt(0));
                        image = await pdfDoc.embedJpg(jpgBytes);
                    } else {
                        image = await pdfDoc.embedJpg(imgBytes);
                    }
                }

                const page = pdfDoc.addPage([image.width, image.height]);
                page.drawImage(image, {
                    x: 0,
                    y: 0,
                    width: image.width,
                    height: image.height,
                });
            } catch (error) {
                console.error('Görsel eklenirken hata:', error);
                throw new Error(`${file.name} dosyası işlenirken hata oluştu`);
            }
        }

        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        
        return {
            blob: blob,
            filename: 'converted.pdf'
        };
    }

    convertToDataUrl(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    webpToJpg(webpDataUrl) {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0);
                resolve(canvas.toDataURL('image/jpeg', 0.95));
            };
            img.src = webpDataUrl;
        });
    }
}