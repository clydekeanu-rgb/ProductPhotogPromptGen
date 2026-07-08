/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, 
  Copy, 
  Check, 
  ChevronRight, 
  ChevronLeft, 
  RefreshCw, 
  Layers, 
  User, 
  Maximize, 
  Image as ImageIcon, 
  Sun, 
  Palette, 
  Type, 
  Layout, 
  Zap
} from 'lucide-react';

// --- Data Definitions ---

const CATEGORIES = ['Beauty', 'Clothes', 'Food', 'Electronics (handheld)', 'Appliance'] as const;
type Category = typeof CATEGORIES[number];

const PRESENTATION_STYLES: Record<Category, string[]> = {
  'Beauty': [
    'Jar upright on surface', 'Bottle standing upright', 'Product laid flat', 
    'Multiple products stacked', 'Cap removed / open product', 
    'Product with spill / texture shown', 'Model holding product', 'Model applying product'
  ],
  'Clothes': [
    'Flat lay / folded', 'On hanger', 'Ghost mannequin', 
    'Worn by model — full body', 'Worn by model — half body', 'Detail / fabric close-up'
  ],
  'Food': [
    'Plated on dish', 'In original packaging', 'Surrounded by ingredients', 
    'Held in hand', 'Close-up macro of texture', 
    'Mid-action (pouring, cutting, biting)', 'Styled with props / tableware'
  ],
  'Electronics (handheld)': [
    'Floating / levitating', 'On desk / flat surface', 'Held in hand', 
    'On charging stand', 'Inside open box (unboxing)', 
    'In use / worn (earbuds, watch)', 'Detail / port close-up'
  ],
  'Appliance': [
    'Standalone on counter', 'In use — model interacting', 
    'Lifestyle scene (kitchen / living room)', 'Isolated on white studio', 
    'Detail / control panel close-up', 'Side / three-quarter angle hero'
  ]
};

const MODEL_DETAILS = {
  'Gender': ['Female', 'Male', 'Non-binary / unspecified'],
  'Age range': ['Teen (15–18)', 'Young adult (19–28)', 'Adult (29–45)', 'Mature (46+)'],
  'Ethnicity': ['East Asian', 'Southeast Asian', 'South Asian', 'Black', 'Latino / Hispanic', 'White / Caucasian', 'Middle Eastern', 'Mixed', 'Unspecified'],
  'Body framing': ['Hands only', 'Half body', 'Full body', 'Face + product']
};

const SHOT_SETUP = {
  'Camera angle': ['Top-down / flat lay', '45° angle', 'Eye-level', 'Low angle', 'Macro / extreme close-up'],
  'Shot distance': ['Wide shot', 'Medium shot', 'Tight crop / hero shot']
};

const BACKGROUNDS = [
  'White studio', 'Seamless gradient', 'Dark / moody black', 'Marble', 
  'Wood surface', 'Concrete', 'Pastel solid color', 'Lifestyle scene (indoor)', 
  'Outdoor / natural setting', 'Bokeh / blurred background'
];

const LIGHTING = [
  'Soft box', 'Natural window light', 'Golden hour', 'Neon accent', 
  'Hard dramatic light', 'Rim light', 'Ring light', 'Backlit / silhouette', 'Studio strobe'
];

const IMAGE_STYLE = [
  'Social media (IG / TikTok / Pinterest)', 'Advertisement (bold, product hero)', 'Editorial (magazine, artistic)'
];

const MOODS = [
  'Luxury', 'Minimal', 'Vibrant', 'Rustic', 'Cinematic', 
  'Clean commercial', 'Dark & moody', 'Pastel soft', 'Editorial bold', 'Earthy / organic'
];

const TEXT_OVERLAY = {
  'Font style': ['Bold sans-serif', 'Elegant serif', 'Handwritten script', 'Neon glow', 'Minimal outline', 'Grunge / distressed', 'Retro stamp'],
  'Placement': ['Top center', 'Center', 'Bottom center', 'Bottom corner', 'Top corner'],
  'Color tone': ['White / light', 'Black / dark', 'Gold', 'Vibrant / colorful', 'Metallic silver']
};

const IMAGE_SIZES = [
  'TikTok / IG Stories & Reels — 9:16', 'Instagram / Facebook feed — 1:1', 
  'Instagram portrait feed — 4:5', 'Facebook / Google display ad — 16:9', 
  'Pinterest / long-form feed — 2:3', 'Shopee / Lazada product listing — 1:1', 
  'Twitter / X post — 16:9', 'LinkedIn post — 1.91:1', 'Print / billboard — 4:3'
];

// --- Helper Functions ---

const isModelInclusive = (styles: string[]) => {
  const modelKeywords = ['model', 'worn', 'held', 'hand', 'in use'];
  return styles.some(style => modelKeywords.some(keyword => style.toLowerCase().includes(keyword)));
};

// --- Components ---

export default function App() {
  const [step, setStep] = useState(1);
  const [category, setCategory] = useState<Category | null>(null);
  const [presentationStyles, setPresentationStyles] = useState<string[]>([]);
  const [modelDetails, setModelDetails] = useState<Record<string, string[]>>({});
  const [shotSetup, setShotSetup] = useState<Record<string, string[]>>({});
  const [backgrounds, setBackgrounds] = useState<string[]>([]);
  const [lighting, setLighting] = useState<string[]>([]);
  const [imageStyles, setImageStyles] = useState<string[]>([]);
  const [moods, setMoods] = useState<string[]>([]);
  const [textOverlayEnabled, setTextOverlayEnabled] = useState(false);
  const [textOverlay, setTextOverlay] = useState<Record<string, string[]>>({});
  const [imageSize, setImageSize] = useState<string | null>(null);
  const [generatedOutput, setGeneratedOutput] = useState<{ prompt: string; details: any } | null>(null);
  const [copied, setCopied] = useState(false);

  const showModelStep = category && isModelInclusive(presentationStyles);

  const canGenerate = category && presentationStyles.length > 0;

  const handleToggle = (list: string[], item: string, setList: (val: string[]) => void) => {
    if (list.includes(item)) {
      setList(list.filter(i => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const handleNestedToggle = (state: Record<string, string[]>, group: string, item: string, setState: (val: Record<string, string[]>) => void) => {
    const currentGroup = state[group] || [];
    const newGroup = currentGroup.includes(item) 
      ? currentGroup.filter(i => i !== item) 
      : [...currentGroup, item];
    setState({ ...state, [group]: newGroup });
  };

  const generatePrompt = () => {
    const hardcoded = "Use the reference image for the product appearance only (shape, color, label, finish, packaging). Do not follow its composition, lighting, or background — those are defined in this prompt.";
    
    const parts: string[] = [];
    
    if (category) parts.push(`A professional product photograph of ${category.toLowerCase()} items.`);
    if (presentationStyles.length > 0) parts.push(`The presentation style is ${presentationStyles.join(', ')}.`);
    
    if (showModelStep) {
      const modelParts: string[] = [];
      if (modelDetails['Gender']?.length) modelParts.push(modelDetails['Gender'].join('/'));
      if (modelDetails['Age range']?.length) modelParts.push(modelDetails['Age range'].join(', '));
      if (modelDetails['Ethnicity']?.length) modelParts.push(modelDetails['Ethnicity'].join(', '));
      if (modelDetails['Body framing']?.length) modelParts.push(`framed as ${modelDetails['Body framing'].join(', ')}`);
      if (modelParts.length > 0) parts.push(`Featuring a model who is ${modelParts.join(' ')}.`);
    }

    const setupParts: string[] = [];
    if (shotSetup['Camera angle']?.length) setupParts.push(`shot from a ${shotSetup['Camera angle'].join(' and ')} angle`);
    if (shotSetup['Shot distance']?.length) setupParts.push(`with a ${shotSetup['Shot distance'].join(' and ')}`);
    if (setupParts.length > 0) parts.push(`The scene is ${setupParts.join(' ')}.`);

    if (backgrounds.length > 0) parts.push(`The background features ${backgrounds.join(', ')}.`);
    if (lighting.length > 0) parts.push(`Illuminated by ${lighting.join(', ')} lighting.`);
    if (imageStyles.length > 0) parts.push(`Styled for ${imageStyles.join(', ')}.`);
    if (moods.length > 0) parts.push(`The overall mood is ${moods.join(', ')}.`);

    if (textOverlayEnabled) {
      const textParts: string[] = [];
      if (textOverlay['Font style']?.length) textParts.push(`in ${textOverlay['Font style'].join(', ')} font`);
      if (textOverlay['Placement']?.length) textParts.push(`placed at the ${textOverlay['Placement'].join(', ')}`);
      if (textOverlay['Color tone']?.length) textParts.push(`with a ${textOverlay['Color tone'].join(', ')} color tone`);
      if (textParts.length > 0) parts.push(`Includes text overlay ${textParts.join(' ')}.`);
    }

    if (imageSize) parts.push(`The final image should be optimized for ${imageSize}.`);

    const prompt = `${hardcoded} ${parts.join(' ')}`;
    
    const details = {
      category,
      presentationStyles,
      modelDetails: showModelStep ? modelDetails : null,
      shotSetup,
      backgrounds,
      lighting,
      imageStyles,
      moods,
      textOverlay: textOverlayEnabled ? textOverlay : null,
      imageSize
    };

    setGeneratedOutput({ prompt, details });
    setStep(11); // Result step
  };

  const copyToClipboard = () => {
    if (generatedOutput) {
      navigator.clipboard.writeText(JSON.stringify(generatedOutput, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const reset = () => {
    setStep(1);
    setCategory(null);
    setPresentationStyles([]);
    setModelDetails({});
    setShotSetup({});
    setBackgrounds([]);
    setLighting([]);
    setImageStyles([]);
    setMoods([]);
    setTextOverlayEnabled(false);
    setTextOverlay({});
    setImageSize(null);
    setGeneratedOutput(null);
  };

  const renderPills = (options: string[], selected: string[], onToggle: (item: string) => void) => (
    <div className="flex flex-wrap gap-2 mt-4">
      {options.map(option => (
        <button
          key={option}
          onClick={() => onToggle(option)}
          className={`px-4 py-2 rounded-full text-sm transition-all duration-200 border ${
            selected.includes(option)
              ? 'bg-zinc-900 text-white border-zinc-900 shadow-md'
              : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-400'
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );

  const renderRadio = (options: string[], selected: string | null, onSelect: (item: string) => void) => (
    <div className="flex flex-wrap gap-2 mt-4">
      {options.map(option => (
        <button
          key={option}
          onClick={() => onSelect(option)}
          className={`px-4 py-2 rounded-full text-sm transition-all duration-200 border ${
            selected === option
              ? 'bg-zinc-900 text-white border-zinc-900 shadow-md'
              : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-400'
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <Layers className="w-6 h-6 text-zinc-400" />
              <h2 className="text-xl font-medium text-zinc-800">Step 1 — Product Category</h2>
            </div>
            <p className="text-zinc-500">What type of product are you photographing?</p>
            {renderRadio([...CATEGORIES], category, (val) => {
              setCategory(val as Category);
              setPresentationStyles([]); // Reset styles when category changes
            })}
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <Zap className="w-6 h-6 text-zinc-400" />
              <h2 className="text-xl font-medium text-zinc-800">Step 2 — Presentation Style</h2>
            </div>
            <p className="text-zinc-500">How should the product be presented?</p>
            {category && renderPills(PRESENTATION_STYLES[category], presentationStyles, (item) => handleToggle(presentationStyles, item, setPresentationStyles))}
          </div>
        );
      case 3:
        if (!showModelStep) {
          setStep(4);
          return null;
        }
        return (
          <div className="space-y-8">
            <div className="flex items-center gap-3">
              <User className="w-6 h-6 text-zinc-400" />
              <h2 className="text-xl font-medium text-zinc-800">Step 3 — Model Details</h2>
            </div>
            {Object.entries(MODEL_DETAILS).map(([group, options]) => (
              <div key={group} className="space-y-2">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">{group}</h3>
                {renderPills(options, modelDetails[group] || [], (item) => handleNestedToggle(modelDetails, group, item, setModelDetails))}
              </div>
            ))}
          </div>
        );
      case 4:
        return (
          <div className="space-y-8">
            <div className="flex items-center gap-3">
              <Camera className="w-6 h-6 text-zinc-400" />
              <h2 className="text-xl font-medium text-zinc-800">Step 4 — Shot Setup</h2>
            </div>
            {Object.entries(SHOT_SETUP).map(([group, options]) => (
              <div key={group} className="space-y-2">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">{group}</h3>
                {renderPills(options, shotSetup[group] || [], (item) => handleNestedToggle(shotSetup, group, item, setShotSetup))}
              </div>
            ))}
          </div>
        );
      case 5:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <ImageIcon className="w-6 h-6 text-zinc-400" />
              <h2 className="text-xl font-medium text-zinc-800">Step 5 — Background</h2>
            </div>
            <p className="text-zinc-500">Choose the environment for your product.</p>
            {renderPills(BACKGROUNDS, backgrounds, (item) => handleToggle(backgrounds, item, setBackgrounds))}
          </div>
        );
      case 6:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <Sun className="w-6 h-6 text-zinc-400" />
              <h2 className="text-xl font-medium text-zinc-800">Step 6 — Lighting</h2>
            </div>
            <p className="text-zinc-500">Define the lighting setup.</p>
            {renderPills(LIGHTING, lighting, (item) => handleToggle(lighting, item, setLighting))}
          </div>
        );
      case 7:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <Maximize className="w-6 h-6 text-zinc-400" />
              <h2 className="text-xl font-medium text-zinc-800">Step 7 — Image Style / Usage</h2>
            </div>
            <p className="text-zinc-500">What is the intended use for this image?</p>
            {renderPills(IMAGE_STYLE, imageStyles, (item) => handleToggle(imageStyles, item, setImageStyles))}
          </div>
        );
      case 8:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <Palette className="w-6 h-6 text-zinc-400" />
              <h2 className="text-xl font-medium text-zinc-800">Step 8 — Mood / Aesthetic</h2>
            </div>
            <p className="text-zinc-500">What vibe should the photo convey?</p>
            {renderPills(MOODS, moods, (item) => handleToggle(moods, item, setMoods))}
          </div>
        );
      case 9:
        return (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Type className="w-6 h-6 text-zinc-400" />
                <h2 className="text-xl font-medium text-zinc-800">Step 9 — Text Overlay</h2>
              </div>
              <button 
                onClick={() => setTextOverlayEnabled(!textOverlayEnabled)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${textOverlayEnabled ? 'bg-zinc-900' : 'bg-zinc-200'}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${textOverlayEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
            
            {textOverlayEnabled && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                {Object.entries(TEXT_OVERLAY).map(([group, options]) => (
                  <div key={group} className="space-y-2">
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">{group}</h3>
                    {renderPills(options, textOverlay[group] || [], (item) => handleNestedToggle(textOverlay, group, item, setTextOverlay))}
                  </div>
                ))}
              </motion.div>
            )}
          </div>
        );
      case 10:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <Layout className="w-6 h-6 text-zinc-400" />
              <h2 className="text-xl font-medium text-zinc-800">Step 10 — Image Size / Platform</h2>
            </div>
            <p className="text-zinc-500">Select the final output format.</p>
            {renderRadio(IMAGE_SIZES, imageSize, setImageSize)}
          </div>
        );
      case 11:
        return (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold text-zinc-900">Generated Prompt</h2>
              <button 
                onClick={reset}
                className="flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-900 transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                Start Over
              </button>
            </div>

            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-zinc-200 to-zinc-100 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
              <div className="relative bg-white border border-zinc-200 rounded-xl p-6 shadow-sm overflow-hidden">
                <div className="flex justify-between items-start mb-4">
                  <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">JSON Output</span>
                  <button 
                    onClick={copyToClipboard}
                    className="flex items-center gap-2 px-3 py-1.5 bg-zinc-50 hover:bg-zinc-100 rounded-lg text-xs font-medium text-zinc-600 transition-colors border border-zinc-200"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied!' : 'Copy JSON'}
                  </button>
                </div>
                <pre className="text-sm font-mono text-zinc-700 whitespace-pre-wrap break-words leading-relaxed">
                  {JSON.stringify(generatedOutput, null, 2)}
                </pre>
              </div>
            </div>

            <div className="bg-zinc-50 rounded-xl p-6 border border-zinc-200">
              <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-widest mb-4">Prompt Preview</h3>
              <p className="text-lg text-zinc-800 leading-relaxed italic">
                "{generatedOutput?.prompt}"
              </p>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-zinc-900 font-sans selection:bg-zinc-200">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md border-bottom border-zinc-100 z-50 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center">
              <Camera className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-lg font-semibold tracking-tight">PromptGen</h1>
          </div>
          {step <= 10 && (
            <div className="flex items-center gap-4">
              <div className="h-1 w-32 bg-zinc-100 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-zinc-900"
                  initial={{ width: 0 }}
                  animate={{ width: `${(step / 10) * 100}%` }}
                />
              </div>
              <span className="text-xs font-medium text-zinc-400 uppercase tracking-tighter">Step {step}/10</span>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-32 pb-40 px-6">
        <div className="max-w-3xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              {renderStep()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Footer Navigation */}
      {step <= 10 && (
        <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-zinc-100 p-6 z-50">
          <div className="max-w-3xl mx-auto flex items-center justify-between">
            <button
              onClick={() => setStep(Math.max(1, step - 1))}
              disabled={step === 1}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium transition-all ${
                step === 1 
                  ? 'text-zinc-300 cursor-not-allowed' 
                  : 'text-zinc-600 hover:bg-zinc-50'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>

            {step === 10 ? (
              <button
                onClick={generatePrompt}
                disabled={!canGenerate}
                className={`flex items-center gap-2 px-8 py-3 rounded-xl text-sm font-semibold transition-all shadow-lg ${
                  canGenerate
                    ? 'bg-zinc-900 text-white hover:bg-zinc-800 active:scale-95'
                    : 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
                }`}
              >
                Generate Prompt
                <Zap className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => setStep(step + 1)}
                className="flex items-center gap-2 px-8 py-3 bg-zinc-900 text-white rounded-xl text-sm font-semibold hover:bg-zinc-800 active:scale-95 transition-all shadow-lg"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </footer>
      )}
    </div>
  );
}
