import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';

const plans = [
  { id: 'pro', name: 'Pro', monthlyInr: 49900, monthlyUsd: 900 },
  { id: 'elite', name: 'Elite', monthlyInr: 99900, monthlyUsd: 1900 }
];

export default function Pricing() {
  const navigate = useNavigate();

  const checkout = async (plan, region = 'in') => {
    try {
      const { data } = await api.post('/api/subscription/create', { plan: plan.id, region });
      if (region === 'in') {
        const razorpay = new window.Razorpay({
          key: import.meta.env.VITE_RAZORPAY_KEY_ID,
          amount: data.order.amount,
          currency: data.order.currency,
          order_id: data.order.id,
          name: 'Clarix AI',
          handler: async (response) => {
            await api.post('/api/subscription/verify', { ...response, plan: plan.id, provider: 'razorpay' });
            toast.success('Plan upgraded successfully');
            navigate('/account');
          }
        });
        razorpay.open();
      } else {
        window.location.href = data.checkoutUrl;
      }
    } catch (error) {
      toast.error(error.response?.data?.error || error.message);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-8 text-center text-3xl font-bold">Choose your plan</h1>
      <div className="grid gap-4 md:grid-cols-2">
        {plans.map((plan) => (
          <div key={plan.id} className="rounded-2xl border border-clarix-border bg-[#121212] p-6">
            <h2 className="text-2xl font-semibold">{plan.name}</h2>
            <p className="mt-2 text-gray-400">Billed monthly. Includes all chat capabilities.</p>
            <div className="mt-5 space-y-2">
              <button className="w-full rounded-lg bg-clarix-accent p-3" onClick={() => checkout(plan, 'in')}>Pay ₹{plan.monthlyInr / 100} with Razorpay</button>
              <button className="w-full rounded-lg border border-clarix-border p-3" onClick={() => checkout(plan, 'intl')}>Pay ${plan.monthlyUsd / 100} with Stripe</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
