import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { runChat } from '@/lib/gemini';
import { Send, Bot, User } from 'lucide-react';
import { Message, ChatSession } from '@/hooks/use-chat-history';
import { v4 as uuidv4 } from 'uuid';

interface ChatInterfaceProps {
  chat: ChatSession | undefined;
  addMessage: (chatId: string, message: Message) => void;
}

export function ChatInterface({ chat, addMessage }: ChatInterfaceProps) {
  const { t, i18n } = useTranslation();
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chat?.messages]);

  const sendMessage = async () => {
    const messageText = inputMessage.trim();
    if (!messageText || !chat) return;

    setIsLoading(true);

    const userMessage: Message = {
      id: uuidv4(),
      text: messageText,
      role: 'user',
      timestamp: new Date(),
    };
    addMessage(chat.id, userMessage);
    
    const loadingMessageId = uuidv4();
    const loadingMessage: Message = {
      id: loadingMessageId,
      text: '',
      role: 'model',
      timestamp: new Date(),
      isLoading: true,
    };
    addMessage(chat.id, loadingMessage);

    setInputMessage('');

    const history = (chat.messages || [])
      .concat(userMessage)
      .filter(m => !m.isLoading && (m.role !== 'model' || (m.role === 'model' && m.text)))
      .map(m => ({
        role: m.role,
        parts: [{ text: m.text }],
      }));

    const botResponseText = await runChat(messageText, i18n.language, history);

    const botMessage: Message = {
      id: loadingMessageId,
      text: botResponseText,
      role: 'model',
      timestamp: new Date(),
      type: 'info',
    };
    
    addMessage(chat.id, botMessage);
    setIsLoading(false);
  };

  if (!chat) {
    return (
      <div className="flex flex-1 items-center justify-center h-full">
        <div className="text-center text-muted-foreground">
          <p>{t('chat.select_or_start')}</p>
        </div>
      </div>
    );
  }

  return (
    <Card className="shadow-medium border-0 bg-card/50 dark:bg-card/80 backdrop-blur-sm flex flex-col h-full">
      <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {chat.messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 items-end ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
          >
            {message.role === 'model' && (
              <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center flex-shrink-0">
                <Bot className="w-5 h-5 text-muted-foreground" />
              </div>
            )}
            <div
              className={`max-w-[85%] p-3 rounded-xl ${
                message.role === 'model'
                  ? message.type === 'warning'
                    ? 'bg-gradient-warning text-white'
                    : 'bg-muted text-muted-foreground'
                  : 'bg-gradient-primary text-white'
              } shadow-soft`}
            >
              {message.isLoading ? (
                <div className="flex items-center space-x-2 p-1">
                  <span className="h-2 w-2 bg-current rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="h-2 w-2 bg-current rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="h-2 w-2 bg-current rounded-full animate-bounce"></span>
                </div>
              ) : (
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.text}</p>
              )}
              {!message.isLoading && (
                <div className="mt-2 text-xs opacity-70 text-right">
                  {new Date(message.timestamp).toLocaleTimeString(i18n.language, {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
              )}
            </div>
             {message.role === 'user' && (
              <div className="w-8 h-8 bg-primary/20 text-primary rounded-full flex items-center justify-center flex-shrink-0">
                <User className="w-5 h-5" />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="border-t p-4 bg-background/50 rounded-b-lg">
        <div className="flex gap-2 items-center">
          <Input
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder={t('chat.input_placeholder')}
            className="flex-1 border-0 bg-muted/50 focus-visible:ring-1 focus-visible:ring-ring"
            onKeyPress={(e) => e.key === 'Enter' && !isLoading && sendMessage()}
            disabled={isLoading || !chat}
          />
          <Button
            onClick={sendMessage}
            disabled={!inputMessage.trim() || isLoading || !chat}
            className="bg-gradient-primary hover:opacity-90 shadow-soft"
            size="icon"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
