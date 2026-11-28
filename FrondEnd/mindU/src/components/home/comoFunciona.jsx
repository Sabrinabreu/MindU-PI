import React from 'react';
import '../../css/comoFunciona.css';

const PASSOS = [
  {
    numero: '01',
    icone: 'apartment',
    titulo: 'Empresa contrata',
    descricao: 'RH escolhe o plano ideal e ativa a MindU para o time.',
  },
  {
    numero: '02',
    icone: 'confirmation_number',
    titulo: 'Matrículas geradas',
    descricao: 'Sistema cria códigos únicos por colaborador.',
  },
  {
    numero: '03',
    icone: 'verified_user',
    titulo: 'RH aprova cadastro',
    descricao: 'Colaborador se cadastra e o RH valida o acesso.',
  },
  {
    numero: '04',
    icone: 'event_available',
    titulo: 'Agendamento online',
    descricao: 'Escolhe profissional, dia e horário disponíveis.',
  },
  {
    numero: '05',
    icone: 'videocam',
    titulo: 'Sessão realizada',
    descricao: 'Videochamada integrada ou atendimento presencial.',
  },
];

export function ComoFunciona() {
  return (
    <section className="como-funciona" id="como-funciona">
      <div className="como-funciona-container">
        <div className="como-funciona-header">
          <h2>Como funciona</h2>
          <p>Em 5 passos, do contrato à sessão de terapia.</p>
        </div>

        <div className="como-funciona-timeline">
          {PASSOS.map((passo, i) => (
            <div key={passo.numero} className="passo">
              <div className="passo-numero-wrap">
                <span className="passo-numero">{passo.numero}</span>
                {i < PASSOS.length - 1 && <span className="passo-linha" />}
              </div>
              <div className="passo-card">
                <div className="passo-icon">
                  <span className="material-symbols-outlined">{passo.icone}</span>
                </div>
                <h3>{passo.titulo}</h3>
                <p>{passo.descricao}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}