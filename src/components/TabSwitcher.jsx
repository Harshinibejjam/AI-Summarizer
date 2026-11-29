import { PdfIcon, TextIcon, YouTubeIcon } from './Icons.jsx';
import { TABS } from '../utils/constants.js';

const ICONS = { youtube: YouTubeIcon, text: TextIcon, pdf: PdfIcon };

/** Three-way segmented control for choosing the input source. */
export default function TabSwitcher({ active, onChange, disabled }) {
  return (
    <div role="tablist" aria-label="Summarization source" className="grid grid-cols-3 gap-1.5 rounded-2xl bg-indigo-50/80 p-1.5">
      {TABS.map((tab) => {
        const Icon = ICONS[tab.id];
        const isActive = tab.id === active;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            disabled={disabled}
            onClick={() => onChange(tab.id)}
            className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition-all disabled:cursor-not-allowed ${
              isActive
                ? 'bg-white text-indigo-700 shadow-md shadow-indigo-500/10'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Icon size={18} />
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
