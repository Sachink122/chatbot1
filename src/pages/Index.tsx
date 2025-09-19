import { useTranslation } from 'react-i18next';
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { ThemeToggle } from '@/components/theme-toggle';
import { LanguageToggle } from '@/components/language-toggle';
import { Heart, Info, AlertTriangle } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { useChatHistory } from '@/hooks/use-chat-history';
import { ChatHistorySidebar } from '@/components/chat-history-sidebar';
import { ChatInterface } from '@/components/chat-interface';
import { useEffect } from 'react';

const Index = () => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const { activeChat, addMessage, startNewChat, chats } = useChatHistory();

  useEffect(() => {
    if (chats.length === 0) {
      const newChat = startNewChat();
      addMessage(newChat.id, {
        id: 'initial-message',
        text: t('chat.initial_message'),
        role: 'model',
        timestamp: new Date(),
        type: 'info',
      });
    }
  }, [chats.length]);

  return (
    <div className="min-h-screen bg-health-light dark:bg-background text-foreground transition-colors duration-300">
      <SidebarProvider>
        <ChatHistorySidebar isMobile={isMobile} />
        <SidebarInset>
          <div className="flex flex-col h-screen">
            <header className="bg-gradient-primary shadow-soft p-4 sticky top-0 z-20 flex-shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <SidebarTrigger className="md:hidden text-white hover:bg-white/20" />
                  <div className="bg-white/20 p-2 rounded-xl hidden sm:block">
                    <Heart className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-white">
                      {t('header.title')}
                    </h1>
                    <p className="text-white/80 text-sm hidden sm:block">
                      {t('header.subtitle')}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <LanguageToggle />
                  <ThemeToggle />
                </div>
              </div>
            </header>

            <div className="bg-gradient-warning p-3 flex-shrink-0">
              <div className="flex items-center gap-2 text-white">
                <AlertTriangle className="w-5 h-5 animate-pulse" />
                <span className="font-medium text-sm">
                  {t('alert.flu')}
                </span>
              </div>
            </div>

            <main className="flex-1 p-4 overflow-hidden">
              <ChatInterface chat={activeChat} addMessage={addMessage} />
            </main>

            <footer className="p-4 text-center flex-shrink-0">
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-2">
                <Info className="w-4 h-4" />
                <span>{t('footer.disclaimer')}</span>
              </div>
              <div className="flex items-center justify-center flex-wrap gap-x-4 gap-y-1 text-xs text-health-gray">
                <span>{t('footer.emergency_number')}</span>
                <span>{t('footer.health_helpline')}</span>
                <span>{t('footer.covid_helpline')}</span>
              </div>
            </footer>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
};

export default Index;
