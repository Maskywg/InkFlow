import React, { useState } from 'react';
import ImageUploader from './components/ImageUploader';
import Button from './components/Button';
import InkLoader from './components/InkLoader';
import { generateInkPainting } from './services/geminiService';
import { AppStatus, ArtStyle } from './types';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<ArtStyle>(ArtStyle.CLASSIC_INK);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleImageSelect = (base64: string) => {
    setSourceImage(base64);
    setResultImage(null);
    setStatus(AppStatus.IDLE);
    setErrorMsg(null);
  };

  const handleGenerate = async () => {
    if (!sourceImage) return;

    setStatus(AppStatus.GENERATING);
    setErrorMsg(null);
    setResultImage(null);

    try {
      const generatedImage = await generateInkPainting(sourceImage, selectedStyle);
      setResultImage(generatedImage);
      setStatus(AppStatus.SUCCESS);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Something went wrong creating your masterpiece.");
      setStatus(AppStatus.ERROR);
    }
  };

  const handleDownload = () => {
    if (!resultImage) return;

    // Create a temporary canvas to compose the image with the seal
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = resultImage;
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Set canvas to match image dimensions
      canvas.width = img.width;
      canvas.height = img.height;

      // Draw the generated painting
      ctx.drawImage(img, 0, 0);

      // Draw the Seal (Stamp) - recreating the visual style
      const sealSize = Math.max(canvas.width * 0.12, 100); // 12% of width or min 100px
      const padding = sealSize * 0.2; // Padding from edge
      
      const sealX = canvas.width - sealSize - padding;
      const sealY = canvas.height - sealSize - padding;

      // Seal Border
      ctx.strokeStyle = '#991b1b'; // Red-800
      ctx.lineWidth = sealSize * 0.06;
      ctx.strokeRect(sealX, sealY, sealSize, sealSize);

      // Seal Text
      ctx.fillStyle = '#991b1b';
      // Font size calculation
      const fontSize = sealSize * 0.4;
      ctx.font = `bold ${fontSize}px "Noto Serif TC", serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      // Calculate positions for 2x2 grid
      const quarter = sealSize / 4;
      
      // Characters: 墨寶 天成
      ctx.fillText('墨', sealX + quarter, sealY + quarter);
      ctx.fillText('寶', sealX + quarter * 3, sealY + quarter);
      ctx.fillText('天', sealX + quarter, sealY + quarter * 3);
      ctx.fillText('成', sealX + quarter * 3, sealY + quarter * 3);

      // Trigger Download
      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/jpeg', 0.9);
      link.download = `InkFlow_Masterpiece_${Date.now()}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };
  };

  return (
    <div className="min-h-screen text-stone-800 pb-20 selection:bg-stone-300 selection:text-stone-900">
      
      {/* Header */}
      <header className="pt-12 pb-8 text-center px-4">
        <h1 className="text-5xl md:text-6xl font-bold mb-4 tracking-tight text-stone-900" style={{fontFamily: '"Noto Serif TC", serif'}}>
          潑墨畫師
        </h1>
        <p className="text-lg md:text-xl text-stone-600 font-serif italic max-w-2xl mx-auto">
          "InkFlow: Transform reality into abstract expression."
        </p>
        <p className="text-sm text-stone-500 mt-2 tracking-widest uppercase">
          Gemini 2.5 Image Generation
        </p>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 md:px-8">
        
        {/* Style Selection */}
        <div className="mb-10 flex flex-wrap justify-center gap-4">
          {(Object.values(ArtStyle) as ArtStyle[]).map((style) => (
            <button
              key={style}
              onClick={() => setSelectedStyle(style)}
              className={`
                px-4 py-2 rounded-full border border-stone-400 font-serif text-sm transition-all duration-300
                ${selectedStyle === style 
                  ? 'bg-stone-800 text-stone-100 shadow-md transform scale-105' 
                  : 'bg-transparent text-stone-600 hover:bg-stone-200'}
              `}
              disabled={status === AppStatus.GENERATING}
            >
              {style}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-16 items-start">
          
          {/* Left Column: Input */}
          <div className="flex flex-col gap-6">
            <div className="bg-white p-4 shadow-xl shadow-stone-300/50 rounded-lg transform rotate-[-1deg] transition-transform hover:rotate-0">
               <h2 className="text-xl font-serif mb-4 text-center border-b border-stone-200 pb-2">
                 原圖 (Original)
               </h2>
               <ImageUploader 
                 onImageSelected={handleImageSelect} 
                 selectedImage={sourceImage} 
               />
            </div>
            
            {sourceImage && (
               <div className="flex justify-center">
                 <Button 
                   onClick={handleGenerate} 
                   isLoading={status === AppStatus.GENERATING}
                   className="w-full md:w-auto min-w-[200px]"
                 >
                   {status === AppStatus.GENERATING ? '揮毫中...' : '開始創作 (Generate)'}
                 </Button>
               </div>
            )}
            
            {errorMsg && (
              <div className="p-4 bg-red-50 border-l-4 border-red-800 text-red-800 font-serif">
                <p>{errorMsg}</p>
              </div>
            )}
          </div>

          {/* Right Column: Output */}
          <div className="flex flex-col gap-6">
             <div className="bg-white p-4 shadow-xl shadow-stone-300/50 rounded-lg min-h-[400px] flex flex-col transform rotate-[1deg] transition-transform hover:rotate-0 relative">
               <h2 className="text-xl font-serif mb-4 text-center border-b border-stone-200 pb-2">
                 畫作 (Masterpiece)
               </h2>
               
               <div className="flex-1 bg-stone-50 rounded-lg overflow-hidden flex items-center justify-center border border-stone-100 relative">
                 {status === AppStatus.GENERATING ? (
                   <InkLoader />
                 ) : resultImage ? (
                   <img 
                     src={resultImage} 
                     alt="Generated Ink Painting" 
                     className="w-full h-full object-contain animate-[fadeIn_1s_ease-out]"
                   />
                 ) : (
                   <div className="text-center p-8 opacity-40">
                      <div className="w-20 h-20 bg-stone-200 rounded-full mx-auto mb-4 blur-sm"></div>
                      <p className="font-serif">等待揮毫 (Waiting for inspiration)</p>
                   </div>
                 )}
               </div>

               {/* Stamp/Seal decoration - Visible on screen */}
               {resultImage && (
                 <div className="absolute bottom-6 right-6 w-12 h-12 border-2 border-red-800 text-red-800 flex items-center justify-center font-bold text-xs rounded opacity-90 pointer-events-none select-none bg-red-50/20 backdrop-blur-[1px]" style={{boxShadow: '0 0 0 1px rgba(153, 27, 27, 0.1)'}}>
                   <div className="grid grid-cols-2 gap-0.5 leading-none text-center">
                     <span>墨</span><span>寶</span>
                     <span>天</span><span>成</span>
                   </div>
                 </div>
               )}
             </div>

             {resultImage && status === AppStatus.SUCCESS && (
               <div className="flex justify-center gap-4 animate-[fadeIn_0.5s_ease-in-out]">
                 <Button variant="outline" onClick={handleDownload} title="下載帶有印章的畫作">
                   <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                   </svg>
                   收藏畫作 (Download)
                 </Button>
               </div>
             )}
          </div>
          
        </div>

        {/* Instructions */}
        <div className="mt-20 border-t border-stone-300 pt-10 text-center max-w-2xl mx-auto">
          <h3 className="text-lg font-bold font-serif mb-4 text-stone-700">關於潑墨 (About Splashed Ink)</h3>
          <p className="text-stone-600 leading-relaxed font-serif">
            潑墨 (Pōmò) is a technique in traditional Chinese painting where ink is splashed onto the paper 
            in spontaneous layers. We use the Gemini Vision model to interpret your photo's composition 
            and reimagine it as if it were painted with water and heavy ink on absorbent Xuan paper.
            <br/><br/>
            <span className="text-stone-500 italic">"Spirit over Form" — Abstract & Expressive.</span>
          </p>
        </div>
      </main>
    </div>
  );
};

export default App;