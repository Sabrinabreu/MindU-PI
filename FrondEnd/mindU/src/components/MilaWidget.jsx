import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { api, getUsuario } from '../api';
import { useTema } from '../hooks/useTema';
import '../css/milaWidget.css';

const MAX_HISTORY_TURNS = 20;
const MAX_MESSAGE_LENGTH = 4000;
const MAX_AUDIO_BYTES = 10 * 1024 * 1024;
const AUDIO_MIME_OPTIONS = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/ogg;codecs=opus',
  'audio/mp4',
];

function extensaoAudio(mimeType) {
  const mime = (mimeType || '').split(';')[0].toLowerCase();
  if (mime === 'audio/webm') return 'webm';
  if (mime === 'audio/ogg' || mime === 'application/ogg') return 'ogg';
  if (mime === 'audio/mp4' || mime === 'audio/x-m4a' || mime === 'audio/m4a') return 'm4a';
  return null;
}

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
  const [gravando, setGravando] = useState(false);
  const [erro, setErro] = useState('');
  const listaRef = useRef(null);
  const inputRef = useRef(null);
  const gravadorRef = useRef(null);
  const streamAudioRef = useRef(null);
  const partesAudioRef = useRef([]);
  const tamanhoAudioRef = useRef(0);


  const { tema } = useTema();
  const [fabImgErro, setFabImgErro] = useState({ light: false, dark: false });
  const fabModo = tema === 'dark' ? 'dark' : 'light';
  const fabSrc = fabModo === 'dark' ? '/mila-dark.png' : '/mila-light.png';
  const fabSemFoto = fabImgErro[fabModo];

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

  useEffect(() => {
    if (!ROTAS_SEM_WIDGET.includes(location.pathname)) return;
    const gravador = gravadorRef.current;
    if (gravador) {
      gravador.ondataavailable = null;
      gravador.onstop = null;
      if (gravador.state === 'recording') gravador.stop();
    }
    streamAudioRef.current?.getTracks().forEach((track) => track.stop());
    gravadorRef.current = null;
    streamAudioRef.current = null;
    setGravando(false);
  }, [location.pathname]);

  useEffect(() => () => {
    const gravador = gravadorRef.current;
    if (gravador) {
      gravador.ondataavailable = null;
      gravador.onstop = null;
      if (gravador.state === 'recording') gravador.stop();
    }
    streamAudioRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  useEffect(() => {
    if (!aberto) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        const gravador = gravadorRef.current;
        if (gravador) {
          gravador.ondataavailable = null;
          gravador.onstop = null;
          if (gravador.state === 'recording') gravador.stop();
        }
        streamAudioRef.current?.getTracks().forEach((track) => track.stop());
        gravadorRef.current = null;
        streamAudioRef.current = null;
        setGravando(false);
        setAberto(false);
      }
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

  const handleEnviarAudio = async (blob, mimeType) => {
    if (!blob.size) {
      setErro('A gravação ficou vazia. Tente novamente.');
      return;
    }
    if (blob.size > MAX_AUDIO_BYTES) {
      setErro('O áudio ultrapassa o limite de 10 MB. Grave uma mensagem mais curta.');
      return;
    }

    const extensao = extensaoAudio(mimeType);
    if (!extensao) {
      setErro('Este navegador gerou um formato de áudio não aceito pela Mila.');
      return;
    }

    setErro('');
    setEnviando(true);
    try {
      const formulario = new FormData();
      formulario.append('file', new File([blob], 'mensagem.' + extensao, { type: mimeType }));
      const res = await api('/v1/chat/transcricao', {
        method: 'POST',
        body: formulario,
        isFormData: true,
      });
      const transcricao = res?.transcription?.trim();
      if (!transcricao) {
        throw new Error('A Mila não retornou uma transcrição. Tente novamente.');
      }
      setTexto((atual) => {
        const existente = atual.trim();
        return existente ? existente + ' ' + transcricao : transcricao;
      });
    } catch (err) {
      const mensagem = err.message || '';
      if (mensagem.includes('413')) setErro('O áudio ultrapassa o limite de 10 MB.');
      else if (mensagem.includes('415')) setErro('O formato deste áudio não é aceito.');
      else if (mensagem.includes('429')) setErro('Muitas tentativas. Aguarde um pouco e tente novamente.');
      else if (mensagem.includes('502') || mensagem.includes('503')) setErro('A Mila está indisponível no momento. Tente novamente em instantes.');
      else setErro(mensagem || 'Erro ao transcrever o áudio.');
    } finally {
      setEnviando(false);
      inputRef.current?.focus();
    }
  };

  const handleGravarAudio = async () => {
    if (enviando) return;
    if (gravando) {
      gravadorRef.current?.stop();
      setGravando(false);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setErro('Este navegador não permite gravar áudio. Tente em um navegador atualizado.');
      return;
    }

    try {
      setErro('');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamAudioRef.current = stream;
      const mimeType = AUDIO_MIME_OPTIONS.find((tipo) => MediaRecorder.isTypeSupported(tipo));
      const gravador = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      gravadorRef.current = gravador;
      partesAudioRef.current = [];
      tamanhoAudioRef.current = 0;

      gravador.ondataavailable = (event) => {
        if (!event.data.size) return;
        tamanhoAudioRef.current += event.data.size;
        partesAudioRef.current.push(event.data);
        if (tamanhoAudioRef.current > MAX_AUDIO_BYTES) {
          setErro('O áudio ultrapassa o limite de 10 MB. Grave uma mensagem mais curta.');
          gravador.stop();
        }
      };
      gravador.onstop = () => {
        const tipoFinal = gravador.mimeType || mimeType || 'audio/webm';
        const blob = new Blob(partesAudioRef.current, { type: tipoFinal });
        stream.getTracks().forEach((track) => track.stop());
        streamAudioRef.current = null;
        gravadorRef.current = null;
        setGravando(false);
        if (blob.size <= MAX_AUDIO_BYTES) {
          handleEnviarAudio(blob, tipoFinal);
        }
      };
      gravador.start(1000);
      setGravando(true);
    } catch (err) {
      streamAudioRef.current?.getTracks().forEach((track) => track.stop());
      streamAudioRef.current = null;
      setGravando(false);
      setErro(
        err.name === 'NotAllowedError'
          ? 'Permita o acesso ao microfone para gravar uma mensagem.'
          : 'Não foi possível iniciar a gravação de áudio.'
      );
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleEnviar();
    }
  };

  const descartarGravacao = () => {
    const gravador = gravadorRef.current;
    if (gravador) {
      gravador.ondataavailable = null;
      gravador.onstop = null;
      if (gravador.state === 'recording') gravador.stop();
    }
    streamAudioRef.current?.getTracks().forEach((track) => track.stop());
    gravadorRef.current = null;
    streamAudioRef.current = null;
    setGravando(false);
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
              onClick={() => {
                descartarGravacao();
                setAberto(false);
              }}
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

          {gravando && (
            <div className="mila-recording-status" aria-live="polite">
              Gravando áudio. Toque no botão para transcrever.
            </div>
          )}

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
              disabled={enviando || gravando}
            />
            <button
              type="button"
              className={`mila-audio ${gravando ? 'mila-audio-recording' : ''}`}
              onClick={handleGravarAudio}
              disabled={enviando}
              aria-pressed={gravando}
              aria-label={gravando ? 'Parar gravação e transcrever' : 'Ditado por áudio'}
              title={gravando ? 'Parar e transcrever' : 'Ditado por áudio'}
            >
              <span className="material-symbols-outlined">{gravando ? 'stop' : 'mic'}</span>
            </button>
            <button
              type="submit"
              className="mila-send"
              disabled={!texto.trim() || enviando || gravando}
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
        onClick={() => {
          if (aberto) descartarGravacao();
          setAberto((v) => !v);
        }}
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
