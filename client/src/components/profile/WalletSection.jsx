import { useState } from 'react';
import { CreditCard, Wallet } from 'lucide-react';
import { Badge, Button, Card, CardDescription, CardHeader, CardTitle, Input } from '../ui';
import { formatINR } from '../../utils/formatters';

const TOPUP_PRESETS = [100, 250, 500, 1000];

export default function WalletSection({ ledger, loading, onTopup }) {
  const [topupAmount, setTopupAmount] = useState('250');

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-[#FF5200]" />
            Swiggy Money Wallet
          </CardTitle>
          <CardDescription>Instant top-up via Razorpay Test Mode</CardDescription>
        </div>
        <Badge variant="emerald">{formatINR(ledger.walletBalance)}</Badge>
      </CardHeader>

      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {TOPUP_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setTopupAmount(String(preset))}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                Number(topupAmount) === preset
                  ? 'border-[#FF5200] bg-[#FFEDE3] text-[#C73F00]'
                  : 'border-[#F0E5DE] bg-[#FFF8F4] text-[#777777] hover:border-[#FF5200]/40'
              }`}
            >
              +{formatINR(preset)}
            </button>
          ))}
        </div>

        <div className="flex items-end gap-3">
          <div className="flex-1">
            <Input
              label="Custom Amount (₹)"
              type="number"
              min={10}
              value={topupAmount}
              onChange={(e) => setTopupAmount(e.target.value)}
            />
          </div>
          <Button
            variant="primary"
            leftIcon={CreditCard}
            loading={loading}
            onClick={() => onTopup(topupAmount)}
          >
            Add Money
          </Button>
        </div>
      </div>

      <div className="mt-6 border-t border-[#F0E5DE] pt-4">
        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#777777]">
          Recent Wallet Ledger
        </p>
        {ledger.payments?.length > 0 ? (
          <div className="space-y-2.5">
            {ledger.payments.slice(0, 5).map((p) => (
              <div
                key={p._id}
                className="flex items-center justify-between rounded-2xl border border-[#F0E5DE] bg-[#FFF8F4] px-3.5 py-2.5 text-xs"
              >
                <div>
                  <p className="font-bold text-[#252525]">{p.purpose}</p>
                  <p className="text-[11px] text-[#777777]">
                    {p.method} · {new Date(p.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant={
                      p.status === 'SUCCESS'
                        ? 'emerald'
                        : p.status === 'REFUNDED'
                        ? 'amber'
                        : 'neutral'
                    }
                  >
                    {p.status}
                  </Badge>
                  <span className="font-extrabold text-[#252525]">{formatINR(p.amount)}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-xl bg-[#FFF8F4] p-3 text-center text-xs text-[#777777]">
            No wallet transactions yet.
          </p>
        )}
      </div>
    </Card>
  );
}
