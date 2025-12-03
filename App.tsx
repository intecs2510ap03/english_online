import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { ConnectionState, TranscriptionItem } from './types';
import { createPcmBlob, decodeAudioData, base64ToUint8Array } from './services/audioUtils';
import Visualizer from './components/Visualizer';
import { MicIcon, StopIcon, HeadphonesIcon, LeafIcon, ClockIcon, HeartIcon, SparklesIcon, CheckCircleIcon } from './components/Icons';

const MODEL_NAME = 'gemini-2.5-flash-native-audio-preview-09-2025';

const Navbar = () => (
  <nav className="w-full flex justify-between items-center py-4 px-6 sm:px-12 max-w-7xl mx-auto">
    <div className="flex items-center gap-2 text-brand-700">
      <div className="bg-brand-500 text-white p-1.5 rounded-lg shadow-sm">
        <LeafIcon className="w-6 h-6" />
      </div>
      <span className="font-display text-2xl font-bold tracking-tight">GreenTalk</span>
    </div>
    <div className="hidden sm:flex gap-8 text-sm font-semibold text-gray-500">
      <a href="#" className="hover:text-brand-500 transition-colors">How it Works</a>
      <a href="#" className="hover:text-brand-500 transition-colors">Features</a>
      <a href="#" className="hover:text-brand-500 transition-colors">Pricing</a>
    </div>
    <button className="sm:hidden text-gray-500">
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
      </svg>
    </button>
  </nav>
);

const HeroSection = ({ children }: { children?: React.ReactNode }) => (
  <section className="relative w-full px-6 sm:px-12 pt-8 pb-20 sm:pt-16 sm:pb-32 overflow-hidden">
    {/* Background blobs */}
    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full z-0 pointer-events-none">
       <div className="blob bg-brand-200 w-96 h-96 rounded-full blur-3xl opacity-30 absolute -top-20 -left-20"></div>
       <div className="blob bg-yellow-200 w-80 h-80 rounded-full blur-3xl opacity-30 absolute top-40 -right-20 animation-delay-2000"></div>
    </div>

    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
      <div className="text-center lg:text-left">
        <div className="inline-block px-4 py-1.5 bg-brand-100 text-brand-700 font-bold text-xs rounded-full mb-6 border border-brand-200">
          NEW: AI Native Audio Preview 🚀
        </div>
        <h1 className="text-5xl sm:text-6xl font-display font-bold text-gray-900 leading-[1.1] mb-6">
          Master English with a <span className="text-brand-500 inline-block transform hover:rotate-3 transition-transform cursor-default">Smile!</span>
        </h1>
        <p className="text-lg sm:text-xl text-gray-600 mb-8 leading-relaxed max-w-lg mx-auto lg:mx-0">
          Your friendly, eco-themed AI tutor available 24/7. 
          No pressure, no scheduling, just fun conversation practice whenever you want.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
           <div className="flex -space-x-3 items-center">
              {[1,2,3,4].map(i => (
                <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-gray-200 overflow-hidden">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i * 123}`} alt="avatar" />
                </div>
              ))}
           </div>
           <p className="text-sm text-gray-500 font-medium flex items-center">
             Loved by 10,000+ learners
           </p>
        </div>
      </div>
      
      {/* The "App" Widget */}
      <div className="flex justify-center lg:justify-end">
         {children}
      </div>
    </div>
  </section>
);

const FeatureCard = ({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) => (
  <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
    <div className="w-14 h-14 bg-brand-50 rounded-2xl flex items-center justify-center text-brand-500 mb-6">
      {icon}
    </div>
    <h3 className="font-display text-xl font-bold text-gray-900 mb-3">{title}</h3>
    <p className="text-gray-500 leading-relaxed">
      {desc}
    </p>
  </div>
);

const TeacherSection = () => (
  <section className="py-20 px-6 sm:px-12 bg-white overflow-hidden">
    <div className="max-w-7xl mx-auto">
      <div className="bg-brand-900 rounded-[3rem] p-8 sm:p-16 relative overflow-hidden text-white">
        {/* Background Patterns */}
        <div className="absolute top-0 right-0 w-full h-full opacity-10 pointer-events-none">
          <svg className="absolute right-0 top-0 w-1/2 h-full text-brand-300 fill-current" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M50 0 C60 20 80 40 100 30 L100 100 L0 100 L0 0 Z" />
          </svg>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
          <div className="order-2 lg:order-1 text-center lg:text-left">
            <div className="inline-block px-4 py-1.5 bg-brand-800 text-brand-200 font-bold text-xs rounded-full mb-6 border border-brand-700 tracking-wider uppercase">
              Meet Your Teacher
            </div>
            <h2 className="text-4xl sm:text-5xl font-display font-bold mb-6">
              Hi, I'm <span className="text-brand-300">Greenie!</span>
            </h2>
            <p className="text-brand-100 text-lg leading-relaxed mb-8">
              "I'm not just a chatbot, I'm your biggest fan! My goal is to make you feel comfortable speaking English. 
              I don't judge mistakes—I celebrate your progress! Let's talk about food, travel, or anything you like."
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               {[
                 { title: "Patient Listener", desc: "I never get tired of repeating things." },
                 { title: "Gentle Corrections", desc: "I'll help you fix grammar naturally." },
                 { title: "Always Positive", desc: "Every attempt is a win in my book!" },
                 { title: "24/7 Availability", desc: "I'm awake whenever you are." }
               ].map((trait, i) => (
                 <div key={i} className="flex items-start gap-3">
                   <div className="mt-1 text-brand-300">
                     <CheckCircleIcon className="w-5 h-5" />
                   </div>
                   <div>
                     <h4 className="font-bold text-white text-sm">{trait.title}</h4>
                     <p className="text-brand-200/70 text-xs">{trait.desc}</p>
                   </div>
                 </div>
               ))}
            </div>
          </div>

          <div className="order-1 lg:order-2 flex justify-center">
             <div className="relative w-64 h-64 sm:w-80 sm:h-80">
                <div className="absolute inset-0 bg-brand-500 rounded-full blur-2xl opacity-50 animate-pulse"></div>
                <div className="relative w-full h-full bg-brand-100 rounded-full border-8 border-brand-500/30 overflow-hidden shadow-2xl">
                   <img 
                      src="https://api.dicebear.com/7.x/avataaars/svg?seed=Greenie&backgroundColor=d1fae5&clothing=blazerAndShirt&clothingColor=3c6e71" 
                      alt="Greenie AI Teacher" 
                      className="w-full h-full object-cover transform scale-110 translate-y-2"
                   />
                </div>
                {/* Speech Bubble */}
                <div className="absolute -bottom-4 -right-4 bg-white text-brand-900 p-4 rounded-2xl rounded-tr-none shadow-lg max-w-[180px] text-xs font-bold transform rotate-2">
                   "Let's have a fun chat today! 👋"
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

const App: React.FC = () => {
  const [connectionState, setConnectionState] = useState<ConnectionState>(ConnectionState.DISCONNECTED);
  const [transcripts, setTranscripts] = useState<TranscriptionItem[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [scenario, setScenario] = useState<string>('Casual Conversation');
  
  // Audio Refs
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const inputAnalyserRef = useRef<AnalyserNode | null>(null);
  const outputAnalyserRef = useRef<AnalyserNode | null>(null);
  const outputNodeRef = useRef<GainNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  
  // Transcription buffer refs (to handle partials)
  const currentInputTransRef = useRef<string>('');
  const currentOutputTransRef = useRef<string>('');

  // Auto-scroll ref
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialize Audio Contexts
  const initializeAudio = async () => {
    try {
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      inputAudioContextRef.current = inputCtx;
      outputAudioContextRef.current = outputCtx;

      // Setup analysers for visualization
      const inputAnalyser = inputCtx.createAnalyser();
      inputAnalyser.fftSize = 64;
      inputAnalyserRef.current = inputAnalyser;

      const outputAnalyser = outputCtx.createAnalyser();
      outputAnalyser.fftSize = 64;
      outputAnalyserRef.current = outputAnalyser;

      const outputNode = outputCtx.createGain();
      outputNode.connect(outputCtx.destination);
      outputNode.connect(outputAnalyser); // Connect output to analyser
      outputNodeRef.current = outputNode;

    } catch (e) {
      console.error("Audio initialization failed", e);
      setErrorMsg("Failed to initialize audio. Please check your microphone permissions.");
    }
  };

  const connectToGemini = async () => {
    if (!process.env.API_KEY) {
      setErrorMsg("API Key not found.");
      return;
    }

    setConnectionState(ConnectionState.CONNECTING);
    setErrorMsg(null);
    setTranscripts([]);

    try {
      await initializeAudio();

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const inputCtx = inputAudioContextRef.current!;
      const source = inputCtx.createMediaStreamSource(stream);
      const analyser = inputAnalyserRef.current!;
      
      // Connect microphone -> analyser -> processor
      source.connect(analyser);

      // We use ScriptProcessor for raw PCM access as per guidelines
      const processor = inputCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;
      
      analyser.connect(processor);
      processor.connect(inputCtx.destination); // Need to connect to destination for it to run

      const systemInstruction = `You are Greenie, a super friendly and encouraging English conversation partner. 
      The current scenario is: ${scenario}.
      Keep your responses relatively short and conversational. 
      If the user makes a mistake, gently correct them but keep the flow fun. 
      Speak with a cheerful tone.`;

      const sessionPromise = ai.live.connect({
        model: MODEL_NAME,
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
          systemInstruction: systemInstruction,
          inputAudioTranscription: { model: MODEL_NAME },
          outputAudioTranscription: { model: MODEL_NAME },
        },
        callbacks: {
          onopen: () => {
            console.log("Session opened");
            setConnectionState(ConnectionState.CONNECTED);
            
            // Start processing audio
            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createPcmBlob(inputData);
              
              sessionPromise.then(session => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };
          },
          onmessage: async (msg: LiveServerMessage) => {
            handleServerMessage(msg);
          },
          onclose: () => {
            console.log("Session closed");
            setConnectionState(ConnectionState.DISCONNECTED);
          },
          onerror: (err) => {
            console.error("Session error", err);
            setConnectionState(ConnectionState.ERROR);
            setErrorMsg("Connection error occurred. Please try again.");
            disconnect();
          }
        }
      });

    } catch (err: any) {
      console.error("Connection failed", err);
      setConnectionState(ConnectionState.ERROR);
      setErrorMsg(err.message || "Failed to connect.");
      disconnect();
    }
  };

  const handleServerMessage = async (message: LiveServerMessage) => {
    const outputCtx = outputAudioContextRef.current;
    if (!outputCtx) return;

    // 1. Handle Audio Output
    const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      try {
        // Ensure accurate timing
        nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);

        const audioBuffer = await decodeAudioData(
          base64ToUint8Array(base64Audio),
          outputCtx,
          24000,
          1
        );
        
        const source = outputCtx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(outputNodeRef.current!);
        
        source.addEventListener('ended', () => {
          sourcesRef.current.delete(source);
        });

        source.start(nextStartTimeRef.current);
        nextStartTimeRef.current += audioBuffer.duration;
        sourcesRef.current.add(source);

      } catch (e) {
        console.error("Error decoding audio", e);
      }
    }

    // 2. Handle Interruption
    if (message.serverContent?.interrupted) {
      console.log("Interrupted");
      sourcesRef.current.forEach(source => {
        try { source.stop(); } catch(e) {}
      });
      sourcesRef.current.clear();
      nextStartTimeRef.current = 0;
      currentOutputTransRef.current = ''; // Clear partial output
    }

    // 3. Handle Transcription
    if (message.serverContent?.inputTranscription) {
      currentInputTransRef.current += message.serverContent.inputTranscription.text;
    }
    if (message.serverContent?.outputTranscription) {
      currentOutputTransRef.current += message.serverContent.outputTranscription.text;
    }

    if (message.serverContent?.turnComplete) {
      const userText = currentInputTransRef.current.trim();
      const modelText = currentOutputTransRef.current.trim();

      if (userText) {
        addTranscript({ id: Date.now().toString() + 'u', text: userText, sender: 'user', isFinal: true });
      }
      if (modelText) {
        addTranscript({ id: Date.now().toString() + 'm', text: modelText, sender: 'model', isFinal: true });
      }

      currentInputTransRef.current = '';
      currentOutputTransRef.current = '';
    }
  };

  const addTranscript = useCallback((item: TranscriptionItem) => {
    setTranscripts(prev => [...prev, item]);
  }, []);

  // Scroll to bottom effect
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcripts]);

  const disconnect = useCallback(() => {
    // Stop tracks
    mediaStreamRef.current?.getTracks().forEach(t => t.stop());
    
    // Disconnect audio nodes
    processorRef.current?.disconnect();
    outputNodeRef.current?.disconnect();
    
    // Close context
    inputAudioContextRef.current?.close();
    outputAudioContextRef.current?.close();

    // Reset Refs
    inputAudioContextRef.current = null;
    outputAudioContextRef.current = null;
    
    setConnectionState(ConnectionState.DISCONNECTED);
  }, []);

  // Connection State Handling
  return (
    <div className="min-h-screen bg-white text-gray-800 font-sans selection:bg-brand-200 selection:text-brand-900">
      
      {connectionState !== ConnectionState.DISCONNECTED && (
        // Full Screen Overlay for Live Session
        <div className="fixed inset-0 z-50 bg-brand-50 flex flex-col items-center p-4 sm:p-6 animate-fade-in">
           <header className="w-full max-w-3xl flex justify-between items-center mb-6">
            <div className="flex items-center gap-2">
              <div className="bg-brand-500 text-white p-2 rounded-xl shadow-md">
                <LeafIcon className="w-5 h-5" />
              </div>
              <h1 className="font-display text-xl font-bold text-brand-800">GreenTalk Live</h1>
            </div>
            <div className="flex items-center gap-3">
               <div className="flex items-center gap-1.5 px-3 py-1 bg-white rounded-full border border-brand-200 shadow-sm">
                 <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                 <span className="text-xs font-bold text-gray-600">On Air</span>
               </div>
            </div>
          </header>

          <main className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-brand-100 flex flex-col flex-grow relative">
             {/* Visualizer Area */}
            <div className="h-48 sm:h-64 bg-gradient-to-br from-brand-600 to-brand-500 relative flex flex-col items-center justify-center p-6 text-center overflow-hidden">
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
                
                <div className="w-full max-w-lg h-32 flex items-center justify-center gap-4 sm:gap-8 z-10">
                  {/* Input Visualizer (User) */}
                  <div className="flex-1 h-full flex flex-col items-center justify-end gap-2">
                     <div className="w-full h-24 bg-white/10 backdrop-blur-md rounded-2xl overflow-hidden border border-white/20 shadow-inner">
                        <Visualizer isActive={true} analyser={inputAnalyserRef.current} color="#ffffff" />
                     </div>
                     <span className="text-xs font-bold text-brand-100 uppercase tracking-wider">You</span>
                  </div>
                  
                  {/* Status Icon */}
                  <div className="flex flex-col items-center text-white/80">
                     <div className="p-3 bg-white/10 rounded-full mb-2 backdrop-blur-sm border border-white/10">
                        <HeadphonesIcon className="w-6 h-6 text-white" />
                     </div>
                  </div>

                  {/* Output Visualizer (AI) */}
                  <div className="flex-1 h-full flex flex-col items-center justify-end gap-2">
                     <div className="w-full h-24 bg-white/10 backdrop-blur-md rounded-2xl overflow-hidden border border-white/20 shadow-inner">
                        <Visualizer isActive={true} analyser={outputAnalyserRef.current} color="#6ee7b7" />
                     </div>
                     <span className="text-xs font-bold text-brand-100 uppercase tracking-wider">Greenie AI</span>
                  </div>
                </div>
            </div>

            {/* Transcript Area */}
            <div 
               ref={scrollRef}
               className="flex-grow overflow-y-auto p-4 sm:p-8 space-y-6 bg-slate-50"
             >
                {transcripts.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-full text-gray-400 space-y-4">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                       <MicIcon className="w-8 h-8 text-gray-300" />
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-medium text-gray-500">Listening...</p>
                      <p className="text-sm">Start speaking to begin the conversation.</p>
                    </div>
                  </div>
                )}
                {transcripts.map((t) => (
                  <div key={t.id} className={`flex ${t.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`flex flex-col max-w-[85%] sm:max-w-[75%] ${t.sender === 'user' ? 'items-end' : 'items-start'}`}>
                       <span className="text-[10px] text-gray-400 font-bold uppercase mb-1 px-1">
                          {t.sender === 'user' ? 'You' : 'Greenie'}
                       </span>
                       <div className={`p-4 sm:p-5 rounded-2xl text-sm sm:text-base leading-relaxed shadow-sm ${
                        t.sender === 'user' 
                        ? 'bg-brand-500 text-white rounded-tr-none' 
                        : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                      }`}>
                        <p>{t.text}</p>
                      </div>
                    </div>
                  </div>
                ))}
             </div>

             {/* Footer Controls */}
             <div className="p-4 sm:p-6 bg-white border-t border-gray-100 flex items-center justify-between">
                <div className="text-xs text-gray-400 font-medium">
                   Scenario: <span className="text-gray-600">{scenario}</span>
                </div>
               <button
                  onClick={disconnect}
                  className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 font-bold py-2.5 px-6 rounded-xl transition-colors text-sm"
               >
                 <StopIcon className="w-5 h-5" />
                 End Session
               </button>
             </div>
          </main>
        </div>
      )}

      {/* Main Landing Page Content */}
      <Navbar />

      <HeroSection>
        {/* This is the Configuration Card acting as the main CTA */}
        <div className="bg-white/80 backdrop-blur-xl p-8 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-white w-full max-w-md">
           <div className="mb-6">
             <h3 className="font-display text-2xl font-bold text-gray-800 mb-1">Let's Get Started!</h3>
             <p className="text-gray-500 text-sm">Choose a topic to practice today.</p>
           </div>
           
           <div className="space-y-3 mb-8">
              {['Casual Conversation', 'Ordering Coffee', 'Job Interview'].map((s) => (
                <button
                  key={s}
                  onClick={() => setScenario(s)}
                  className={`w-full p-4 rounded-xl text-left flex items-center justify-between transition-all border-2 group ${
                    scenario === s 
                    ? 'border-brand-500 bg-brand-50/50 shadow-sm' 
                    : 'border-transparent bg-gray-50 hover:bg-white hover:border-brand-200'
                  }`}
                >
                  <span className={`font-bold ${scenario === s ? 'text-brand-700' : 'text-gray-600 group-hover:text-brand-600'}`}>{s}</span>
                  {scenario === s && <CheckCircleIcon className="w-5 h-5 text-brand-500" />}
                </button>
              ))}
           </div>

           <button
              onClick={connectToGemini}
              disabled={connectionState === ConnectionState.CONNECTING}
              className="w-full bg-brand-500 hover:bg-brand-600 text-white text-lg font-bold py-4 rounded-xl shadow-lg shadow-brand-200 transition-all transform hover:-translate-y-1 active:translate-y-0 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {connectionState === ConnectionState.CONNECTING ? (
                 <span className="animate-pulse">Connecting...</span>
              ) : (
                <>
                  <MicIcon className="w-6 h-6" />
                  <span>Start Free Lesson</span>
                </>
              )}
            </button>
            
            {errorMsg && (
              <div className="mt-4 p-3 bg-red-50 text-red-600 rounded-lg text-xs text-center border border-red-100">
                {errorMsg}
              </div>
            )}
            
            <p className="mt-4 text-center text-xs text-gray-400">
               Requires microphone access • Powered by Gemini
            </p>
        </div>
      </HeroSection>

      <section className="py-20 bg-gray-50 px-6 sm:px-12">
         <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
               <span className="text-brand-600 font-bold tracking-wider uppercase text-sm">Features</span>
               <h2 className="text-3xl sm:text-4xl font-display font-bold text-gray-900 mt-2">Why you'll love GreenTalk</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
               <FeatureCard 
                  icon={<ClockIcon className="w-7 h-7" />}
                  title="Anytime, Anywhere"
                  desc="Practice at 2 AM or during your lunch break. GreenTalk is always ready to chat when you are."
               />
               <FeatureCard 
                  icon={<HeartIcon className="w-7 h-7" />}
                  title="Zero Stress Environment"
                  desc="Make mistakes without fear of judgment. Our AI partner is infinitely patient and encouraging."
               />
               <FeatureCard 
                  icon={<SparklesIcon className="w-7 h-7" />}
                  title="Smart Feedback"
                  desc="Get instant, gentle corrections on your grammar and pronunciation to improve faster naturally."
               />
            </div>
         </div>
      </section>

      <TeacherSection />

      <section className="py-20 px-6 sm:px-12 border-t border-gray-100">
        <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-display font-bold text-gray-900 mb-12">How it works</h2>
            <div className="flex flex-col md:flex-row items-center justify-center gap-8 relative">
                {/* Connector Line (Desktop) */}
                <div className="hidden md:block absolute top-1/2 left-10 right-10 h-0.5 bg-gray-100 -z-10 -translate-y-1/2"></div>

                {[
                  { step: "1", title: "Select Topic", text: "Choose a scenario you want to practice." },
                  { step: "2", title: "Start Talking", text: "Speak naturally into your microphone." },
                  { step: "3", title: "Improve", text: "Learn from real-time responses." }
                ].map((item, i) => (
                  <div key={i} className="flex-1 bg-white p-6 rounded-2xl border border-gray-100 md:border-none">
                     <div className="w-12 h-12 bg-brand-100 text-brand-600 rounded-full flex items-center justify-center font-bold text-xl mx-auto mb-4 border-4 border-white shadow-sm relative z-10">
                       {item.step}
                     </div>
                     <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                     <p className="text-sm text-gray-500">{item.text}</p>
                  </div>
                ))}
            </div>
        </div>
      </section>

      <footer className="bg-brand-900 text-brand-100 py-12 px-6">
         <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-2">
               <LeafIcon className="w-6 h-6" />
               <span className="font-display text-2xl font-bold text-white">GreenTalk</span>
            </div>
            <div className="text-sm opacity-60">
               © 2024 GreenTalk AI English. All rights reserved.
            </div>
         </div>
      </footer>

    </div>
  );
};

export default App;