import React, { useState, useEffect } from 'react';
import { api } from '../api';
import '../css/adminDashboard.css';

const formatarMoeda = (valor) => {
  if (!valor) return 'R$ 0';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(valor);
};

export function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [dados, setDados] = useState({
    empresas: [],
    profissionais: [],
    clientes: [],
    agendamentos: [],
    exclusoes: [],
  });

  useEffect(() => {
    const fetchTudo = async () => {
      setLoading(true);
      try {
        const [empresas, profissionais, clientes, agendamentos, exclusoes] = await Promise.all([
          api('/v1/admin/empresas'),
          api('/v1/admin/profissionais'),
          api('/v1/admin/clientes'),
          api('/v1/admin/agendamentos'),
          api('/v1/admin/solicitacoes-exclusao'),
        ]);
        setDados({ empresas, profissionais, clientes, agendamentos, exclusoes });
      } catch (err) {
        console.error('Erro ao carregar dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTudo();
  }, []);

  if (loading) {
    return (
      <div className="admin-dash-page">
        <div className="admin-dash-loading">
          <span className="material-symbols-outlined girando">progress_activity</span>
          <p>Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  // ====== Cálculos ======
  const empresasAtivas = dados.empresas.filter((e) => e.ativo);
  const profissionaisAprovados = dados.profissionais.filter((p) => p.status === 'APROVADO');
  const profissionaisPendentes = dados.profissionais.filter((p) => p.status === 'PENDENTE');
  const clientesAtivos = dados.clientes.filter((c) => c.ativo && c.status === 'APROVADO');
  const clientesAguardando = dados.clientes.filter(
    (c) => c.ativo && c.status === 'AGUARDANDO_APROVACAO'
  );
  const agendamentosAgendados = dados.agendamentos.filter((a) => a.status === 'AGENDADO');
  const agendamentosRealizados = dados.agendamentos.filter((a) => a.status === 'REALIZADO');
  const agendamentosCancelados = dados.agendamentos.filter((a) => a.status === 'CANCELADO');
  const exclusoesPendentes = dados.exclusoes.filter(
    (s) => s.status === 'PENDENTE' || s.status === 'EM_ANALISE'
  );

  const receitaEstimada = empresasAtivas.reduce(
    (acc, e) => acc + Number(e.valorMensalEstimado || 0),
    0
  );

  const totalBeneficiarios = clientesAtivos.length;
  const totalVagasVendidas = empresasAtivas.reduce(
    (acc, e) => acc + (e.matriculasUsadas + e.matriculasDisponiveis),
    0
  );
  const totalMatriculasUsadas = empresasAtivas.reduce(
    (acc, e) => acc + e.matriculasUsadas,
    0
  );
  const taxaOcupacao =
    totalVagasVendidas > 0 ? Math.round((totalMatriculasUsadas / totalVagasVendidas) * 100) : 0;

  // Itens que precisam de atenção
  const atencao = [];
  if (profissionaisPendentes.length > 0) {
    atencao.push({
      tipo: 'warn',
      icone: 'pending_actions',
      titulo: `${profissionaisPendentes.length} profissional${profissionaisPendentes.length > 1 ? 'is' : ''} aguardando aprovação`,
      descricao: 'Revise a carteirinha (CRP/CRM) e aprove ou rejeite.',
      link: '/admin/profissionais',
      cta: 'Revisar',
    });
  }
  if (exclusoesPendentes.length > 0) {
    atencao.push({
      tipo: 'warn',
      icone: 'delete_sweep',
      titulo: `${exclusoesPendentes.length} solicitaç${exclusoesPendentes.length > 1 ? 'ões' : 'ão'} de exclusão pendente${exclusoesPendentes.length > 1 ? 's' : ''}`,
      descricao: 'Avalie os pedidos de exclusão de conta (LGPD).',
      link: '/admin/clientes',
      cta: 'Ver solicitações',
    });
  }
  const empresasSemFimContrato = empresasAtivas.filter((e) => !e.fimVigenciaPlano);
  if (empresasSemFimContrato.length > 0) {
    atencao.push({
      tipo: 'info',
      icone: 'event_available',
      titulo: `${empresasSemFimContrato.length} empresa${empresasSemFimContrato.length > 1 ? 's' : ''} sem fim de contrato definido`,
      descricao: 'Considere formalizar a data de encerramento da vigência.',
      link: '/admin/empresas',
      cta: 'Revisar contratos',
    });
  }

  return (
    <div className="admin-dash-page">
      <div className="admin-dash-header">
        <h1>Dashboard</h1>
        <p>Visão geral do MindU em tempo real.</p>
      </div>

      {/* KPIs principais */}
      <div className="admin-dash-kpis">
        <div className="admin-dash-kpi kpi-primary">
          <div className="admin-dash-kpi-icon">
            <span className="material-symbols-outlined">apartment</span>
          </div>
          <div>
            <span className="admin-dash-kpi-label">Empresas ativas</span>
            <span className="admin-dash-kpi-valor">{empresasAtivas.length}</span>
            <span className="admin-dash-kpi-sub">
              {dados.empresas.length} no total
            </span>
          </div>
        </div>

        <div className="admin-dash-kpi kpi-green">
          <div className="admin-dash-kpi-icon">
            <span className="material-symbols-outlined">medical_services</span>
          </div>
          <div>
            <span className="admin-dash-kpi-label">Profissionais ativos</span>
            <span className="admin-dash-kpi-valor">{profissionaisAprovados.length}</span>
            <span className="admin-dash-kpi-sub">
              {dados.profissionais.length} no total
            </span>
          </div>
        </div>

        <div className="admin-dash-kpi kpi-blue">
          <div className="admin-dash-kpi-icon">
            <span className="material-symbols-outlined">group</span>
          </div>
          <div>
            <span className="admin-dash-kpi-label">Beneficiários ativos</span>
            <span className="admin-dash-kpi-valor">{totalBeneficiarios}</span>
            <span className="admin-dash-kpi-sub">
              {dados.clientes.length} cadastrados
            </span>
          </div>
        </div>

        <div className="admin-dash-kpi kpi-purple">
          <div className="admin-dash-kpi-icon">
            <span className="material-symbols-outlined">payments</span>
          </div>
          <div>
            <span className="admin-dash-kpi-label">Receita mensal contratada</span>
            <span className="admin-dash-kpi-valor">{formatarMoeda(receitaEstimada)}</span>
            <span className="admin-dash-kpi-sub">
              Soma dos planos ativos ( {empresasAtivas.length} )
            </span>
          </div>
        </div>
      </div>

      {/* Atenção necessária */}
      {atencao.length > 0 && (
        <div className="admin-dash-section">
          <h2>Atenção necessária</h2>
          <div className="admin-dash-atencao">
            {atencao.map((item, i) => (
              <div key={i} className={`admin-dash-card-atencao atencao-${item.tipo}`}>
                <span className="material-symbols-outlined">{item.icone}</span>
                <div className="admin-dash-atencao-info">
                  <strong>{item.titulo}</strong>
                  <span>{item.descricao}</span>
                </div>
                <a href={item.link} className="admin-dash-atencao-link">
                  {item.cta} →
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Distribuição de agendamentos */}
      <div className="admin-dash-duas-colunas">
        <div className="admin-dash-section">
          <h2>Agendamentos</h2>
          <div className="admin-dash-distribuicao">
            <div className="admin-dash-dist-item">
              <div className="admin-dash-dist-header">
                <span>Agendados</span>
                <strong>{agendamentosAgendados.length}</strong>
              </div>
              <div className="admin-dash-bar">
                <div
                  className="admin-dash-bar-fill bar-agendado"
                  style={{
                    width: `${
                      dados.agendamentos.length > 0
                        ? (agendamentosAgendados.length / dados.agendamentos.length) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div className="admin-dash-dist-item">
              <div className="admin-dash-dist-header">
                <span>Realizados</span>
                <strong>{agendamentosRealizados.length}</strong>
              </div>
              <div className="admin-dash-bar">
                <div
                  className="admin-dash-bar-fill bar-realizado"
                  style={{
                    width: `${
                      dados.agendamentos.length > 0
                        ? (agendamentosRealizados.length / dados.agendamentos.length) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div className="admin-dash-dist-item">
              <div className="admin-dash-dist-header">
                <span>Cancelados</span>
                <strong>{agendamentosCancelados.length}</strong>
              </div>
              <div className="admin-dash-bar">
                <div
                  className="admin-dash-bar-fill bar-cancelado"
                  style={{
                    width: `${
                      dados.agendamentos.length > 0
                        ? (agendamentosCancelados.length / dados.agendamentos.length) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div className="admin-dash-total">
              <span>Total</span>
              <strong>{dados.agendamentos.length}</strong>
            </div>
          </div>
        </div>

        <div className="admin-dash-section">
          <h2>Ocupação de matrículas</h2>
          <div className="admin-dash-ocupacao">
            <div className="admin-dash-ocupacao-header">
              <strong>{taxaOcupacao}%</strong>
              <span>das vagas vendidas estão em uso</span>
            </div>
            <div className="admin-dash-bar admin-dash-bar-lg">
              <div
                className="admin-dash-bar-fill bar-ocupacao"
                style={{ width: `${taxaOcupacao}%` }}
              />
            </div>
            <div className="admin-dash-ocupacao-stats">
              <div>
                <span>{totalMatriculasUsadas}</span>
                <small>geradas</small>
              </div>
              <div>
                <span>{totalVagasVendidas - totalMatriculasUsadas}</span>
                <small>disponíveis</small>
              </div>
              <div>
                <span>{totalVagasVendidas}</span>
                <small>total</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Status de beneficiários */}
      <div className="admin-dash-section">
        <h2>Beneficiários</h2>
        <div className="admin-dash-tres-colunas">
          <div className="admin-dash-mini-kpi">
            <span className="admin-dash-mini-icon status-ok">
              <span className="material-symbols-outlined">check_circle</span>
            </span>
            <div>
              <strong>{clientesAtivos.length}</strong>
              <span>Aprovados</span>
            </div>
          </div>
          <div className="admin-dash-mini-kpi">
            <span className="admin-dash-mini-icon status-warn">
              <span className="material-symbols-outlined">hourglass_top</span>
            </span>
            <div>
              <strong>{clientesAguardando.length}</strong>
              <span>Aguardando RH</span>
            </div>
          </div>
          <div className="admin-dash-mini-kpi">
            <span className="admin-dash-mini-icon status-mute">
              <span className="material-symbols-outlined">group_off</span>
            </span>
            <div>
              <strong>{dados.clientes.filter((c) => !c.ativo).length}</strong>
              <span>Contas inativas</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}