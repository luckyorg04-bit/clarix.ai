import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import CodeBlock from './CodeBlock';
import ImageOutput from './ImageOutput';

export default function MessageBubble({ message }) {
  const isUser = message.role === 'user';
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-3xl rounded-2xl px-4 py-3 ${isUser ? 'bg-clarix-accent' : 'bg-[#171717]'}`}>
        {message.image_url ? (
          <ImageOutput src={message.image_url} />
        ) : (
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{ code: CodeBlock }}
            className="prose prose-invert max-w-none text-sm"
          >
            {message.content || ''}
          </ReactMarkdown>
        )}
      </div>
    </div>
  );
}
