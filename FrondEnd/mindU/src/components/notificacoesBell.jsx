import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotificacoes } from '../hooks/useNotificacoes';
import '../css/notificacoesBell.css';

export function NotificacoesBell() {
  const [aberto, setAberto] = useState(false);
  const { notificacoes } = useNotificacoes();
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setAberto(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => {
    if (!aberto) return;
    const onKey = (e) => { if (e.key === 'Escape') setAberto(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [aberto]);

  const count = notificacoes.length;

  const handleAbrir = (n) => {
    setAberto(false);
    navigate(n.link);
  };

  return (
    <div className="notif-bell-wrapper" ref={ref}>
      <button
        type="button"
        className={`notif-bell-btn ${aberto ? 'active' : ''}`}
        onClick={() => setAberto((v) => !v)}
        aria-label={`${count} notificaç${count === 1 ? 'ão' : 'ões'}`}
        aria-expanded={aberto}
      >
        <span className="material-symbols-outlined">notifications</span>
        {count > 0 && (
          <span className="notif-bell-badge">{count > 9 ? '9+' : count}</span>
        )}
      </button>

      {aberto && (
        <div className="notif-bell-dropdown">
          <div className="notif-bell-header">
            <strong>Notificações</strong>
            {count > 0 && <span className="notif-bell-header-count">{count}</span>}
          </div>

          {count === 0 ? (
            <div className="notif-bell-vazio">
              <span className="material-symbols-outlined">check_circle</span>
              <p>Tudo em dia por aqui.</p>
            </div>
          ) : (
            <div className="notif-bell-lista">
              {notificacoes.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  className={`notif-bell-item notif-${n.tipo}`}
                  onClick={() => handleAbrir(n)}
                >
                  <span className="material-symbols-outlined notif-bell-item-icon">
                    {n.icone}
                  </span>
                  <div className="notif-bell-item-info">
                    <strong>{n.titulo}</strong>
                    <span>{n.descricao}</span>
                  </div>
                  <span className="material-symbols-outlined notif-bell-item-arrow">
                    chevron_right
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}