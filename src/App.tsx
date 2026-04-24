import React, { useState, useCallback } from 'react';
import { 
  Camera as CameraIcon, 
  FileText, 
  Download, 
  Trash2, 
  Upload, 
  Sparkles,
  ChevronRight,
  FilePlus,
  Loader2,
  Trash
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useDropzone } from 'react-dropzone';
import confetti from 'canvas-confetti';
import CameraView from './components/CameraView';
import { generatePDF } from './services/pdfService';
import { suggestDocumentTitle } from './services/aiService';

interface ScannedImage {
  id: string;
  dataUrl: string;
}

export default function App() {
  const [images, setImages] = useState<ScannedImage[]>([]);
  const [showCamera, setShowCamera] = useState(false);
  const [docName, setDocName] = useState('My Scanned Document');
  const [isAiSuggesting, setIsAiSuggesting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const onCapture = (dataUrl: string) => {
    setImages(prev => [...prev, { id: crypto.randomUUID(), dataUrl }]);
    setShowCamera(false);
  };

  const removeImage = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    acceptedFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        setImages(prev => [...prev, { id: crypto.randomUUID(), dataUrl: reader.result as string }]);
      };
      reader.readAsDataURL(file);
    });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop, 
    accept: { 'image/*': [] },
    noClick: true 
  });

  const handleSmartName = async () => {
    if (images.length === 0) return;
    setIsAiSuggesting(true);
    const suggested = await suggestDocumentTitle(images[0].dataUrl);
    setDocName(suggested);
    setIsAiSuggesting(false);
  };

  const handleExport = async () => {
    if (images.length === 0) return;
    setIsExporting(true);
    try {
      const pdf = await generatePDF(images.map(img => img.dataUrl), docName);
      if (pdf) {
        pdf.save(`${docName}.pdf`);
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-natural-bg text-natural-text font-sans selection:bg-natural-accent/20" {...getRootProps()}>
      <input {...getInputProps()} />
      
      {/* Navbar */}
      <nav className="sticky top-0 z-30 bg-natural-bg/80 backdrop-blur-xl border-b border-natural-border">
        <div className="max-w-5xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-natural-accent rounded-xl flex items-center justify-center text-white shadow-lg shadow-natural-accent/20">
              <FileText size={22} />
            </div>
            <div>
              <h1 className="text-2xl font-serif italic text-natural-accent leading-none">SwiftScan</h1>
              <p className="text-[10px] uppercase tracking-[0.3em] text-natural-muted font-bold mt-1">Lumina Archivist</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
             {images.length > 0 && (
                <button 
                  onClick={handleExport}
                  disabled={isExporting}
                  className="flex items-center gap-2 px-6 py-2.5 bg-natural-accent hover:bg-[#4a4a35] text-white rounded-full transition-all shadow-lg active:scale-95 disabled:opacity-50 disabled:scale-100"
                >
                  {isExporting ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
                  <span className="font-medium text-sm">Preserve PDF</span>
                </button>
             )}
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-12 md:py-16">
        {/* Document Header Info */}
        <div className="mb-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="flex-1">
              <label className="text-[10px] uppercase tracking-[0.2em] text-natural-muted font-bold mb-3 block">Document Title</label>
              <div className="relative group max-w-xl">
                <input 
                  type="text" 
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                  className="text-4xl md:text-5xl font-serif bg-transparent border-none focus:ring-0 focus:outline-none w-full p-0 leading-tight italic"
                  placeholder="Untitled Document"
                />
                <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-natural-accent group-hover:w-full transition-all duration-500" />
              </div>
            </div>

            {images.length > 0 && (
               <button 
                onClick={handleSmartName}
                disabled={isAiSuggesting}
                className="flex items-center gap-2 px-5 py-2.5 bg-white hover:bg-natural-sidebar border border-natural-border rounded-xl text-xs font-bold uppercase tracking-wider text-natural-accent transition-colors shadow-sm disabled:opacity-50"
              >
                {isAiSuggesting ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                AI Optimize Name
              </button>
            )}
          </div>
        </div>

        {/* Action Grid */}
        {images.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
            <motion.button 
              whileHover={{ y: -8, shadow: "0 20px 40px -15px rgba(90, 90, 64, 0.15)" }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowCamera(true)}
              className="flex flex-col items-center justify-center p-14 bg-white rounded-[40px] border border-natural-border hover:border-natural-accent/50 transition-all group relative overflow-hidden"
            >
              <div className="absolute inset-4 border border-dashed border-natural-border rounded-[32px] pointer-events-none group-hover:border-natural-accent/30 transition-colors" />
              <div className="w-20 h-20 bg-natural-bg rounded-full flex items-center justify-center text-natural-accent mb-8 group-hover:scale-110 transition-transform">
                <CameraIcon size={36} />
              </div>
              <h3 className="text-2xl font-serif italic mb-3">Scan Document</h3>
              <p className="text-natural-muted text-center max-w-xs text-sm leading-relaxed">Capture physical documents with high-fidelity camera optics.</p>
            </motion.button>

            <motion.div 
              whileHover={{ y: -8, shadow: "0 20px 40px -15px rgba(90, 90, 64, 0.15)" }}
              onClick={() => (document.querySelector('input[type="file"]') as HTMLInputElement)?.click()}
              className="flex flex-col items-center justify-center p-14 bg-white rounded-[40px] border border-natural-border hover:border-natural-accent/50 transition-all cursor-pointer group relative overflow-hidden"
            >
              <div className="absolute inset-4 border border-dashed border-natural-border rounded-[32px] pointer-events-none group-hover:border-natural-accent/30 transition-colors" />
              <div className="w-20 h-20 bg-natural-bg rounded-full flex items-center justify-center text-natural-accent mb-8 group-hover:scale-110 transition-transform">
                <Upload size={36} />
              </div>
              <h3 className="text-2xl font-serif italic mb-3">Convert Registry</h3>
              <p className="text-natural-muted text-center max-w-xs text-sm leading-relaxed">Drag and drop existing digital archives to preserve as PDF.</p>
            </motion.div>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Gallery Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
              <AnimatePresence mode="popLayout">
                {images.map((img, index) => (
                  <motion.div 
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    key={img.id}
                    className="relative group aspect-[3/4] bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl transition-all border border-natural-border"
                  >
                    <img src={img.dataUrl} className="w-full h-full object-cover" alt={`Page ${index + 1}`} />
                    
                    <div className="absolute inset-0 bg-natural-accent/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                      <button 
                        onClick={() => removeImage(img.id)}
                        className="p-4 bg-white text-red-600 rounded-full hover:bg-red-50 active:scale-90 transition-all shadow-xl"
                      >
                        <Trash size={24} />
                      </button>
                    </div>

                    <div className="absolute top-4 left-4 px-3 py-1.5 bg-natural-bg/90 backdrop-blur-md rounded-lg text-[10px] font-bold text-natural-accent uppercase tracking-widest border border-natural-border">
                      Folio {index + 1}
                    </div>
                  </motion.div>
                ))}
                
                {/* Add more button */}
                <motion.button
                  layout
                  onClick={() => setShowCamera(true)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="aspect-[3/4] rounded-3xl border-2 border-dashed border-natural-border flex flex-col items-center justify-center text-natural-muted hover:border-natural-accent hover:text-natural-accent hover:bg-natural-sidebar/50 transition-all"
                >
                  <FilePlus size={36} className="mb-3 opacity-50" />
                  <span className="font-bold text-xs uppercase tracking-widest">Append Folio</span>
                </motion.button>
              </AnimatePresence>
            </div>

            {/* Hint / Collector Box */}
            <div className="p-10 bg-natural-sidebar rounded-[40px] border border-natural-border flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
               <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-natural-accent shrink-0 shadow-sm">
                  <Sparkles size={28} />
               </div>
               <div>
                 <h4 className="text-xl font-serif italic text-natural-accent mb-2">Curated Assistance</h4>
                 <p className="text-sm text-natural-muted leading-relaxed max-w-2xl">
                   SwiftScan preserves the integrity of your documents with AI-enhanced clarity. 
                   Our vision system identifies documents, receipts, and manuscripts to suggest optimal archival entries.
                 </p>
               </div>
            </div>
          </div>
        )}
      </main>

      {/* Camera Overlay */}
      <AnimatePresence>
        {showCamera && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50"
          >
            <CameraView onCapture={onCapture} onClose={() => setShowCamera(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Drag & Drop Overlay */}
      <AnimatePresence>
        {isDragActive && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-natural-accent/90 backdrop-blur-md flex items-center justify-center text-white"
          >
            <div className="text-center">
              <Upload size={80} className="mx-auto mb-8 opacity-80" />
              <h2 className="text-5xl font-serif italic">Import Archivals</h2>
              <p className="text-white/70 mt-4 text-sm font-bold uppercase tracking-[0.3em]">Drop into the collection</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Info */}
      <footer className="max-w-5xl mx-auto px-6 py-12 border-t border-natural-border text-center">
        <p className="text-[10px] text-natural-muted font-bold uppercase tracking-[0.4em]">SwiftScan • A Lumina Preservation Tool</p>
      </footer>
    </div>
  );
}
