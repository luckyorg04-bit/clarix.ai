import { createContext, useContext, useMemo, useState } from 'react';

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const [selectedModel, setSelectedModel] = useState('clarix01');
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);

  const value = useMemo(() => ({
    selectedModel,
    setSelectedModel,
    conversations,
    setConversations,
    activeConversation,
    setActiveConversation
  }), [selectedModel, conversations, activeConversation]);

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export const useChatContext = () => useContext(ChatContext);
