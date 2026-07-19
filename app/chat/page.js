'use client';

import { useState } from 'react';

export default function ChatPage() {
  const [question, setQuestion] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState([]);
  const [isBasicMode, setIsBasicMode] = useState(false);

  const handleAsk = async () => {
    if (!question.trim()) {
      setError('Please enter a question');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to get response');
      }

      // Check if response is in basic mode
      const isBasic = data.response.includes('[Basic Mode');
      if (!isBasicMode && isBasic) {
        setIsBasicMode(true);
      }

      setResponse(data.response);
      setMessages([
        ...messages,
        {
          type: 'user',
          text: question,
          timestamp: new Date().toLocaleTimeString()
        },
        {
          type: 'assistant',
          text: data.response,
          timestamp: new Date().toLocaleTimeString(),
          isBasic: isBasic
        }
      ]);
      setQuestion('');
    } catch (err) {
      setError(err.message || 'Error fetching response');
      console.error('Chat error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAsk();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-4xl font-bold text-gray-800 mb-2">MediFlow Chat</h1>
              <p className="text-gray-600">Ask questions about your health, medications, and appointments</p>
            </div>
            {isBasicMode && (
              <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-2 rounded text-sm font-semibold">
                ⚠️ Basic Mode
              </div>
            )}
          </div>
        </div>

        {/* Chat Container */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden flex flex-col h-[600px]">
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-full text-center">
                <div>
                  <p className="text-gray-500 text-lg mb-2">💬 Start a conversation</p>
                  <p className="text-gray-400">Ask me about your health, medications, or appointments</p>
                </div>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg ${
                      msg.type === 'user'
                        ? 'bg-blue-600 text-white rounded-br-none'
                        : `${msg.isBasic ? 'bg-yellow-50 border border-yellow-200' : 'bg-gray-200'} text-gray-800 rounded-bl-none`
                    }`}
                  >
                    <p className={`text-sm ${msg.isBasic ? 'text-yellow-900' : ''}`}>
                      {msg.text.replace('[Basic Mode - AI Unavailable] ', '')}
                    </p>
                    {msg.isBasic && (
                      <p className="text-xs text-yellow-700 mt-1 italic">Basic mode response</p>
                    )}
                    <p className={`text-xs mt-1 ${msg.type === 'user' ? 'text-blue-100' : msg.isBasic ? 'text-yellow-600' : 'text-gray-500'}`}>
                      {msg.timestamp}
                    </p>
                  </div>
                </div>
              ))
            )}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-gray-200 text-gray-800 px-4 py-3 rounded-lg rounded-bl-none">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="border-t border-gray-200 p-6 bg-white">
            {error && (
              <div className="mb-3 bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded">
                {error}
              </div>
            )}
            
            <div className="flex gap-3">
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask your question here... (Shift+Enter for new line)"
                className="flex-1 border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows="3"
                disabled={loading}
              />
              <button
                onClick={handleAsk}
                disabled={loading || !question.trim()}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold px-6 py-3 rounded-lg transition-colors duration-200 h-full"
              >
                {loading ? 'Asking...' : 'Ask MediFlow'}
              </button>
            </div>
          </div>
        </div>

        {/* Sample Questions */}
        <div className="mt-6 bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold text-gray-800 mb-3">💡 Try asking:</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <button
              onClick={() => setQuestion('What should I know about my current medications?')}
              className="text-left p-3 bg-blue-50 hover:bg-blue-100 rounded border border-blue-200 text-blue-900 transition-colors"
            >
              What should I know about my current medications?
            </button>
            <button
              onClick={() => setQuestion('When is my next follow-up appointment?')}
              className="text-left p-3 bg-blue-50 hover:bg-blue-100 rounded border border-blue-200 text-blue-900 transition-colors"
            >
              When is my next follow-up appointment?
            </button>
            <button
              onClick={() => setQuestion('Are my symptoms concerning?')}
              className="text-left p-3 bg-blue-50 hover:bg-blue-100 rounded border border-blue-200 text-blue-900 transition-colors"
            >
              Are my symptoms concerning?
            </button>
            <button
              onClick={() => setQuestion('What should I do about chest pain?')}
              className="text-left p-3 bg-blue-50 hover:bg-blue-100 rounded border border-blue-200 text-blue-900 transition-colors"
            >
              What should I do about chest pain?
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
