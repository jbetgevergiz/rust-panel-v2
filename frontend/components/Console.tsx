'use client';

import { useState, useRef, useEffect } from 'react';
import { apiClient } from '@/lib/api';
import { useToastStore } from '@/lib/store';

interface ConsoleProps {
  serverId: string;
  title?: string;
}

interface ConsoleLog {
  id: string;
  type: 'input' | 'output' | 'error' | 'info';
  message: string;
  timestamp: string;
}

export function Console({ serverId, title = 'Server Console' }: ConsoleProps) {
  const [logs, setLogs] = useState<ConsoleLog[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const logsEndRef = useRef<HTMLDivElement>(null);
  const { addToast } = useToastStore();

  const scrollToBottom = () => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [logs]);

  const addLog = (message: string, type: 'input' | 'output' | 'error' | 'info' = 'output') => {
    setLogs((prev) => [
      ...prev,
      {
        id: Math.random().toString(36).substr(2, 9),
        type,
        message,
        timestamp: new Date().toLocaleTimeString(),
      },
    ]);
  };

  const executeCommand = async () => {
    if (!input.trim()) return;

    addLog(input, 'input');
    setHistory((prev) => [...prev, input]);
    setHistoryIndex(-1);

    const command = input;
    setInput('');
    setIsLoading(true);

    try {
      const response = await apiClient.executeCommand(serverId, command);
      if (response.success && response.data) {
        addLog(response.data, 'output');
      } else {
        addLog('Command executed', 'info');
      }
    } catch (error) {
      addLog(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
      addToast({
        type: 'error',
        message: 'Failed to execute command',
        duration: 3000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      executeCommand();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyIndex < history.length - 1) {
        const newIndex = historyIndex + 1;
        setHistoryIndex(newIndex);
        setInput(history[history.length - 1 - newIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setInput(history[history.length - 1 - newIndex]);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInput('');
      }
    }
  };

  const logTypeClasses = {
    input: 'text-accent-400 font-bold',
    output: 'text-gray-300',
    error: 'text-red-400',
    info: 'text-blue-400',
  };

  return (
    <div className="card flex flex-col h-full">
      <h3 className="text-lg font-bold mb-4">{title}</h3>

      <div className="flex-1 bg-black rounded-lg mb-4 p-4 overflow-y-auto font-mono text-sm">
        {logs.length === 0 && (
          <p className="text-gray-500">Console ready. Type commands below...</p>
        )}
        {logs.map((log) => (
          <div key={log.id} className={`${logTypeClasses[log.type]} mb-1`}>
            <span className="text-gray-600">[{log.timestamp}]</span>{' '}
            {log.type === 'input' && <span className="text-accent-500">$</span>} {log.message}
          </div>
        ))}
        <div ref={logsEndRef} />
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type command... (Shift+Enter for multiline)"
          disabled={isLoading}
          className="input flex-1"
        />
        <button
          onClick={executeCommand}
          disabled={isLoading || !input.trim()}
          className="btn btn-primary"
        >
          {isLoading ? '⟳' : 'Send'}
        </button>
      </div>
    </div>
  );
}
