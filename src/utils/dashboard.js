/**
 * Conversões puras das respostas dos dashboards (NF-03) para o formato dos componentes:
 * kpis [{ chave, titulo, valor }], frequencia [{ diaSemana, totalAgendamentos }]
 * e pie [{ name, y }].
 */

const DIAS_PT = {
  monday: 'Segunda-feira',
  tuesday: 'Terça-feira',
  wednesday: 'Quarta-feira',
  thursday: 'Quinta-feira',
  friday: 'Sexta-feira',
  saturday: 'Sábado',
  sunday: 'Domingo',
};

const PT_PARA_EN = {
  domingo: 'sunday',
  segunda: 'monday',
  terca: 'tuesday',
  quarta: 'wednesday',
  quinta: 'thursday',
  sexta: 'friday',
  sabado: 'saturday',
};

function semAcento(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

/** "MONDAY" ou "monday" → "Segunda-feira"; valor desconhecido → ''. */
export function diaEmPortugues(dia) {
  return DIAS_PT[String(dia ?? '').toLowerCase()] ?? '';
}

/** "segunda-feira" ou "Sábado" → "monday"/"saturday"; desconhecido → ''. */
export function diaEmIngles(diaPt) {
  const chave = semAcento(diaPt).toLowerCase().split('-')[0].trim();
  return PT_PARA_EN[chave] ?? '';
}

const texto = (v) => (v === null || v === undefined || v === '' ? '-' : String(v));

export function mapearGeral(data = {}) {
  const dias = data?.agendamentosPorDias ?? [];
  const professores = data?.qtdSessoesPorProfessor ?? [];
  const total = professores.reduce((s, p) => s + (p.totalAgendamentosPorProfessor || 0), 0);
  const diaTop = dias.length
    ? dias.reduce((a, b) => (a.totalAgendamentos >= b.totalAgendamentos ? a : b)).diaSemana
    : null;
  const profTop = professores.length
    ? professores.reduce((a, b) =>
        a.totalAgendamentosPorProfessor >= b.totalAgendamentosPorProfessor ? a : b,
      ).nomeProfessor
    : null;
  return {
    kpis: [
      { chave: 'sessoes', titulo: 'Sessões Realizadas', valor: texto(total || null) },
      {
        chave: 'alunos',
        titulo: 'Alunos Atendidos',
        valor: texto(data?.qtdDeAlunosAtendidos || null),
      },
      { chave: 'dia', titulo: 'Dia com Maior Atendimento', valor: texto(diaEmPortugues(diaTop)) },
      { chave: 'destaque', titulo: 'Professor com mais atendimentos', valor: texto(profTop) },
    ],
    frequencia: dias,
    pie: professores.map((p) => ({ name: p.nomeProfessor, y: p.totalAgendamentosPorProfessor })),
    tituloPie: 'Porcentagem de aulas por professor',
    temDados: dias.length > 0 || professores.length > 0,
  };
}

export function mapearProfessor(data = {}) {
  const k = data?.kpisProfessorDTO ?? {};
  const dias = data?.agendamentosPorDiasDTO ?? [];
  const especialidades = data?.aulasPorEspecialidadesDTO ?? [];
  const dia = diaEmPortugues(k.diaSemanaComMaiorAtendimento) || k.diaSemanaComMaiorAtendimento;
  return {
    kpis: [
      {
        chave: 'sessoes',
        titulo: 'Sessões Realizadas',
        valor: texto(k.qtdTotalSessoesRealizadas ?? 0),
      },
      { chave: 'alunos', titulo: 'Alunos Atendidos', valor: texto(k.qtdAlunosAtendidos ?? 0) },
      { chave: 'dia', titulo: 'Dia com Maior Atendimento', valor: texto(dia) },
      {
        chave: 'destaque',
        titulo: 'Especialidade Mais Requisitada',
        valor: texto(k.especialidadeMaisRequisitada),
      },
    ],
    frequencia: dias,
    pie: especialidades.map((e) => ({ name: e.especialidade, y: e.percentualAulas || 0 })),
    tituloPie: 'Aulas por especialidade',
    temDados: dias.length > 0 || especialidades.length > 0,
  };
}

export function mapearAluno(data = {}) {
  const porDia = data?.aulasPorDiaSemana ?? [];
  const porEspecialidade = data?.aulasPorEspecialidade ?? [];
  return {
    kpis: [
      { chave: 'sessoes', titulo: 'Aulas Realizadas', valor: texto(data?.aulasRealizadas ?? 0) },
      { chave: 'alunos', titulo: 'Aulas Canceladas', valor: texto(data?.aulasCanceladas ?? 0) },
      { chave: 'dia', titulo: 'Dia Mais Frequente', valor: texto(data?.diaSemanaMaisFrequente) },
      { chave: 'destaque', titulo: 'Saldo de Aulas', valor: texto(data?.saldoTotal ?? 0) },
    ],
    frequencia: porDia
      .map((c) => ({ diaSemana: diaEmIngles(c.nome), totalAgendamentos: c.quantidade }))
      .filter((c) => c.diaSemana),
    pie: porEspecialidade.map((c) => ({ name: c.nome, y: c.quantidade })),
    tituloPie: 'Aulas por especialidade',
    temDados: (data?.aulasRealizadas ?? 0) > 0 || (data?.aulasCanceladas ?? 0) > 0,
  };
}

/** Datas "YYYY-MM-DD" (horário local) para os últimos `dias` dias, hoje incluído. */
export function intervaloUltimosDias(dias, hoje = new Date()) {
  const iso = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const inicio = new Date(hoje);
  inicio.setDate(inicio.getDate() - (dias - 1));
  return { de: iso(inicio), ate: iso(hoje) };
}
