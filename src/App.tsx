/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Languages, 
  ArrowRightLeft, 
  Copy, 
  Check, 
  Volume2, 
  Mic, 
  History, 
  Star,
  Search,
  X,
  ChevronDown
} from 'lucide-react';
import { translateText, detectLanguage } from './services/geminiService';
import { LANGUAGES, COMMON_LANGUAGES } from './constants';

export default function App() {
  const [sourceText, setSourceText] = useState('');
  const [targetText, setTargetText] = useState('');
  const [sourceLang, setSourceLang] = useState('auto');
  const [targetLang, setTargetLang] = useState('uz');
  const [isTranslating, setIsTranslating] = useState(false);
  const [detectedLang, setDetectedLang] = useState('');
  const [copied, setCopied] = useState(false);
  
  const [showSourceSelector, setShowSourceSelector] = useState(false);
  const [showTargetSelector, setShowTargetSelector] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLogoExpanded, setIsLogoExpanded] = useState(false);

  // Debounced translation
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (sourceText.trim()) {
        setIsTranslating(true);
        try {
          // Detect language if "auto" is selected
          if (sourceLang === 'auto') {
            const detected = await detectLanguage(sourceText);
            setDetectedLang(detected);
          } else {
            setDetectedLang('');
          }

          const translated = await translateText(
            sourceText,
            sourceLang === 'auto' ? 'auto' : LANGUAGES.find(l => l.code === sourceLang)?.name || 'English',
            LANGUAGES.find(l => l.code === targetLang)?.name || 'Uzbek'
          );
          setTargetText(translated);
        } catch (error) {
          console.error(error);
        } finally {
          setIsTranslating(false);
        }
      } else {
        setTargetText('');
        setDetectedLang('');
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [sourceText, sourceLang, targetLang]);

  const swapLanguages = () => {
    if (sourceLang === 'auto') return;
    const prevSource = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(prevSource);
    setSourceText(targetText);
    setTargetText(sourceText);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(targetText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const speak = (text: string, langCode: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    // Rough mapping for speech
    utterance.lang = langCode === 'auto' ? 'en-US' : langCode;
    window.speechSynthesis.speak(utterance);
  };

  const filteredLanguages = LANGUAGES.filter(lang => 
    lang.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const LanguageSelector = ({ 
    selected, 
    onSelect, 
    onClose, 
    title 
  }: { 
    selected: string, 
    onSelect: (code: string) => void, 
    onClose: () => void,
    title: string
  }) => (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4 bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div 
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="bg-white rounded-t-3xl md:rounded-2xl w-full max-w-2xl h-[90vh] md:h-auto md:max-h-[80vh] overflow-hidden flex flex-col shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-4 border-bottom border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
          <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        <div className="p-4 bg-gray-50 border-bottom border-gray-100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search languages..." 
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-500 transition-all text-base"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2 scrollbar-hide grid grid-cols-2 lg:grid-cols-3 gap-1">
          {filteredLanguages.map(lang => (
            <button
              key={lang.code}
              onClick={() => {
                onSelect(lang.code);
                onClose();
              }}
              className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all text-left ${
                selected === lang.code 
                  ? 'bg-blue-50 text-blue-600 font-medium' 
                  : 'hover:bg-gray-50 text-gray-700'
              }`}
            >
              <span className="truncate flex-1">{lang.name}</span>
              {selected === lang.code && <Check className="w-4 h-4 shrink-0" />}
            </button>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-900 overflow-x-hidden">
      {/* Header */}
      <header className="bg-white border-bottom border-gray-200 h-16 flex items-center px-4 md:px-6 sticky top-0 z-40">
        <div className="flex items-center space-x-2 overflow-hidden">
          <div className="bg-red-600 p-1.5 rounded-lg shrink-0">
            <Languages className="w-5 h-5 md:w-6 md:h-6 text-white" />
          </div>
          <h1 
            className="text-lg md:text-xl font-medium text-gray-800 tracking-tight cursor-pointer select-none truncate"
            onClick={() => setIsLogoExpanded(!isLogoExpanded)}
          >
            <motion.span 
              layout 
              className="text-red-600 inline-block"
              transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            >
              {isLogoExpanded ? "IT Live Ramazon" : "ILR"}
            </motion.span> Tarjimon
          </h1>
        </div>
        <div className="ml-auto flex items-center">
          <div className="w-8 h-8 md:w-9 md:h-9 bg-red-100 rounded-full flex items-center justify-center text-red-600 font-semibold border-2 border-white shadow-sm shrink-0">
            R
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-2 md:p-8 flex flex-col">
        
        {/* Language Tabs & Controller */}
        <div className="bg-white rounded-t-2xl border-x border-t border-gray-200 shadow-xs flex flex-col md:flex-row md:items-center overflow-hidden">
          {/* Source Lang Tabs */}
          <div className="flex-1 flex items-center border-bottom md:border-b-0 border-gray-100 overflow-x-auto scrollbar-hide">
            <div className="flex flex-nowrap w-full">
              {COMMON_LANGUAGES.map(code => (
                <button
                  key={code}
                  onClick={() => setSourceLang(code)}
                  className={`flex-1 md:flex-none px-4 md:px-6 py-4 text-xs md:text-sm font-medium transition-all relative whitespace-nowrap ${
                    sourceLang === code ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {LANGUAGES.find(l => l.code === code)?.name}
                  {sourceLang === code && (
                    <motion.div layoutId="sourceUnderline" className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600" />
                  )}
                </button>
              ))}
              <button 
                onClick={() => {
                  setSearchQuery('');
                  setShowSourceSelector(true);
                }}
                className={`px-4 py-4 text-gray-500 hover:text-gray-700 flex items-center space-x-1 shrink-0 ${
                  !COMMON_LANGUAGES.includes(sourceLang) && sourceLang !== 'auto' ? 'text-blue-600' : ''
                }`}
              >
                <span className="text-xs md:text-sm font-medium">
                  {!COMMON_LANGUAGES.includes(sourceLang) && sourceLang !== 'auto' 
                    ? LANGUAGES.find(l => l.code === sourceLang)?.name 
                    : ''}
                </span>
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Swap Button */}
          <div className="flex justify-center border-bottom md:border-none border-gray-100 md:bg-transparent bg-gray-50/30">
            <button 
              disabled={sourceLang === 'auto'}
              onClick={swapLanguages}
              className={`p-3 md:p-4 hover:bg-gray-50 transition-colors ${sourceLang === 'auto' ? 'opacity-30 cursor-not-allowed' : 'text-gray-400 hover:text-blue-600'}`}
            >
              <ArrowRightLeft className="w-5 h-5 rotate-90 md:rotate-0" />
            </button>
          </div>

          {/* Target Lang Tabs */}
          <div className="flex-1 flex items-center border-bottom md:border-b-0 border-gray-100 overflow-x-auto scrollbar-hide">
            <div className="flex flex-nowrap w-full">
              {COMMON_LANGUAGES.map(code => (
                <button
                  key={code}
                  onClick={() => setTargetLang(code)}
                  className={`flex-1 md:flex-none px-4 md:px-6 py-4 text-xs md:text-sm font-medium transition-all relative whitespace-nowrap ${
                    targetLang === code ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {LANGUAGES.find(l => l.code === code)?.name}
                  {targetLang === code && (
                    <motion.div layoutId="targetUnderline" className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600" />
                  )}
                </button>
              ))}
              <button 
                onClick={() => {
                  setSearchQuery('');
                  setShowTargetSelector(true);
                }}
                className={`px-4 py-4 text-gray-500 hover:text-gray-700 flex items-center space-x-1 shrink-0 ${
                  !COMMON_LANGUAGES.includes(targetLang) ? 'text-blue-600' : ''
                }`}
              >
                <span className="text-xs md:text-sm font-medium">
                  {!COMMON_LANGUAGES.includes(targetLang)
                    ? LANGUAGES.find(l => l.code === targetLang)?.name 
                    : ''}
                </span>
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Translation Area */}
        <div className="flex-1 grid md:grid-cols-2 bg-white border border-gray-200 rounded-b-2xl shadow-sm overflow-hidden min-h-[500px] md:min-h-[400px]">
          {/* Input Panel */}
          <div className="relative flex flex-col p-4 md:p-6 border-bottom md:border-b-0 md:border-r border-gray-100 min-h-[250px] md:min-h-0">
            {sourceLang === 'auto' && detectedLang && (
              <div className="absolute top-2 left-6 text-xs text-blue-500 font-medium">
                DETECTED: {detectedLang.toUpperCase()}
              </div>
            )}
            <textarea
              placeholder="Enter text here..."
              className="w-full flex-1 resize-none bg-transparent text-xl md:text-2xl focus:outline-hidden placeholder:text-gray-300"
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
            />
            <div className="flex items-center justify-between mt-4">
              <div className="flex items-center space-x-1">
                <button 
                  onClick={() => speak(sourceText, sourceLang)}
                  className="p-2.5 hover:bg-gray-100 rounded-full text-gray-400 transition-colors active:scale-95"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              </div>
              <div className="text-xs text-gray-400">
                {sourceText.length}/5000
              </div>
            </div>
            {sourceText && (
              <button 
                onClick={() => setSourceText('')}
                className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Output Panel */}
          <div className={`relative flex flex-col p-4 md:p-6 bg-gray-50/50 transition-opacity ${isTranslating ? 'opacity-70' : 'opacity-100'}`}>
            {isTranslating && (
              <div className="absolute top-0 left-0 right-0 h-1 bg-blue-100 overflow-hidden">
                <motion.div 
                  initial={{ x: '-100%' }}
                  animate={{ x: '100%' }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="h-full w-full bg-blue-600"
                />
              </div>
            )}
            <div className="flex-1 text-xl md:text-2xl whitespace-pre-wrap break-words">
              {isTranslating && !targetText ? (
                <span className="text-gray-300">Translating...</span>
              ) : targetText ? (
                targetText
              ) : (
                <span className="text-gray-300">Translation</span>
              )}
            </div>
            <div className="flex items-center justify-between mt-4">
              <div className="flex items-center space-x-1">
                <button 
                  onClick={() => speak(targetText, targetLang)}
                  disabled={!targetText}
                  className="p-2.5 hover:bg-gray-100 disabled:opacity-30 rounded-full text-gray-400 transition-colors active:scale-95"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
                <button 
                  onClick={copyToClipboard}
                  disabled={!targetText}
                  className="p-2.5 hover:bg-gray-100 disabled:opacity-30 rounded-full text-gray-400 relative transition-colors active:scale-95"
                >
                  {copied ? <Check className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5" />}
                  <AnimatePresence>
                    {copied && (
                      <motion.span 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: -25 }}
                        exit={{ opacity: 0 }}
                        className="absolute left-1/2 -translate-x-1/2 text-[10px] bg-gray-800 text-white px-2 py-1 rounded-md"
                      >
                        Copied
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-8 text-center text-xs text-gray-400 space-y-2">
          <p>Bu tarjimon <span className="text-red-600">IT</span> <span className="text-red-600">Live</span> oquvchisi <span className="text-red-600">Ramazon</span> tomonidan yaratildi.</p>
        </div>
      </main>

      {/* Modals */}
      <AnimatePresence>
        {showSourceSelector && (
          <LanguageSelector 
            title="Translate from"
            selected={sourceLang}
            onSelect={setSourceLang}
            onClose={() => setShowSourceSelector(false)}
          />
        )}
        {showTargetSelector && (
          <LanguageSelector 
            title="Translate to"
            selected={targetLang}
            onSelect={setTargetLang}
            onClose={() => setShowTargetSelector(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
