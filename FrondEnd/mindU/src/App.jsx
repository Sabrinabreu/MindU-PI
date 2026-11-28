import { useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import './App.css';
import { useScrollToHash } from './hooks/useScrollToHash';


import { Home } from './page/home';
import { Contato } from './page/contato';
import { Cadastro } from './page/cadastro';
import { Login } from './page/login';
import { Perfil } from './page/perfil';
import { Agenda } from './page/agenda';
import { BuscaProfissional } from './page/buscaProfissional';
import { AgendarConsulta } from './page/agendarConsulta';
import { Historico } from './page/historico';
import { DashboardEmpresa } from './page/dashboardEmpresa';
import { Colaboradores } from './page/colaboradores';
import { Matriculas } from './page/matriculas';

import { AdminProfissionais } from './page/adminProfissionais';
import { AdminClientes } from './page/adminClientes';
import { AdminEmpresas } from './page/adminEmpresas';
import { AdminDashboard } from './page/adminDashboard';

import { RecuperarSenha } from './page/recuperarSenha';
import { RedefinirSenha } from './page/redefinirSenha';


import { Header } from './header';
import { Footer } from './components/footer';
import { Sidebar } from './components/sidebar';
import { MilaWidget } from './components/MilaWidget';
import { NotFound } from './page/notFound';
import { SessaoExpirada } from './components/sessaoExpirada';


import { RotaProtegida } from './components/rotasProtegidas';
import { useUsuario } from './hooks/useUsuario';

const ROTAS_SEM_FOOTER = ['/cadastro', '/login', '/recuperar-senha', '/redefinir-senha'];

function App() {
  const location = useLocation();
  const usuario = useUsuario();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  useScrollToHash();

  return (
    <>
      <Header
        usuario={usuario}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
      />

      <Sidebar
        usuario={usuario}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <Routes>
        {/* Rotas públicas */}
        <Route path="/" element={<Home />} />
        <Route path="/contato" element={<Contato />} />
        <Route path="/cadastro" element={<Cadastro />} />
        <Route path="/login" element={<Login />} />
        <Route path="/recuperar-senha" element={<RecuperarSenha />} />
        <Route path="/redefinir-senha" element={<RedefinirSenha />} />

        {/* Rotas logadas (qualquer tipo) */}
        <Route
          path="/perfil"
          element={
            <RotaProtegida>
              <Perfil />
            </RotaProtegida>
          }
        />

        {/* ===== ROTAS POR TIPO ===== */}

        {/* Beneficiário */}
        <Route
          path="/profissionais"
          element={
            <RotaProtegida tipos={['BENEFICIARIO']}>
              <BuscaProfissional titulo="Buscar Profissionais" />
            </RotaProtegida>
          }
        />
        <Route 
          path="/agendar" 
          element={
            <RotaProtegida tipos={['BENEFICIARIO']}>
              <AgendarConsulta />
            </RotaProtegida>
          } 
        />

        <Route
          path="/historico"
          element={
            <RotaProtegida tipos={['BENEFICIARIO']}>
              <Historico titulo="Histórico" />
            </RotaProtegida>
          }
        />

        {/* Profissional */}
        <Route
          path="/agenda"
          element={
            <RotaProtegida tipos={['PROFISSIONAL', 'BENEFICIARIO']}>
              <Agenda titulo="Minha Agenda" />
            </RotaProtegida>
          }
        />
        <Route
          path="/consultas"
          element={
            <RotaProtegida tipos={['PROFISSIONAL']}>
              <Historico titulo="Meus Atendimentos" />
            </RotaProtegida>
          }
        />

        {/* Empresa */}
        <Route
          path="/dashboard"
          element={
            <RotaProtegida tipos={['EMPRESA']}>
              <DashboardEmpresa titulo="Dashboard" />
            </RotaProtegida>
          }
        />
        <Route
          path="/colaboradores"
          element={
            <RotaProtegida tipos={['EMPRESA']}>
              <Colaboradores titulo="Colaboradores" />
            </RotaProtegida>
          }
        />
        <Route
          path="/matriculas"
          element={
            <RotaProtegida tipos={['EMPRESA']}>
              <Matriculas titulo="Matrículas" />
            </RotaProtegida>
          }
        />

        {/* Admin */}
        <Route
          path="/admin/empresas"
          element={
            <RotaProtegida tipos={['ADMIN']}>
              <AdminEmpresas titulo="Empresas (Admin)" />
            </RotaProtegida>
          }
        />
        <Route
          path="/admin/profissionais"
          element={
            <RotaProtegida tipos={['ADMIN']}>
              <AdminProfissionais titulo="Profissionais (Admin)" />
            </RotaProtegida>
          }
        />
        <Route
          path="/admin/clientes"
          element={
            <RotaProtegida tipos={['ADMIN']}>
              <AdminClientes titulo="Clientes (Admin)" />
            </RotaProtegida>
          }
        />
        <Route
          path="/admin/dashboard"
          element={
            <RotaProtegida tipos={['ADMIN']}>
              <AdminDashboard titulo="Dashboard (Admin)" />
            </RotaProtegida>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Routes>

      {!ROTAS_SEM_FOOTER.includes(location.pathname) && <Footer />}
      <MilaWidget key={usuario?.id || 'anon'} />
      <SessaoExpirada />
    </>
  );
}

// Placeholder temporário — trocar por páginas reais depois
function Placeholder({ titulo }) {
  return (
    <div style={{ maxWidth: 900, margin: '4rem auto', padding: '0 2rem' }}>
      <h1 style={{ color: 'var(--primary)' }}>{titulo}</h1>
      <p style={{ color: 'var(--text-s)' }}>
        Esta página está em construção. Volte em breve!
      </p>
    </div>
  );
}

export default App;