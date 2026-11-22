import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { api, getUsuario, getIniciais } from '../api';
import '../css/chat.css';

const MAX_HISTORY_TURNS = 20;
const MAX_MESSAGE_LENGTH = 4000;

const MENSAGEM_INICIAL = {
  role: 'assistant',
  content:
    'Olá! Eu sou a **Mila**, assistente do MindU. \n\nPosso te ajudar com dúvidas sobre o convênio, agendamento de consultas, profissionais disponíveis, ou simplesmente conversar sobre como você está se sentindo. Como posso te ajudar hoje?',
};

export function Chat() {
  const usuario = getUsuario();
  const [mensagens, setMensagens] = useState([MENSAGEM_INICIAL]);
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const listaRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    listaRef.current?.scrollTo({
      top: listaRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [mensagens, enviando]);

  const montarHistorico = () =>
    mensagens
      .slice(1)
      .slice(-MAX_HISTORY_TURNS)
      .map((m) => ({ role: m.role, content: m.content }));

  const handleEnviar = async (e) => {
    e?.preventDefault();
    const textoLimpo = texto.trim();
    if (!textoLimpo || enviando) return;
    if (textoLimpo.length > MAX_MESSAGE_LENGTH) {
      return setErro(`Mensagem muito longa. Máximo ${MAX_MESSAGE_LENGTH} caracteres.`);
    }

    setErro('');
    setEnviando(true);
    const historicoAtual = montarHistorico();
    setMensagens((prev) => [...prev, { role: 'user', content: textoLimpo }]);
    setTexto('');

    try {
      const res = await api('/v1/chat', {
        method: 'POST',
        body: { message: textoLimpo, history: historicoAtual },
      });
      const respostaMila =
        res?.response || 'Desculpe, não consegui responder agora.';
      setMensagens((prev) => [
        ...prev,
        { role: 'assistant', content: respostaMila },
      ]);
    } catch (err) {
      const eh502 = err.message?.includes('502');
      setErro(
        eh502
          ? 'A Mila está indisponível no momento. Verifique se o container dela está rodando.'
          : err.message || 'Erro ao conversar com a Mila.'
      );
      setMensagens((prev) => prev.slice(0, -1));
    } finally {
      setEnviando(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleEnviar();
    }
  };

  return (
    <div className="chat-page">
      <div className="chat-container">
        <div className="chat-header">
          <div className="chat-header-avatar">
            <span className="material-symbols-outlined">smart_toy</span>
          </div>
          <div>
            <h1>Mila</h1>
            <p>Sua assistente MindU</p>
          </div>
          <span className="chat-status">
            <span className="chat-status-dot" />
            Online
          </span>
        </div>

        <div className="chat-messages" ref={listaRef}>
          {mensagens.map((msg, i) => (
            <div
              key={i}
              className={`chat-bubble ${
                msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-mila'
              }`}
            >
              {msg.role === 'assistant' && (
                <div className="chat-bubble-avatar">
                  <span className="material-symbols-outlined">smart_toy</span>
                </div>
              )}
              <div className="chat-bubble-content">
                {msg.role === 'assistant' ? (
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                ) : (
                  <p>{msg.content}</p>
                )}
              </div>
              {msg.role === 'user' && usuario?.nome && (
                <div className="chat-bubble-avatar chat-bubble-avatar-user">
                  {getIniciais(usuario.nome)}
                </div>
              )}
            </div>
          ))}

          {enviando && (
            <div className="chat-bubble chat-bubble-mila">
              <div className="chat-bubble-avatar">
                <span className="material-symbols-outlined">smart_toy</span>
              </div>
              <div className="chat-bubble-content">
                <div className="chat-typing">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}
        </div>

        {erro && (
          <div className="chat-erro">
            <span className="material-symbols-outlined">error</span>
            {erro}
          </div>
        )}

        <form className="chat-input-area" onSubmit={handleEnviar}>
          <textarea
            ref={inputRef}
            className="chat-input"
            placeholder="Escreva sua mensagem para a Mila..."
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={handleKeyDown}
            maxLength={MAX_MESSAGE_LENGTH}
            rows={1}
            disabled={enviando}
          />
          <button
            type="submit"
            className="chat-send"
            disabled={!texto.trim() || enviando}
            aria-label="Enviar mensagem"
          >
            <span className="material-symbols-outlined">send</span>
          </button>
        </form>

        <p className="chat-disclaimer">
          <span className="material-symbols-outlined">info</span>
          A Mila não substitui atendimento profissional. Em emergências, ligue 188 (CVV).
        </p>
      </div>
    </div>
  );
}