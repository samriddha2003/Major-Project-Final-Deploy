import React, { useState, useEffect, useRef } from 'react';
import { Chat } from '@google/genai';
import { createChat } from '../../services/geminiService';
import { ChatMessage } from '../../types';
import { Send, Bot, User, Mic, Volume2, VolumeX } from 'lucide-react';
import Button from '../ui/Button';

// Add SpeechRecognition type declaration for browser compatibility
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

const ChatInterface: React.FC = () => {
  const [chat, setChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [isListening, setIsListening] = useState(false);
  const [isSpeechEnabled, setIsSpeechEnabled] = useState(() => {
    return localStorage.getItem('mindwell-speech-enabled') !== 'false';
  });
  const [speechRecognitionSupported, setSpeechRecognitionSupported] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Setup Speech Recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechRecognitionSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0])
          .map((result: any) => result.transcript)
          .join('');
        setInput(transcript);
      };
      
      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };
      recognitionRef.current = recognition;
    } else {
      console.warn('SpeechRecognition not supported by this browser.');
    }

    // Initialize Chat
    const chatInstance = createChat();
    setChat(chatInstance);
    const initialMessage: ChatMessage = { role: 'model', text: 'Hello! I am RIPEX, your personal mental health companion. How are you feeling today?' };
    setMessages([initialMessage]);

    // Speak initial message after a short delay
    setTimeout(() => {
      if (localStorage.getItem('mindwell-speech-enabled') !== 'false') {
        speakText(initialMessage.text);
      }
    }, 500);

    // Cleanup on unmount
    return () => {
      window.speechSynthesis.cancel();
      recognitionRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    localStorage.setItem('mindwell-speech-enabled', String(isSpeechEnabled));
  }, [isSpeechEnabled]);

  const speakText = (text: string) => {
    if (!isSpeechEnabled || !text) return;
    window.speechSynthesis.cancel(); // Stop any currently playing speech
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async () => {
    if (!input.trim() || !chat || isLoading) return;
    
    window.speechSynthesis.cancel();
    if(isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }

    const userMessage: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
        const stream = await chat.sendMessageStream({ message: userMessage.text });
        let modelResponse = '';
        setMessages(prev => [...prev, { role: 'model', text: '' } as ChatMessage]);

        for await (const chunk of stream) {
            modelResponse += chunk.text;
            setMessages(prev => {
                const newMessages = [...prev];
                newMessages[newMessages.length - 1].text = modelResponse;
                return newMessages;
            });
        }
        speakText(modelResponse);
    } catch (error) {
        console.error("Error sending message:", error);
        const errorMessage = 'Sorry, I encountered an error. Please try again.';
        setMessages(prev => [...prev, { role: 'model', text: errorMessage } as ChatMessage]);
        speakText(errorMessage);
    } finally {
        setIsLoading(false);
    }
  };

  const handleToggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setInput('');
      recognitionRef.current?.start();
    }
    setIsListening(prev => !prev);
  };
  
  const handleToggleSpeech = () => {
    if(isSpeechEnabled) {
      window.speechSynthesis.cancel();
    }
    setIsSpeechEnabled(prev => !prev);
  };

  return (
    <div className="flex flex-col h-[75vh] max-w-3xl mx-auto bg-white dark:bg-slate-800 shadow-xl rounded-lg">
      <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between space-x-3">
        <div className="flex items-center space-x-3">
          <Bot className="text-teal-500" size={24} />
          <h1 className="text-xl font-bold">Chat with RIPEX</h1>
        </div>
        <button 
          onClick={handleToggleSpeech} 
          className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          aria-label={isSpeechEnabled ? "Disable voice" : "Enable voice"}
        >
          {isSpeechEnabled ? <Volume2 size={22} /> : <VolumeX size={22} />}
        </button>
      </div>
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {messages.map((msg, index) => (
          <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
            {msg.role === 'model' && <Bot className="text-teal-500 flex-shrink-0" size={24} />}
            <div className={`px-4 py-2 rounded-lg max-w-lg ${msg.role === 'user' ? 'bg-teal-500 text-white' : 'bg-slate-100 dark:bg-slate-700'}`}>
              <p className="whitespace-pre-wrap">{msg.text}</p>
            </div>
            {msg.role === 'user' && <User className="text-slate-500 flex-shrink-0" size={24} />}
          </div>
        ))}
        {isLoading && messages[messages.length-1].role === 'user' && (
             <div className="flex items-start gap-3">
                 <Bot className="text-teal-500 flex-shrink-0" size={24} />
                 <div className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-700">
                    <div className="flex items-center space-x-1">
                        <span className="w-2 h-2 bg-teal-500 rounded-full animate-pulse delay-75"></span>
                        <span className="w-2 h-2 bg-teal-500 rounded-full animate-pulse delay-150"></span>
                        <span className="w-2 h-2 bg-teal-500 rounded-full animate-pulse delay-300"></span>
                    </div>
                 </div>
             </div>
        )}
        <div ref={chatEndRef} />
      </div>
      <div className="p-4 border-t border-slate-200 dark:border-slate-700">
        <div className="flex items-center space-x-2">
           <button
            onClick={handleToggleListening}
            disabled={!speechRecognitionSupported || isLoading}
            className={`p-3 rounded-full transition-colors flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed ${
              isListening
                ? 'bg-red-500 text-white animate-pulse'
                : 'bg-slate-200 dark:bg-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-500'
            }`}
            aria-label={isListening ? 'Stop listening' : 'Start listening'}
          >
            <Mic size={20} />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type or click the mic to talk..."
            className="flex-1 w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-full focus:outline-none focus:ring-2 focus:ring-teal-500 dark:bg-slate-700"
            disabled={isLoading}
          />
          <Button onClick={handleSend} isLoading={isLoading} className="rounded-full w-12 h-12 p-0">
            {!isLoading && <Send size={20} />}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;