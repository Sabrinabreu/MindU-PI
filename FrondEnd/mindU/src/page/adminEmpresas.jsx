import React, { useState, useEffect } from 'react';
import { api, getIniciais } from '../api';
import '../css/adminEmpresas.css';

const TABS = [
  { id: 'ATIVAS', label: 'Ativas' },
  { id: 'INATIVAS', label: 'Inativas' },
  { id: 'TODAS', label: 'Todas' },
];

const formatarMoeda = (valor) => {
  if (valor === null || valor === undefined) return '—';
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
};

const formatarData = (iso) => {
  if (!iso) return '—';
  // LocalDate vem como "2026-11-15" (sem tempo) ou "2026-11-15T..."
  const data = iso.length === 10 ? new Date(iso + 'T00:00:00') : new Date(iso);
  return data.toLocaleDateString('pt-BR');
};

export function AdminEmpresas() {
  const [abaAtiva, setAbaAtiva] = useState('ATIVAS');
  const [empresas, setEmpresas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');
  const [processando, setProcessando] = useState(null);
  const [confirmacao, setConfirmacao] = useState(null);
  const [contratoEdicao, setContratoEdicao] = useState(null);
  const [detalhes, setDetalhes] = useState(null);

  const carregarEmpresas = async () => {
    setLoading(true);
    try {
      const res = await api('/v1/admin/empresas');
      setEmpresas(res);
    } catch (err) {
      console.error(err);
      setEmpresas([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarEmpresas();
  }, []);

  const executarAcao = async () => {
    if (!confirmacao) return;
    const { empresa, desativar } = confirmacao;
    setProcessando(empresa.id);
    try {
      if (desativar) {
        await api(`/v1/admin/empresas/${empresa.id}`, { method: 'DELETE' });
      } else {
        await api(`/v1/admin/empresas/${empresa.id}/reativacao`, { method: 'PATCH' });
      }
      setConfirmacao(null);
      await carregarEmpresas();
    } catch (err) {
      alert('Erro: ' + err.message);
    } finally {
      setProcessando(null);
    }
  };

  const salvarContrato = async () => {
    if (!contratoEdicao) return;
    const { empresa, inicioVigencia, fimVigencia, diaPagamento } = contratoEdicao;
    if (!inicioVigencia) return alert('Informe a data de início da vigência.');
    if (!diaPagamento || diaPagamento < 1 || diaPagamento > 28) {
      return alert('O dia de pagamento deve estar entre 1 e 28.');
    }
    if (fimVigencia && fimVigencia < inicioVigencia) {
      return alert('A data de fim não pode ser anterior ao início.');
    }

    setProcessando(empresa.id);
    try {
      await api(`/v1/admin/empresas/${empresa.id}/contrato`, {
        method: 'PATCH',
        body: {
          inicioVigencia,
          fimVigencia: fimVigencia || null,
          diaPagamento: Number(diaPagamento),
        },
      });
      setContratoEdicao(null);
      await carregarEmpresas();
    } catch (err) {
      alert('Erro: ' + err.message);
    } finally {
      setProcessando(null);
    }
  };

  const empresasFiltradas = empresas
    .filter((e) => {
      if (abaAtiva === 'ATIVAS') return e.ativo === true;
      if (abaAtiva === 'INATIVAS') return e.ativo === false;
      return true;
    })
    .filter((e) => {
      if (!busca) return true;
      const q = busca.toLowerCase();
      return (
        (e.nomeFantasia || '').toLowerCase().includes(q) ||
        (e.razaoSocial || '').toLowerCase().includes(q) ||
        (e.cnpj || '').includes(q) ||
        (e.email || '').toLowerCase().includes(q)
      );
    });

  const counts = {
    ATIVAS: empresas.filter((e) => e.ativo).length,
    INATIVAS: empresas.filter((e) => !e.ativo).length,
    TODAS: empresas.length,
  };

  return (
    <div className="admin-emp-page">
      <div className="admin-emp-header">
        <h1>Empresas</h1>
        <p>Gerencie os contratos e o status das empresas parceiras.</p>
      </div>

      <div className="admin-emp-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className={`admin-emp-tab ${abaAtiva === tab.id ? 'active' : ''}`}
            onClick={() => setAbaAtiva(tab.id)}
          >
            {tab.label}
            <span className="admin-emp-tab-count">{counts[tab.id]}</span>
          </button>
        ))}
      </div>

      <div className="admin-emp-search">
        <span className="material-symbols-outlined">search</span>
        <input
          type="text"
          placeholder="Buscar por nome, CNPJ ou e-mail..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="admin-emp-loading">
          <span className="material-symbols-outlined girando">progress_activity</span>
          <p>Carregando empresas...</p>
        </div>
      ) : (
        <div className="admin-emp-grid">
          {empresasFiltradas.length === 0 ? (
            <div className="admin-emp-vazio">
              <span className="material-symbols-outlined">apartment</span>
              <p>Nenhuma empresa encontrada.</p>
            </div>
          ) : (
            empresasFiltradas.map((emp) => {
              const processandoEste = processando === emp.id;
              return (
                <div
                  key={emp.id}
                  className={`admin-emp-card ${!emp.ativo ? 'admin-emp-inativa' : ''}`}
                >
                  <div className="admin-emp-card-top">
                    <div className="admin-emp-avatar">{getIniciais(emp.nomeFantasia || emp.razaoSocial)}</div>
                    <div className="admin-emp-info">
                      <h3>{emp.nomeFantasia || emp.razaoSocial}</h3>
                      <div className="admin-emp-sub">{emp.cnpj}</div>
                      <div className="admin-emp-meta">
                        <span className={`admin-emp-badge status-${emp.ativo ? 'ativa' : 'inativa'}`}>
                          {emp.ativo ? 'Ativa' : 'Inativa'}
                        </span>
                        <span className="admin-emp-badge plano">{emp.plano}</span>
                      </div>
                    </div>
                  </div>

                  <div className="admin-emp-metricas">
                    <div className="admin-emp-metrica">
                      <span className="admin-emp-metrica-label">Matrículas</span>
                      <span className="admin-emp-metrica-valor">
                        {emp.matriculasUsadas}/{emp.matriculasUsadas + emp.matriculasDisponiveis}
                      </span>
                    </div>
                    <div className="admin-emp-metrica">
                      <span className="admin-emp-metrica-label">Valor mensal</span>
                      <span className="admin-emp-metrica-valor">{formatarMoeda(emp.valorMensalEstimado)}</span>
                    </div>
                  </div>

                  <div className="admin-emp-contrato">
                    <div className="admin-emp-contrato-linha">
                      <span className="material-symbols-outlined">calendar_month</span>
                      <span>
                        Vigência: {formatarData(emp.inicioVigenciaPlano)} →{' '}
                        {emp.fimVigenciaPlano ? formatarData(emp.fimVigenciaPlano) : 'sem fim definido'}
                      </span>
                    </div>
                    <div className="admin-emp-contrato-linha">
                      <span className="material-symbols-outlined">payments</span>
                      <span>
                        Pagamento dia {emp.diaPagamento ?? '—'} •{' '}
                        {formatarMoeda(emp.precoMensalPorColaborador)}/colaborador
                      </span>
                    </div>
                  </div>

                  <div className="admin-emp-actions">
                    <button className="btn-ver-emp" onClick={() => setDetalhes(emp)}>
                      <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>visibility</span>
                      Detalhes
                    </button>
                    <button
                      className="btn-contrato"
                      onClick={() =>
                        setContratoEdicao({
                          empresa: emp,
                          inicioVigencia: emp.inicioVigenciaPlano || '',
                          fimVigencia: emp.fimVigenciaPlano || '',
                          diaPagamento: emp.diaPagamento ?? 1,
                        })
                      }
                    >
                      Editar contrato
                    </button>
                    {emp.ativo ? (
                      <button
                        className="btn-desativar-emp"
                        onClick={() => setConfirmacao({ empresa: emp, desativar: true })}
                        disabled={processandoEste}
                      >
                        Desativar
                      </button>
                    ) : (
                      <button
                        className="btn-reativar-emp"
                        onClick={() => setConfirmacao({ empresa: emp, desativar: false })}
                        disabled={processandoEste}
                      >
                        {processandoEste ? 'Processando...' : 'Reativar'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Modal de confirmação (desativar/reativar) */}
      {confirmacao && (
        <div
          className="admin-emp-modal-backdrop"
          onClick={() => !processando && setConfirmacao(null)}
        >
          <div className="admin-emp-modal" onClick={(e) => e.stopPropagation()}>
            <h3>{confirmacao.desativar ? 'Desativar empresa?' : 'Reativar empresa?'}</h3>
            <p>
              {confirmacao.desativar ? (
                <>
                  Você está desativando <strong>{confirmacao.empresa.nomeFantasia}</strong>. Os
                  colaboradores e o RH perdem acesso imediatamente. Os dados permanecem no banco.
                </>
              ) : (
                <>
                  Você está reativando <strong>{confirmacao.empresa.nomeFantasia}</strong>. O acesso
                  será restabelecido.
                </>
              )}
            </p>
            <div className="admin-emp-modal-actions">
              <button
                className="btn-outline"
                onClick={() => setConfirmacao(null)}
                disabled={!!processando}
              >
                Cancelar
              </button>
              <button
                className={confirmacao.desativar ? 'btn-desativar-emp' : 'btn-reativar-emp'}
                onClick={executarAcao}
                disabled={!!processando}
              >
                {processando ? 'Processando...' : confirmacao.desativar ? 'Sim, desativar' : 'Sim, reativar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de edição de contrato */}
      {contratoEdicao && (
        <div
          className="admin-emp-modal-backdrop"
          onClick={() => !processando && setContratoEdicao(null)}
        >
          <div className="admin-emp-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Editar contrato</h3>
            <p className="admin-emp-modal-sub">
              {contratoEdicao.empresa.nomeFantasia} • {contratoEdicao.empresa.plano}
            </p>

            <div className="admin-emp-form">
              <label>
                Início da vigência *
                <input
                  type="date"
                  value={contratoEdicao.inicioVigencia || ''}
                  onChange={(e) =>
                    setContratoEdicao((c) => ({ ...c, inicioVigencia: e.target.value }))
                  }
                />
              </label>

              <label>
                Fim da vigência (opcional)
                <input
                  type="date"
                  value={contratoEdicao.fimVigencia || ''}
                  onChange={(e) =>
                    setContratoEdicao((c) => ({ ...c, fimVigencia: e.target.value }))
                  }
                />
              </label>

              <label>
                Dia de pagamento (1 a 28) *
                <input
                  type="number"
                  min={1}
                  max={28}
                  value={contratoEdicao.diaPagamento}
                  onChange={(e) =>
                    setContratoEdicao((c) => ({ ...c, diaPagamento: e.target.value }))
                  }
                />
              </label>
            </div>

            <div className="admin-emp-modal-actions">
              <button
                className="btn-outline"
                onClick={() => setContratoEdicao(null)}
                disabled={!!processando}
              >
                Cancelar
              </button>
              <button
                className="btn-contrato"
                onClick={salvarContrato}
                disabled={!!processando}
              >
                {processando ? 'Salvando...' : 'Salvar contrato'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de detalhes */}
      {detalhes && (
        <div className="admin-emp-modal-backdrop" onClick={() => setDetalhes(null)}>
          <div className="admin-emp-modal admin-emp-modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="admin-emp-detalhe-header">
              <div className="admin-emp-avatar">{getIniciais(detalhes.nomeFantasia || detalhes.razaoSocial)}</div>
              <div>
                <h3>{detalhes.nomeFantasia}</h3>
                <p>{detalhes.razaoSocial}</p>
              </div>
            </div>

            <div className="admin-emp-detalhe-grid">
              <div>
                <span className="admin-emp-detalhe-label">CNPJ</span>
                <span className="admin-emp-detalhe-valor">{detalhes.cnpj}</span>
              </div>
              <div>
                <span className="admin-emp-detalhe-label">Responsável</span>
                <span className="admin-emp-detalhe-valor">{detalhes.responsavel || '—'}</span>
              </div>
              <div>
                <span className="admin-emp-detalhe-label">E-mail</span>
                <span className="admin-emp-detalhe-valor">{detalhes.email}</span>
              </div>
              <div>
                <span className="admin-emp-detalhe-label">Telefone</span>
                <span className="admin-emp-detalhe-valor">{detalhes.telefone || '—'}</span>
              </div>
              <div className="full">
                <span className="admin-emp-detalhe-label">Endereço</span>
                <span className="admin-emp-detalhe-valor">
                  {detalhes.logradouro}, {detalhes.numero}
                  {detalhes.complemento ? ` — ${detalhes.complemento}` : ''} • {detalhes.bairro} •{' '}
                  {detalhes.cidade}/{detalhes.estado} • CEP {detalhes.cep}
                </span>
              </div>
              <div>
                <span className="admin-emp-detalhe-label">Plano</span>
                <span className="admin-emp-detalhe-valor">{detalhes.plano}</span>
              </div>
              <div>
                <span className="admin-emp-detalhe-label">Consultas sem limite</span>
                <span className="admin-emp-detalhe-valor">{detalhes.consultasSemLimite ? 'Sim' : 'Não'}</span>
              </div>
              <div>
                <span className="admin-emp-detalhe-label">Matrículas usadas</span>
                <span className="admin-emp-detalhe-valor">
                  {detalhes.matriculasUsadas} / {detalhes.matriculasUsadas + detalhes.matriculasDisponiveis}
                </span>
              </div>
              <div>
                <span className="admin-emp-detalhe-label">Valor mensal estimado</span>
                <span className="admin-emp-detalhe-valor">{formatarMoeda(detalhes.valorMensalEstimado)}</span>
              </div>
            </div>

            <div className="admin-emp-modal-actions">
              <button className="btn-outline" onClick={() => setDetalhes(null)}>
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}