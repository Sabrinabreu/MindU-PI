import React from 'react';
import '../../css/cardBeneficios.css';

const BENEFITS = [
  {
    icon: 'psychology',
    title: 'Especialistas verificados',
    description:
      'Psicólogos e psiquiatras com CRP/CRM validados pela nossa equipe antes de atender.',
    color: 'roxo',
  },
  {
    icon: 'monitoring',
    title: 'Dados para o RH',
    description:
      'Relatórios anonimizados revelam o bem-estar real do time sem expor dados individuais.',
    color: 'verde',
  },
  {
    icon: 'devices',
    title: 'Híbrido e flexível',
    description:
      'Sessões online via videochamada integrada ou presencial, no melhor horário pro colaborador.',
    color: 'azul',
  },
  {
    icon: 'trending_up',
    title: 'Resultados mensuráveis',
    description:
      'Redução de absenteísmo, aumento de produtividade e retenção comprovada em empresas parceiras.',
    color: 'laranja',
  },
];

export function PorQueMindU() {
  return (
    <section className="sectionIndex section-Benef" id="porque-mindu">
      <div className="sectionHeader">
        <h2>Por que escolher a MindU?</h2>
        <p>Benefícios que transformam o ambiente de trabalho e cuidam de quem faz sua empresa acontecer.</p>
      </div>

      <div className="cardBenef-container">
        {BENEFITS.map((benefit, index) => (
          <div key={index} className="cardBenef-card">
            <div className={`cardBenef-icon icon-${benefit.color}`}>
              <span className="material-symbols-outlined">{benefit.icon}</span>
            </div>
            <h3>{benefit.title}</h3>
            <p>{benefit.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}