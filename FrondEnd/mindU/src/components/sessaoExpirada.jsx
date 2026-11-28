import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../css/sessaoExpirada.css';

export function SessaoExpirada() {
  const [aberto, setAberto] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handler = () => setAberto(true);
    window.addEventListener('sessao-expirada', handler);
    return () => window.removeEventListener('sessao-expirada', handler);
  }, []);

  if (!aberto) return null;

  const handleIrParaLogin = () => {
    setAberto(false);
    navigate('/login');
  };

  return (
    <div className="modal-backdrop modal-top">
      <div className="sessao-expirada-card">
        <div className="sessao-expirada-icon">
          <span className="material-symbols-outlined">timer_off</span>
        </div>
        <h2>Sessão expirada</h2>
        <p>
          Sua sessão expirou ou você foi desconectado por segurança.
          Faça login novamente para continuar de onde parou.
        </p>
        <button
          className="btn-gradient full"
          onClick={handleIrParaLogin}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>login</span>
          Fazer login novamente
        </button>
      </div>
    </div>
  );
}