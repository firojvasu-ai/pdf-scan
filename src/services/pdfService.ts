import { jsPDF } from 'jspdf';

export async function generatePDF(images: string[], filename: string = 'document.pdf') {
  if (images.length === 0) return null;

  const pdf = new jsPDF();
  
  for (let i = 0; i < images.length; i++) {
    const imgData = images[i];
    
    // Create an image object to get dimensions
    const img = new Image();
    img.src = imgData;
    
    await new Promise((resolve) => {
      img.onload = resolve;
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    // Maintain aspect ratio
    const imgWidth = img.width;
    const imgHeight = img.height;
    const ratio = Math.min(pageWidth / imgWidth, pageHeight / imgHeight);
    
    const finalWidth = imgWidth * ratio;
    const finalHeight = imgHeight * ratio;
    const x = (pageWidth - finalWidth) / 2;
    const y = (pageHeight - finalHeight) / 2;

    if (i > 0) {
      pdf.addPage();
    }
    
    pdf.addImage(imgData, 'JPEG', x, y, finalWidth, finalHeight);
  }

  return pdf;
}
