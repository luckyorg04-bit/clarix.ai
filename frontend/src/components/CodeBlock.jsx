import { useMemo } from 'react';
import { Copy } from 'lucide-react';
import toast from 'react-hot-toast';
import hljs from 'highlight.js';
import 'highlight.js/styles/github-dark.css';

export default function CodeBlock({ inline, className, children, ...props }) {
  const code = String(children).replace(/\n$/, '');
  const language = className?.replace('language-', '') || 'plaintext';

  const html = useMemo(() => {
    try {
      return hljs.highlight(code, { language }).value;
    } catch {
      return hljs.highlightAuto(code).value;
    }
  }, [code, language]);

  if (inline) return <code className="rounded bg-gray-800 px-1">{children}</code>;

  return (
    <div className="my-3 overflow-hidden rounded-lg border border-clarix-border bg-black">
      <div className="flex items-center justify-between border-b border-clarix-border px-3 py-2 text-xs text-gray-400">
        <span>{language}</span>
        <button
          className="inline-flex items-center gap-1 hover:text-white"
          onClick={() => {
            navigator.clipboard.writeText(code);
            toast.success('Code copied');
          }}
        >
          <Copy size={14} /> Copy Code
        </button>
      </div>
      <pre className="overflow-x-auto p-3"><code dangerouslySetInnerHTML={{ __html: html }} {...props} /></pre>
    </div>
  );
}
