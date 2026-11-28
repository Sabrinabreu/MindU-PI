import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import '../css/contato.css';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

const CANAIS_CONTATO = [
  {
    icon: 'chat',
    titulo: 'WhatsApp',
    valor: '(11) 91234-5678',
  },
  {
    icon: 'mail',
    titulo: 'E-mail',
    valor: 'contato@mindu.com.br',
  },
  {
    icon: 'call',
    titulo: 'Telefone',
    valor: '(11) 4000-0000',
  },
  {
    icon: 'schedule',
    titulo: 'Horário de atendimento',
    valor: 'Seg a Sex — 9h às 18h',
  },
];

// Localização das sedes
const SEDES = [
  {
    nome: 'Matriz',
    bairro: 'São Caetano do Sul',
    endereco: 'Av. Goiás, 1200 — Centro',
    coords: [-23.6238, -46.5544],
    horario: 'Seg–Sex, 8h–20h',
    telefone: '(11) 4000-0000',
    tipo: 'matriz',
  },
  {
    nome: 'Unidade Centro SC',
    bairro: 'São Caetano do Sul',
    endereco: 'R. Manoel Coelho, 450 — Centro',
    coords: [-23.6226, -46.5516],
    horario: 'Seg–Sex, 8h–20h',
    telefone: '(11) 4000-0001',
    tipo: 'unidade',
  },
  {
    nome: 'Polo Santo André',
    bairro: 'Santo André',
    endereco: 'Av. Industrial, 780 — Jardim',
    coords: [-23.6478, -46.5293],
    horario: 'Seg–Sex, 9h–19h',
    telefone: '(11) 4000-0002',
    tipo: 'polo',
  },
  {
    nome: 'Polo São Paulo',
    bairro: 'Bela Vista, São Paulo',
    endereco: 'Av. Paulista, 1500 — Bela Vista',
    coords: [-23.5629, -46.6544],
    horario: 'Seg–Sex, 9h–19h',
    telefone: '(11) 4000-0003',
    tipo: 'polo',
  },
  {
    nome: 'Polo Campinas',
    bairro: 'Campinas',
    endereco: 'Av. Andrade Neves, 900 — Centro',
    coords: [-22.9056, -47.0608],
    horario: 'Seg–Sex, 9h–19h',
    telefone: '(19) 4000-0004',
    tipo: 'polo',
  },
  {
    nome: 'Polo Santos',
    bairro: 'Santos',
    endereco: 'Av. Ana Costa, 340 — Gonzaga',
    coords: [-23.9678, -46.3336],
    horario: 'Seg–Sex, 9h–18h',
    telefone: '(13) 4000-0005',
    tipo: 'polo',
  },
];

// Centro do mapa 
const MAP_CENTER = [-23.6289, -46.5483];

// ===== FAQ =====
const FAQ = [
  {
    pergunta: 'Como funciona a contratação da MindU?',
    resposta:
      'É simples: você escolhe um plano, preenche os dados da empresa e o RH já pode começar a gerar matrículas para o time. Nossa equipe comercial acompanha todo o onboarding.',
  },
  {
    pergunta: 'Os dados dos colaboradores ficam sigilosos?',
    resposta:
      'Sim. O RH recebe apenas dados agregados e anonimizados. Os dados clínicos (CNS, prontuário, sessões) só são acessíveis ao próprio colaborador e ao profissional que o atende, conforme a LGPD.',
  },
  {
    pergunta: 'Posso mudar de plano depois?',
    resposta:
      'Sim, o upgrade ou downgrade pode ser feito em qualquer momento. Os ajustes são refletidos no próximo ciclo de cobrança.',
  },
  {
    pergunta: 'Como o colaborador agenda a primeira consulta?',
    resposta:
      'Ele faz o cadastro com a matrícula fornecida pelo RH, aguarda aprovação e preenche os dados sensíveis. Depois é só navegar até "Profissionais", escolher um especialista e selecionar data/horário.',
  },
  {
    pergunta: 'Atendem todo o Brasil?',
    resposta:
      'As sessões online estão disponíveis em todo o território nacional. As sessões presenciais acontecem nas unidades listadas acima, e estamos em expansão contínua.',
  },
];

export function Contato() {
  const [faqAberta, setFaqAberta] = useState(null);
  return (
    <div className="contato-page">
      {/* ===== Banner ===== */}
      <section className="contato-banner">
        <div className="contato-banner-content">
          <h1>Quer falar conosco?</h1>
          <p>Adoraríamos ouvir de você.<br />
            Veja como entrar em contato.</p>
        </div>
      </section>

      {/* ===== Cards de contato ===== */}
        <section className="contato-section">
            <div className="contato-canais">
                {CANAIS_CONTATO.map((canal, i) => (
                <div key={i} className="contato-card glass-card">
                    <div className="contato-card-icon">
                    <span className="material-symbols-outlined">{canal.icon}</span>
                    </div>
                    <h3>{canal.titulo}</h3>
                    <p className="contato-card-valor">{canal.valor}</p>
                </div>
                ))}
            </div>
        </section>

      {/* ===== Mapa com as sedes ===== */}
       <section className="contato-section" id="unidades">
        <div className="sectionHeader">
          <h2>Nossas unidades</h2>
          <p>6 polos presenciais — e atendimento online em todo o Brasil.</p>
        </div>

        <div className="contato-mapa-wrapper">
          <MapContainer
            center={MAP_CENTER}
            zoom={11}
            scrollWheelZoom={false}
            className="contato-mapa"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {SEDES.map((sede, i) => (
              <Marker key={i} position={sede.coords}>
                <Popup>
                  <strong>{sede.nome}</strong>
                  <br />
                  {sede.endereco}
                  <br />
                  <span style={{ fontSize: '0.8em', color: '#666' }}>
                    {sede.horario} • {sede.telefone}
                  </span>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        <div className="contato-sedes-lista">
          {SEDES.map((sede, i) => (
            <div key={i} className="contato-sede">
              <div className="contato-sede-header">
                <span className="material-symbols-outlined">location_on</span>
                <div>
                  <h4>
                    {sede.nome}
                    {sede.tipo === 'matriz' && (
                      <span className="contato-sede-tag">Matriz</span>
                    )}
                  </h4>
                  <p className="contato-sede-bairro">{sede.bairro}</p>
                </div>
              </div>
              <p className="contato-sede-endereco">{sede.endereco}</p>
              <div className="contato-sede-info">
                <span>
                  <span className="material-symbols-outlined">schedule</span>
                  {sede.horario}
                </span>
                <span>
                  <span className="material-symbols-outlined">call</span>
                  {sede.telefone}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="contato-section">
        <div className="sectionHeader">
          <h2>Perguntas frequentes</h2>
          <p>As dúvidas que mais recebemos — respondidas rapidamente.</p>
        </div>

        <div className="contato-faq">
          {FAQ.map((item, i) => (
            <div
              key={i}
              className={`contato-faq-item ${faqAberta === i ? 'aberta' : ''}`}
            >
              <button
                type="button"
                className="contato-faq-pergunta"
                onClick={() => setFaqAberta(faqAberta === i ? null : i)}
                aria-expanded={faqAberta === i}
              >
                <span>{item.pergunta}</span>
                <span className="material-symbols-outlined">
                  {faqAberta === i ? 'remove' : 'add'}
                </span>
              </button>
              {faqAberta === i && (
                <div className="contato-faq-resposta">
                  <p>{item.resposta}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ===== CTA FINAL ===== */}
      <section className="contato-section">
        <div className="contato-cta-final">
          <h2>Pronto para transformar a saúde mental da sua empresa?</h2>
          <p>Comece hoje. Sem burocracia, sem contrato de fidelidade.</p>
          <div className="contato-cta-actions">
            <Link to="/cadastro" className="btn-cta-final-primary">
              Criar conta da empresa
              <span className="material-symbols-outlined">arrow_forward</span>
            </Link>
          </div>
        </div>
      </section>
      
    </div>
  );
}