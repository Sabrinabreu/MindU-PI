import { useState, useEffect } from 'react';
import { api, getUsuario } from '../api';

export function useNotificacoes() {
  const [notificacoes, setNotificacoes] = useState([]);
  const [loading, setLoading] = useState(true);
  const usuario = getUsuario();

  const carregar = async () => {
    if (!usuario) {
      setNotificacoes([]);
      setLoading(false);
      return;
    }

    try {
      const lista = [];

      if (usuario.tipo === 'ADMIN') {
        const [profs, exclusoes] = await Promise.all([
          api('/v1/admin/profissionais?status=PENDENTE').catch(() => []),
          api('/v1/admin/solicitacoes-exclusao').catch(() => []),
        ]);
        const exclusoesPend = exclusoes.filter(
          (s) => s.status === 'PENDENTE' || s.status === 'EM_ANALISE'
        );

        if (profs.length > 0) {
          lista.push({
            id: 'prof-pend',
            icone: 'medical_services',
            titulo: `${profs.length} profissional${profs.length > 1 ? 'is' : ''} aguardando aprovação`,
            descricao: 'Revise a carteirinha (CRP/CRM)',
            link: '/admin/profissionais',
            tipo: 'warn',
          });
        }
        if (exclusoesPend.length > 0) {
          lista.push({
            id: 'excl-pend',
            icone: 'delete_sweep',
            titulo: `${exclusoesPend.length} solicitaç${exclusoesPend.length > 1 ? 'ões' : 'ão'} de exclusão`,
            descricao: 'Avalie os pedidos (LGPD)',
            link: '/admin/clientes',
            tipo: 'warn',
          });
        }
      } else if (usuario.tipo === 'EMPRESA') {
        const clientes = await api('/v1/clientes?status=AGUARDANDO_APROVACAO').catch(() => []);
        if (clientes.length > 0) {
          lista.push({
            id: 'benef-pend',
            icone: 'person_add',
            titulo: `${clientes.length} colaborador${clientes.length > 1 ? 'es' : ''} aguardando aprovação`,
            descricao: 'Revise os cadastros pendentes',
            link: '/colaboradores',
            tipo: 'warn',
          });
        }
      } else if (usuario.tipo === 'PROFISSIONAL' || usuario.tipo === 'BENEFICIARIO') {
        const endpoint = usuario.tipo === 'PROFISSIONAL'
          ? '/v1/agendamentos/minha-agenda'
          : '/v1/agendamentos/meus';
        const agendamentos = await api(endpoint).catch(() => []);

        const agora = new Date();
        const daqui60min = new Date(agora.getTime() + 60 * 60 * 1000);

        const proximas = agendamentos.filter((a) => {
          if (a.status !== 'AGENDADO') return false;
          const dt = new Date(a.dataHora);
          return dt >= agora && dt <= daqui60min;
        });

        if (proximas.length > 0) {
          lista.push({
            id: 'consulta-prox',
            icone: 'event',
            titulo: `${proximas.length} consulta${proximas.length > 1 ? 's' : ''} nas próximas 1h`,
            descricao: 'Prepare-se para o atendimento',
            link: usuario.tipo === 'PROFISSIONAL' ? '/consultas' : '/historico',
            tipo: 'info',
          });
        }
      }

      setNotificacoes(lista);
    } catch (err) {
      console.error('Erro ao carregar notificações:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregar();
    const interval = setInterval(carregar, 60000);
    return () => clearInterval(interval);
  }, [usuario?.id, usuario?.tipo]);

  return { notificacoes, loading, recarregar: carregar };
}