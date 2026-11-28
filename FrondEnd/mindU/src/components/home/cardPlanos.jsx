import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import '../../css/cardPlanos.css';

// Dicionário de marketing — descrição, features extras e identidade visual.
// preço e vagas vêm do backend (/v1/planos).
const DADOS_MARKETING = {
  'Plano Start': {
    tagline: 'Pra começar com pé direito',
    description: 'Ideal para pequenas empresas que querem iniciar o cuidado com a saúde mental do time.',
    features: [
      'Sessões de terapia online quinzenais',
      'Relatórios analíticos de bem-estar para o RH',
      'Workshops trimestrais de gestão de estresse',
    ],
    isPopular: false,
    buttonText: 'Assinar Start',
  },
  'Plano Essencial': {
    tagline: 'O mais escolhido',
    description: 'A escolha mais completa para promover o bem-estar contínuo e retenção de talentos.',
    features: [
      'Sessões de terapia presenciais ou online (semanais)',
      'Acesso à Mila — IA especializada',
      'Atendimento psicológico emergencial',
    ],
    isPopular: true,
    buttonText: 'Assinar Essencial',
  },
  'Plano Corporativo': {
    tagline: 'Sob medida pra você',
    description: 'Solução personalizada para médias e grandes corporações.',
    features: [
      'Workshops mensais e palestras com especialistas',
      'Atendimento dedicado 24/7',
      'Consultoria organizacional contínua',
    ],
    isPopular: false,
    buttonText: 'Solicitar proposta',
  },
};

const PLANOS_FALLBACK = [
  { id: '1', nome: 'Plano Start', vagasTotais: 30, precoMensalPorColaborador: 129 },
  { id: '2', nome: 'Plano Essencial', vagasTotais: 100, precoMensalPorColaborador: 109 },
  { id: '3', nome: 'Plano Corporativo', vagasTotais: 500, precoMensalPorColaborador: 89 },
];

function formatarPreco(valor) {
  if (valor == null || valor === 0) return 'Sob consulta';
  const numero = Number(valor);
  if (Number.isInteger(numero)) return `R$ ${numero}`;
  return `R$ ${numero.toFixed(2).replace('.', ',')}`;
}

export function SessaoPlanos() {
  const [planos, setPlanos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/v1/planos')
      .then((res) => {
        setPlanos(res && res.length > 0 ? res : PLANOS_FALLBACK);
      })
      .catch((err) => {
        console.error('Erro ao buscar planos da API:', err);
        setPlanos(PLANOS_FALLBACK);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="sectionIndex planos-section" id="planos">
      <div className="sectionHeader">
        <span className="planos-badge">Planos e preços</span>
        <h2>Escolha o plano ideal</h2>
        <p>Sem taxa de adesão. Cancele quando quiser. Todos incluem suporte dedicado.</p>
      </div>

      <div className="plans-container">
        {loading ? (
          <div className="loading" style={{ width: '100%' }}>
            <span className="material-symbols-outlined girando">progress_activity</span>
            <p>Buscando planos...</p>
          </div>
        ) : (
          planos.map((plano) => {
            const marketing = DADOS_MARKETING[plano.nome];
            if (!marketing) return null;
            const preco = plano.precoMensalPorColaborador;
            const semPreco = preco == null || preco === 0;
            const features = [
              `Até ${plano.vagasTotais ?? '—'} colaboradores`,
              ...(plano.consultasSemLimite ? ['Consultas sem limite de uso'] : []),
              ...marketing.features,
            ];

            return (
              <div
                key={plano.id}
                className={`plan-card ${marketing.isPopular ? 'popular' : ''}`}
              >
                {marketing.isPopular && (
                  <span className="plan-badge-popular">
                    <span className="material-symbols-outlined">star</span>
                    Mais popular
                  </span>
                )}

                <div className="plan-header">
                  <span className="plan-tagline">{marketing.tagline}</span>
                  <h3>{plano.nome}</h3>
                </div>

                <div className="plan-price">
                  <span className={`price ${semPreco ? 'price-consult' : ''}`}>
                    {formatarPreco(preco)}
                  </span>
                  {!semPreco && <span className="period">/colaborador · mês</span>}
                </div>

                <p className="plan-description">{marketing.description}</p>

                <ul className="plan-features">
                  {features.map((feature, idx) => (
                    <li key={idx}>
                      <span className="material-symbols-outlined check-icon">check_circle</span>
                      {feature}
                    </li>
                  ))}
                </ul>

                <Link
                  to="/cadastro"
                  className={`btn-plan ${marketing.isPopular ? 'btn-plan-primary' : ''}`}
                >
                  {marketing.buttonText}
                  <span className="material-symbols-outlined">arrow_forward</span>
                </Link>
              </div>
            );
          })
        )}
      </div>

      <p className="planos-footnote">
        <span className="material-symbols-outlined">info</span>
        Todos os planos incluem profissionais verificados (CRP/CRM) e conformidade com a LGPD.
      </p>
    </section>
  );
}