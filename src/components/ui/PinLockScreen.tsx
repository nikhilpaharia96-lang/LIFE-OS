import React, { useState } from 'react';
import { Lock, Delete, ShieldCheck } from 'lucide-react';
import { hashPin } from '../../utils/format';

interface PinLockScreenProps {
  name: string;
  pinHash: string;
  pinSalt: string;
  onUnlock: () => void;
}

export function PinLockScreen({ name, pinHash, pinSalt, onUnlock }: PinLockScreenProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [checking, setChecking] = useState(false);

  const verify = async (candidate: string) => {
    setChecking(true);
    const computed = await hashPin(candidate, pinSalt);
    if (computed === pinHash) {
      setError(false);
      onUnlock();
    } else {
      setError(true);
      if ('vibrate' in navigator) navigator.vibrate?.(120);
      setTimeout(() => {
        setPin('');
        setError(false);
      }, 480);
    }
    setChecking(false);
  };

  const pushDigit = (d: string) => {
    if (checking || pin.length >= 6) return;
    const next = pin + d;
    setPin(next);
    if (next.length === 4 || next.length === 6) {
      verify(next);
    }
  };

  const backspace = () => {
    if (checking) return;
    setPin((p) => p.slice(0, -1));
    setError(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length >= 4) verify(pin);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-[#060B18] via-[#14213D] to-[#0D2E75] text-white p-6">
      <div className="w-full max-w-xs flex flex-col items-center animate-slide-up">
        <div className="w-16 h-16 rounded-3xl bg-white/10 border border-white/20 flex items-center justify-center mb-5 shadow-2xl">
          <Lock className="w-7 h-7 text-[#5B7CFA]" />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-center">{name}</h1>
        <p className="text-xs tracking-[0.2em] text-blue-200/70 mt-1">Life OS • Private Vault</p>

        <div className={`flex items-center gap-3 mt-8 mb-3 ${error ? 'animate-shake' : ''}`}>
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`w-3.5 h-3.5 rounded-full border transition-all duration-150 ${
                pin.length > idx
                  ? error
                    ? 'bg-rose-400 border-rose-400 scale-110'
                    : 'bg-[#5B7CFA] border-[#5B7CFA] scale-110 shadow-[0_0_12px_#5B7CFA]'
                  : 'border-white/35 bg-transparent'
              }`}
            />
          ))}
          {pin.length > 4 &&
            [4, 5].slice(0, pin.length - 4).map((idx) => (
              <div
                key={idx}
                className="w-3.5 h-3.5 rounded-full bg-[#5B7CFA] border border-[#5B7CFA] scale-110 shadow-[0_0_12px_#5B7CFA]"
              />
            ))}
        </div>

        <p className={`text-xs h-5 ${error ? 'text-rose-300 font-medium' : 'text-blue-200/70'}`}>
          {error ? 'Incorrect PIN. Try again.' : 'Enter your private PIN to unlock'}
        </p>

        <form onSubmit={handleSubmit} className="grid grid-cols-3 gap-3.5 mt-6 w-full">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => pushDigit(d)}
              className="h-16 rounded-2xl bg-white/8 hover:bg-white/15 active:scale-95 border border-white/10 text-2xl font-semibold transition-all cursor-pointer tabular-nums"
            >
              {d}
            </button>
          ))}
          <button
            type="button"
            onClick={() => pin.length >= 4 && verify(pin)}
            className="h-16 rounded-2xl bg-[#2348D6]/25 hover:bg-[#2348D6]/40 active:scale-95 border border-[#5B7CFA]/30 flex items-center justify-center transition-all cursor-pointer"
            title="Unlock"
          >
            <ShieldCheck className="w-6 h-6 text-[#5B7CFA]" />
          </button>
          <button
            type="button"
            onClick={() => pushDigit('0')}
            className="h-16 rounded-2xl bg-white/8 hover:bg-white/15 active:scale-95 border border-white/10 text-2xl font-semibold transition-all cursor-pointer tabular-nums"
          >
            0
          </button>
          <button
            type="button"
            onClick={backspace}
            className="h-16 rounded-2xl bg-white/5 hover:bg-white/12 active:scale-95 border border-white/10 flex items-center justify-center transition-all cursor-pointer"
            aria-label="Backspace"
          >
            <Delete className="w-6 h-6 text-blue-100" />
          </button>
        </form>

        <p className="text-[11px] text-blue-200/50 mt-8 text-center">
          100% offline • Encrypted locally on this device
        </p>
      </div>
    </div>
  );
}
