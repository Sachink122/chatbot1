import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Trash2, Search } from 'lucide-react';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuAction,
  SidebarInput,
} from '@/components/ui/sidebar';
import { useChatHistory } from '@/hooks/use-chat-history';
import { formatDistanceToNow } from 'date-fns';

interface ChatHistorySidebarProps {
  isMobile: boolean;
}

export function ChatHistorySidebar({ isMobile }: ChatHistorySidebarProps) {
  const { t } = useTranslation();
  const { chats, activeChatId, startNewChat, setActiveChatId, deleteChat } = useChatHistory();
  const [searchQuery, setSearchQuery] = React.useState('');

  const filteredChats = chats.filter(chat =>
    chat.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    chat.messages.some(msg => msg.text.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleStartNewChat = () => {
    startNewChat();
  };

  const handleDeleteChat = (e: React.MouseEvent, chatId: string) => {
    e.stopPropagation();
    if (window.confirm(t('chat_history.confirm_delete'))) {
      deleteChat(chatId);
    }
  };

  return (
    <Sidebar collapsible={isMobile ? 'offcanvas' : 'icon'}>
      <SidebarHeader>
        <SidebarMenuButton
          className="w-full"
          variant="default"
          size="lg"
          onClick={handleStartNewChat}
        >
          <Plus />
          <span>{t('chat_history.new_chat')}</span>
        </SidebarMenuButton>
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <SidebarInput 
            placeholder={t('chat_history.search')}
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {filteredChats.map((chat) => (
            <SidebarMenuItem key={chat.id}>
              <SidebarMenuButton
                isActive={chat.id === activeChatId}
                onClick={() => setActiveChatId(chat.id)}
                className="h-auto py-2"
                tooltip={chat.title}
              >
                <div className="flex flex-col gap-1 items-start text-left w-full">
                  <span className="font-medium truncate">{chat.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(chat.createdAt), { addSuffix: true })}
                  </span>
                </div>
              </SidebarMenuButton>
              <SidebarMenuAction onClick={(e) => handleDeleteChat(e, chat.id)} showOnHover>
                <Trash2 />
              </SidebarMenuAction>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}
