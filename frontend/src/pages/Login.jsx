import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
      navigate('/chat');
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center px-4">
      <form onSubmit={onSubmit} className="w-full max-w-md space-y-4 rounded-2xl border border-clarix-border bg-[#121212] p-6">
        <h1 className="text-xl font-bold">Login</h1>
        <input className="w-full rounded-lg bg-black p-3" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
        <input className="w-full rounded-lg bg-black p-3" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" required />
        <button className="w-full rounded-lg bg-clarix-accent p-3">Login</button>
        <button type="button" onClick={loginWithGoogle} className="w-full rounded-lg border border-clarix-border p-3">Continue with Google</button>
        <p className="text-sm text-gray-400">No account? <Link to="/signup" className="text-clarix-accent">Sign up</Link></p>
      </form>
    </div>
  );
}
