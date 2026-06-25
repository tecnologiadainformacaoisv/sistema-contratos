import { NavLink } from 'react-router-dom';

const navSections = [
  {
    title: 'Principal',
    items: [{ to: '/', label: 'Dashboard', icon: '⊞' }],
  },
  {
    title: 'Contratos',
    items: [
      { to: '/cadastro', label: 'Novo prestador', icon: '＋' },
      { to: '/analise', label: 'Análise documental', icon: '🔍' },
      { to: '/geracao', label: 'Geração e aprovação', icon: '📄' },
      { to: '/assinatura', label: 'Assinatura e arquivo', icon: '✍' },
    ],
  },
  {
    title: 'Gestão',
    items: [
      { to: '/vigencia', label: 'Vigência e alertas', icon: '🔔' },
      { to: '/relatorios', label: 'Relatórios', icon: '📊' },
    ],
  },
];

export default function Sidebar() {
  return (
    <div className="w-[220px] bg-[#0A2647] flex flex-col shrink-0 h-screen">
      <div className="px-[18px] pt-5 pb-4 border-b border-white/10">
        <div className="text-[13px] font-bold text-white tracking-wide leading-tight">
          Sistema de Contratos
        </div>
        <div className="text-[10px] text-white/45 mt-0.5 tracking-wider">
          GESTÃO ADMINISTRATIVA · ISV
        </div>
      </div>
      <nav className="flex-1 py-3 overflow-y-auto">
        {navSections.map((section) => (
          <div key={section.title}>
            <div className="text-[9px] font-bold text-white/30 tracking-widest px-[18px] pt-2.5 pb-1 uppercase">
              {section.title}
            </div>
            {section.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-[18px] py-2.5 text-[12.5px] border-l-[3px] transition-colors ${
                    isActive
                      ? 'bg-white/10 text-white border-l-[#2196F3]'
                      : 'text-white/60 border-l-transparent hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                <span className="text-[15px] w-[18px] text-center shrink-0">{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <div className="px-[18px] py-3.5 border-t border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-[#2196F3] flex items-center justify-center text-[11px] font-bold text-white shrink-0">
            H
          </div>
          <div>
            <div className="text-[11px] text-white/70 font-medium">Henrique</div>
            <div className="text-[10px] text-white/35">TI — ISV</div>
          </div>
        </div>
        <div className="text-[9px] text-white/20 mt-2 tracking-wider">v0.2.0</div>
      </div>
    </div>
  );
}
