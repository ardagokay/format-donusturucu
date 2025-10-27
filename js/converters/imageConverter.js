// ImageConverter.js - Görsel Format Dönüştürme ve Sıkıştırma
export class ImageConverter {
    constructor() {
        this.multiple = true;
        this.accept = 'image/*';
    }

    async convert(files, options = { format: 'jpeg', quality: 0.9 }) {
        const results = [];
        
        for (const file of files) {
            const dataUrl = await this.readAsDataURL(file);
            const convertedBlob = await this.convertImage(dataUrl, options);
            
            const extension = options.format === 'jpeg' ? 'jpg' : options.format;
            const filename = file.name.replace(/\.[^.]+$/, `.${extension}`);
            
            results.push({
                blob: convertedBlob,
                filename: filename
            });
        }

        return results;
    }

    readAsDataURL(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    convertImage(dataUrl, options) {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                
                // Sıkıştırma için boyut ayarla
                let width = img.width;
                let height = img.height;
                
                // Maksimum genişlik varsa boyutlandır
                if (options.maxWidth && width > options.maxWidth) {
                    height = (height * options.maxWidth) / width;
                    width = options.maxWidth;
                }
                
                canvas.width = width;
                canvas.height = height;
                
                // Beyaz arkaplan ekle (özellikle PNG → JPG için)
                if (options.format === 'jpeg') {
                    ctx.fillStyle = '#FFFFFF';
                    ctx.fillRect(0, 0, width, height);
                }
                
                // Görseli çiz
                ctx.drawImage(img, 0, 0, width, height);
                
                // Format ve kalite ayarları
                const mimeType = `image/${options.format}`;
                const quality = options.quality || 0.9;
                
                canvas.toBlob((blob) => {
                    resolve(blob);
                }, mimeType, quality);
            };
            img.src = dataUrl;
        });
    }
}