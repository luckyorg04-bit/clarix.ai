import { Link } from 'react-router-dom';

const plans = [
  { name: 'Free', price: '$0', features: ['Clarix 0.1: 20/day', 'Clarix.mo: 3/day', 'Clarix Vio: 10/day'] },
  { name: 'Pro', price: '₹499 / $9', features: ['Unlimited text', '50 images/day', 'Chat history + priority'] },
  { name: 'Elite', price: '₹999 / $19', features: ['All limits removed', 'API access', 'Early model access'] }
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-clarix-bg text-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6">
        <h1 className="text-xl font-bold">Clarix AI</h1>
        <div className="space-x-3 text-sm">
          <Link to="/login">Login</Link>
          <Link className="rounded-lg bg-clarix-accent px-4 py-2" to="/signup">Get Started</Link>
        </div>
      </nav>

      <header className="mx-auto max-w-4xl px-5 py-20 text-center">
        <h2 className="text-4xl font-bold">Meet Clarix AI — Your Intelligent AI Platform</h2>
        <p className="mt-4 text-gray-400">Three specialized models for chat, image generation, and coding.</p>
        <Link to="/signup" className="mt-8 inline-block rounded-xl bg-clarix-accent px-6 py-3 font-medium">Start Free</Link>
      </header>

      <section className="mx-auto grid max-w-6xl gap-4 px-5 md:grid-cols-3">
        {[
          ['Clarix 0.1', 'General intelligent assistant powered by Groq Llama 3.3 70B'],
          ['Clarix.mo', 'Generate high quality images from text with FLUX.1-schnell'],
          ['Clarix Vio', 'Code-first assistant for generation, debugging and explanation']
        ].map(([title, desc]) => (
          <div key={title} className="rounded-2xl border border-clarix-border bg-[#121212] p-5">
            <h3 className="font-semibold">{title}</h3>
            <p className="mt-2 text-sm text-gray-400">{desc}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <h3 className="mb-5 text-center text-2xl font-bold">Pricing</h3>
        <div className="grid gap-4 md:grid-cols-3">
          {plans.map((plan) => (
            <div key={plan.name} className="rounded-2xl border border-clarix-border bg-[#121212] p-5">
              <h4 className="text-lg font-semibold">{plan.name}</h4>
              <p className="my-2 text-2xl font-bold">{plan.price}</p>
              <ul className="space-y-2 text-sm text-gray-400">
                {plan.features.map((item) => <li key={item}>• {item}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
