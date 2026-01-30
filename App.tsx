
import React, { useState, useCallback, useRef } from 'react';
import { performRoofEstimation } from './geminiService';
import { EstimationState, RoofEstimationResult } from './types';
import { DEFAULT_TELEMETRY } from './constants';
import ResultTable from './components/ResultTable';

const App: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [telemetry, setTelemetry] = useState<string>(DEFAULT_TELEMETRY);
  const [state, setState] = useState<EstimationState>({
    isLoading: false,
    error: null,
    result: null
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEstimate = async () => {
    if (!image) {
      setState(prev => ({ ...prev, error: "Please upload a drone image first." }));
      return;
    }

    setState({ isLoading: true, error: null, result: null });
    
    try {
      const result = await performRoofEstimation(image, telemetry);
      setState({ isLoading: false, error: null, result });
    } catch (err: any) {
      console.error(err);
      setState({ 
        isLoading: false, 
        error: err.message || "An unexpected error occurred during photogrammetry analysis.", 
        result: null 
      });
    }
  };

  const resetForm = () => {
    setImage(null);
    setTelemetry(DEFAULT_TELEMETRY);
    setState({ isLoading: false, error: null, result: null });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <header className="bg-slate-900 text-white py-6 shadow-lg mb-8">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-500 p-2 rounded-lg">
              <i className="fa-solid fa-drone text-2xl"></i>
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">SkyEstimate Pro</h1>
              <p className="text-slate-400 text-sm">Professional AI Roof Photogrammetry</p>
            </div>
          </div>
          <nav className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-2 text-slate-300 text-sm">
              <i className="fa-solid fa-check-circle text-green-500"></i>
              Scale Calibration Ready
            </div>
            <button 
              onClick={resetForm}
              className="text-slate-300 hover:text-white transition-colors text-sm font-medium"
            >
              Reset All
            </button>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          
          {/* Inputs Section */}
          <div className="xl:col-span-4 space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <i className="fa-solid fa-upload text-blue-600"></i>
                Drone Data Input
              </h2>

              {/* Image Upload */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-slate-700 mb-2">Drone Photo (Nadiral View Recommended)</label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-4 transition-all cursor-pointer flex flex-col items-center justify-center min-h-[160px] ${
                    image ? 'border-blue-300 bg-blue-50' : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'
                  }`}
                >
                  {image ? (
                    <div className="relative w-full aspect-video rounded-lg overflow-hidden shadow-sm">
                      <img src={image} alt="Upload preview" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                        <span className="text-white text-xs font-bold uppercase">Change Image</span>
                      </div>
                    </div>
                  ) : (
                    <>
                      <i className="fa-solid fa-cloud-arrow-up text-3xl text-slate-400 mb-2"></i>
                      <p className="text-sm text-slate-500 text-center">Click to upload or drag and drop JPG/PNG</p>
                    </>
                  )}
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleImageUpload} 
                    accept="image/*" 
                    className="hidden" 
                  />
                </div>
              </div>

              {/* Telemetry Input */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-slate-700 mb-2">SRT Telemetry Data</label>
                <textarea
                  value={telemetry}
                  onChange={(e) => setTelemetry(e.target.value)}
                  className="w-full h-40 p-3 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  placeholder="Paste SRT telemetry string here..."
                />
                <p className="mt-2 text-[10px] text-slate-500 uppercase tracking-wider font-bold">Required for Scale Calibration</p>
              </div>

              {/* Action Button */}
              <button
                onClick={handleEstimate}
                disabled={state.isLoading || !image}
                className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all flex items-center justify-center gap-3 ${
                  state.isLoading || !image 
                    ? 'bg-slate-300 cursor-not-allowed' 
                    : 'bg-blue-600 hover:bg-blue-700 active:transform active:scale-[0.98]'
                }`}
              >
                {state.isLoading ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin"></i>
                    Analyzing Photogrammetry...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-bolt"></i>
                    Generate Estimation Report
                  </>
                )}
              </button>
            </div>

            {/* Scale Info Card */}
            <div className="bg-slate-800 text-slate-300 p-5 rounded-2xl shadow-lg border border-slate-700">
              <h3 className="text-sm font-bold text-white mb-3 uppercase tracking-widest flex items-center gap-2">
                <i className="fa-solid fa-microchip text-blue-400"></i>
                Technical Basis
              </h3>
              <ul className="text-xs space-y-3">
                <li className="flex gap-3">
                  <span className="text-blue-400 font-bold">•</span>
                  <span>Uses <strong>GSD (Ground Sample Distance)</strong> calculations based on focal length and flight altitude.</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-blue-400 font-bold">•</span>
                  <span>Perspective correction applied via gimbal pitch and yaw telemetry.</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-blue-400 font-bold">•</span>
                  <span>Roof pitch estimated via shadow analysis and structure geometry.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Results Section */}
          <div className="xl:col-span-8">
            {state.isLoading && (
              <div className="bg-white rounded-2xl p-12 shadow-sm border border-slate-200 flex flex-col items-center justify-center min-h-[600px]">
                <div className="relative w-24 h-24 mb-6">
                  <div className="absolute inset-0 border-4 border-blue-100 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-t-blue-600 rounded-full animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <i className="fa-solid fa-house-laptop text-2xl text-blue-600"></i>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Processing Aerial Intelligence</h3>
                <div className="max-w-sm text-center">
                  <p className="text-slate-500 animate-pulse mb-1">Calibrating focal length for accurate GSD...</p>
                  <p className="text-slate-500 animate-pulse delay-700">Extracting ridge and hip geometry...</p>
                </div>
              </div>
            )}

            {!state.isLoading && state.error && (
              <div className="bg-red-50 border border-red-100 rounded-2xl p-8 text-center">
                <div className="bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fa-solid fa-triangle-exclamation text-red-600 text-2xl"></i>
                </div>
                <h3 className="text-lg font-bold text-red-900 mb-2">Analysis Failed</h3>
                <p className="text-red-700 mb-6">{state.error}</p>
                <button 
                  onClick={handleEstimate}
                  className="px-6 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors"
                >
                  Try Again
                </button>
              </div>
            )}

            {!state.isLoading && !state.result && !state.error && (
              <div className="bg-white rounded-2xl p-12 shadow-sm border border-slate-200 flex flex-col items-center justify-center min-h-[600px] text-center border-dashed border-2">
                <div className="bg-slate-100 w-20 h-20 rounded-full flex items-center justify-center mb-6">
                  <i className="fa-solid fa-file-invoice text-3xl text-slate-400"></i>
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">No Report Generated</h3>
                <p className="text-slate-500 max-w-md mx-auto">
                  Upload a drone photo and provide telemetry data on the left to generate a comprehensive roof estimation report.
                </p>
              </div>
            )}

            {state.result && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                    <i className="fa-solid fa-clipboard-check text-green-500"></i>
                    Roof Estimation Report
                  </h2>
                  <div className="flex gap-2">
                     <button className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-sm">
                       <i className="fa-solid fa-print mr-2"></i> Print
                     </button>
                     <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors shadow-md">
                       <i className="fa-solid fa-download mr-2"></i> Export PDF
                     </button>
                  </div>
                </div>
                
                <ResultTable data={state.result} />

                <div className="mt-8 p-6 bg-slate-900 rounded-2xl text-white">
                   <div className="flex items-start gap-4">
                      <div className="bg-white/10 p-3 rounded-xl">
                        <i className="fa-solid fa-shield-halved text-blue-400 text-xl"></i>
                      </div>
                      <div>
                        <h4 className="font-bold text-lg mb-1">Photogrammetry Confidence Disclaimer</h4>
                        <p className="text-slate-400 text-sm leading-relaxed">
                          Estimations are derived from 2D aerial imagery using sensor telemetry. While SkyEstimate Pro provides high-precision data for preliminary bidding, on-site verification of pitch and waste factors is always recommended for final contracts.
                        </p>
                      </div>
                   </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="mt-16 border-t border-slate-200 pt-8 text-center">
        <p className="text-slate-400 text-sm flex items-center justify-center gap-2">
          Powered by Gemini Vision Engine & Photogrammetry AI <span className="text-slate-200">|</span> © 2025 SkyEstimate Pro Systems
        </p>
      </footer>
    </div>
  );
};

export default App;
