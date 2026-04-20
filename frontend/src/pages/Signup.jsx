import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { signup, loginWithGoogle } = useAuth();

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      await signup(email, password);
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center px-4">
      <form onSubmit={onSubmit} className="w-full max-w-md space-y-4 rounded-2xl border border-clarix-border bg-[#121212] p-6">
        <h1 className="text-xl font-bold">Create account</h1>
        <input className="w-full rounded-lg bg-black p-3" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
        <input className="w-full rounded-lg bg-black p-3" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" required minLength={6} />
        <button className="w-full rounded-lg bg-clarix-accent p-3">Sign up</button>
        <button type="button" onClick={loginWithGoogle} className="w-full rounded-lg border border-clarix-border p-3">Continue with Google</button>
        <p className="text-sm text-gray-400">Already have account? <Link to="/login" className="text-clarix-accent">Login</Link></p>
      </form>
    </div>
  );
}
