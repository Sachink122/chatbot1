import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';

export interface Message {
  id: string;
  text: string;
  role: 'user' | 'model';
  timestamp: Date;
  type?: 'info' | 'warning' | 'success';
  isLoading?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: Date;
  messages: Message[];
}

const STORAGE_KEY = 'chat-history';

export function useChatHistory() {
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const storedChats = localStorage.getItem(STORAGE_KEY);
      if (storedChats) {
        const parsedChats: ChatSession[] = JSON.parse(storedChats).map((chat: any) => ({
          ...chat,
          createdAt: new Date(chat.createdAt),
          messages: chat.messages.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp),
          })),
        }));
        setChats(parsedChats);
        if (parsedChats.length > 0 && !activeChatId) {
          setActiveChatId(parsedChats[0].id);
        }
      }
    } catch (error) {
      console.error("Failed to load chats from localStorage", error);
    }
  }, []);

  useEffect(() => {
    try {
      if (chats.length > 0) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (error) {
      console.error("Failed to save chats to localStorage", error);
    }
  }, [chats]);

  const startNewChat = useCallback(() => {
    const newChat: ChatSession = {
      id: uuidv4(),
      title: 'New Chat',
      createdAt: new Date(),
      messages: [],
    };
    setChats(prev => [newChat, ...prev]);
    setActiveChatId(newChat.id);
    return newChat;
  }, []);

  const addMessage = useCallback((chatId: string, message: Message) => {
    setChats(prev =>
      prev.map(chat => {
        if (chat.id === chatId) {
          const existingMessageIndex = chat.messages.findIndex(m => m.id === message.id);
          let newMessages;
          if (existingMessageIndex !== -1) {
            newMessages = [...chat.messages];
            newMessages[existingMessageIndex] = message;
          } else {
            newMessages = [...chat.messages, message];
          }

          let newTitle = chat.title;
          if (chat.title === 'New Chat' && message.role === 'user' && message.text) {
             newTitle = message.text.length > 30 ? `${message.text.substring(0, 27)}...` : message.text;
          }
          
          return { ...chat, title: newTitle, messages: newMessages };
        }
        return chat;
      })
    );
  }, []);

  const deleteChat = useCallback((chatId: string) => {
    setChats(prev => {
      const newChats = prev.filter(chat => chat.id !== chatId);
      if (activeChatId === chatId) {
        setActiveChatId(newChats.length > 0 ? newChats[0].id : null);
      }
      return newChats;
    });
  }, [activeChatId]);

  const activeChat = chats.find(chat => chat.id === activeChatId);

  return {
    chats,
    activeChatId,
    activeChat,
    startNewChat,
    setActiveChatId,
    addMessage,
    deleteChat,
  };
}
