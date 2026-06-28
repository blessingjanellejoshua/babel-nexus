import { useState, useMemo, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronRight, 
  ChevronLeft, 
  RefreshCcw, 
  CheckCircle2, 
  Clock, 
  Wheat, 
  Warehouse, 
  MapPin, 
  MessageSquare,
  Globe,
  Sun,
  Wind,
  ThermometerSnowflake,
  Share2,
  Mic,
  Volume2
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { translations, Language } from './lib/i18n';

type Step = 'language' | 'mode' | 'crop' | 'harvest_time' | 'storage' | 'spoilage_report' | 'market' | 'whatsapp_opt' | 'ask_details' | 'final_share';
type CropType = keyof typeof translations.en.crops;
type StorageMethod = keyof typeof translations.en.storage_methods;
type MarketType = keyof typeof translations.en.markets;
type InteractionMode = 'text' | 'voice';

export default function App() {
  const [step, setStep] = useState<Step>('language');
  const [language, setLanguage] = useState<Language>('en');
  const [otherLanguage, setOtherLanguage] = useState('');
  const [crop, setCrop] = useState<CropType>('tomato');
  const [harvestTime, setHarvestTime] = useState<number>(0);
  const [storage, setStorage] = useState<StorageMethod>('open_air');
  const [market, setMarket] = useState<MarketType>('jos');
  const [quantity, setQuantity] = useState('');
  const [location, setLocation] = useState('');
  const [contact, setContact] = useState('');
  const [wantsWhatsapp, setWantsWhatsapp] = useState(true);
  const [interactionMode, setInteractionMode] = useState<InteractionMode>('text');
  const [isListening, setIsListening] = useState(false);

  const t = useMemo(() => {
    if (language === 'other') return translations.en;
    return translations[language];
  }, [language]);

  const speak = useCallback((text: string) => {
    if (interactionMode !== 'voice') return;
    
    // Cancel any current speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    // Map languages to voices if possible, but default is usually fine
    if (language === 'en') utterance.lang = 'en-US';
    else if (language === 'ha') utterance.lang = 'ha-NG';
    
    window.speechSynthesis.speak(utterance);
  }, [interactionMode, language]);

  const spoilageInfo = useMemo(() => {
    // Basic logic for spoilage risk window
    let baseDays = 0;
    const tips: string[] = [];

    switch (crop) {
      case 'tomato':
        baseDays = 7;
        tips.push("Avoid stacking too many tomatoes; the weight of the ones on top will bruise the ones at the bottom.");
        tips.push("Keep them away from direct sunlight to keep them firm and prevent them from softening too fast.");
        break;
      case 'pepper':
        baseDays = 10;
        tips.push("Spread the peppers out so air can move between them to prevent rot.");
        tips.push("Keep them in a cool, dark place to maintain their color and crunch.");
        break;
      case 'leafy_greens':
        baseDays = 3;
        tips.push("Keep the roots in a little water or wrap the base in a damp cloth.");
        tips.push("Do not tie them too tightly in bundles, let them breathe.");
        break;
      default:
        baseDays = 14;
        tips.push("Ensure proper ventilation to prevent moisture buildup.");
        tips.push("Remove any damaged produce immediately to avoid spreading rot.");
    }

    // Adjust based on harvest time
    baseDays = Math.max(0, baseDays - harvestTime);

    // Adjust based on storage
    if (storage === 'cold_storage') baseDays *= 2;
    if (storage === 'open_air') baseDays *= 0.7;

    return {
      daysRemaining: Math.ceil(baseDays),
      tips
    };
  }, [crop, harvestTime, storage]);

  const marketAdvice = useMemo(() => {
    const isJos = market === 'jos';
    const isLate = spoilageInfo.daysRemaining <= 2;

    if (isJos) {
      return "The Jos market is very close. You can take your produce there today to get the best value while it's still fresh.";
    }
    
    if (isLate) {
      return `Going to ${market === 'kaduna' ? 'Kaduna' : 'Abuja'} will take too long for your produce. It's better to sell quickly in the local Jos market.`;
    }

    return `The road to ${market === 'kaduna' ? 'Kaduna' : 'Abuja'} is clear today. If you leave early tomorrow, you will get there while the produce is still good.`;
  }, [market, spoilageInfo.daysRemaining]);

  const nextStep = (currentStep: Step) => {
    const steps: Step[] = [
      'language', 
      'mode',
      'crop', 
      'harvest_time', 
      'storage', 
      'spoilage_report', 
      'market', 
      'whatsapp_opt', 
      'ask_details', 
      'final_share'
    ];
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex < steps.length - 1) {
      if (currentStep === 'whatsapp_opt' && !wantsWhatsapp) {
        setStep('final_share');
        return;
      }
      setStep(steps[currentIndex + 1]);
    }
  };

  const prevStep = (currentStep: Step) => {
    const steps: Step[] = [
      'language', 
      'mode',
      'crop', 
      'harvest_time', 
      'storage', 
      'spoilage_report', 
      'market', 
      'whatsapp_opt', 
      'ask_details', 
      'final_share'
    ];
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex > 0) {
      if (currentStep === 'final_share' && !wantsWhatsapp) {
        setStep('whatsapp_opt');
        return;
      }
      setStep(steps[currentIndex - 1]);
    }
  };

  const startListening = useCallback(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error("Speech recognition is not supported in your browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'en' ? 'en-US' : language === 'ha' ? 'ha-NG' : 'en-NG';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => {
      setIsListening(false);
      toast.error(t.voice_error);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript.toLowerCase();
      handleVoiceInput(transcript);
    };

    recognition.start();
  }, [language, t]);

  const handleVoiceInput = (text: string) => {
    if (step === 'crop') {
      const match = (Object.keys(t.crops) as CropType[]).find(c => 
        text.includes(t.crops[c].toLowerCase()) || text.includes(c)
      );
      if (match) {
        setCrop(match);
        nextStep('crop');
      } else {
        toast.error(t.voice_error);
      }
    } else if (step === 'harvest_time') {
       if (text.includes('today') || text.includes('yau')) { setHarvestTime(0); nextStep('harvest_time'); }
       else if (text.includes('yesterday') || text.includes('jiya')) { setHarvestTime(1); nextStep('harvest_time'); }
       else if (text.includes('two') || text.includes('2')) { setHarvestTime(2); nextStep('harvest_time'); }
       else if (text.includes('three') || text.includes('3')) { setHarvestTime(3); nextStep('harvest_time'); }
       else if (text.includes('more') || text.includes('wasu')) { setHarvestTime(5); nextStep('harvest_time'); }
       else { toast.error(t.voice_error); }
    } else if (step === 'storage') {
       const match = (Object.keys(t.storage_methods) as StorageMethod[]).find(s => 
         text.includes(t.storage_methods[s].toLowerCase())
       );
       if (match) {
         setStorage(match);
         nextStep('storage');
       } else {
         toast.error(t.voice_error);
       }
    } else if (step === 'market') {
      const match = (Object.keys(t.markets) as MarketType[]).find(m => 
        text.includes(t.markets[m].toLowerCase()) || text.includes(m)
      );
      if (match) {
        setMarket(match);
        nextStep('market');
      } else {
        toast.error(t.voice_error);
      }
    }
  };

  // Auto-speak prompts
  useEffect(() => {
    if (interactionMode === 'voice') {
      let prompt = '';
      switch (step) {
        case 'mode': prompt = t.choose_mode; break;
        case 'crop': prompt = t.step_crop; break;
        case 'harvest_time': prompt = t.step_harvest_time; break;
        case 'storage': prompt = t.step_storage; break;
        case 'spoilage_report': prompt = `Good news! ${t.spoilage_report(t.crops[crop], spoilageInfo.daysRemaining)}. ${t.tips_title} ${spoilageInfo.tips.join('. ')}`; break;
        case 'market': prompt = t.step_market; break;
        case 'whatsapp_opt': prompt = t.ask_whatsapp; break;
        case 'ask_details': prompt = `${t.ask_quantity}. ${t.ask_location}. ${t.ask_contact}`; break;
        case 'final_share': prompt = `You're all set! ${marketAdvice}`; break;
      }
      if (prompt) speak(prompt);
    }
  }, [step, interactionMode, t, crop, spoilageInfo, marketAdvice, speak]);

  const reset = () => {
    setStep('language');
    setQuantity('');
    setLocation('');
    setContact('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-emerald-100 flex flex-col items-center p-4 sm:p-8 font-sans">
      
      {/* Header */}
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full max-w-md flex flex-col items-center mb-6"
      >
        <img 
          src="https://storage.googleapis.com/dala-prod-public-storage/generated-images/b7238b47-d3e1-4318-b1fd-31d255cc1c90/farmguard-ai-logo-c635bdb6-1782510725819.webp" 
          alt="FarmGuard Logo" 
          className="w-20 h-20 rounded-2xl shadow-lg mb-2"
        />
        <h1 className="text-2xl font-bold text-emerald-700 tracking-tight">FarmGuard AI</h1>
        <p className="text-sm text-emerald-600 font-medium opacity-80 text-center px-4">
          Helping farmers reduce waste and earn more.
        </p>
      </motion.div>

      <div className="w-full max-w-md relative flex-1">
        <AnimatePresence mode="wait">
          {step === 'language' && (
            <motion.div
              key="language"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <Card className="p-6 border-none shadow-xl bg-white/80 backdrop-blur-md">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600">
                    <Globe className="w-6 h-6" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-800">Choose Language</h2>
                </div>
                
                <p className="text-slate-600 mb-6 font-medium">
                  Welcome! Please choose your language / Zaɓi yarenku / Choose your language:
                </p>

                <div className="grid grid-cols-1 gap-3">
                  <Button 
                    variant="outline" 
                    className="h-14 text-lg justify-start gap-4 border-2 hover:border-emerald-500 hover:bg-emerald-50"
                    onClick={() => { setLanguage('en'); nextStep('language'); }}
                  >
                    <span className="text-2xl">🇬🇧</span> English
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-14 text-lg justify-start gap-4 border-2 hover:border-emerald-500 hover:bg-emerald-50"
                    onClick={() => { setLanguage('ha'); nextStep('language'); }}
                  >
                    <span className="text-2xl">🇳🇬</span> Hausa
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-14 text-lg justify-start gap-4 border-2 hover:border-emerald-500 hover:bg-emerald-50"
                    onClick={() => { setLanguage('pid'); nextStep('language'); }}
                  >
                    <span className="text-2xl">🗣️</span> Pidgin
                  </Button>
                  
                  <div className="pt-2">
                    <Label className="text-xs font-semibold uppercase text-slate-400 mb-2 block">Other Language</Label>
                    <div className="flex gap-2">
                      <Input 
                        placeholder="Type language..." 
                        value={otherLanguage}
                        onChange={(e) => setOtherLanguage(e.target.value)}
                        className="h-12 border-2"
                      />
                      <Button 
                        disabled={!otherLanguage}
                        className="bg-emerald-600 hover:bg-emerald-700 h-12"
                        onClick={() => { 
                          setLanguage('other'); 
                          nextStep('language'); 
                          toast.info(translations.en.other_lang_msg);
                        }}
                      >
                        Go
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {step === 'mode' && (
            <motion.div
              key="mode"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <Card className="p-6 border-none shadow-xl bg-white/80 backdrop-blur-md">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-800">{t.choose_mode}</h2>
                </div>
                
                <div className="grid grid-cols-1 gap-4 mt-6">
                  <Button 
                    variant="outline" 
                    className="h-20 text-lg justify-start gap-4 border-2 hover:border-emerald-500 hover:bg-emerald-50"
                    onClick={() => { setInteractionMode('text'); nextStep('mode'); }}
                  >
                    <div className="p-3 bg-slate-100 rounded-xl">
                      <MessageSquare className="w-6 h-6 text-slate-600" />
                    </div>
                    <div className="text-left">
                      <div className="font-bold">{t.mode_text}</div>
                    </div>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-20 text-lg justify-start gap-4 border-2 hover:border-emerald-500 hover:bg-emerald-50"
                    onClick={() => { setInteractionMode('voice'); nextStep('mode'); }}
                  >
                    <div className="p-3 bg-emerald-100 rounded-xl">
                      <Mic className="w-6 h-6 text-emerald-600" />
                    </div>
                    <div className="text-left">
                      <div className="font-bold">{t.mode_voice}</div>
                    </div>
                  </Button>
                </div>
              </Card>
              <div className="flex justify-start">
                <Button variant="ghost" onClick={() => prevStep('mode')} className="gap-2">
                  <ChevronLeft className="w-4 h-4" /> {t.back}
                </Button>
              </div>
            </motion.div>
          )}

          {step === 'crop' && (
            <motion.div
              key="crop"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <Card className="p-6 border-none shadow-xl bg-white/80 backdrop-blur-md">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600">
                    <Wheat className="w-6 h-6" />
                  </div>
                  <h2 className="text-xl font-bold">{t.step_crop}</h2>
                  <div className="ml-auto flex gap-2">
                    <Button size="icon" variant="ghost" onClick={() => speak(t.step_crop)}>
                      <Volume2 className="w-5 h-5 text-emerald-600" />
                    </Button>
                    {interactionMode === 'voice' && (
                      <Button size="icon" variant={isListening ? "default" : "outline"} className={isListening ? "bg-red-500" : ""} onClick={startListening}>
                        <Mic className={`w-5 h-5 ${isListening ? "animate-pulse" : "text-emerald-600"}`} />
                      </Button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {(Object.keys(t.crops) as CropType[]).map((c) => (
                    <Button
                      key={c}
                      variant={crop === c ? "default" : "outline"}
                      className={`h-24 flex-col gap-2 ${crop === c ? 'bg-emerald-600' : 'border-2'}`}
                      onClick={() => { setCrop(c); nextStep('crop'); }}
                    >
                      {c === 'tomato' && <span className="text-2xl">🍅</span>}
                      {c === 'pepper' && <span className="text-2xl">🌶️</span>}
                      {c === 'leafy_greens' && <span className="text-2xl">🥬</span>}
                      {c === 'onion' && <span className="text-2xl">🧅</span>}
                      {c === 'irish_potato' && <span className="text-2xl">🥔</span>}
                      {c === 'cabbage' && <span className="text-2xl">🥬</span>}
                      {c === 'green_pepper' && <span className="text-2xl">🫑</span>}
                      {c === 'watermelon' && <span className="text-2xl">🍉</span>}
                      {c === 'green_peas' && <span className="text-2xl">🫛</span>}
                      {c === 'other' && <span className="text-2xl">📦</span>}
                      <span className="text-xs font-bold">{t.crops[c]}</span>
                    </Button>
                  ))}
                </div>

                <div className="flex justify-between mt-8">
                  <Button variant="ghost" onClick={() => prevStep('crop')} className="gap-2">
                    <ChevronLeft className="w-4 h-4" /> {t.back}
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}

          {step === 'harvest_time' && (
            <motion.div
              key="harvest_time"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <Card className="p-6 border-none shadow-xl bg-white/80 backdrop-blur-md">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-amber-100 rounded-lg text-amber-600">
                    <Clock className="w-6 h-6" />
                  </div>
                  <h2 className="text-xl font-bold">{t.step_harvest_time}</h2>
                  <div className="ml-auto flex gap-2">
                    <Button size="icon" variant="ghost" onClick={() => speak(t.step_harvest_time)}>
                      <Volume2 className="w-5 h-5 text-emerald-600" />
                    </Button>
                    {interactionMode === 'voice' && (
                      <Button size="icon" variant={isListening ? "default" : "outline"} className={isListening ? "bg-red-500" : ""} onClick={startListening}>
                        <Mic className={`w-5 h-5 ${isListening ? "animate-pulse" : "text-emerald-600"}`} />
                      </Button>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <Button 
                    variant={harvestTime === 0 ? "default" : "outline"} 
                    className={`w-full h-14 justify-start text-lg ${harvestTime === 0 ? 'bg-emerald-600' : 'border-2'}`}
                    onClick={() => { setHarvestTime(0); nextStep('harvest_time'); }}
                  >
                    {t.harvest_times.today}
                  </Button>
                  <Button 
                    variant={harvestTime === 1 ? "default" : "outline"} 
                    className={`w-full h-14 justify-start text-lg ${harvestTime === 1 ? 'bg-emerald-600' : 'border-2'}`}
                    onClick={() => { setHarvestTime(1); nextStep('harvest_time'); }}
                  >
                    {t.harvest_times.yesterday}
                  </Button>
                  <Button 
                    variant={harvestTime === 2 ? "default" : "outline"} 
                    className={`w-full h-14 justify-start text-lg ${harvestTime === 2 ? 'bg-emerald-600' : 'border-2'}`}
                    onClick={() => { setHarvestTime(2); nextStep('harvest_time'); }}
                  >
                    {t.harvest_times.two_days}
                  </Button>
                  <Button 
                    variant={harvestTime === 3 ? "default" : "outline"} 
                    className={`w-full h-14 justify-start text-lg ${harvestTime === 3 ? 'bg-emerald-600' : 'border-2'}`}
                    onClick={() => { setHarvestTime(3); nextStep('harvest_time'); }}
                  >
                    {t.harvest_times.three_days}
                  </Button>
                  <Button 
                    variant={harvestTime === 5 ? "default" : "outline"} 
                    className={`w-full h-14 justify-start text-lg ${harvestTime === 5 ? 'bg-emerald-600' : 'border-2'}`}
                    onClick={() => { setHarvestTime(5); nextStep('harvest_time'); }}
                  >
                    {t.harvest_times.more}
                  </Button>
                </div>

                <div className="flex justify-between mt-8">
                  <Button variant="ghost" onClick={() => prevStep('harvest_time')} className="gap-2">
                    <ChevronLeft className="w-4 h-4" /> {t.back}
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}

          {step === 'storage' && (
            <motion.div
              key="storage"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <Card className="p-6 border-none shadow-xl bg-white/80 backdrop-blur-md">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                    <Warehouse className="w-6 h-6" />
                  </div>
                  <h2 className="text-xl font-bold">{t.step_storage}</h2>
                  <div className="ml-auto flex gap-2">
                    <Button size="icon" variant="ghost" onClick={() => speak(t.step_storage)}>
                      <Volume2 className="w-5 h-5 text-emerald-600" />
                    </Button>
                    {interactionMode === 'voice' && (
                      <Button size="icon" variant={isListening ? "default" : "outline"} className={isListening ? "bg-red-500" : ""} onClick={startListening}>
                        <Mic className={`w-5 h-5 ${isListening ? "animate-pulse" : "text-emerald-600"}`} />
                      </Button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {(Object.keys(t.storage_methods) as StorageMethod[]).map((s) => (
                    <Button
                      key={s}
                      variant={storage === s ? "default" : "outline"}
                      className={`h-16 justify-start gap-4 text-lg ${storage === s ? 'bg-emerald-600' : 'border-2'}`}
                      onClick={() => { setStorage(s); nextStep('storage'); }}
                    >
                      {s === 'open_air' && <Sun className="w-5 h-5" />}
                      {s === 'sacks' && <div className="w-5 h-5 flex items-center justify-center font-bold">B</div>}
                      {s === 'baskets' && <div className="w-5 h-5 flex items-center justify-center font-bold">K</div>}
                      {s === 'shaded' && <Wind className="w-5 h-5" />}
                      {s === 'cold_storage' && <ThermometerSnowflake className="w-5 h-5" />}
                      <span className="font-medium">{t.storage_methods[s]}</span>
                    </Button>
                  ))}
                </div>

                <div className="flex justify-between mt-8">
                  <Button variant="ghost" onClick={() => prevStep('storage')} className="gap-2">
                    <ChevronLeft className="w-4 h-4" /> {t.back}
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}

          {step === 'spoilage_report' && (
            <motion.div
              key="spoilage_report"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <Card className="p-6 border-none shadow-xl bg-emerald-50 border-t-4 border-t-emerald-600">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600">
                    <Clock className="w-6 h-6" />
                  </div>
                  <h2 className="text-xl font-bold">Good news!</h2>
                  <div className="ml-auto">
                    <Button size="icon" variant="ghost" onClick={() => speak(`Good news! ${t.spoilage_report(t.crops[crop], spoilageInfo.daysRemaining)}. ${t.tips_title} ${spoilageInfo.tips.join('. ')}`)}>
                      <Volume2 className="w-5 h-5 text-emerald-600" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-l-amber-500">
                    <p className="text-lg leading-snug text-slate-800">
                      {t.spoilage_report(t.crops[crop], spoilageInfo.daysRemaining)}
                    </p>
                    <p className="text-xs text-slate-500 mt-2 italic">
                      {t.general_estimate}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <h3 className="font-bold text-slate-700 text-sm uppercase tracking-wider flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" /> {t.tips_title}
                    </h3>
                    <ul className="space-y-2">
                      {spoilageInfo.tips.map((tip, idx) => (
                        <li key={idx} className="flex gap-3 text-slate-700 bg-white p-3 rounded-lg shadow-xs">
                          <span className="text-emerald-500 font-bold shrink-0">{idx + 1}.</span>
                          <span className="text-sm font-medium">{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex justify-between mt-8">
                  <Button variant="ghost" onClick={() => prevStep('spoilage_report')} className="gap-2">
                    <ChevronLeft className="w-4 h-4" /> {t.back}
                  </Button>
                  <Button onClick={() => nextStep('spoilage_report')} className="bg-emerald-600 hover:bg-emerald-700 px-8">
                    {t.next} <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}

          {step === 'market' && (
            <motion.div
              key="market"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <Card className="p-6 border-none shadow-xl bg-white/80 backdrop-blur-md">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <h2 className="text-xl font-bold">{t.step_market}</h2>
                  <div className="ml-auto flex gap-2">
                    <Button size="icon" variant="ghost" onClick={() => speak(t.step_market)}>
                      <Volume2 className="w-5 h-5 text-emerald-600" />
                    </Button>
                    {interactionMode === 'voice' && (
                      <Button size="icon" variant={isListening ? "default" : "outline"} className={isListening ? "bg-red-500" : ""} onClick={startListening}>
                        <Mic className={`w-5 h-5 ${isListening ? "animate-pulse" : "text-emerald-600"}`} />
                      </Button>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  {(Object.keys(t.markets) as MarketType[]).map((m) => (
                    <Button
                      key={m}
                      variant={market === m ? "default" : "outline"}
                      className={`w-full h-16 justify-between text-lg ${market === m ? 'bg-emerald-600' : 'border-2'}`}
                      onClick={() => { setMarket(m); nextStep('market'); }}
                    >
                      <div className="flex items-center gap-3">
                        <MapPin className="w-5 h-5 opacity-50" />
                        <span>{t.markets[m]}</span>
                      </div>
                      <ChevronRight className="w-5 h-5 opacity-30" />
                    </Button>
                  ))}
                </div>

                <div className="flex justify-between mt-8">
                  <Button variant="ghost" onClick={() => prevStep('market')} className="gap-2">
                    <ChevronLeft className="w-4 h-4" /> {t.back}
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}

          {step === 'whatsapp_opt' && (
            <motion.div
              key="whatsapp_opt"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <Card className="p-6 border-none shadow-xl bg-white/80 backdrop-blur-md">
                <div className="flex items-center gap-3 mb-6 text-emerald-600">
                  <div className="p-2 bg-emerald-100 rounded-lg">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <h2 className="text-xl font-bold">One last thing!</h2>
                  <div className="ml-auto">
                    <Button size="icon" variant="ghost" onClick={() => speak(t.ask_whatsapp)}>
                      <Volume2 className="w-5 h-5 text-emerald-600" />
                    </Button>
                  </div>
                </div>

                <div className="bg-emerald-50 p-5 rounded-2xl border-2 border-emerald-100 mb-6">
                  <p className="text-slate-700 font-medium leading-relaxed mb-4">
                    {t.ask_whatsapp}
                  </p>
                  <div className="flex gap-3">
                    <Button 
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 h-12 text-lg"
                      onClick={() => { setWantsWhatsapp(true); nextStep('whatsapp_opt'); }}
                    >
                      {t.yes}
                    </Button>
                    <Button 
                      variant="outline"
                      className="flex-1 h-12 text-lg border-2"
                      onClick={() => { setWantsWhatsapp(false); nextStep('whatsapp_opt'); }}
                    >
                      {t.no}
                    </Button>
                  </div>
                </div>

                <div className="flex justify-between">
                  <Button variant="ghost" onClick={() => prevStep('whatsapp_opt')} className="gap-2">
                    <ChevronLeft className="w-4 h-4" /> {t.back}
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}

          {step === 'ask_details' && (
            <motion.div
              key="ask_details"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <Card className="p-6 border-none shadow-xl bg-white/80 backdrop-blur-md">
                <div className="flex items-center gap-3 mb-6">
                  <h2 className="text-xl font-bold">Tell me more...</h2>
                  <div className="ml-auto">
                    <Button size="icon" variant="ghost" onClick={() => speak(`${t.ask_quantity}. ${t.ask_location}. ${t.ask_contact}`)}>
                      <Volume2 className="w-5 h-5 text-emerald-600" />
                    </Button>
                  </div>
                </div>
                
                <div className="space-y-5">
                  <div className="space-y-2">
                    <Label className="text-sm font-bold text-slate-600">{t.ask_quantity}</Label>
                    <Input 
                      placeholder={t.placeholder_quantity}
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      className="h-12 border-2 focus:border-emerald-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-bold text-slate-600">{t.ask_location}</Label>
                    <Input 
                      placeholder={t.placeholder_location}
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="h-12 border-2 focus:border-emerald-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-bold text-slate-600">{t.ask_contact}</Label>
                    <Input 
                      placeholder={t.placeholder_contact}
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      className="h-12 border-2 focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="flex justify-between mt-8">
                  <Button variant="ghost" onClick={() => prevStep('ask_details')} className="gap-2">
                    <ChevronLeft className="w-4 h-4" /> {t.back}
                  </Button>
                  <Button 
                    onClick={() => nextStep('ask_details')}
                    className="bg-emerald-600 hover:bg-emerald-700 px-8"
                  >
                    {t.finish}
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}

          {step === 'final_share' && (
            <motion.div
              key="final_share"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-4"
            >
              <Card className="p-6 border-none shadow-2xl bg-emerald-600 text-white overflow-hidden relative">
                <div className="absolute -right-4 -top-4 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
                <div className="absolute -left-4 -bottom-4 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
                
                <div className="relative">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-white/20 rounded-lg">
                      <Share2 className="w-6 h-6 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold">You're all set!</h2>
                    <div className="ml-auto">
                      <Button size="icon" variant="ghost" className="text-white hover:bg-white/10" onClick={() => speak(`You're all set! ${marketAdvice}`)}>
                        <Volume2 className="w-5 h-5" />
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/20">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-emerald-100 mb-2">{t.market_advice_title}</h3>
                      <p className="text-lg leading-snug">{marketAdvice}</p>
                    </div>

                    {wantsWhatsapp && (
                      <div className="bg-white text-slate-800 p-5 rounded-xl shadow-lg">
                        <div className="flex justify-between items-center mb-3">
                          <span className="text-[10px] font-bold uppercase text-slate-400 tracking-tighter">Ready to copy</span>
                          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        </div>
                        <p className="text-sm font-medium leading-relaxed italic">
                          {t.whatsapp_template(
                            t.crops[crop], 
                            translations.en.harvest_times[harvestTime === 0 ? 'today' : harvestTime === 1 ? 'yesterday' : 'more'] || 'recently',
                            new Date(Date.now() + spoilageInfo.daysRemaining * 86400000).toLocaleDateString(),
                            t.markets[market],
                            quantity,
                            location,
                            contact
                          )}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 mt-8">
                    <Button 
                      variant="secondary"
                      className="w-full h-12 font-bold text-emerald-700 bg-white hover:bg-emerald-50"
                      onClick={() => {
                        const text = t.whatsapp_template(
                          t.crops[crop], 
                          translations.en.harvest_times[harvestTime === 0 ? 'today' : harvestTime === 1 ? 'yesterday' : 'more'] || 'recently',
                          new Date(Date.now() + spoilageInfo.daysRemaining * 86400000).toLocaleDateString(),
                          t.markets[market],
                          quantity,
                          location,
                          contact
                        );
                        navigator.clipboard.writeText(text);
                        toast.success("Message copied! You can now paste it in WhatsApp.");
                      }}
                    >
                      Copy Buyer Message
                    </Button>
                    <Button 
                      variant="ghost" 
                      className="w-full text-white hover:bg-white/10 border border-white/20"
                      onClick={reset}
                    >
                      <RefreshCcw className="w-4 h-4 mr-2" /> {t.start_over}
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Language Indicator */}
      {step !== 'language' && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          className="mt-8 flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest bg-white/50 py-2 px-4 rounded-full"
        >
          <Globe className="w-3 h-3" />
          {language === 'en' ? 'English' : language === 'ha' ? 'Hausa' : language === 'pid' ? 'Pidgin' : otherLanguage}
        </motion.div>
      )}
    </div>
  );
}
