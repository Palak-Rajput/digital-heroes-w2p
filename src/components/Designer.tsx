'use client';

import React, { useState, useRef } from 'react';
import { 
  DesignerCanvas, 
  DesignerElement, 
  ProductDivision, 
  CsvVariableDataRow 
} from '@/types';
import { 
  Type, 
  Image as ImageIcon, 
  Square, 
  Eye, 
  Sliders, 
  Trash2, 
  Plus, 
  Upload, 
  Download, 
  CheckCircle2, 
  FileSpreadsheet, 
  ChevronLeft, 
  ChevronRight, 
  Layers, 
  Maximize2,
  Sparkles,
  AlertCircle
} from 'lucide-react';

interface DesignerProps {
  division: ProductDivision;
  initialCanvas?: DesignerCanvas;
  widthMm: number;
  heightMm: number;
  onCanvasChange: (canvas: DesignerCanvas) => void;
  onCsvLoaded?: (rows: CsvVariableDataRow[], filename: string) => void;
}

export default function Designer({
  division,
  initialCanvas,
  widthMm,
  heightMm,
  onCanvasChange,
  onCsvLoaded,
}: DesignerProps) {
  const [canvas, setCanvas] = useState<DesignerCanvas>(() => {
    if (initialCanvas) return initialCanvas;
    return {
      widthMm,
      heightMm,
      bleedMm: division.bleedMm,
      safeZoneMm: division.safeZoneMm,
      orientation: widthMm >= heightMm ? 'landscape' : 'portrait',
      backgroundColor: division.defaultTemplate.backgroundColor || '#f8fafc',
      elements: division.defaultTemplate.elements.map(e => ({ ...e })),
    };
  });

  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [showBleedGuides, setShowBleedGuides] = useState<boolean>(true);
  const [showSafeZone, setShowSafeZone] = useState<boolean>(true);
  const [previewMode, setPreviewMode] = useState<boolean>(false); // Real-time proof mockup view
  
  // CSV variable-data preview state
  const [csvRows, setCsvRows] = useState<CsvVariableDataRow[]>([]);
  const [csvFilename, setCsvFilename] = useState<string>('');
  const [activeCsvRowIndex, setActiveCsvRowIndex] = useState<number>(0);

  // Uploaded finished file path state (PDF, SVG, PNG)
  const [uploadedArtwork, setUploadedArtwork] = useState<{ name: string; url: string } | null>(null);

  // Canvas zoom / scale for screen rendering
  const canvasRef = useRef<HTMLDivElement>(null);
  const screenScale = 3.2; // 1mm = 3.2px on screen for high fidelity
  const canvasWidthPx = widthMm * screenScale;
  const canvasHeightPx = heightMm * screenScale;
  const bleedPx = canvas.bleedMm * screenScale;
  const safeZonePx = canvas.safeZoneMm * screenScale;

  const selectedElement = canvas.elements.find(e => e.id === selectedElementId);

  const updateElement = (id: string, updates: Partial<DesignerElement>) => {
    setCanvas(prev => {
      const nextElements = prev.elements.map(el => {
        if (el.id !== id) return el;
        const updated = { ...el, ...updates };

        // PRD § 06 Print-area constraints: prevent elements from going outside print bounds!
        const maxAllowedX = prev.widthMm - (updated.widthMm || 10);
        const maxAllowedY = prev.heightMm - (updated.heightMm || 10);
        updated.xMm = Math.max(0, Math.min(updated.xMm, Math.max(0, maxAllowedX)));
        updated.yMm = Math.max(0, Math.min(updated.yMm, Math.max(0, maxAllowedY)));

        return updated;
      });

      const nextCanvas = { ...prev, elements: nextElements };
      onCanvasChange(nextCanvas);
      return nextCanvas;
    });
  };

  const addTextElement = () => {
    const newEl: DesignerElement = {
      id: `el-txt-${Date.now()}`,
      type: 'text',
      xMm: 10,
      yMm: 15,
      widthMm: Math.min(widthMm - 20, 100),
      heightMm: 14,
      rotationDeg: 0,
      text: 'Custom Text',
      fontFamily: 'Helvetica',
      fontSizePt: 16,
      fontWeight: 'bold',
      textAlign: 'center',
      textColor: '#ffffff',
      shrinkToFit: true,
      minFontSizePt: 10,
      maxFontSizePt: 24,
    };
    const nextCanvas = { ...canvas, elements: [...canvas.elements, newEl] };
    setCanvas(nextCanvas);
    setSelectedElementId(newEl.id);
    onCanvasChange(nextCanvas);
  };

  const addVariablePlaceholder = (field: 'bib_number' | 'athlete_name' | 'category' | 'emergency_contact') => {
    const fieldTitles = {
      bib_number: { text: '{{bib_number}}', size: 48, h: 30, font: 'Impact' },
      athlete_name: { text: '{{athlete_name}}', size: 18, h: 14, font: 'Helvetica' },
      category: { text: 'CAT: {{category}}', size: 11, h: 10, font: 'Courier New' },
      emergency_contact: { text: 'ICE: {{emergency_contact}}', size: 10, h: 8, font: 'Courier New' },
    };
    const config = fieldTitles[field];

    const newEl: DesignerElement = {
      id: `el-ph-${Date.now()}`,
      type: 'placeholder',
      csvColumnKey: field,
      xMm: 10,
      yMm: 20,
      widthMm: Math.min(widthMm - 20, 120),
      heightMm: config.h,
      rotationDeg: 0,
      text: config.text,
      fontFamily: config.font,
      fontSizePt: config.size,
      fontWeight: 'bold',
      textAlign: 'center',
      textColor: field === 'bib_number' ? '#dc2626' : '#ffffff',
      shrinkToFit: true,
      minFontSizePt: 10,
      maxFontSizePt: config.size + 12,
    };

    const nextCanvas = { ...canvas, elements: [...canvas.elements, newEl] };
    setCanvas(nextCanvas);
    setSelectedElementId(newEl.id);
    onCanvasChange(nextCanvas);
  };

  const removeElement = (id: string) => {
    const nextElements = canvas.elements.filter(e => e.id !== id);
    const nextCanvas = { ...canvas, elements: nextElements };
    setCanvas(nextCanvas);
    setSelectedElementId(null);
    onCanvasChange(nextCanvas);
  };

  // Sample CSV Loader for instant evaluation
  const loadSampleMarathonCsv = () => {
    const sampleRows: CsvVariableDataRow[] = [
      { rowId: 1, data: { bib_number: '101', athlete_name: 'Marcus Vance', category: 'Male 40-49', emergency_contact: '+44 7911 123456' } },
      { rowId: 2, data: { bib_number: '102', athlete_name: 'Elena Rostova', category: 'Female Elite', emergency_contact: '+44 7911 234567' } },
      { rowId: 3, data: { bib_number: '103', athlete_name: 'David Chen', category: 'Male Open', emergency_contact: '+44 7911 345678' } },
      { rowId: 4, data: { bib_number: '104', athlete_name: 'Sarah O\'Connor', category: 'Female 30-39', emergency_contact: '+44 7911 456789' } },
      { rowId: 5, data: { bib_number: '105', athlete_name: 'James Mwangi', category: 'Men Champion', emergency_contact: '+44 7911 567890' } },
    ];
    setCsvRows(sampleRows);
    setCsvFilename('marathon_participants_500.csv');
    setActiveCsvRowIndex(0);
    if (onCsvLoaded) onCsvLoaded(sampleRows, 'marathon_participants_500.csv');
  };

  // Upload Finished Artwork Handler (PRD § 06 Upload path)
  const handleFinishedArtworkUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const simulatedUrl = URL.createObjectURL(file);
      setUploadedArtwork({ name: file.name, url: simulatedUrl });
    }
  };

  // Resolve variable text if CSV is loaded
  const resolveDisplayText = (el: DesignerElement): string => {
    let t = el.text || '';
    if (csvRows.length > 0) {
      const activeRow = csvRows[activeCsvRowIndex];
      if (el.csvColumnKey && activeRow.data[el.csvColumnKey]) {
        return activeRow.data[el.csvColumnKey];
      }
      t = t.replace(/\{\{(\w+)\}\}/g, (_, key) => activeRow.data[key] || `[${key}]`);
    }
    return t;
  };

  return (
    <div className="bg-industrial-900 border border-industrial-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
      {/* Top Toolbar */}
      <div className="bg-industrial-950 p-4 border-b border-industrial-800 flex flex-wrap items-center justify-between gap-4">
        {/* Left Actions: Add elements */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={addTextElement}
            className="px-3 py-1.5 rounded-lg bg-industrial-850 hover:bg-industrial-800 text-slate-200 text-xs font-medium flex items-center space-x-1.5 border border-industrial-700 transition"
          >
            <Type className="w-3.5 h-3.5 text-terracotta-400" />
            <span>Add Text</span>
          </button>

          {division.supportsVariableDataCsv && (
            <div className="flex items-center space-x-1 bg-industrial-900 p-0.5 rounded-lg border border-industrial-800">
              <span className="text-[10px] font-mono text-slate-400 px-2">Fields:</span>
              <button
                onClick={() => addVariablePlaceholder('bib_number')}
                className="px-2 py-1 rounded bg-industrial-800 hover:bg-industrial-700 text-sky-400 text-xs font-mono transition"
                title="Add {{bib_number}} placeholder"
              >
                # Bib
              </button>
              <button
                onClick={() => addVariablePlaceholder('athlete_name')}
                className="px-2 py-1 rounded bg-industrial-800 hover:bg-industrial-700 text-emerald-400 text-xs font-mono transition"
                title="Add {{athlete_name}} placeholder"
              >
                Name
              </button>
              <button
                onClick={() => addVariablePlaceholder('category')}
                className="px-2 py-1 rounded bg-industrial-800 hover:bg-industrial-700 text-amber-400 text-xs font-mono transition"
                title="Add {{category}} placeholder"
              >
                Category
              </button>
            </div>
          )}

          {/* Upload finished file alternative path */}
          <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-industrial-850 hover:bg-industrial-800 text-slate-300 text-xs font-medium flex items-center space-x-1.5 border border-industrial-700 transition">
            <Upload className="w-3.5 h-3.5 text-slate-400" />
            <span>Upload Artwork (PDF/SVG)</span>
            <input
              type="file"
              accept=".pdf,.svg,.ai,.png,.jpg"
              onChange={handleFinishedArtworkUpload}
              className="hidden"
            />
          </label>
        </div>

        {/* Right View Toggles */}
        <div className="flex items-center space-x-2 font-mono text-xs">
          <button
            onClick={() => setShowBleedGuides(!showBleedGuides)}
            className={`px-2.5 py-1 rounded-md transition ${
              showBleedGuides
                ? 'bg-terracotta-500/20 text-terracotta-400 border border-terracotta-500/30'
                : 'bg-industrial-900 text-slate-500 border border-industrial-800'
            }`}
          >
            Bleed (+{canvas.bleedMm}mm)
          </button>

          <button
            onClick={() => setShowSafeZone(!showSafeZone)}
            className={`px-2.5 py-1 rounded-md transition ${
              showSafeZone
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-industrial-900 text-slate-500 border border-industrial-800'
            }`}
          >
            Safe Zone (-{canvas.safeZoneMm}mm)
          </button>

          <button
            onClick={() => setPreviewMode(!previewMode)}
            className={`px-3 py-1 rounded-md transition flex items-center space-x-1.5 ${
              previewMode
                ? 'bg-amber-500 text-industrial-950 font-bold'
                : 'bg-industrial-800 hover:bg-industrial-700 text-slate-200'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{previewMode ? 'Exit Mockup' : 'Live Proof'}</span>
          </button>
        </div>
      </div>

      {/* Main Designer Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[520px]">
        {/* Visual Canvas Display (8 or 9 cols) */}
        <div className="lg:col-span-8 bg-industrial-950 p-6 flex flex-col items-center justify-center overflow-auto relative border-r border-industrial-800 tech-grid">
          {/* Finished Artwork Notice if uploaded */}
          {uploadedArtwork && (
            <div className="absolute top-4 left-4 z-20 bg-industrial-900/90 border border-emerald-500/30 text-emerald-400 px-3 py-1.5 rounded-lg text-xs font-mono flex items-center space-x-2 shadow-lg backdrop-blur-md">
              <CheckCircle2 className="w-4 h-4" />
              <span>Finished Artwork Attached: {uploadedArtwork.name}</span>
            </div>
          )}

          {/* Canvas Wrapper */}
          <div
            ref={canvasRef}
            className={`relative transition-all duration-300 select-none ${
              previewMode ? 'shadow-2xl ring-4 ring-black/40 rounded-sm' : ''
            }`}
            style={{
              width: `${canvasWidthPx}px`,
              height: `${canvasHeightPx}px`,
              backgroundColor: canvas.backgroundColor || '#f8fafc',
            }}
          >
            {/* Bleed Zone Guidelines (Outermost box) */}
            {showBleedGuides && !previewMode && (
              <div
                className="absolute inset-0 pointer-events-none print-bleed-guide"
                style={{
                  top: `-${bleedPx}px`,
                  left: `-${bleedPx}px`,
                  right: `-${bleedPx}px`,
                  bottom: `-${bleedPx}px`,
                }}
              />
            )}

            {/* Cut / Trim Line (Canvas Edge) */}
            {!previewMode && (
              <div className="absolute inset-0 pointer-events-none print-cut-guide border border-red-500/40" />
            )}

            {/* Safe Zone (Inner green guide) */}
            {showSafeZone && !previewMode && (
              <div
                className="absolute pointer-events-none print-safe-guide"
                style={{
                  top: `${safeZonePx}px`,
                  left: `${safeZonePx}px`,
                  right: `${safeZonePx}px`,
                  bottom: `${safeZonePx}px`,
                }}
              />
            )}

            {/* Render Canvas Elements */}
            {canvas.elements.map((el) => {
              const isSelected = selectedElementId === el.id && !previewMode;
              const elX = el.xMm * screenScale;
              const elY = el.yMm * screenScale;
              const elW = el.widthMm * screenScale;
              const elH = el.heightMm * screenScale;

              return (
                <div
                  key={el.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!previewMode) setSelectedElementId(el.id);
                  }}
                  className={`absolute cursor-move transition-shadow ${
                    isSelected ? 'ring-2 ring-terracotta-500 ring-offset-1 ring-offset-industrial-950 z-30' : 'hover:ring-1 hover:ring-slate-400/50'
                  }`}
                  style={{
                    left: `${elX}px`,
                    top: `${elY}px`,
                    width: `${elW}px`,
                    height: `${elH}px`,
                    transform: `rotate(${el.rotationDeg || 0}deg)`,
                  }}
                >
                  {el.type === 'shape' && (
                    <div
                      className="w-full h-full"
                      style={{
                        backgroundColor: el.fillColor || 'transparent',
                        borderColor: el.strokeColor || '#000000',
                        borderWidth: `${(el.strokeWidthMm || 0.5) * screenScale}px`,
                        borderStyle: 'solid',
                        borderRadius: el.shapeType === 'circle' ? '9999px' : '0px',
                      }}
                    />
                  )}

                  {(el.type === 'text' || el.type === 'placeholder') && (
                    <div
                      className="w-full h-full flex items-center overflow-hidden"
                      style={{
                        justifyContent: el.textAlign === 'center' ? 'center' : el.textAlign === 'right' ? 'flex-end' : 'flex-start',
                        color: el.textColor || '#000000',
                        fontFamily: el.fontFamily || 'Helvetica',
                        fontWeight: el.fontWeight || 'bold',
                        fontSize: `${(el.fontSizePt || 14) * 1.33}px`,
                        letterSpacing: el.letterSpacing ? `${el.letterSpacing}px` : 'normal',
                        lineHeight: 1,
                      }}
                    >
                      <span className="truncate">{resolveDisplayText(el)}</span>
                    </div>
                  )}

                  {/* Bounding handles when selected */}
                  {isSelected && (
                    <>
                      <div className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-terracotta-500 border border-white rounded-full pointer-events-none" />
                      <div className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-terracotta-500 border border-white rounded-full pointer-events-none" />
                      <div className="absolute -bottom-1.5 -left-1.5 w-3 h-3 bg-terracotta-500 border border-white rounded-full pointer-events-none" />
                      <div className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-terracotta-500 border border-white rounded-full pointer-events-none" />
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {/* Canvas Bottom Legend */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-[11px] font-mono text-slate-400">
            <span className="flex items-center space-x-1.5">
              <span className="w-2.5 h-0.5 bg-red-500"></span>
              <span>Trim Line ({widthMm} x {heightMm} mm)</span>
            </span>
            <span className="flex items-center space-x-1.5">
              <span className="w-2.5 h-0.5 bg-terracotta-400 border-dashed"></span>
              <span>Bleed (+{canvas.bleedMm}mm)</span>
            </span>
            <span className="flex items-center space-x-1.5">
              <span className="w-2.5 h-0.5 bg-emerald-500"></span>
              <span>Safe Zone (-{canvas.safeZoneMm}mm)</span>
            </span>
          </div>
        </div>

        {/* Right Inspector & Variable Data Panel (4 cols) */}
        <div className="lg:col-span-4 bg-industrial-900 p-5 space-y-6 overflow-y-auto">
          {/* CSV Variable Data Section if supported */}
          {division.supportsVariableDataCsv && (
            <div className="bg-industrial-950 p-4 rounded-xl border border-industrial-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-xs font-mono text-sky-400 font-semibold">
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>VARIABLE-DATA MERGE</span>
                </div>
                {csvRows.length > 0 && (
                  <span className="text-[10px] font-mono bg-sky-500/10 text-sky-400 px-2 py-0.5 rounded border border-sky-500/20">
                    {csvRows.length} Rows
                  </span>
                )}
              </div>

              {csvRows.length === 0 ? (
                <div className="space-y-2">
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Upload a participant CSV or load test data to preview dynamic name and number merge in real-time.
                  </p>
                  <button
                    onClick={loadSampleMarathonCsv}
                    className="w-full py-2 bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/30 rounded-lg text-xs font-mono transition flex items-center justify-center space-x-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Load 5 Sample Competitor Records</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="text-xs text-slate-300 font-mono flex items-center justify-between">
                    <span className="truncate">File: {csvFilename}</span>
                    <button
                      onClick={() => setCsvRows([])}
                      className="text-red-400 text-[10px] hover:underline"
                    >
                      Clear
                    </button>
                  </div>

                  {/* Stepper through rows */}
                  <div className="flex items-center justify-between bg-industrial-900 p-2 rounded-lg border border-industrial-800">
                    <button
                      onClick={() => setActiveCsvRowIndex(Math.max(0, activeCsvRowIndex - 1))}
                      disabled={activeCsvRowIndex === 0}
                      className="p-1 rounded bg-industrial-800 disabled:opacity-30 text-slate-200"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <div className="text-center font-mono text-xs">
                      <div className="text-white font-bold">
                        Bib #{csvRows[activeCsvRowIndex]?.data.bib_number || activeCsvRowIndex + 1}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {csvRows[activeCsvRowIndex]?.data.athlete_name} ({activeCsvRowIndex + 1}/{csvRows.length})
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveCsvRowIndex(Math.min(csvRows.length - 1, activeCsvRowIndex + 1))}
                      disabled={activeCsvRowIndex === csvRows.length - 1}
                      className="p-1 rounded bg-industrial-800 disabled:opacity-30 text-slate-200"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Element Inspector */}
          {selectedElement ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-industrial-800">
                <span className="text-xs font-mono uppercase text-slate-300">
                  Inspect {selectedElement.type}
                </span>
                <button
                  onClick={() => removeElement(selectedElement.id)}
                  className="text-red-400 hover:text-red-300 text-xs flex items-center space-x-1 font-mono"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>

              {/* Text content */}
              {(selectedElement.type === 'text' || selectedElement.type === 'placeholder') && (
                <div className="space-y-3">
                  <div>
                    <label className="text-[11px] font-mono text-slate-400 block mb-1">
                      Text Value / Template String
                    </label>
                    <input
                      type="text"
                      value={selectedElement.text || ''}
                      onChange={(e) => updateElement(selectedElement.id, { text: e.target.value })}
                      className="w-full bg-industrial-950 border border-industrial-700 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-terracotta-500 font-sans"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-mono text-slate-400 block mb-1">Font Family</label>
                      <select
                        value={selectedElement.fontFamily || 'Helvetica'}
                        onChange={(e) => updateElement(selectedElement.id, { fontFamily: e.target.value })}
                        className="w-full bg-industrial-950 border border-industrial-700 rounded-lg px-2 py-1.5 text-xs text-white outline-none"
                      >
                        <option value="Helvetica">Helvetica (Clean)</option>
                        <option value="Impact">Impact (Heavy Bib)</option>
                        <option value="Courier New">Courier (Mono)</option>
                        <option value="Times New Roman">Times (Serif)</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] font-mono text-slate-400 block mb-1">Text Color</label>
                      <div className="flex items-center space-x-2">
                        <input
                          type="color"
                          value={selectedElement.textColor || '#ffffff'}
                          onChange={(e) => updateElement(selectedElement.id, { textColor: e.target.value })}
                          className="w-8 h-8 rounded border border-industrial-700 cursor-pointer bg-transparent"
                        />
                        <span className="font-mono text-xs text-slate-300">{selectedElement.textColor}</span>
                      </div>
                    </div>
                  </div>

                  {/* Font Size & Shrink-To-Fit (PRD § 06 & 07 Fitting Rule) */}
                  <div>
                    <div className="flex justify-between text-[11px] font-mono text-slate-400 mb-1">
                      <span>Base Font Size</span>
                      <span className="text-white">{selectedElement.fontSizePt} pt</span>
                    </div>
                    <input
                      type="range"
                      min="8"
                      max="96"
                      value={selectedElement.fontSizePt || 16}
                      onChange={(e) => updateElement(selectedElement.id, { fontSizePt: Number(e.target.value) })}
                      className="w-full accent-terracotta-500 bg-industrial-950 h-2 rounded cursor-pointer"
                    />
                  </div>

                  <div className="p-2.5 bg-industrial-950 rounded-lg border border-industrial-800 space-y-1.5">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedElement.shrinkToFit ?? true}
                        onChange={(e) => updateElement(selectedElement.id, { shrinkToFit: e.target.checked })}
                        className="accent-terracotta-500 rounded"
                      />
                      <span className="text-xs text-slate-200 font-medium">Per-placeholder Shrink-To-Fit</span>
                    </label>
                    <p className="text-[10px] text-slate-400 leading-tight">
                      Dynamically reduces font size if long runner names or strings exceed the placeholder bounding area.
                    </p>
                  </div>
                </div>
              )}

              {/* Position & Dimensions */}
              <div className="space-y-2 pt-2 border-t border-industrial-800">
                <span className="text-[11px] font-mono text-slate-400 block">Position & Bounds (mm)</span>
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div>
                    <span className="text-slate-500 text-[10px]">X:</span>
                    <input
                      type="number"
                      value={selectedElement.xMm}
                      onChange={(e) => updateElement(selectedElement.id, { xMm: Number(e.target.value) })}
                      className="w-full bg-industrial-950 border border-industrial-700 rounded px-2 py-1 text-white"
                    />
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px]">Y:</span>
                    <input
                      type="number"
                      value={selectedElement.yMm}
                      onChange={(e) => updateElement(selectedElement.id, { yMm: Number(e.target.value) })}
                      className="w-full bg-industrial-950 border border-industrial-700 rounded px-2 py-1 text-white"
                    />
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px]">W:</span>
                    <input
                      type="number"
                      value={selectedElement.widthMm}
                      onChange={(e) => updateElement(selectedElement.id, { widthMm: Number(e.target.value) })}
                      className="w-full bg-industrial-950 border border-industrial-700 rounded px-2 py-1 text-white"
                    />
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px]">H:</span>
                    <input
                      type="number"
                      value={selectedElement.heightMm}
                      onChange={(e) => updateElement(selectedElement.id, { heightMm: Number(e.target.value) })}
                      className="w-full bg-industrial-950 border border-industrial-700 rounded px-2 py-1 text-white"
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6 text-center text-slate-500 text-xs font-mono space-y-2">
              <Sliders className="w-8 h-8 mx-auto text-slate-600" />
              <div>Click any element on the canvas to inspect its font, position, and shrink-to-fit parameters.</div>
            </div>
          )}

          {/* Production Constraints Box */}
          <div className="p-3 bg-industrial-950 rounded-xl border border-industrial-800 text-[11px] font-mono text-slate-400 space-y-1">
            <div className="flex items-center space-x-1.5 text-slate-300 font-semibold">
              <AlertCircle className="w-3.5 h-3.5 text-terracotta-400" />
              <span>Print-Area Enforcement:</span>
            </div>
            <div>Bleed: +{canvas.bleedMm}mm • Safe Zone: -{canvas.safeZoneMm}mm</div>
            <div>Resolution: {division.dpi} DPI Ready Vector Coordinates</div>
          </div>
        </div>
      </div>
    </div>
  );
}
