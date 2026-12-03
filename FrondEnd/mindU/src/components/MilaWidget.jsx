import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { api, getUsuario } from '../api';
import { useTema } from '../hooks/useTema';
import '../css/milaWidget.css';

const MAX_HISTORY_TURNS = 20;
const MAX_MESSAGE_LENGTH = 4000;
const MAX_AUDIO_BYTES = 10 * 1024 * 1024;

const ROTAS_SEM_WIDGET = [
  '/login',
  '/cadastro',
  '/recuperar-senha',
  '/redefinir-senha',
];

const MENSAGEM_INICIAL = {
  role: 'assistant',
  content:
    'Olá! Eu sou a **Mila**, assistente do MindU. \n\nPosso te ajudar com dúvidas sobre o convênio, agendamento de consultas, profissionais disponíveis, ou simplesmente conversar sobre como você está se sentindo. Como posso te ajudar hoje?',
};

/* Avatar da Mila que muda conforme o tema.*/
function MilaAvatar({ size, className = 'mila-avatar' }) {
  const { tema } = useTema();
  const [erros, setErros] = useState({ light: false, dark: false });

  const modo = tema === 'dark' ? 'dark' : 'light';
  const src = modo === 'dark' ? '/mila-dark.jpeg' : '/mila-light.jpeg';

  if (erros[modo]) {
    return (
      <div className={className}>
        <span className="material-symbols-outlined">smart_toy</span>
      </div>
    );
  }

  return (
    <div className={className}>
      <img
        src={src}
        alt="Mila"
        onError={() => setErros((e) => ({ ...e, [modo]: true }))}
      />
    </div>
  );
}

export function MilaWidget() {
  const usuario = getUsuario();
  const location = useLocation();
  const [aberto, setAberto] = useState(false);
  const [mensagens, setMensagens] = useState([MENSAGEM_INICIAL]);
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const [gravando, setGravando] = useState(false);
  const [preparandoAudio, setPreparandoAudio] = useState(false);
  const listaRef = useRef(null);
  const inputRef = useRef(null);
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);


  const { tema } = useTema();
  const [fabImgErro, setFabImgErro] = useState({ light: false, dark: false });
  const fabModo = tema === 'dark' ? 'dark' : 'light';
  const fabSrc = fabModo === 'dark' ? '/mila-dark.png' : '/mila-light.png';
  const fabSemFoto = fabImgErro[fabModo];

  const fecharWidget = () => {
    const recorder = recorderRef.current;
    if (recorder?.state === 'recording') {
      recorder.onstop = null;
      recorder.stop();
      chunksRef.current = [];
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setGravando(false);
      setPreparandoAudio(false);
    }
    setAberto(false);
  };

  useEffect(() => {
    if (!aberto) return;
    listaRef.current?.scrollTo({
      top: listaRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [mensagens, enviando, aberto]);

  useEffect(() => {
    if (aberto) setTimeout(() => inputRef.current?.focus(), 250);
  }, [aberto]);

  useEffect(() => () => {
    if (recorderRef.current?.state === 'recording') {
      recorderRef.current.onstop = null;
      recorderRef.current.stop();
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  useEffect(() => {
    if (!aberto) return;
    const onKey = (e) => {
      if (e.key === 'Escape') fecharWidget();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [aberto]);

  if (!usuario) return null;
  if (ROTAS_SEM_WIDGET.includes(location.pathname)) return null;

  const montarHistorico = () =>
    mensagens
      .slice(1)
      .slice(-MAX_HISTORY_TURNS)
      .map((m) => ({ role: m.role, content: m.content }));

  const enviarAudio = async (blob, mimeType) => {
    if (!blob.size) return setErro('Não foi possível capturar áudio. Tente novamente.');
    if (blob.size > MAX_AUDIO_BYTES) {
      return setErro('O áudio passou de 10 MB. Grave uma mensagem mais curta.');
    }
    const extensao = mimeType.includes('ogg') ? 'ogg' : mimeType.includes('mp4') ? 'm4a' : 'webm';
    const arquivo = new File([blob], `mensagem-mila.${extensao}`, { type: mimeType });
    const contextoTexto = texto.trim();
    const fd = new FormData();
    fd.append('file', arquivo);
    if (contextoTexto) fd.append('message', contextoTexto);
    fd.append('history', JSON.stringify(montarHistorico()));
    setErro('');
    setEnviando(true);
    setTexto('');
    setMensagens((prev) => [...prev, {
      role: 'user', content: contextoTexto ? `Mensagem de voz: ${contextoTexto}` : 'Mensagem de voz',
    }]);
    try {
      const res = await api('/v1/chat/audio', { method: 'POST', body: fd, isFormData: true });
      const resposta = res?.response || 'Desculpe, não consegui responder agora.';
      const transcricao = res?.transcription ? `**Entendi:** ${res.transcription}\n\n` : '';
      setMensagens((prev) => [...prev, { role: 'assistant', content: `${transcricao}${resposta}` }]);
    } catch (err) {
      setErro(err.message || 'Erro ao enviar o áudio para a Mila.');
      setMensagens((prev) => prev.slice(0, -1));
    } finally {
      setEnviando(false);
      inputRef.current?.focus();
    }
  };

  const alternarGravacao = async () => {
    if (gravando) {
      recorderRef.current?.stop();
      setGravando(false);
      setPreparandoAudio(true);
      return;
    }
    if (enviando || preparandoAudio) return;
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setErro('Este navegador não oferece gravação de áudio. Tente usar um navegador atualizado em HTTPS.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const formatos = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4'];
      const mimeType = formatos.find((tipo) => MediaRecorder.isTypeSupported(tipo));
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunksRef.current = [];
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => {
        if (event.data?.size) chunksRef.current.push(event.data);
      };
      recorder.onerror = () => {
        setErro('Falha ao gravar o áudio. Verifique a permissão do microfone.');
        setGravando(false);
        setPreparandoAudio(false);
      };
      recorder.onstop = () => {
        const tipoReal = recorder.mimeType || mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: tipoReal });
        chunksRef.current = [];
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setPreparandoAudio(false);
        enviarAudio(blob, tipoReal.split(';')[0].toLowerCase());
      };
      recorder.start();
      setErro('');
      setGravando(true);
    } catch (err) {
      setErro(err.name === 'NotAllowedError'
        ? 'Permita o acesso ao microfone nas configurações do navegador.'
        : 'Não foi possível iniciar o microfone.');
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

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
      const respostaMila = res?.response || 'Desculpe, não consegui responder agora.';
      setMensagens((prev) => [...prev, { role: 'assistant', content: respostaMila }]);
    } catch (err) {
      const eh502 = err.message?.includes('502');
      setErro(
        eh502
          ? 'A Mila está indisponível no momento. Tente novamente em instantes.'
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
    <>
      {aberto && (
        <div className="mila-panel" role="dialog" aria-label="Chat com Mila">
          <div className="mila-panel-header">
            <MilaAvatar className="mila-avatar" />
            <div className="mila-header-info">
              <strong>Mila</strong>
              <small>
                <span className="mila-status-dot" /> Online
              </small>
            </div>
            <button
              className="mila-close"
              onClick={fecharWidget}
              aria-label="Fechar chat"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          <div className="mila-messages" ref={listaRef}>
            {mensagens.map((msg, i) => (
              <div
                key={i}
                className={`mila-bubble ${
                  msg.role === 'user' ? 'mila-bubble-user' : 'mila-bubble-mila'
                }`}
              >
                {msg.role === 'assistant' && (
                  <MilaAvatar className="mila-bubble-avatar" />
                )}
                <div className="mila-bubble-content">
                  {msg.role === 'assistant' ? (
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  ) : (
                    <p>{msg.content}</p>
                  )}
                </div>
              </div>
            ))}

            {enviando && (
              <div className="mila-bubble mila-bubble-mila">
                <MilaAvatar className="mila-bubble-avatar" />
                <div className="mila-bubble-content">
                  <div className="mila-typing">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {erro && (
            <div className="mila-erro">
              <span className="material-symbols-outlined">error</span>
              {erro}
            </div>
          )}

          <form className="mila-input-area" onSubmit={handleEnviar}>
            <textarea
              ref={inputRef}
              className="mila-input"
              placeholder="Escreva para a Mila..."
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              onKeyDown={handleKeyDown}
              maxLength={MAX_MESSAGE_LENGTH}
              rows={1}
              disabled={enviando}
            />
            <button
              type="button"
              className={`mila-send mila-mic ${gravando ? 'gravando' : ''}`}
              onClick={alternarGravacao}
              disabled={enviando || preparandoAudio}
              aria-label={gravando ? 'Parar gravação' : preparandoAudio ? 'Preparando áudio' : 'Gravar mensagem de voz'}
              title={gravando ? 'Parar e enviar gravação' : 'Gravar mensagem de voz'}
            >
              <span className="material-symbols-outlined">{gravando ? 'stop' : preparandoAudio ? 'hourglass_top' : 'mic'}</span>
            </button>
            <button
              type="submit"
              className="mila-send"
              disabled={!texto.trim() || enviando || gravando || preparandoAudio}
              aria-label="Enviar mensagem"
            >
              <span className="material-symbols-outlined">send</span>
            </button>
          </form>

          <div className="mila-disclaimer">
            <p>A Mila não substitui atendimento profissional.</p>
            <p>Em emergências, ligue 188 (CVV).</p>
          </div>
          
        </div>
      )}

      <button
        className={`mila-fab ${aberto ? 'mila-fab-open' : ''}`}
        onClick={() => aberto ? fecharWidget() : setAberto(true)}
        aria-label={aberto ? 'Fechar chat da Mila' : 'Abrir chat da Mila'}
        title={aberto ? 'Fechar chat' : 'Conversar com a Mila'}
      >
        {aberto ? (
          <span className="material-symbols-outlined">close</span>
        ) : fabSemFoto ? (
          <span className="material-symbols-outlined">chat_bubble</span>
        ) : (
          <img
            src={fabSrc}
            alt="Mila"
            onError={() =>
              setFabImgErro((e) => ({ ...e, [fabModo]: true }))
            }
          />
        )}
        {!aberto && <span className="mila-fab-pulse" />}
      </button>
    </>
  );
}
