import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import api from '../lib/api';

export default function Account() {
  const [summary, setSummary] = useState({ plan: 'free', usage: {}, apiKey: null, email: '' });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const { data } = await api.get('/api/account/me');
      setSummary(data);
    } catch (error) {
      toast.error(error.response?.data?.error || error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const generateApiKey = async () => {
    try {
      const { data } = await api.post('/api/account/api-key');
      setSummary((prev) => ({ ...prev, apiKey: data.apiKey }));
      toast.success('API key generated');
    } catch (error) {
      toast.error(error.response?.data?.error || error.message);
    }
  };

  if (loading) return <div className="grid min-h-screen place-items-center">Loading account...</div>;

  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-8">
      <h1 className="text-3xl font-bold">Account</h1>
      <div className="rounded-2xl border border-clarix-border bg-[#121212] p-5">
        <p className="text-sm text-gray-400">Email</p>
        <p>{summary.email}</p>
        <p className="mt-4 text-sm text-gray-400">Current plan</p>
        <p className="mt-1 text-xl font-semibold uppercase">{summary.plan}</p>
        <p className="mt-4 text-sm text-gray-400">Today's usage</p>
        <pre className="mt-2 rounded bg-black p-3 text-xs">{JSON.stringify(summary.usage, null, 2)}</pre>

        <div className="mt-5 flex gap-3">
          <Link to="/pricing" className="rounded-lg bg-clarix-accent px-4 py-2">Upgrade</Link>
        </div>
      </div>
      {summary.plan === 'elite' && (
        <div className="rounded-2xl border border-clarix-border bg-[#121212] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-400">API Key</p>
            <button onClick={generateApiKey} className="rounded-lg border border-clarix-border px-3 py-2 text-sm">Regenerate</button>
          </div>
          <code className="mt-2 block overflow-x-auto rounded bg-black p-2">{summary.apiKey || 'No API key generated yet'}</code>
        </div>
      )}
    </div>
  );
}
