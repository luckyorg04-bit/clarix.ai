import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';
import ModelSwitcher from '../components/ModelSwitcher';
import UsageBar from '../components/UsageBar';
import api, { streamChat } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useChatContext } from '../context/ChatContext';

const MODEL_ENDPOINT = {
  clarix01: '/api/chat/clarix01',
  vio: '/api/chat/vio',
  mo: '/api/image/mo'
};

const LIMITS = {
  free: { clarix01: 20, vio: 10, mo: 3 },
  pro: { clarix01: 0, vio: 0, mo: 50 },
  elite: { clarix01: 0, vio: 0, mo: 0 }
};

export default function Chat() {
  const { user } = useAuth();
  const { selectedModel, setSelectedModel, conversations, setConversations, activeConversation, setActiveConversation } = useChatContext();
  const [messages, setMessages] = useState([]);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [usage, setUsage] = useState({ plan: 'free', usage: {} });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const currentLimit = useMemo(() => LIMITS[usage.plan]?.[selectedModel] || 0, [usage.plan, selectedModel]);
  const currentUsed = usage.usage?.[selectedModel] || 0;

  useEffect(() => {
    if (!user?.id) return;
    loadConversations();
    loadUsage();
  }, [user?.id]);

  const loadConversations = async () => {
    const { data } = await api.get(`/api/conversations/${user.id}`);
    setConversations(data.conversations || []);
  };

  const loadUsage = async () => {
    const { data } = await api.get(`/api/usage/${user.id}`);
    setUsage(data);
  };

  const onConversationSelect = async (conv) => {
    setActiveConversation(conv);
    const { data } = await api.get(`/api/conversations/${user.id}/${conv.id}/messages`);
    setMessages(data.messages || []);
    setSelectedModel(conv.model);
  };

  const startNew = () => {
    setActiveConversation(null);
    setMessages([]);
  };

  const sendMessage = async () => {
    if (!prompt.trim()) return;
    const userMessage = { id: crypto.randomUUID(), role: 'user', content: prompt };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    const latestPrompt = prompt;
    setPrompt('');
    setLoading(true);

    try {
      let finalAssistant;
      if (selectedModel === 'mo') {
        const { data } = await api.post(MODEL_ENDPOINT[selectedModel], { prompt: latestPrompt });
        finalAssistant = { id: crypto.randomUUID(), role: 'assistant', image_url: data.imageUrl };
        setMessages((prev) => [...prev, finalAssistant]);
      } else {
        const assistantId = crypto.randomUUID();
        finalAssistant = { id: assistantId, role: 'assistant', content: '' };
        setMessages((prev) => [...prev, finalAssistant]);
        await streamChat({
          endpoint: MODEL_ENDPOINT[selectedModel],
          payload: { messages: nextMessages },
          onChunk: (chunk) => {
            setMessages((prev) => prev.map((m) => {
              if (m.id !== assistantId) return m;
              finalAssistant = { ...m, content: `${m.content}${chunk}` };
              return finalAssistant;
            }));
          }
        });
      }

      await api.post('/api/usage/increment', { model: selectedModel });
      await loadUsage();

      if (usage.plan !== 'free') {
        const title = latestPrompt.slice(0, 50);
        await api.post('/api/conversations', {
          model: selectedModel,
          title,
          messages: [...nextMessages, finalAssistant]
        });
        await loadConversations();
      }
    } catch (error) {
      toast.error(error.response?.data?.error || error.message || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-clarix-bg">
      <div className={`${sidebarOpen ? 'block' : 'hidden'} fixed inset-0 z-20 md:static md:block`}>
        <div className="h-full w-72 bg-black/40 backdrop-blur-sm md:hidden" onClick={() => setSidebarOpen(false)} />
        <div className="absolute left-0 top-0 h-full w-72 md:relative">
          <Sidebar conversations={conversations} onSelect={onConversationSelect} onNew={startNew} />
        </div>
      </div>

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-clarix-border p-3 md:px-5">
          <button onClick={() => setSidebarOpen((s) => !s)} className="rounded bg-[#151515] px-3 py-2 text-sm md:hidden">Menu</button>
          <ModelSwitcher value={selectedModel} onChange={setSelectedModel} />
          <div className="w-52">
            <UsageBar label="Today's usage" used={currentUsed} limit={currentLimit} />
          </div>
        </header>

        <ChatWindow messages={messages} loading={loading} activeConversation={activeConversation} />

        <footer className="border-t border-clarix-border p-4">
          <div className="mx-auto flex max-w-4xl gap-2">
            <input
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder={selectedModel === 'mo' ? 'Describe the image you want...' : 'Message Clarix AI...'}
              className="flex-1 rounded-xl bg-[#171717] px-4 py-3 outline-none"
            />
            <button disabled={loading} onClick={sendMessage} className="rounded-xl bg-clarix-accent px-5 py-3 disabled:opacity-50">Send</button>
          </div>
        </footer>
      </main>
    </div>
  );
}
