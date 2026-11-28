import React from 'react';
import { Link } from 'react-router-dom';
import '../css/footer.css';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Marca */}
        <div className="footer-col footer-brand">
          <h3 className="footer-logo">MindU</h3>
          <p className="footer-tagline">
            Cuidando da saúde mental de quem faz sua empresa acontecer.
          </p>

          <div className="footer-social">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="footer-social-link"
            >
              <span className="material-symbols-outlined">photo_camera</span>
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="footer-social-link"
            >
              <span className="material-symbols-outlined">work</span>
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="footer-social-link"
            >
              <span className="material-symbols-outlined">play_circle</span>
            </a>
            <a
              href="https://web.whatsapp.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="footer-social-link"
            >
              <span className="material-symbols-outlined">chat</span>
            </a>
          </div>
        </div>

        {/* Navegação */}
        <div className="footer-col">
          <h4>Navegação</h4>
          <ul>
            <li><Link to="/#inicio">Início</Link></li>
            <li><Link to="/#sobre">Quem Somos</Link></li>
            <li><Link to="/#como-funciona">Como Funciona</Link></li>
            <li><Link to="/#porque-mindu">Benefícios</Link></li>
            <li><Link to="/#depoimentos">Depoimentos</Link></li>
            <li><Link to="/#planos">Planos</Link></li>
          </ul>
        </div>

        {/* Serviços */}
        <div className="footer-col">
          <h4>Serviços</h4>
          <ul>
            <li><Link to="/#planos">Terapia Online</Link></li>
            <li><Link to="/#planos">Terapia Presencial</Link></li>
            <li><Link to="/#planos">Workshops Corporativos</Link></li>
            <li><Link to="/#planos">Consultoria para RH</Link></li>
            <li><Link to="/contato">Atendimento Emergencial</Link></li>
          </ul>
        </div>

        {/* Contato */}
        <div className="footer-col">
          <h4>Contato</h4>
          <ul className="footer-contact">
            <li>
              <span className="material-symbols-outlined">mail</span>
              <a href="mailto:contato@mindu.com.br">contato@mindu.com.br</a>
            </li>
            <li>
              <span className="material-symbols-outlined">call</span>
              <a href="https://web.whatsapp.com/">(11) 4000-0000</a>
            </li>
            <li>
              <span className="material-symbols-outlined">chat</span>
              <a href="https://web.whatsapp.com/" target="_blank" rel="noopener noreferrer">
                (11) 91234-5678
              </a>
            </li>
            <li>
              <span className="material-symbols-outlined">location_on</span>
              São Caetano do Sul, SP — Brasil
            </li>
          </ul>
        </div>
      </div>

      {/* Barra inferior */}
      <div className="footer-bottom">
        <p>© {currentYear} MindU. Todos os direitos reservados.</p>
        <div className="footer-bottom-links">
          <a href="#privacidade">Política de Privacidade</a>
          <span>•</span>
          <a href="#termos">Termos de Uso</a>
          <span>•</span>
          <a href="https://cvv.org.br" target="_blank" rel="noopener noreferrer">
            Ajuda — CVV 188
          </a>
        </div>
      </div>
    </footer>
  );
}