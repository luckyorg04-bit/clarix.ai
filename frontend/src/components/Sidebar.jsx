import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ conversations = [], onSelect, onNew }) {
  const { user, logout } = useAuth();
  return (
    <aside className="flex h-full w-full flex-col border-r border-clarix-border bg-[#0f0f0f] p-3 md:w-72">
      <button className="mb-3 rounded-lg bg-clarix-accent px-3 py-2 text-sm" onClick={onNew}>+ New Chat</button>
      <div className="flex-1 space-y-2 overflow-y-auto">
        {conversations.map((conv) => (
          <button key={conv.id} onClick={() => onSelect(conv)} className="w-full truncate rounded-lg bg-[#171717] px-3 py-2 text-left text-sm">
            {conv.title}
          </button>
        ))}
      </div>
      <div className="mt-3 space-y-2 border-t border-clarix-border pt-3 text-xs text-gray-400">
        <p className="truncate">{user?.email}</p>
        <div className="flex gap-2">
          <Link className="rounded bg-[#171717] px-2 py-1" to="/account">Account</Link>
          <button className="rounded bg-[#171717] px-2 py-1" onClick={logout}>Logout</button>
        </div>
      </div>
    </aside>
  );
}
