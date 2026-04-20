import MessageBubble from './MessageBubble';

export default function ChatWindow({ messages, loading }) {
  return (
    <div className="flex-1 space-y-4 overflow-y-auto px-4 py-6 md:px-8">
      {messages.map((msg) => (
        <MessageBubble key={msg.id} message={msg} />
      ))}
      {loading && (
        <div className="typing-dots rounded-xl bg-[#171717] p-3 w-fit">
          <span>.</span><span>.</span><span>.</span>
        </div>
      )}
    </div>
  );
}
