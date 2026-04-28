// src/hooks/useFiles.js
// Custom hook — real-time Firestore subscription for uploaded files.
// Supports search filtering and category filtering on the client side.
import { useState, useEffect, useCallback } from 'react';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../lib/firebase.js';
import { uploadToCloudinary } from '../lib/cloudinary.js';
import toast from 'react-hot-toast';

const FILES_COLLECTION = 'archivos';

export function useFiles() {
  const [files,       setFiles]       = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [uploading,   setUploading]   = useState(false);
  const [uploadPct,   setUploadPct]   = useState(0);
  const [searchTerm,  setSearchTerm]  = useState('');
  const [category,    setCategory]    = useState('all');

  // ── Real-time listener ───────────────────────────────────────────
  useEffect(() => {
    const q = query(
      collection(db, FILES_COLLECTION),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          // Convert Firestore Timestamp → JS Date
          createdAt: d.data().createdAt?.toDate() ?? new Date(),
        }));
        setFiles(docs);
        setLoading(false);
      },
      (error) => {
        console.error('Firestore listener error:', error);
        toast.error('Error al cargar los archivos.');
        setLoading(false);
      }
    );

    return unsubscribe; // cleanup on unmount
  }, []);

  // ── Derived: filtered files ──────────────────────────────────────
  const filteredFiles = files.filter((f) => {
    const matchesSearch =
      !searchTerm ||
      f.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.descripcion?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.categoria?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCat = category === 'all' || f.categoria === category;

    return matchesSearch && matchesCat;
  });

  // ── Upload handler ───────────────────────────────────────────────
  const uploadFile = useCallback(async ({ file, nombre, descripcion, categoria, subioPor }) => {
    if (!file) throw new Error('No file provided');
    setUploading(true);
    setUploadPct(0);

    try {
      // 1. Upload binary to Cloudinary
      const { url, publicId, format, bytes } = await uploadToCloudinary(
        file,
        (pct) => setUploadPct(pct)
      );

      // 2. Save metadata to Firestore
      await addDoc(collection(db, FILES_COLLECTION), {
        nombre:      nombre || file.name,
        descripcion: descripcion || '',
        categoria:   categoria  || 'General',
        url,
        publicId,
        formato:    format || file.name.split('.').pop(),
        tamaño:     bytes,
        subioPor,   // email of uploader
        createdAt:  serverTimestamp(),
      });

      toast.success('¡Archivo subido exitosamente!');
    } catch (err) {
      console.error('Upload error:', err);
      toast.error(`Error al subir: ${err.message}`);
      throw err; // re-throw so the form can reset
    } finally {
      setUploading(false);
      setUploadPct(0);
    }
  }, []);

  // ── Delete handler ───────────────────────────────────────────────
  const deleteFile = useCallback(async (fileId) => {
    try {
      await deleteDoc(doc(db, FILES_COLLECTION, fileId));
      toast.success('Archivo eliminado.');
    } catch (err) {
      console.error('Delete error:', err);
      toast.error('No se pudo eliminar el archivo.');
    }
  }, []);

  return {
    files,
    filteredFiles,
    loading,
    uploading,
    uploadPct,
    searchTerm,
    setSearchTerm,
    category,
    setCategory,
    uploadFile,
    deleteFile,
  };
}
