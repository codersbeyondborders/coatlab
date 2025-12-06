
import React from 'react';
import { Type, AlignJustify, Eye, Contrast, X, Minus, Plus, RotateCcw } from 'lucide-react';

export interface A11ySettings {
    fontSize: number;
    lineHeight: number;
    grayscale: boolean;
    highContrast: boolean;
}

interface Props {
    settings: A11ySettings;
    onUpdate: (s: A11ySettings) => void;
    onClose: () => void;
}

export const A11yMenu: React.FC<Props> = ({ settings, onUpdate, onClose }) => {
    const update = (key: keyof A11ySettings, val: any) => {
        onUpdate({ ...settings, [key]: val });
    };

    return (
        <div className="fixed bottom-24 right-6 bg-white p-6 rounded-2xl shadow-2xl border border-slate-200 z-50 w-80 animate-fade-in origin-bottom-right">
           {/* Header */}
           <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
               <h3 className="font-black text-slate-900 text-lg flex items-center gap-2">
                   Accessibility
               </h3>
               <button 
                   onClick={onClose} 
                   className="p-1 hover:bg-slate-100 rounded-full transition-colors"
                   aria-label="Close accessibility menu"
               >
                   <X size={20} className="text-slate-500" />
               </button>
           </div>

           <div className="space-y-6">
               {/* Font Size */}
               <div className="space-y-3">
                   <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                       <Type size={16} className="text-blue-500" /> Text Size
                   </div>
                   <div className="flex items-center justify-between bg-slate-50 rounded-xl p-1 border border-slate-200">
                       <button 
                           onClick={() => update('fontSize', Math.max(0, settings.fontSize - 1))} 
                           className="p-3 hover:bg-white hover:shadow-sm rounded-lg transition-all disabled:opacity-30 disabled:hover:shadow-none"
                           disabled={settings.fontSize === 0}
                           aria-label="Decrease font size"
                       >
                           <Minus size={16}/>
                       </button>
                       <span className="font-black text-slate-900 tabular-nums">
                           {100 + settings.fontSize * 10}%
                       </span>
                       <button 
                           onClick={() => update('fontSize', Math.min(4, settings.fontSize + 1))} 
                           className="p-3 hover:bg-white hover:shadow-sm rounded-lg transition-all disabled:opacity-30 disabled:hover:shadow-none"
                           disabled={settings.fontSize === 4}
                           aria-label="Increase font size"
                       >
                           <Plus size={16}/>
                       </button>
                   </div>
               </div>

               {/* Line Height */}
               <div className="space-y-3">
                   <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                       <AlignJustify size={16} className="text-blue-500" /> Line Spacing
                   </div>
                   <div className="flex items-center justify-between bg-slate-50 rounded-xl p-1 border border-slate-200">
                       <button 
                           onClick={() => update('lineHeight', Math.max(0, settings.lineHeight - 1))} 
                           className="p-3 hover:bg-white hover:shadow-sm rounded-lg transition-all disabled:opacity-30 disabled:hover:shadow-none"
                           disabled={settings.lineHeight === 0}
                           aria-label="Decrease line spacing"
                       >
                           <Minus size={16}/>
                       </button>
                       <span className="font-black text-slate-900 text-sm">
                           {['Normal', 'Relaxed', 'Loose'][settings.lineHeight]}
                       </span>
                       <button 
                           onClick={() => update('lineHeight', Math.min(2, settings.lineHeight + 1))} 
                           className="p-3 hover:bg-white hover:shadow-sm rounded-lg transition-all disabled:opacity-30 disabled:hover:shadow-none"
                           disabled={settings.lineHeight === 2}
                           aria-label="Increase line spacing"
                       >
                           <Plus size={16}/>
                       </button>
                   </div>
               </div>

               {/* Toggles */}
               <div className="grid grid-cols-2 gap-3">
                   <button 
                       onClick={() => update('grayscale', !settings.grayscale)}
                       className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${settings.grayscale ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-100 bg-white hover:border-blue-200 text-slate-600'}`}
                       aria-pressed={settings.grayscale}
                   >
                       <Eye size={24} />
                       <span className="text-xs font-bold">Grayscale</span>
                   </button>
                   <button 
                       onClick={() => update('highContrast', !settings.highContrast)}
                       className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${settings.highContrast ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-100 bg-white hover:border-blue-200 text-slate-600'}`}
                       aria-pressed={settings.highContrast}
                   >
                       <Contrast size={24} />
                       <span className="text-xs font-bold">Contrast +</span>
                   </button>
               </div>
               
               {/* Reset */}
               <button 
                   onClick={() => onUpdate({ fontSize: 0, lineHeight: 0, grayscale: false, highContrast: false })} 
                   className="w-full py-2 flex items-center justify-center gap-2 text-sm font-bold text-slate-400 hover:text-red-500 transition-colors"
               >
                   <RotateCcw size={14} /> Reset Settings
               </button>
           </div>
        </div>
    );
}
