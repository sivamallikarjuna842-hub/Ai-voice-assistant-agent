import type { Command } from '../types';

interface CommandHistoryProps {
  commands: Command[];
}

export default function CommandHistory({ commands }: CommandHistoryProps) {
  if (commands.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
        <div className="text-5xl mb-4">🗣️</div>
        <p className="text-slate-600">No commands yet. Start by clicking the microphone or typing a command!</p>
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return '✓';
      case 'error':
        return '✕';
      default:
        return '⟳';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'text-green-600 bg-green-50';
      case 'error':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-blue-600 bg-blue-50';
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      <div className="p-6 border-b border-slate-200">
        <h3 className="text-lg font-semibold text-slate-900">Command History</h3>
        <p className="text-sm text-slate-500 mt-1">{commands.length} command{commands.length !== 1 ? 's' : ''} executed</p>
      </div>

      <div className="divide-y divide-slate-200 max-h-96 overflow-y-auto">
        {commands.map((command) => (
          <div key={command.id} className="p-4 hover:bg-slate-50 transition-colors">
            <div className="flex items-start gap-3">
              <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm ${getStatusColor(command.status)}`}>
                {getStatusIcon(command.status)}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-slate-900 font-medium break-words">{command.text}</p>
                <p className="text-xs text-slate-500 mt-1">
                  {command.timestamp.toLocaleTimeString()}
                </p>
                {command.result && (
                  <p className="text-xs text-slate-600 mt-2 italic">{command.result}</p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
