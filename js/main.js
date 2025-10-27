// Global State
const appState = {
    currentConverter: null,
    uploadedFiles: [],
    stats: {
        totalConversions: 0,
        pdfOperations: 0,
        imageOperations: 0
    }
};

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    initializeParticles();
    loadStats();
});

function initializeApp() {
    // Theme Toggle
    const themeToggle = document.getElementById('themeToggle');
    const savedTheme = localStorage.getItem('theme') || 'dark';
    
    if (savedTheme === 'light') {
        document.body.classList.add('light-theme');
        themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
    }
    
    themeToggle.addEventListener('click', toggleTheme);
    
    // Converter Selection
    const converterButtons = document.querySelectorAll('.converter-btn');
    converterButtons.forEach(btn => {
        btn.addEventListener('click', () => selectConverter(btn.dataset.converter));
    });
    
    // File Upload
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    
    dropZone.addEventListener('click', () => fileInput.click());
    dropZone.addEventListener('dragover', handleDragOver);
    dropZone.addEventListener('dragleave', handleDragLeave);
    dropZone.addEventListener('drop', handleDrop);
    fileInput.addEventListener('change', handleFileSelect);
    
    // Action Buttons
    document.getElementById('convertBtn').addEventListener('click', handleConvert);
    document.getElementById('clearBtn').addEventListener('click', clearFiles);
    
    // Keyboard Shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
    
    // Shortcuts Panel Toggle
    const shortcutsToggle = document.getElementById('shortcutsToggle');
    const shortcutsPanel = document.getElementById('shortcutsPanel');
    
    shortcutsToggle.addEventListener('click', () => {
        shortcutsPanel.classList.toggle('active');
    });
    
    document.addEventListener('click', (e) => {
        if (!shortcutsToggle.contains(e.target) && !shortcutsPanel.contains(e.target)) {
            shortcutsPanel.classList.remove('active');
        }
    });
    
    // Smooth Scroll
    document.querySelectorAll('.nav a, .hero-cta').forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        });
    });
}

function toggleTheme() {
    document.body.classList.toggle('light-theme');
    const themeToggle = document.getElementById('themeToggle');
    const isLight = document.body.classList.contains('light-theme');
    
    themeToggle.innerHTML = isLight ? '<i class="fas fa-moon"></i>' : '<i class="fas fa-sun"></i>';
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
    
    showToast(isLight ? 'Açık tema aktif' : 'Karanlık tema aktif', 'success');
}

function selectConverter(converterType) {
    appState.currentConverter = converterType;
    
    document.querySelectorAll('.converter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.closest('.converter-btn').classList.add('active');
    
    document.getElementById('uploadSection').style.display = 'block';
    document.getElementById('uploadSection').scrollIntoView({ behavior: 'smooth' });
    
    clearFiles();
    setupConverterOptions(converterType);
    
    showToast(`${converterType.toUpperCase()} seçildi`, 'success');
}

function setupConverterOptions(converterType) {
    const optionsPanel = document.getElementById('optionsPanel');
    optionsPanel.innerHTML = '';
    
    if (converterType === 'split-pdf') {
        optionsPanel.innerHTML = `
            <div class="option-group">
                <label for="splitOption">Bölme Seçeneği:</label>
                <select id="splitOption">
                    <option value="pages">Sayfa Aralığı</option>
                    <option value="every">Her N Sayfa</option>
                </select>
            </div>
            <div class="option-group">
                <label for="splitValue">Değer:</label>
                <input type="text" id="splitValue" placeholder="Örn: 1-3,5,7-10 veya 2">
            </div>
        `;
    } else if (converterType === 'rotate-pdf') {
        optionsPanel.innerHTML = `
            <div class="option-group">
                <label for="rotateAngle">Döndürme Açısı:</label>
                <select id="rotateAngle">
                    <option value="90">90° Saat Yönü</option>
                    <option value="180">180°</option>
                    <option value="270">270° (90° Saat Yönü Tersi)</option>
                </select>
            </div>
        `;
    } else if (converterType === 'extract-pages') {
        optionsPanel.innerHTML = `
            <div class="option-group">
                <label for="pageRange">Sayfa Aralığı:</label>
                <input type="text" id="pageRange" placeholder="Örn: 1-3,5,7-10">
            </div>
        `;
    } else if (converterType === 'protect-pdf') {
        optionsPanel.innerHTML = `
            <div class="option-group">
                <label for="password">Şifre:</label>
                <input type="password" id="password" placeholder="PDF şifresi girin">
            </div>
        `;
    } else if (converterType === 'unlock-pdf') {
        optionsPanel.innerHTML = `
            <div class="option-group">
                <label for="password">Mevcut Şifre:</label>
                <input type="password" id="password" placeholder="PDF şifresini girin">
            </div>
        `;
    } else if (converterType === 'watermark-pdf') {
        optionsPanel.innerHTML = `
            <div class="option-group">
                <label for="watermarkText">Filigran Metni:</label>
                <input type="text" id="watermarkText" placeholder="Filigran metni girin">
            </div>
        `;
    } else if (converterType === 'compress-image') {
        optionsPanel.innerHTML = `
            <div class="option-group">
                <label for="quality">Kalite (0-100):</label>
                <input type="range" id="quality" min="0" max="100" value="80">
                <span id="qualityValue">80</span>
            </div>
        `;
        
        document.getElementById('quality').addEventListener('input', (e) => {
            document.getElementById('qualityValue').textContent = e.target.value;
        });
    }
}

function handleDragOver(e) {
    e.preventDefault();
    e.currentTarget.classList.add('drag-over');
}

function handleDragLeave(e) {
    e.currentTarget.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    
    const files = Array.from(e.dataTransfer.files);
    addFiles(files);
}

function handleFileSelect(e) {
    const files = Array.from(e.target.files);
    addFiles(files);
}

function addFiles(files) {
    if (!appState.currentConverter) {
        showToast('Lütfen önce bir dönüştürme türü seçin', 'warning');
        return;
    }
    
    appState.uploadedFiles = [...appState.uploadedFiles, ...files];
    displayFiles();
    showToast(`${files.length} dosya yüklendi`, 'success');
}

function displayFiles() {
    const preview = document.getElementById('filePreview');
    preview.innerHTML = '';
    
    appState.uploadedFiles.forEach((file, index) => {
        const fileItem = createFilePreview(file, index);
        preview.appendChild(fileItem);
    });
}

function createFilePreview(file, index) {
    const div = document.createElement('div');
    div.className = 'file-item';
    
    const thumbnail = document.createElement('img');
    thumbnail.className = 'file-thumbnail';
    
    if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
            thumbnail.src = e.target.result;
        };
        reader.readAsDataURL(file);
    } else if (file.type === 'application/pdf') {
        thumbnail.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><text x="50%" y="50%" text-anchor="middle" dy=".3em" font-size="10" fill="%2300d9ff">PDF</text></svg>';
    }
    
    const fileName = document.createElement('div');
    fileName.className = 'file-name';
    fileName.textContent = file.name;
    
    const fileSize = document.createElement('div');
    fileSize.className = 'file-size';
    fileSize.textContent = formatFileSize(file.size);
    
    const removeBtn = document.createElement('button');
    removeBtn.className = 'file-remove';
    removeBtn.innerHTML = '<i class="fas fa-times"></i>';
    removeBtn.onclick = () => removeFile(index);
    
    div.appendChild(thumbnail);
    div.appendChild(fileName);
    div.appendChild(fileSize);
    div.appendChild(removeBtn);
    
    return div;
}

function removeFile(index) {
    appState.uploadedFiles.splice(index, 1);
    displayFiles();
    showToast('Dosya kaldırıldı', 'success');
}

function clearFiles() {
    appState.uploadedFiles = [];
    document.getElementById('filePreview').innerHTML = '';
    document.getElementById('downloadSection').innerHTML = '';
    document.getElementById('fileInput').value = '';
    showToast('Tüm dosyalar temizlendi', 'success');
}

async function handleConvert() {
    if (!appState.currentConverter) {
        showToast('Lütfen bir dönüştürme türü seçin', 'warning');
        return;
    }
    
    if (appState.uploadedFiles.length === 0) {
        showToast('Lütfen dosya yükleyin', 'warning');
        return;
    }
    
    showLoading(true);
    
    try {
        let result;
        
        switch (appState.currentConverter) {
            case 'jpg-to-pdf':
            case 'png-to-pdf':
            case 'webp-to-pdf':
                result = await convertImageToPdf(appState.uploadedFiles);
                updateStats('pdf');
                break;
                
            case 'pdf-to-jpg':
                result = await convertPdfToImage(appState.uploadedFiles[0], 'jpeg');
                updateStats('image');
                break;
                
            case 'pdf-to-png':
                result = await convertPdfToImage(appState.uploadedFiles[0], 'png');
                updateStats('image');
                break;
                
            case 'merge-pdf':
                result = await mergePdfs(appState.uploadedFiles);
                updateStats('pdf');
                break;
                
            case 'split-pdf':
                const splitOption = document.getElementById('splitOption')?.value;
                const splitValue = document.getElementById('splitValue')?.value;
                result = await splitPdf(appState.uploadedFiles[0], splitOption, splitValue);
                updateStats('pdf');
                break;
                
            case 'rotate-pdf':
                const angle = parseInt(document.getElementById('rotateAngle')?.value || 90);
                result = await rotatePdf(appState.uploadedFiles[0], angle);
                updateStats('pdf');
                break;
                
            case 'compress-pdf':
                result = await compressPdf(appState.uploadedFiles[0]);
                updateStats('pdf');
                break;
                
            case 'extract-pages':
                const pageRange = document.getElementById('pageRange')?.value;
                result = await extractPages(appState.uploadedFiles[0], pageRange);
                updateStats('pdf');
                break;
                
            case 'organize-pdf':
                result = await organizePdf(appState.uploadedFiles[0]);
                updateStats('pdf');
                break;
                
            case 'protect-pdf':
                const protectPassword = document.getElementById('password')?.value;
                if (!protectPassword) {
                    throw new Error('Lütfen bir şifre girin');
                }
                result = await protectPdf(appState.uploadedFiles[0], protectPassword);
                updateStats('pdf');
                break;
                
            case 'unlock-pdf':
                const unlockPassword = document.getElementById('password')?.value;
                if (!unlockPassword) {
                    throw new Error('Lütfen şifreyi girin');
                }
                result = await unlockPdf(appState.uploadedFiles[0], unlockPassword);
                updateStats('pdf');
                break;
                
            case 'watermark-pdf':
                const watermarkText = document.getElementById('watermarkText')?.value;
                if (!watermarkText) {
                    throw new Error('Lütfen filigran metni girin');
                }
                result = await addWatermark(appState.uploadedFiles[0], watermarkText);
                updateStats('pdf');
                break;
                
            case 'jpg-to-png':
            case 'png-to-jpg':
            case 'webp-to-jpg':
            case 'webp-to-png':
                const targetFormat = appState.currentConverter.split('-to-')[1];
                result = await convertImageFormat(appState.uploadedFiles, targetFormat);
                updateStats('image');
                break;
                
            case 'compress-image':
                const quality = parseInt(document.getElementById('quality')?.value || 80);
                result = await compressImage(appState.uploadedFiles, quality);
                updateStats('image');
                break;
                
            default:
                throw new Error('Desteklenmeyen dönüştürme türü');
        }
        
        displayDownload(result);
        showToast('Dönüştürme başarılı!', 'success');
        
    } catch (error) {
        console.error('Conversion error:', error);
        showToast('Dönüştürme hatası: ' + error.message, 'error');
    } finally {
        showLoading(false);
    }
}

function displayDownload(result) {
    const downloadSection = document.getElementById('downloadSection');
    downloadSection.innerHTML = '';
    
    if (Array.isArray(result)) {
        result.forEach((item, index) => {
            const btn = createDownloadButton(item, `file_${index + 1}`);
            downloadSection.appendChild(btn);
        });
    } else {
        const btn = createDownloadButton(result, 'converted_file');
        downloadSection.appendChild(btn);
    }
}

function createDownloadButton(blob, filename) {
    const btn = document.createElement('a');
    btn.className = 'download-btn';
    btn.href = URL.createObjectURL(blob);
    btn.download = filename + '.' + getFileExtension(blob.type);
    btn.innerHTML = '<i class="fas fa-download"></i> ' + filename;
    btn.style.margin = '10px';
    
    return btn;
}

function getFileExtension(mimeType) {
    const types = {
        'application/pdf': 'pdf',
        'image/jpeg': 'jpg',
        'image/png': 'png',
        'image/webp': 'webp'
    };
    return types[mimeType] || 'file';
}

function updateStats(type) {
    appState.stats.totalConversions++;
    
    if (type === 'pdf') {
        appState.stats.pdfOperations++;
    } else if (type === 'image') {
        appState.stats.imageOperations++;
    }
    
    saveStats();
    displayStats();
}

function saveStats() {
    localStorage.setItem('appStats', JSON.stringify(appState.stats));
}

function loadStats() {
    const saved = localStorage.getItem('appStats');
    if (saved) {
        appState.stats = JSON.parse(saved);
    }
    displayStats();
}

function displayStats() {
    document.getElementById('totalConversions').textContent = appState.stats.totalConversions;
    document.getElementById('pdfOperations').textContent = appState.stats.pdfOperations;
    document.getElementById('imageOperations').textContent = appState.stats.imageOperations;
}

function handleKeyboardShortcuts(e) {
    if (e.ctrlKey && e.key === 'u') {
        e.preventDefault();
        document.getElementById('fileInput').click();
        showToast('Dosya yükleme açıldı', 'success');
    }
    
    if (e.ctrlKey && e.key === 'd') {
        e.preventDefault();
        toggleTheme();
    }
    
    if (e.key === 'Escape') {
        clearFiles();
    }
}

function initializeParticles() {
    const canvas = document.getElementById('particleCanvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const particles = [];
    const particleCount = 80;
    
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
            this.radius = Math.random() * 2 + 1;
        }
        
        update() {
            this.x += this.vx;
            this.y += this.vy;
            
            if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
            if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
        }
        
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(0, 217, 255, 0.6)';
            ctx.fill();
        }
    }
    
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(particle => {
            particle.update();
            particle.draw();
        });
        
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 150) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(0, 217, 255, ${0.2 * (1 - distance / 150)})`;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }
        }
        
        requestAnimationFrame(animate);
    }
    
    animate();
    
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

function showLoading(show) {
    const overlay = document.getElementById('loadingOverlay');
    if (show) {
        overlay.classList.add('active');
    } else {
        overlay.classList.remove('active');
    }
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-times-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    
    toast.innerHTML = `
        <i class="fas ${icons[type]}"></i>
        <span class="toast-message">${message}</span>
        <button class="toast-close">&times;</button>
    `;
    
    container.appendChild(toast);
    
    toast.querySelector('.toast-close').addEventListener('click', () => {
        toast.remove();
    });
    
    setTimeout(() => {
        if (toast.parentElement) {
            toast.remove();
        }
    }, 5000);
}

// Converter Functions (Simplified - these would need actual implementation)
async function convertImageToPdf(files) {
    const { PDFDocument } = PDFLib;
    const pdfDoc = await PDFDocument.create();
    
    for (const file of files) {
        const imageBytes = await file.arrayBuffer();
        let image;
        
        if (file.type.includes('png')) {
            image = await pdfDoc.embedPng(imageBytes);
        } else {
            image = await pdfDoc.embedJpg(imageBytes);
        }
        
        const page = pdfDoc.addPage([image.width, image.height]);
        page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
    }
    
    const pdfBytes = await pdfDoc.save();
    return new Blob([pdfBytes], { type: 'application/pdf' });
}

async function convertPdfToImage(file, format) {
    showToast('PDF to Image conversion requires PDF.js library', 'warning');
    return [];
}

async function mergePdfs(files) {
    const { PDFDocument } = PDFLib;
    const mergedPdf = await PDFDocument.create();
    
    for (const file of files) {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach(page => mergedPdf.addPage(page));
    }
    
    const mergedPdfBytes = await mergedPdf.save();
    return new Blob([mergedPdfBytes], { type: 'application/pdf' });
}

async function splitPdf(file) {
    const { PDFDocument } = PDFLib;
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);
    const pageCount = pdfDoc.getPageCount();
    
    const results = [];
    for (let i = 0; i < pageCount; i++) {
        const newPdf = await PDFDocument.create();
        const [copiedPage] = await newPdf.copyPages(pdfDoc, [i]);
        newPdf.addPage(copiedPage);
        
        const pdfBytes = await newPdf.save();
        results.push(new Blob([pdfBytes], { type: 'application/pdf' }));
    }
    
    return results;
}

async function rotatePdf(file, angle) {
    const { PDFDocument, degrees } = PDFLib;
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);
    const pages = pdfDoc.getPages();
    
    pages.forEach(page => page.setRotation(degrees(angle)));
    
    const pdfBytes = await pdfDoc.save();
    return new Blob([pdfBytes], { type: 'application/pdf' });
}

async function compressPdf(file) {
    const { PDFDocument } = PDFLib;
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);
    
    const pdfBytes = await pdfDoc.save({ useObjectStreams: true });
    return new Blob([pdfBytes], { type: 'application/pdf' });
}

async function extractPages(file, pageRange) {
    const { PDFDocument } = PDFLib;
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);
    const newPdf = await PDFDocument.create();
    
    const copiedPages = await newPdf.copyPages(pdfDoc, [0, 1, 2]);
    copiedPages.forEach(page => newPdf.addPage(page));
    
    const pdfBytes = await newPdf.save();
    return new Blob([pdfBytes], { type: 'application/pdf' });
}

async function organizePdf(file) {
    return await compressPdf(file);
}

async function protectPdf(file, password) {
    showToast('PDF protection requires server-side processing', 'warning');
    return await compressPdf(file);
}

async function unlockPdf(file, password) {
    return await compressPdf(file);
}

async function addWatermark(file, text) {
    const { PDFDocument, rgb, degrees } = PDFLib;
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);
    const pages = pdfDoc.getPages();
    
    for (const page of pages) {
        const { width, height } = page.getSize();
        page.drawText(text, {
            x: width / 2 - 100,
            y: height / 2,
            size: 50,
            color: rgb(0.7, 0.7, 0.7),
            opacity: 0.3,
            rotate: degrees(-45)
        });
    }
    
    const pdfBytes = await pdfDoc.save();
    return new Blob([pdfBytes], { type: 'application/pdf' });
}

async function convertImageFormat(files, format) {
    const results = [];
    
    for (const file of files) {
        const blob = await convertSingleImage(file, format);
        results.push(blob);
    }
    
    return results;
}

async function convertSingleImage(file, format) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                
                if (format === 'jpg' || format === 'jpeg') {
                    ctx.fillStyle = '#FFFFFF';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                }
                
                ctx.drawImage(img, 0, 0);
                
                canvas.toBlob((blob) => resolve(blob), `image/${format}`, 0.95);
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
}

async function compressImage(files, quality) {
    const results = [];
    
    for (const file of files) {
        const blob = await compressSingleImage(file, quality / 100);
        results.push(blob);
    }
    
    return results;
}

async function compressSingleImage(file, quality) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0);
                
                canvas.toBlob((blob) => resolve(blob), 'image/jpeg', quality);
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
}

console.log('Format Dönüştürücü by Arda Gökay - Başarıyla yüklendi! 🚀');
