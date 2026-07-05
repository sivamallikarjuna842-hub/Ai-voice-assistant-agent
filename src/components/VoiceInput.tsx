import { useState } from 'react';

interface VoiceInputProps {
  isListening: boolean;
  isProcessing: boolean;
  onStartListening: () => void;
  onStopListening: () => void;
  onTextCommand: (text: string) => void;
}

export default function VoiceInput({
  isListening,
  isProcessing,
  onStartListening,
  onStopListening,
  onTextCommand,
}: VoiceInputProps) {
  const [textInput, setTextInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (textInput.trim()) {
      onTextCommand(textInput);
      setTextInput('');
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8">
      <h2 className="text-2xl font-bold text-slate-900 mb-6">Voice Commands</h2>

      {/* Voice button */}
      <div className="mb-8 flex justify-center">
        <button
          onClick={isListening ? onStopListening : onStartListening}
          disabled={isProcessing}
          className={`relative w-32 h-32 rounded-full transition-all duration-300 transform ${
            isListening
              ? 'bg-gradient-to-br from-red-500 to-red-600 scale-110 shadow-2xl shadow-red-300'
              : 'bg-gradient-to-br from-indigo-500 to-indigo-600 shadow-lg shadow-indigo-200 hover:scale-105'
          } ${isProcessing ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} flex items-center justify-center`}
        >
          <svg
            className={`w-16 h-16 text-white transition-transform ${
              isListening ? 'animate-pulse' : ''
            }`}
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            {isListening ? (
              <>
                <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"></path>
                <path d="M17 16.91c-1.48 1.46-3.51 2.36-5.77 2.36-2.26 0-4.29-.9-5.77-2.36l-1.1 1.1c1.86 1.86 4.41 2.86 6.87 2.86s5.01-1 6.87-2.86l-1.1-1.1zM9 18.75h6v2H9z"></path>
              </>
            ) : (
              <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"></path>
            )}
          </svg>
          {isListening && (
            <div className="absolute inset-0 rounded-full border-4 border-red-400 animate-pulse"></div>
          )}
        </button>
      </div>

      <p className="text-center text-slate-600 mb-6 font-medium">
        {isListening
          ? 'Listening... Click to stop'
          : isProcessing
          ? 'Processing your command...'
          : 'Click the microphone to start speaking'}
      </p>

      {/* Divider */}
      <div className="flex items-center gap-4 mb-6">
        <div className="flex-1 h-px bg-slate-200"></div>
        <span className="text-sm text-slate-500 font-medium">or type your command</span>
        <div className="flex-1 h-px bg-slate-200"></div>
      </div>

      {/* Text input */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          placeholder="Enter a command..."
          className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all"
        />
        <button
          type="submit"
          disabled={!textInput.trim() || isProcessing}
          className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white rounded-lg font-medium hover:shadow-lg hover:shadow-indigo-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8m0 8l-9-2m9 2l9-2m-18-8l9-2m9 2M9 7l9 2M9 7V5m0 2l-9 2m9-2l9-2" />
          </svg>
          Send
        </button>
      </form>

      {/* Browser support warning */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-800">
          💡 <strong>Tip:</strong> For best results, use Chrome, Edge, or Safari browser which have built-in speech recognition support.
        </p>
      </div>
    </div>
  );
}
