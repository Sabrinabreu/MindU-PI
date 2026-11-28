import React from 'react';
import '../../css/homeHero.css';

export function HomeHero() {
  return (
    <section className="home-hero" id="inicio">
      <div className="home-hero-container">
        <div className="home-hero-text">
          <span className="home-hero-badge">
            <span className="material-symbols-outlined">verified</span>
            Saúde mental corporativa
          </span>

          <h1>
            Cuidar de quem faz sua empresa <span className="highlight">acontecer</span>.
          </h1>

          <p>
            Conectamos colaboradores a psicólogos e psiquiatras verificados. Terapia online,
            presencial e dados estratégicos pro RH — tudo em uma plataforma só.
          </p>

          <div className="home-hero-ctas">
            <a href="#planos" className="btn-hero-primary">
              <span className="material-symbols-outlined">arrow_forward</span>
              Conheça os planos
            </a>
            <a href="#sobre" className="btn-hero-secondary">
              Como funciona
            </a>
          </div>

          <div className="home-hero-features">
            <div className="feature-pill">
              <span className="material-symbols-outlined">verified_user</span>
              CRP/CRM verificado
            </div>
            <div className="feature-pill">
              <span className="material-symbols-outlined">lock</span>
              LGPD compliant
            </div>
            <div className="feature-pill">
              <span className="material-symbols-outlined">devices</span>
              Online ou presencial
            </div>
          </div>
        </div>

        <div className="home-hero-visual">
          <div className="hero-card-main">
            <div className="hero-card-header">
              <span className="dot dot-red" />
              <span className="dot dot-yellow" />
              <span className="dot dot-green" />
              <span className="hero-card-title">Próxima sessão</span>
            </div>

            <div className="hero-card-body">
              <div className="hero-avatar" />
              <div className="hero-info">
                <strong>Dra. Camila Ribeiro</strong>
                <span>Psicóloga • CRP 06/12345</span>
              </div>
            </div>

            <div className="hero-card-footer">
              <span className="hero-time">
                <span className="material-symbols-outlined">schedule</span>
                Hoje, 14h30
              </span>
              <span className="hero-btn">Entrar</span>
            </div>
          </div>

          <div className="hero-chip hero-chip-1">
            <span className="material-symbols-outlined">videocam</span>
            Sessão online
          </div>

          <div className="hero-chip hero-chip-2">
            <span className="material-symbols-outlined">monitoring</span>
            Bem-estar monitorado
          </div>
        </div>
      </div>
    </section>
  );
}