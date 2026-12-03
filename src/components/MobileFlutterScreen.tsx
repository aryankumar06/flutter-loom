import { useState } from 'react';
import { ArrowUpRight, Check, LayoutGrid, User, CreditCard } from 'lucide-react';

type MobileTab = 'dashboard' | 'profile' | 'checkout';

const BAR_HEIGHTS = [38, 62, 46, 84, 68, 92, 74];
const STUDY_TILES = ['#d8d5ca', '#c2cbd0', '#9cafa9', '#d5b38e'];

export function MobileFlutterScreen() {
  const [tab, setTab] = useState<MobileTab>('dashboard');
  const [copied, setCopied] = useState(false);

  const handleQuickAction = () => {
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#f8f9fb] px-3.5 pb-3 pt-9 text-[#0d1726]">
      <div className="space-y-3">
        {/* Compact mobile top bar */}
        <div className="flex items-center justify-between">
          <div>
            <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-[#6a7889]">
              Material 3
            </p>
            <p className="text-[13px] font-semibold tracking-tight text-[#0d1726]">
              Flutter Loom
            </p>
          </div>
          <span className="rounded-full bg-[#083da9]/10 px-2 py-0.5 font-mono text-[8.5px] font-medium text-[#083da9]">
            v3.24
          </span>
        </div>

        {/* Segmented screen switcher */}
        <div
          className="grid grid-cols-3 gap-1 rounded-lg bg-[#e9edf3] p-0.5"
          role="tablist"
          aria-label="Mobile screen preview"
        >
          {(['dashboard', 'profile', 'checkout'] as const).map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={tab === item}
              onClick={() => setTab(item)}
              className={`rounded-md py-1 text-[9px] font-medium capitalize transition-colors ${
                tab === item
                  ? 'bg-white text-[#0d1726] shadow-sm'
                  : 'text-[#637080] hover:text-[#0d1726]'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* Active Flutter UI screen */}
        {tab === 'dashboard' && (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-[#e3e7ee] bg-white p-2.5">
                <p className="text-[8.5px] text-[#73808e]">Widgets</p>
                <p className="mt-1 text-[16px] font-semibold tracking-tight text-[#0d1726]">36</p>
              </div>
              <div className="rounded-xl border border-[#e3e7ee] bg-white p-2.5">
                <p className="text-[8.5px] text-[#73808e]">Budget</p>
                <p className="mt-1 text-[16px] font-semibold tracking-tight text-[#083da9]">
                  60 fps
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#e3e7ee] bg-white p-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[9.5px] font-medium text-[#0d1726]">Weekly builds</span>
                <span className="font-mono text-[8px] text-[#637080]">Mon–Sun</span>
              </div>
              <div className="mt-2.5 flex h-20 items-end justify-between gap-1.5 border-b border-[#edf0f5] pb-1">
                {BAR_HEIGHTS.map((pct, i) => (
                  <div
                    key={i}
                    className={`w-full rounded-t-sm transition-colors ${
                      i === 5 ? 'bg-[#083da9]' : 'bg-[#d5dfee]'
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'profile' && (
          <div className="space-y-2.5 rounded-xl border border-[#e3e7ee] bg-[#f5f3ee] p-3">
            <div className="flex items-center gap-2.5">
              <div className="grid h-9 w-9 place-items-center rounded-full bg-[#243b4c] text-[11px] font-medium text-white">
                AK
              </div>
              <div>
                <p className="text-[11px] font-semibold text-[#192c41]">Aryan Kumar</p>
                <p className="text-[8.5px] text-[#6b7672]">Flutter UI Architect</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1.5 pt-1">
              {STUDY_TILES.map((tone, i) => (
                <div
                  key={i}
                  className="h-12 rounded-lg"
                  style={{ backgroundColor: tone }}
                />
              ))}
            </div>
          </div>
        )}

        {tab === 'checkout' && (
          <div className="space-y-2.5 rounded-xl border border-[#e3e7ee] bg-[#ebe9e2] p-3">
            <div className="flex items-center justify-between border-b border-[#d4d5ce] pb-2">
              <div>
                <p className="text-[8.5px] text-[#6e7a7e]">Annual plan</p>
                <p className="text-[11px] font-semibold text-[#1b2b3e]">Flutter Loom</p>
              </div>
              <p className="text-[13px] font-semibold text-[#0c2946]">$48</p>
            </div>
            <div className="space-y-1.5">
              <div className="rounded-md border border-[#cfd1cb] bg-white/70 px-2 py-1.5 font-mono text-[8.5px] text-[#263e51]">
                aryan@flutterloom.dev
              </div>
              <div className="rounded-md border border-[#cfd1cb] bg-white/70 px-2 py-1.5 font-mono text-[8.5px] text-[#263e51]">
                4242 •••• •••• 4242
              </div>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handleQuickAction}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#083da9] py-2 text-[10px] font-medium text-white transition-colors hover:bg-[#02006f]"
        >
          {copied ? (
            <>
              <Check size={11} strokeWidth={2} />
              <span>Copied Dart snippet</span>
            </>
          ) : (
            <>
              <span>Copy Dart snippet</span>
              <ArrowUpRight size={11} strokeWidth={1.8} />
            </>
          )}
        </button>
      </div>

      {/* Material 3 bottom NavigationBar */}
      <div className="flex items-center justify-around border-t border-[#e5e9f0] pt-2 text-[#637080]">
        <button
          type="button"
          aria-label="Dashboard tab"
          onClick={() => setTab('dashboard')}
          className={tab === 'dashboard' ? 'text-[#083da9]' : ''}
        >
          <LayoutGrid size={13} strokeWidth={1.8} />
        </button>
        <button
          type="button"
          aria-label="Profile tab"
          onClick={() => setTab('profile')}
          className={tab === 'profile' ? 'text-[#083da9]' : ''}
        >
          <User size={13} strokeWidth={1.8} />
        </button>
        <button
          type="button"
          aria-label="Checkout tab"
          onClick={() => setTab('checkout')}
          className={tab === 'checkout' ? 'text-[#083da9]' : ''}
        >
          <CreditCard size={13} strokeWidth={1.8} />
        </button>
      </div>
    </div>
  );
}
