"use client";

import { useRef, useState, useEffect } from "react";
import SignatureCanvas from "react-signature-canvas";
import { PDFDocument } from "pdf-lib";

export default function PdfSigner() {
  const sigRef = useRef(null);
  const [pdfFile, setPdfFile] = useState(null);
  const [canvasWidth, setCanvasWidth] = useState(320);

 
useEffect(() => {
  const updateWidth = () => {
    const safeWidth = Math.min(
      document.documentElement.clientWidth - 64,
      360
    );
    setCanvasWidth(safeWidth);
  };

  updateWidth();
  window.addEventListener("resize", updateWidth);
  return () => window.removeEventListener("resize", updateWidth);
}, []);


  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (!file || file.type !== "application/pdf") {
      alert("Please upload a valid PDF");
      return;
    }
    setPdfFile(file);
  };

  const clearSignature = () => {
    sigRef.current.clear();
  };

  const signPdf = async () => {
    if (!pdfFile) {
      alert("Upload PDF first");
      return;
    }
    if (sigRef.current.isEmpty()) {
      alert("Please add your signature");
      return;
    }

    const signature = sigRef.current.toDataURL("image/png");
    const pdfBytes = await pdfFile.arrayBuffer();
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const page = pdfDoc.getPages().at(-1);
    const signatureImage = await pdfDoc.embedPng(signature);

    page.drawImage(signatureImage, {
      x: 30,
      y: 120,
      width: 180,
      height: 70,
    });

    const signedPdf = await pdfDoc.save();
    const blob = new Blob([signedPdf], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `signed-${pdfFile.name}`;
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
  <div className="min-h-screen bg-[#F5F5F5] flex flex-col overflow-x-hidden">

    {/* HEADER WITH LOGO */}
    <header className="bg-white px-4 py-3 shadow flex items-center justify-center">
      <img
        src="/logo.png"
        alt="Meher Services"
        className="h-9 object-contain"
      />
    </header>

    {/* CONTENT */}
    <main className="flex-1 px-4 py-5 space-y-6 max-w-full">

      {/* STEP 1: UPLOAD */}
      <section className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <p className="text-sm font-semibold text-[#333333] mb-2">
          1. Upload Invoice PDF
        </p>

        <label className="block border-2 border-dashed border-[#E53935] rounded-xl p-4 text-center bg-[#FFF5F5] active:bg-[#FFECEC] transition">
          <p className="text-sm text-[#333333] font-medium break-words">
            {pdfFile ? pdfFile.name : "Tap to upload PDF"}
          </p>
          <p className="text-xs text-[#9E9E9E] mt-1">
            PDF format only
          </p>

          <input
            type="file"
            accept="application/pdf"
            onChange={handleUpload}
            className="hidden"
          />
        </label>
      </section>

      {/* STEP 2: SIGN */}
     <section className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
  <p className="text-sm font-semibold text-[#333333] mb-3">
    2. Customer Signature
  </p>

  {/* CLIP CONTAINER */}
  <div className="rounded-xl overflow-hidden border border-gray-300 bg-white">
    <SignatureCanvas
      ref={sigRef}
      penColor="#000000"
      onBegin={() => (document.body.style.overflow = "hidden")}
      onEnd={() => (document.body.style.overflow = "auto")}
      canvasProps={{
        width: canvasWidth,
        height: 200,
        className: "bg-white block",
      }}
    />
  </div>

  <div className="text-right mt-2">
    <button
      onClick={clearSignature}
      className="text-xs font-medium text-[#E53935]"
    >
      Clear Signature
    </button>
  </div>
</section>


      {/* Spacer for sticky footer */}
      <div className="h-24" />
    </main>

    {/* STICKY ACTION BUTTON */}
    <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-3">
      <button
        onClick={signPdf}
        className="w-full py-4 rounded-xl text-white text-base font-semibold
                   bg-[#E53935] active:bg-[#C62828] transition shadow-md"
      >
        Sign & Download PDF
      </button>

      <p className="text-[10px] text-center text-[#9E9E9E] mt-2">
        By signing, you agree this is your electronic signature
      </p>
    </footer>
  </div>
);

}
