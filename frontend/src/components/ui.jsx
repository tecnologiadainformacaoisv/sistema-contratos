export function Card({ title, children, actions }) {
  return (
    <div className="bg-white rounded-[10px] border border-[#E2E8F0] p-5">
      {title && (
        <div className="flex items-center justify-between mb-4">
          <div className="text-[13px] font-semibold text-[#374151]">{title}</div>
          {actions}
        </div>
      )}
      {children}
    </div>
  );
}

export function StatCard({ label, value, sub, dotColor }) {
  return (
    <div className="bg-white rounded-[10px] border border-[#E2E8F0] px-[18px] py-4">
      <div className="text-[11px] text-[#64748b] font-medium mb-1.5">{label}</div>
      <div className="text-2xl font-bold text-[#1a2b42] leading-none">{value}</div>
      {sub && (
        <div className="text-[11px] text-[#94a3b8] mt-1 flex items-center">
          {dotColor && (
            <span className="inline-block w-2 h-2 rounded-full mr-1" style={{ background: dotColor }} />
          )}
          {sub}
        </div>
      )}
    </div>
  );
}

const BADGE_STYLES = {
  green: 'bg-[#DCFCE7] text-[#166534]',
  red: 'bg-[#FEE2E2] text-[#991B1B]',
  yellow: 'bg-[#FEF9C3] text-[#854D0E]',
  blue: 'bg-[#DBEAFE] text-[#1E40AF]',
  gray: 'bg-[#F1F5F9] text-[#475569]',
  orange: 'bg-[#FFEDD5] text-[#9A3412]',
};

export function Badge({ color = 'gray', children }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${BADGE_STYLES[color]}`}>
      {children}
    </span>
  );
}

export function Button({ variant = 'primary', children, ...props }) {
  const styles = {
    primary: 'bg-[#2196F3] text-white hover:bg-[#1976D2]',
    ghost: 'bg-transparent text-[#64748b] border border-[#CBD5E1] hover:bg-[#F1F5F9]',
    success: 'bg-[#2E7D32] text-white hover:bg-[#27632a]',
    warning: 'bg-[#F57C00] text-white hover:bg-[#d96c00]',
  };
  return (
    <button
      className={`px-3.5 py-1.5 rounded-md text-[12.5px] font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${styles[variant]}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Input({ label, ...props }) {
  return (
    <div className="mb-3.5">
      {label && <label className="text-[12px] font-semibold text-[#374151] mb-1.5 block">{label}</label>}
      <input
        className="w-full px-[11px] py-2 border border-[#CBD5E1] rounded-md text-[13px] text-[#1a2b42] outline-none focus:border-[#2196F3] focus:ring-3 focus:ring-[#2196F3]/10"
        {...props}
      />
    </div>
  );
}

export function Select({ label, children, ...props }) {
  return (
    <div className="mb-3.5">
      {label && <label className="text-[12px] font-semibold text-[#374151] mb-1.5 block">{label}</label>}
      <select
        className="w-full px-[11px] py-2 border border-[#CBD5E1] rounded-md text-[13px] text-[#1a2b42] outline-none focus:border-[#2196F3] focus:ring-3 focus:ring-[#2196F3]/10 bg-white"
        {...props}
      >
        {children}
      </select>
    </div>
  );
}

export function Textarea({ label, rows = 3, ...props }) {
  return (
    <div className="mb-3.5">
      {label && <label className="text-[12px] font-semibold text-[#374151] mb-1.5 block">{label}</label>}
      <textarea
        rows={rows}
        className="w-full px-[11px] py-2 border border-[#CBD5E1] rounded-md text-[13px] text-[#1a2b42] outline-none focus:border-[#2196F3] focus:ring-3 focus:ring-[#2196F3]/10 resize-none"
        {...props}
      />
    </div>
  );
}

export function Alert({ type = 'info', children }) {
  const styles = {
    info: 'bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE]',
    warning: 'bg-[#FFFBEB] text-[#854D0E] border-[#FDE68A]',
    success: 'bg-[#F0FDF4] text-[#166534] border-[#BBF7D0]',
    danger: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]',
  };
  const icons = { info: 'ℹ', warning: '⚠️', success: '✓', danger: '✗' };
  return (
    <div className={`flex items-start gap-2 px-3.5 py-2.5 rounded-lg text-[12.5px] border mb-3.5 ${styles[type]}`}>
      <span className="shrink-0">{icons[type]}</span>
      <div>{children}</div>
    </div>
  );
}

export function Steps({ atual, etapas }) {
  return (
    <div className="flex items-center mb-6 flex-wrap gap-1">
      {etapas.map((label, i) => {
        const num = i + 1;
        const done = atual > num;
        const active = atual === num;
        return (
          <div key={i} className="flex items-center gap-1">
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11.5px] font-medium
              ${done ? 'bg-[#DCFCE7] text-[#166534]' : active ? 'bg-[#2196F3] text-white' : 'bg-[#F1F5F9] text-[#94a3b8]'}`}>
              {done ? `✓ ${label}` : `${['①','②','③','④'][i]} ${label}`}
            </div>
            {i < etapas.length - 1 && <span className="text-[#CBD5E1] text-xs">›</span>}
          </div>
        );
      })}
    </div>
  );
}
