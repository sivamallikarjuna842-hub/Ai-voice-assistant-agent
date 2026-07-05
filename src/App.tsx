import { useState, useEffect, useRef } from 'react';
import { AuthProvider, useAuth } from './components/AuthContext';
import RegisterPage from './components/RegisterPage';
import VoiceInput from './components/VoiceInput';
import ResponseDisplay from './components/ResponseDisplay';
import WeatherPanel from './components/WeatherPanel';
import CommandHistory from './components/CommandHistory';
import NotesPanel from './components/NotesPanel';
import RemindersPanel from './components/RemindersPanel';
import SettingsPage from './components/SettingsPage';
import { processVoiceCommand } from './services/commandProcessor';
import { getWeatherData } from './services/weatherService';
import type { Command, WeatherData } from './types';

type Page = 'assistant' | 'notes' | 'reminders' | 'settings';

function AppContent() {
  const { isAuthenticated, loading, user } = useAuth();
  const [currentPage, setCurrentPage] = useState<Page>('assistant');
  const [isListening, setIsListening] = useState(false);
  const [response, setResponse] = useState('');
  const [commandHistory, setCommandHistory] = useState<Command[]>([]);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [assistantStatus, setAssistantStatus] = useState<'idle' | 'listening' | 'processing'>('idle');
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onstart = () => {
        setAssistantStatus('listening');
        setIsListening(true);
      };

      recognitionRef.current.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript + ' ';
          }
        }
        if (finalTranscript) {
          handleCommand(finalTranscript.trim());
        }
      };

      recognitionRef.current.onerror = () => {
        setAssistantStatus('idle');
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setAssistantStatus('idle');
        setIsListening(false);
      };
    }

    return () => {
      if (recognitionRef.current) recognitionRef.current.abort();
    };
  }, []);

  useEffect(() => {
    if (isAuthenticated) fetchWeather();
  }, [isAuthenticated]);

  const fetchWeather = async () => {
    try {
      const data = await getWeatherData();
      setWeatherData(data);
    } catch (error) {
      console.error('Failed to fetch weather:', error);
    }
  };

  const handleStartListening = () => {
    if (recognitionRef.current && !isListening) {
      recognitionRef.current.start();
    }
  };

  const handleStopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.abort();
      setAssistantStatus('idle');
      setIsListening(false);
    }
  };

  const handleCommand = async (command: string) => {
    setAssistantStatus('processing');
    setIsProcessing(true);

    const newCommand: Command = {
      id: Date.now().toString(),
      text: command,
      timestamp: new Date(),
      status: 'processing',
    };

    setCommandHistory(prev => [newCommand, ...prev]);

    try {
      const result = await processVoiceCommand(command);
      setResponse(result.response);

      setCommandHistory(prev =>
        prev.map(cmd =>
          cmd.id === newCommand.id
            ? { ...cmd, status: 'success', result: result.action }
            : cmd
        )
      );

      if (result.action === 'launch_app' && result.appUrl) {
        setTimeout(() => window.open(result.appUrl, '_blank'), 1500);
      }

      if (result.action === 'get_weather') {
        fetchWeather();
      }

      if (result.action === 'open_notes') {
        setCurrentPage('notes');
      }

      if (result.action === 'open_reminders') {
        setCurrentPage('reminders');
      }

      speakResponse(result.response);
    } catch {
      const errorMessage = 'Sorry, I could not process that command.';
      setResponse(errorMessage);
      setCommandHistory(prev =>
        prev.map(cmd =>
          cmd.id === newCommand.id ? { ...cmd, status: 'error' } : cmd
        )
      );
      speakResponse(errorMessage);
    }

    setAssistantStatus('idle');
    setIsProcessing(false);
  };

  const speakResponse = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  };

  const handleTextCommand = async (text: string) => {
    if (text.trim()) await handleCommand(text.trim());
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="animate-pulse text-slate-500">Loading...</div>
      </div>
    );
  }

  // Remove login/register gate: allow using the assistant without authentication.
  // Note: some features that depend on backend auth may fail if the backend requires JWT.


  const navItems: { id: Page; label: string; icon: string }[] = [
    { id: 'assistant', label: 'Assistant', icon: '🎙️' },
    { id: 'notes', label: 'Notes', icon: '📝' },
    { id: 'reminders', label: 'Reminders', icon: '⏰' },
    { id: 'settings', label: 'Settings', icon: '⚙️' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-blue-200 to-transparent rounded-full opacity-20 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-purple-200 to-transparent rounded-full opacity-20 blur-3xl" />
      </div>

      {/* Top nav bar */}
      <div className="relative z-20 bg-white/80 backdrop-blur-sm border-b border-slate-200">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
                </svg>
              </div>
              <span className="font-semibold text-slate-900">AI Voice Assistant</span>
            </div>
            <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
              {navItems.map(item => (
                <button
                  key={item.id}
                  onClick={() => setCurrentPage(item.id)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                    currentPage === item.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span className="mr-1.5">{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-600">{user?.name}</span>
              <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-semibold text-sm">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8 max-w-6xl">
        {currentPage === 'assistant' && (
          <>
            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center mb-4">
                <div className={`relative w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg transition-all duration-300 ${
                  isListening ? 'ring-4 ring-indigo-300 scale-110' : ''
                }`}>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <svg className={`w-10 h-10 text-white transition-transform duration-300 ${isListening ? 'animate-pulse' : ''}`} fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
                      <path d="M17 16.91c-1.48 1.46-3.51 2.36-5.77 2.36-2.26 0-4.29-.9-5.77-2.36l-1.1 1.1c1.86 1.86 4.41 2.86 6.87 2.86s5.01-1 6.87-2.86l-1.1-1.1zM9 18.75h6v2H9z" />
                    </svg>
                  </div>
                  {isListening && (
                    <>
                      <div className="absolute inset-0 rounded-full border-2 border-indigo-400 animate-pulse" />
                      <div className="absolute inset-0 rounded-full border-2 border-indigo-300 animate-ping" style={{ animationDuration: '1.5s' }} />
                    </>
                  )}
                </div>
              </div>
              <h1 className="text-3xl font-bold text-slate-900 mb-1">Voice Assistant</h1>
              <p className="text-slate-600">Ask me anything, or use the quick commands below</p>
              <div className="mt-3 flex items-center justify-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                  assistantStatus === 'idle' ? 'bg-green-500' :
                  assistantStatus === 'listening' ? 'bg-blue-500 animate-pulse' :
                  'bg-purple-500 animate-pulse'
                }`} />
                <span className="text-sm text-slate-600 capitalize">
                  {assistantStatus === 'idle' ? 'Ready' :
                   assistantStatus === 'listening' ? 'Listening...' :
                   'Processing...'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
              <div className="lg:col-span-2 space-y-6">
                <VoiceInput
                  isListening={isListening}
                  isProcessing={isProcessing}
                  onStartListening={handleStartListening}
                  onStopListening={handleStopListening}
                  onTextCommand={handleTextCommand}
                />
                {response && <ResponseDisplay response={response} />}
                <CommandHistory commands={commandHistory} />
              </div>

              <div className="space-y-6">
                {weatherData && <WeatherPanel weather={weatherData} onRefresh={fetchWeather} />}

                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">Quick Commands</h3>
                  <div className="space-y-3">
                    {[
                      { label: "What's the weather?", cmd: 'What is the weather like?' },
                      { label: 'Open Google', cmd: 'Open Google' },
                      { label: 'Tell me a joke', cmd: 'Tell me a joke' },
                      { label: 'Current time', cmd: 'What time is it?' },
                      { label: 'Create a note', cmd: 'Create a note' },
                      { label: 'Set a reminder', cmd: 'Remind me to check email' },
                    ].map((item, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleTextCommand(item.cmd)}
                        className="w-full text-left px-4 py-2 rounded-lg bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 transition-colors text-sm font-medium"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6 border border-indigo-200">
                  <h3 className="text-lg font-semibold text-slate-900 mb-3">Features</h3>
                  <ul className="space-y-2 text-sm text-slate-700">
                    <li>🎙️ Voice & text commands</li>
                    <li>🌤️ Real-time weather</li>
                    <li>📝 Notes with categories</li>
                    <li>⏰ Smart reminders</li>
                    <li>🌓 Dark mode support</li>
                  </ul>
                </div>
              </div>
            </div>
          </>
        )}

        {currentPage === 'notes' && <NotesPanel />}
        {currentPage === 'reminders' && <RemindersPanel />}
        {currentPage === 'settings' && <SettingsPage />}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
