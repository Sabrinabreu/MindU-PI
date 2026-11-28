import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getUsuario } from '../api';
import '../css/notFound.css';

export function NotFound() {
  const navigate = useNavigate();
  const usuario = getUsuario();

  return (
    <div className="notfound-page">
      <div className="notfound-card">
        <div className="notfound-404" aria-hidden="true">
          404
        </div>
        <h1>Página não encontrada</h1>
        <p>
          O caminho que você tentou acessar não existe ou foi movido.
          Se você digitou o endereço manualmente, confira se está correto.
        </p>
        <div className="notfound-actions">
          <button className="btn-outline" onClick={() => navigate(-1)}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>arrow_back</span>
            Voltar
          </button>
          <Link to={usuario ? '/' : '/login'} className="btn-primary" style={{ textDecoration: 'none' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
              {usuario ? 'home' : 'login'}
            </span>
            {usuario ? 'Ir para o início' : 'Fazer login'}
          </Link>
        </div>
      </div>
    </div>
  );
}