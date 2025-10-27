// UIManager.js - UI Yönetimi
export class UIManager {
    constructor() {
        this.workspace = null;
    }

    addFileToList(file, index) {
        const fileList = document.getElementById('fileList');
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.dataset.index = index;
        
        const fileIcon = this.getFileIcon(file.type);
        const fileSize = this.formatFileSize(file.size);

        fileItem.innerHTML = `
            <div class="file-icon">${fileIcon}</div>
            <div class="file-info">
                <div class="file-name">${file.name}</div>
                <div class="file-size">${fileSize}</div>
            </div>
            <div class="file-actions">
                <button class="btn btn-danger">
                    <span>🗑️</span>
                    <span>Kaldır</span>
                </button>
            </div>
        `;

        fileList.appendChild(fileItem);
    }

    getFileIcon(fileType) {
        if (fileType.includes('pdf')) return '📄';
        if (fileType.includes('image')) return '🖼️';
        if (fileType.includes('word')) return '📝';
        if (fileType.includes('excel')) return '📊';
        if (fileType.includes('powerpoint')) return '📽️';
        return '📎';
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    }

    showProgress(show = true) {
        const progressBar = document.getElementById('progressBar');
        progressBar.style.display = show ? 'block' : 'none';
    }

    updateProgress(percent) {
        const progressFill = document.getElementById('progressFill');
        progressFill.style.width = percent + '%';
    }

    showSuccess(message) {
        this.showAlert(message, 'success');
    }

    showError(message) {
        this.showAlert(message, 'error');
    }

    showInfo(message) {
        this.showAlert(message, 'info');
    }

    showAlert(message, type = 'info') {
        const alertBox = document.getElementById('alertBox');
        alertBox.className = `alert alert-${type}`;
        alertBox.textContent = message;
        alertBox.style.display = 'block';

        setTimeout(() => {
            alertBox.style.display = 'none';
        }, 5000);
    }

    addDownloadButtons(results) {
        const actionButtons = document.getElementById('actionButtons');
        actionButtons.innerHTML = '';

        if (Array.isArray(results)) {
            results.forEach((result, index) => {
                const btn = document.createElement('button');
                btn.className = 'btn btn-success';
                btn.innerHTML = `
                    <span>⬇️</span>
                    <span>İndir ${index + 1}</span>
                `;
                btn.addEventListener('click', () => {
                    this.downloadFile(result.blob, result.filename);
                });
                actionButtons.appendChild(btn);
            });
        } else {
            const btn = document.createElement('button');
            btn.className = 'btn btn-success';
            btn.innerHTML = `
                <span>⬇️</span>
                <span>İndir</span>
            `;
            btn.addEventListener('click', () => {
                this.downloadFile(results.blob, results.filename);
            });
            actionButtons.appendChild(btn);
        }
    }

    downloadFile(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}