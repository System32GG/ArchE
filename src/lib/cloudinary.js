// src/lib/cloudinary.js
const CLOUD_NAME    = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

/**
 * Uploads a file to Cloudinary via unsigned upload (Fetch API).
 * Progress is simulated since fetch doesn't natively support it.
 */
export async function uploadToCloudinary(file, onProgress = () => {}) {
  // Simular progreso mientras sube
  let fakeProgress = 0;
  const progressInterval = setInterval(() => {
    if (fakeProgress < 85) {
      fakeProgress += 5;
      onProgress(fakeProgress);
    }
  }, 300);

  const formData = new FormData();
  formData.append('file',           file);
  formData.append('upload_preset',  UPLOAD_PRESET);
  formData.append('folder',         'edufiles');

  // Forzamos /raw/ en lugar de /auto/ para evitar problemas de procesamiento de PDFs
  const url = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/raw/upload`;

  console.log('[Cloudinary] Subiendo a:', url);
  console.log('[Cloudinary] Preset:', UPLOAD_PRESET);
  console.log('[Cloudinary] Cloud:', CLOUD_NAME);
  console.log('[Cloudinary] Archivo:', file.name, file.size, 'bytes');

  try {
    const response = await fetch(url, {
      method: 'POST',
      body:   formData,
    });

    clearInterval(progressInterval);
    onProgress(100);

    const data = await response.json();
    console.log('[Cloudinary] Respuesta:', data);

    if (!response.ok) {
      // Cloudinary devuelve el error en data.error.message
      throw new Error(data?.error?.message || `Error ${response.status}`);
    }

    return {
      url:      data.secure_url,
      publicId: data.public_id,
      format:   data.format || file.name.split('.').pop(),
      bytes:    data.bytes  || file.size,
    };
  } catch (err) {
    clearInterval(progressInterval);
    console.error('[Cloudinary] Error:', err);
    throw err;
  }
}

/**
 * Convierte bytes a texto legible.
 */
export function formatBytes(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k     = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i     = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}
