export interface CompressedImageResult {
  dataUrl: string;
  approxKb: number;
}

const MAX_RAW_FILE_BYTES = 12 * 1024 * 1024; // 12 MB raw guard

/**
 * Resize and compress a local image file in the browser into a compact WebP/JPEG data URL
 * so local previews stay fast and fit comfortably inside browser storage limits.
 */
export function compressImageFileToDataUrl(
  file: File,
  options: { maxDimension?: number; quality?: number } = {}
): Promise<CompressedImageResult> {
  const maxDimension = options.maxDimension ?? 900;
  const quality = options.quality ?? 0.78;

  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('اختار ملف صورة صحيح (JPG / PNG / WebP).'));
      return;
    }
    if (file.size > MAX_RAW_FILE_BYTES) {
      reject(new Error('حجم الصورة كبير جداً (الحد الأقصى 12 ميجابايت).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('تعذر قراءة الصورة من الجهاز.'));
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : '';
      if (!src) {
        reject(new Error('تعذر تجهيز الصورة.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('الملف المختار مش صورة مدعومة.'));
      img.onload = () => {
        const naturalW = img.naturalWidth || img.width;
        const naturalH = img.naturalHeight || img.height;
        const longest = Math.max(naturalW, naturalH);
        const scale = longest > maxDimension ? maxDimension / longest : 1;
        const width = Math.max(1, Math.round(naturalW * scale));
        const height = Math.max(1, Math.round(naturalH * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('المتصفح لا يدعم ضغط الصور تلقائياً.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        let dataUrl = canvas.toDataURL('image/webp', quality);
        if (!dataUrl.startsWith('data:image/webp')) {
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        const approxKb = Math.round((dataUrl.length * 0.75) / 1024);
        resolve({ dataUrl, approxKb });
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}
