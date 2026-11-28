import React from 'react';
import '../../css/quemSomos.css';
import SobreImage from '../../assets/imgSobre.png';

export function About() {
  return (
    <section className="about-section" id="sobre">
      <div className="about-container">
        <div className="about-image">
          <div className="about-image-blob" aria-hidden="true" />
          <div className="about-image-frame">
            <img src={SobreImage} alt="Equipe MindU — diversidade e acolhimento" />
          </div>

          {/* Decorações flutuantes (ecoam as flores da ilustração) */}
          <span className="about-deco about-deco-1" aria-hidden="true" />
          <span className="about-deco about-deco-2" aria-hidden="true" />
          <span className="about-deco about-deco-3" aria-hidden="true" />
          <span className="about-deco about-deco-4" aria-hidden="true" />

          <div className="about-image-badge">
            <span className="material-symbols-outlined">favorite</span>
            <div>
              <strong>+2.000 vidas cuidadas</strong>
              <span>em empresas parceiras</span>
            </div>
          </div>
        </div>

        <div className="about-content">
          <span className="about-tag">Quem somos</span>
          <h1>
            Cuidar de quem faz sua empresa <span className="about-highlight">acontecer</span>
          </h1>
          <p>
            A <strong>MindU</strong> é o convênio de saúde mental especializado em conectar
            empresas a um ambiente de trabalho mais saudável, produtivo e equilibrado.
          </p>
          <p>
            Para a sua empresa, oferecemos <strong>dados estratégicos de bem-estar</strong>,
            consultoria organizacional e redução de absenteísmo. Para seus colaboradores,
            acesso simplificado à <strong>terapia híbrida</strong> (presencial e online),
            além de workshops focados em inteligência emocional e manejo de estresse.
          </p>

          <ul className="about-bullets">
            <li>
              <span className="material-symbols-outlined">check_circle</span>
              Profissionais verificados (CRP/CRM)
            </li>
            <li>
              <span className="material-symbols-outlined">check_circle</span>
              Dados anonimizados para o RH
            </li>
            <li>
              <span className="material-symbols-outlined">check_circle</span>
              Atendimento 100% dentro da LGPD
            </li>
          </ul>

          <a href="#como-funciona" className="btn-about">
            Como funciona
            <span className="material-symbols-outlined">arrow_forward</span>
          </a>
        </div>
      </div>
    </section>
  );
}