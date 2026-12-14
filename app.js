/* ==========================================================================
   EvoFit — Motor Completo Offline-First (RPG Fitness + Bot + Pollock + Supabase)
   Compatível com Android System WebView (Website 2 APK Builder) e Navegadores
   ========================================================================== */

const DEFAULT_SUPABASE_URL = 'https://tfmokthqxkvhpuwmtcsd.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_mFewNMnDrKOgxvTlInAbmg_jMEnBGhv';

(function (globalScope) {
  'use strict';

  const STORAGE_KEY = 'evofit_state_v1';
  const THEME_STORAGE_KEY = 'evofit_theme';
  const CLOUD_PROFILE_STORAGE_KEY = 'evofit_cloud_profile_id';
  const CLOUD_CONFIG_STORAGE_KEY = 'evofit_cloud_config_override';

  const CATEGORIAS_MUSCULARES = [
    'Abdômen',
    'Antebraço',
    'Biceps',
    'Cardio Academia',
    'Costas',
    'Eretores da Espinha',
    'Glúteo',
    'Ombro',
    'Panturrilha',
    'Peitoral',
    'Pernas',
    'Trapézio',
    'Triceps',
  ];

  const COMPLEMENTARES_MAP = {
    Costas: ['Trapézio', 'Eretores da Espinha'],
    Pernas: ['Glúteo', 'Panturrilha'],
  };

  const PATENTES_RPG = [
    { minLevel: 1, nome: 'Recruta' },
    { minLevel: 3, nome: 'Aprendiz' },
    { minLevel: 5, nome: 'Praticante' },
    { minLevel: 8, nome: 'Atleta' },
    { minLevel: 12, nome: 'Gladiador' },
    { minLevel: 16, nome: 'Veterano' },
    { minLevel: 21, nome: 'Campeão' },
    { minLevel: 27, nome: 'Mestre' },
    { minLevel: 35, nome: 'Titã' },
    { minLevel: 45, nome: 'Lenda' },
  ];

  const OBJETIVOS_CONFIG = {
    hipertrofia: {
      id: 'hipertrofia',
      label: 'Hipertrofia',
      resumo: '3–4 séries · 8–12 reps · 90s descanso',
      series: 4,
      reps: '8-12',
      descanso: 90,
      incluiCardio: false,
      exerciciosPorGrupo: 3,
    },
    definicao: {
      id: 'definicao',
      label: 'Perda de Peso / Definição',
      resumo: '3–4 séries · 12–15+ reps · 45–60s descanso + Cardio finalizador',
      series: 3,
      reps: '12-15',
      descanso: 60,
      incluiCardio: true,
      exerciciosPorGrupo: 3,
    },
    forca: {
      id: 'forca',
      label: 'Força Pura',
      resumo: '4–5 séries · 4–6 reps · 150s descanso',
      series: 5,
      reps: '4-6',
      descanso: 150,
      incluiCardio: false,
      exerciciosPorGrupo: 3,
    },
  };

  /* Catálogo interno de contingência (usado somente enquanto window.BIBLIOTECA_EXERCICIOS não estiver carregado) */
  const CATALOGO_BASE_FALLBACK = [
    // Peitoral
    { id: 'ex-pei-1', nome: 'Supino Reto com Barra', categoria: 'Peitoral', modalidade: 'musculacao', equipamento: 'Barra', gif: './gifs/Peitoral/supino-reto-barra.gif' },
    { id: 'ex-pei-2', nome: 'Supino Inclinado com Halteres', categoria: 'Peitoral', modalidade: 'musculacao', equipamento: 'Halteres', gif: './gifs/Peitoral/supino-inclinado-halteres.gif' },
    { id: 'ex-pei-3', nome: 'Crucifixo na Máquina (Peck Deck)', categoria: 'Peitoral', modalidade: 'musculacao', equipamento: 'Máquina', gif: './gifs/Peitoral/peck-deck.gif' },
    { id: 'ex-pei-4', nome: 'Cross Over na Polia Alta', categoria: 'Peitoral', modalidade: 'musculacao', equipamento: 'Polia', gif: './gifs/Peitoral/crossover.gif' },
    { id: 'ex-pei-5', nome: 'Flexão de Braço Tradicional', categoria: 'Peitoral', modalidade: 'calistenia', equipamento: 'Peso Corporal', gif: './gifs/Peitoral/flexao-tradicional.gif' },
    { id: 'ex-pei-6', nome: 'Paralelas para Peitoral (Dips)', categoria: 'Peitoral', modalidade: 'calistenia', equipamento: 'Barras Paralelas', gif: './gifs/Peitoral/paralelas-peitoral.gif' },
    // Costas
    { id: 'ex-cos-1', nome: 'Puxada Aberta na Frente', categoria: 'Costas', modalidade: 'musculacao', equipamento: 'Polia', gif: './gifs/Costas/puxada-aberta.gif' },
    { id: 'ex-cos-2', nome: 'Remada Curvada com Barra', categoria: 'Costas', modalidade: 'musculacao', equipamento: 'Barra', gif: './gifs/Costas/remada-curvada.gif' },
    { id: 'ex-cos-3', nome: 'Remada Baixa Sentada (Triângulo)', categoria: 'Costas', modalidade: 'musculacao', equipamento: 'Polia', gif: './gifs/Costas/remada-baixa.gif' },
    { id: 'ex-cos-4', nome: 'Remada Unilateral com Halter', categoria: 'Costas', modalidade: 'musculacao', equipamento: 'Halteres', gif: './gifs/Costas/remada-serrote.gif' },
    { id: 'ex-cos-5', nome: 'Barra Fixa Pronada (Pull-up)', categoria: 'Costas', modalidade: 'calistenia', equipamento: 'Barra Fixa', gif: './gifs/Costas/barra-fixa-pronada.gif' },
    { id: 'ex-cos-6', nome: 'Remada Australiana na Barra', categoria: 'Costas', modalidade: 'calistenia', equipamento: 'Peso Corporal', gif: './gifs/Costas/remada-australiana.gif' },
    // Pernas
    { id: 'ex-per-1', nome: 'Agachamento Livre com Barra', categoria: 'Pernas', modalidade: 'musculacao', equipamento: 'Barra', gif: './gifs/Pernas/agachamento-livre.gif' },
    { id: 'ex-per-2', nome: 'Leg Press 45 Graus', categoria: 'Pernas', modalidade: 'musculacao', equipamento: 'Máquina', gif: './gifs/Pernas/leg-press-45.gif' },
    { id: 'ex-per-3', nome: 'Cadeira Extensora', categoria: 'Pernas', modalidade: 'musculacao', equipamento: 'Máquina', gif: './gifs/Pernas/cadeira-extensora.gif' },
    { id: 'ex-per-4', nome: 'Mesa Flexora', categoria: 'Pernas', modalidade: 'musculacao', equipamento: 'Máquina', gif: './gifs/Pernas/mesa-flexora.gif' },
    { id: 'ex-per-5', nome: 'Agachamento Búlgaro Corporal', categoria: 'Pernas', modalidade: 'calistenia', equipamento: 'Peso Corporal', gif: './gifs/Pernas/bulgaro-calistenia.gif' },
    { id: 'ex-per-6', nome: 'Avanço Alternado (Lunges)', categoria: 'Pernas', modalidade: 'calistenia', equipamento: 'Peso Corporal', gif: './gifs/Pernas/avanco-alternado.gif' },
    // Ombro
    { id: 'ex-omb-1', nome: 'Desenvolvimento com Halteres', categoria: 'Ombro', modalidade: 'musculacao', equipamento: 'Halteres', gif: './gifs/Ombro/desenvolvimento-halteres.gif' },
    { id: 'ex-omb-2', nome: 'Elevação Lateral com Halteres', categoria: 'Ombro', modalidade: 'musculacao', equipamento: 'Halteres', gif: './gifs/Ombro/elevacao-lateral.gif' },
    { id: 'ex-omb-3', nome: 'Crucifixo Inverso na Máquina', categoria: 'Ombro', modalidade: 'musculacao', equipamento: 'Máquina', gif: './gifs/Ombro/crucifixo-inverso.gif' },
    { id: 'ex-omb-4', nome: 'Flexão Pike (Ombros)', categoria: 'Ombro', modalidade: 'calistenia', equipamento: 'Peso Corporal', gif: './gifs/Ombro/pike-pushup.gif' },
    // Biceps
    { id: 'ex-bic-1', nome: 'Rosca Direta com Barra W', categoria: 'Biceps', modalidade: 'musculacao', equipamento: 'Barra W', gif: './gifs/Biceps/rosca-direta-w.gif' },
    { id: 'ex-bic-2', nome: 'Rosca Alternada com Halteres', categoria: 'Biceps', modalidade: 'musculacao', equipamento: 'Halteres', gif: './gifs/Biceps/rosca-alternada.gif' },
    { id: 'ex-bic-3', nome: 'Rosca Martelo com Halteres', categoria: 'Biceps', modalidade: 'musculacao', equipamento: 'Halteres', gif: './gifs/Biceps/rosca-martelo.gif' },
    { id: 'ex-bic-4', nome: 'Barra Fixa Supinada (Chin-up)', categoria: 'Biceps', modalidade: 'calistenia', equipamento: 'Barra Fixa', gif: './gifs/Biceps/chin-up.gif' },
    // Triceps
    { id: 'ex-tri-1', nome: 'Tríceps Pulley com Corda', categoria: 'Triceps', modalidade: 'musculacao', equipamento: 'Polia', gif: './gifs/Triceps/triceps-corda.gif' },
    { id: 'ex-tri-2', nome: 'Tríceps Testa com Barra W', categoria: 'Triceps', modalidade: 'musculacao', equipamento: 'Barra W', gif: './gifs/Triceps/triceps-testa.gif' },
    { id: 'ex-tri-3', nome: 'Tríceps Francês Unilateral', categoria: 'Triceps', modalidade: 'musculacao', equipamento: 'Halteres', gif: './gifs/Triceps/triceps-frances.gif' },
    { id: 'ex-tri-4', nome: 'Flexão Diamante', categoria: 'Triceps', modalidade: 'calistenia', equipamento: 'Peso Corporal', gif: './gifs/Triceps/flexao-diamante.gif' },
    { id: 'ex-tri-5', nome: 'Mergulho no Banco (Tríceps)', categoria: 'Triceps', modalidade: 'calistenia', equipamento: 'Peso Corporal', gif: './gifs/Triceps/mergulho-banco.gif' },
    // Abdômen
    { id: 'ex-abd-1', nome: 'Abdominal Supra na Polia', categoria: 'Abdômen', modalidade: 'musculacao', equipamento: 'Polia', gif: './gifs/Abdomen/abdominal-polia.gif' },
    { id: 'ex-abd-2', nome: 'Prancha Isométrica', categoria: 'Abdômen', modalidade: 'calistenia', equipamento: 'Peso Corporal', gif: './gifs/Abdomen/prancha.gif' },
    { id: 'ex-abd-3', nome: 'Elevação de Pernas na Barra Fixa', categoria: 'Abdômen', modalidade: 'calistenia', equipamento: 'Barra Fixa', gif: './gifs/Abdomen/elevacao-pernas-barra.gif' },
    { id: 'ex-abd-4', nome: 'Abdominal Infra no Solo', categoria: 'Abdômen', modalidade: 'calistenia', equipamento: 'Peso Corporal', gif: './gifs/Abdomen/abdominal-infra.gif' },
    // Antebraço
    { id: 'ex-ant-1', nome: 'Rosca de Punho com Barra', categoria: 'Antebraço', modalidade: 'musculacao', equipamento: 'Barra', gif: './gifs/Antebraco/rosca-punho.gif' },
    { id: 'ex-ant-2', nome: 'Rosca Inversa com Barra', categoria: 'Antebraço', modalidade: 'musculacao', equipamento: 'Barra', gif: './gifs/Antebraco/rosca-inversa.gif' },
    { id: 'ex-ant-3', nome: 'Sustentação na Barra Fixa (Dead Hang)', categoria: 'Antebraço', modalidade: 'calistenia', equipamento: 'Barra Fixa', gif: './gifs/Antebraco/dead-hang.gif' },
    // Eretores da Espinha
    { id: 'ex-ere-1', nome: 'Extensão Lombar no Banco Romano', categoria: 'Eretores da Espinha', modalidade: 'musculacao', equipamento: 'Banco Romano', gif: './gifs/Eretores/banco-romano.gif' },
    { id: 'ex-ere-2', nome: 'Levantamento Terra Romeno', categoria: 'Eretores da Espinha', modalidade: 'musculacao', equipamento: 'Barra', gif: './gifs/Eretores/terra-romeno.gif' },
    { id: 'ex-ere-3', nome: 'Superman Isométrico no Solo', categoria: 'Eretores da Espinha', modalidade: 'calistenia', equipamento: 'Peso Corporal', gif: './gifs/Eretores/superman.gif' },
    // Glúteo
    { id: 'ex-glu-1', nome: 'Elevação Pélvica com Barra', categoria: 'Glúteo', modalidade: 'musculacao', equipamento: 'Barra', gif: './gifs/Gluteo/elevacao-pelvica.gif' },
    { id: 'ex-glu-2', nome: 'Cadeira Abdutora', categoria: 'Glúteo', modalidade: 'musculacao', equipamento: 'Máquina', gif: './gifs/Gluteo/abdutora.gif' },
    { id: 'ex-glu-3', nome: 'Ponte de Glúteo Unilateral', categoria: 'Glúteo', modalidade: 'calistenia', equipamento: 'Peso Corporal', gif: './gifs/Gluteo/ponte-gluteo.gif' },
    // Panturrilha
    { id: 'ex-pan-1', nome: 'Panturrilha em Pé na Máquina', categoria: 'Panturrilha', modalidade: 'musculacao', equipamento: 'Máquina', gif: './gifs/Panturrilha/panturrilha-pe.gif' },
    { id: 'ex-pan-2', nome: 'Panturrilha Sentada (Solear)', categoria: 'Panturrilha', modalidade: 'musculacao', equipamento: 'Máquina', gif: './gifs/Panturrilha/panturrilha-sentada.gif' },
    { id: 'ex-pan-3', nome: 'Elevação de Panturrilha no Degrau', categoria: 'Panturrilha', modalidade: 'calistenia', equipamento: 'Peso Corporal', gif: './gifs/Panturrilha/panturrilha-degrau.gif' },
    // Trapézio
    { id: 'ex-tra-1', nome: 'Encolhimento com Halteres', categoria: 'Trapézio', modalidade: 'musculacao', equipamento: 'Halteres', gif: './gifs/Trapezio/encolhimento-halteres.gif' },
    { id: 'ex-tra-2', nome: 'Remada Alta na Polia', categoria: 'Trapézio', modalidade: 'musculacao', equipamento: 'Polia', gif: './gifs/Trapezio/remada-alta.gif' },
    { id: 'ex-tra-3', nome: 'Retração Escapular na Barra', categoria: 'Trapézio', modalidade: 'calistenia', equipamento: 'Barra Fixa', gif: './gifs/Trapezio/retracao-escapular.gif' },
    // Cardio Academia
    { id: 'ex-car-1', nome: 'Esteira Inclinada (Caminhada Forte)', categoria: 'Cardio Academia', modalidade: 'aerobico', equipamento: 'Esteira', gif: './gifs/Cardio Academia/esteira-inclinada.gif' },
    { id: 'ex-car-2', nome: 'Bicicleta Ergométrica HIIT', categoria: 'Cardio Academia', modalidade: 'aerobico', equipamento: 'Bicicleta', gif: './gifs/Cardio Academia/bike-hiit.gif' },
    { id: 'ex-car-3', nome: 'Simulador de Escada', categoria: 'Cardio Academia', modalidade: 'aerobico', equipamento: 'Escada', gif: './gifs/Cardio Academia/escada.gif' },
    { id: 'ex-car-4', nome: 'Remo Ergométrico (Concept2)', categoria: 'Cardio Academia', modalidade: 'aerobico', equipamento: 'Remo', gif: './gifs/Cardio Academia/remo.gif' },
  ];

  /* ========================================================================
     1. FUNÇÕES PURAS DE DOMÍNIO (Exportadas para Testes Unitários e UI)
     ======================================================================== */

  function getLocalDateKey(dateObj) {
    const d = dateObj ? new Date(dateObj) : new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function diffDaysBetweenKeys(olderKey, newerKey) {
    if (!olderKey || !newerKey) return null;
    const [y1, m1, d1] = olderKey.split('-').map(Number);
    const [y2, m2, d2] = newerKey.split('-').map(Number);
    const t1 = Date.UTC(y1, m1 - 1, d1);
    const t2 = Date.UTC(y2, m2 - 1, d2);
    return Math.round((t2 - t1) / 86400000);
  }

  function normalizeText(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  function normalizeCategory(rawCat) {
    const norm = normalizeText(rawCat);
    const map = {
      abdomen: 'Abdômen',
      antebraco: 'Antebraço',
      biceps: 'Biceps',
      'cardio academia': 'Cardio Academia',
      cardio: 'Cardio Academia',
      aerobico: 'Cardio Academia',
      costas: 'Costas',
      dorsais: 'Costas',
      'eretores da espinha': 'Eretores da Espinha',
      lombar: 'Eretores da Espinha',
      gluteo: 'Glúteo',
      gluteos: 'Glúteo',
      ombro: 'Ombro',
      ombros: 'Ombro',
      deltoides: 'Ombro',
      panturrilha: 'Panturrilha',
      panturrilhas: 'Panturrilha',
      peitoral: 'Peitoral',
      peito: 'Peitoral',
      pernas: 'Pernas',
      perna: 'Pernas',
      quadriceps: 'Pernas',
      trapezio: 'Trapézio',
      triceps: 'Triceps',
    };
    if (map[norm]) return map[norm];
    const found = CATEGORIAS_MUSCULARES.find((c) => normalizeText(c) === norm);
    return found || rawCat || 'Peitoral';
  }

  function normalizeExerciseItem(item, index) {
    const categoria = normalizeCategory(item.categoria || item.grupo || item.pasta || item.category);
    let modalidade = normalizeText(item.modalidade || item.tipo || item.modality);
    if (modalidade.includes('calist') || modalidade.includes('funcional') || modalidade.includes('corporal')) {
      modalidade = 'calistenia';
    } else if (modalidade.includes('aero') || modalidade.includes('cardio') || categoria === 'Cardio Academia') {
      modalidade = 'aerobico';
    } else {
      modalidade = 'musculacao';
    }
    return {
      id: item.id || `bib-${index}-${normalizeText(item.nome || item.name).replace(/[^a-z0-9]+/g, '-')}`,
      nome: item.nome || item.name || `Exercício ${index + 1}`,
      categoria,
      modalidade,
      equipamento:
        item.equipamento ||
        item.equipment ||
        (modalidade === 'calistenia' ? 'Peso Corporal' : modalidade === 'aerobico' ? 'Cardio' : 'Academia'),
      gif: item.gif || item.imagem || item.src || item.path || item.arquivo || '',
      custom: Boolean(item.custom),
    };
  }

  function xpForNextLevel(level) {
    return Math.round(200 * Math.pow(1.22, Math.max(0, level - 1)));
  }

  function getPatenteForLevel(level) {
    let patente = PATENTES_RPG[0].nome;
    for (let i = 0; i < PATENTES_RPG.length; i++) {
      if (level >= PATENTES_RPG[i].minLevel) {
        patente = PATENTES_RPG[i].nome;
      }
    }
    return patente;
  }

  function calculateLevelInfo(totalXp) {
    const safeXp = Math.max(0, Math.floor(Number(totalXp) || 0));
    let level = 1;
    let remaining = safeXp;
    let needed = xpForNextLevel(level);
    while (remaining >= needed && level < 100) {
      remaining -= needed;
      level += 1;
      needed = xpForNextLevel(level);
    }
    const percent = Math.min(100, Math.round((remaining / needed) * 100));
    return {
      totalXp: safeXp,
      level,
      patente: getPatenteForLevel(level),
      xpIntoLevel: remaining,
      xpForNext: needed,
      percent,
    };
  }

  function advanceStreak(streakState, todayKey) {
    const current = {
      count: Number(streakState && streakState.count) || 0,
      lastDate: (streakState && streakState.lastDate) || null,
      restDays: Array.isArray(streakState && streakState.restDays)
        ? [...streakState.restDays]
        : [],
    };
    const today = todayKey || getLocalDateKey();
    if (!current.lastDate) {
      return { ...current, count: 1, lastDate: today };
    }
    const diff = diffDaysBetweenKeys(current.lastDate, today);
    if (diff === 0) {
      return current;
    }
    if (diff === 1) {
      return { ...current, count: current.count + 1, lastDate: today };
    }
    // Verifica se todos os dias intermediários foram marcados como Dia de Descanso Programado
    if (diff > 1) {
      let allIntermediateRest = true;
      const [y, m, d] = current.lastDate.split('-').map(Number);
      for (let step = 1; step < diff; step++) {
        const dt = new Date(Date.UTC(y, m - 1, d + step));
        const key = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
        if (!current.restDays.includes(key)) {
          allIntermediateRest = false;
          break;
        }
      }
      if (allIntermediateRest) {
        return { ...current, count: current.count + 1, lastDate: today };
      }
    }
    return { ...current, count: 1, lastDate: today };
  }

  function activateRestDay(streakState, todayKey) {
    const today = todayKey || getLocalDateKey();
    const restDays = Array.isArray(streakState && streakState.restDays)
      ? [...streakState.restDays]
      : [];
    const alreadyRest = restDays.includes(today);
    if (!alreadyRest) {
      restDays.push(today);
    }
    // Se já houve atividade ontem ou hoje, preserva/mantém a ofensiva intacta
    const count = Number(streakState && streakState.count) || 0;
    const lastDate = (streakState && streakState.lastDate) || null;
    const diff = lastDate ? diffDaysBetweenKeys(lastDate, today) : null;
    const preservedCount = diff === 0 || diff === 1 ? Math.max(1, count) : Math.max(1, count || 1);
    return {
      count: preservedCount,
      lastDate: lastDate || today,
      restDays,
      isTodayRest: true,
    };
  }

  function calculateAge(birthDateStr, referenceDate) {
    if (!birthDateStr) return 28;
    const parts = birthDateStr.split('-').map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return 28;
    const ref = referenceDate ? new Date(referenceDate) : new Date();
    let age = ref.getFullYear() - parts[0];
    const mDiff = ref.getMonth() + 1 - parts[1];
    if (mDiff < 0 || (mDiff === 0 && ref.getDate() < parts[2])) {
      age -= 1;
    }
    return Math.max(10, Math.min(110, age));
  }

  function calculatePollock7({ sexo, idade, dobras }) {
    const keys = [
      'triceps',
      'subescapular',
      'peitoral',
      'axilarMedia',
      'supraIliaca',
      'abdominal',
      'coxa',
    ];
    let soma = 0;
    for (let i = 0; i < keys.length; i++) {
      const val = Number(dobras && dobras[keys[i]]);
      if (!val || val <= 0) {
        return { valid: false, somaDobras: 0, bodyFat: null };
      }
      soma += val;
    }
    const age = Math.max(12, Math.min(100, Number(idade) || 28));
    const isFemale = normalizeText(sexo).startsWith('f');
    let dc;
    if (isFemale) {
      dc = 1.097 - 0.00046971 * soma + 0.00000056 * soma * soma - 0.00012828 * age;
    } else {
      dc = 1.112 - 0.00043499 * soma + 0.00000055 * soma * soma - 0.00028826 * age;
    }
    const rawBf = 495 / dc - 450;
    const bodyFat = Number(Math.max(2, Math.min(65, rawBf)).toFixed(1));
    return {
      valid: true,
      somaDobras: Number(soma.toFixed(1)),
      densidadeCorporal: Number(dc.toFixed(4)),
      bodyFat,
    };
  }

  function calculateBodyComposition(pesoKg, alturaCm, gorduraPct) {
    const peso = Number(pesoKg) || 0;
    const alturaM = (Number(alturaCm) || 0) / 100;
    const bf = gorduraPct !== null && gorduraPct !== undefined && gorduraPct !== '' ? Number(gorduraPct) : null;
    const imc = peso > 0 && alturaM > 0 ? Number((peso / (alturaM * alturaM)).toFixed(1)) : null;
    const massaMagra =
      peso > 0 && bf !== null && !isNaN(bf)
        ? Number((peso * (1 - bf / 100)).toFixed(1))
        : null;
    const massaGorda =
      peso > 0 && massaMagra !== null ? Number((peso - massaMagra).toFixed(1)) : null;
    return { imc, massaMagra, massaGorda };
  }

  function calculateCardioXp(minutos) {
    const mins = Math.max(0, Number(minutos) || 0);
    if (mins <= 0) return 0;
    const blocos15 = Math.floor(mins / 15);
    return blocos15 > 0 ? blocos15 * 40 : 15;
  }

  function shuffleWithRng(list, rng) {
    const arr = [...list];
    const rand = typeof rng === 'function' ? rng : Math.random;
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  const FOCOS_ANATOMICOS = [
    { id: 'equilibrado', label: 'Equilibrado (Geral)', grupos: [] },
    { id: 'peito_superior', label: 'Peitoral Superior (Clavicular)', grupos: ['Peito'] },
    { id: 'gluteos_max', label: 'Glúteos (Máximo & Médio)', grupos: ['Glúteos', 'Pernas'] },
    { id: 'quadriceps', label: 'Quadríceps (Ênfase Anterior)', grupos: ['Pernas'] },
    { id: 'posteriores', label: 'Posteriores & Cadeia Posterior', grupos: ['Pernas', 'Glúteos'] },
    { id: 'biceps_longa', label: 'Bíceps (Cabeça Longa / Pico)', grupos: ['Bíceps'] },
    { id: 'ombro_lateral', label: 'Ombros (Deltoide Lateral)', grupos: ['Ombros'] },
    { id: 'costas_largura', label: 'Costas (Largura / Dorsais)', grupos: ['Costas'] },
  ];

  function analyzeUserBiometrics(profile, assessments) {
    const p = profile || {};
    const list = Array.isArray(assessments)
      ? assessments.slice().sort((a, b) => (a.date > b.date ? 1 : -1))
      : [];
    const latest = list.length > 0 ? list[list.length - 1] : null;

    const idade = calculateAge(p.dataNascimento);
    const sexo = normalizeText(p.sexo).startsWith('f') ? 'feminino' : 'masculino';
    const alturaCm = Number(p.alturaCm) || 0;
    const pesoKg = latest && latest.pesoKg ? Number(latest.pesoKg) : 0;
    const bf = latest && latest.gorduraPct !== null && latest.gorduraPct !== undefined ? Number(latest.gorduraPct) : null;
    const imc = latest && latest.imc ? Number(latest.imc) : (pesoKg > 0 && alturaCm > 0 ? Number((pesoKg / ((alturaCm / 100) ** 2)).toFixed(1)) : null);
    const circ = (latest && latest.circunferencias) || {};
    const rcq = circ.cintura && circ.quadril ? Number((Number(circ.cintura) / Number(circ.quadril)).toFixed(2)) : null;

    const bfAlto = bf !== null ? (sexo === 'feminino' ? bf >= 28 : bf >= 20) : (imc !== null && imc >= 27);
    const bfBaixo = bf !== null ? (sexo === 'feminino' ? bf <= 20 : bf <= 13) : false;
    const pesoAltoParaCalistenia = imc !== null && imc >= 27.5;
    const masterAge = idade >= 45;

    return {
      hasAssessment: Boolean(latest),
      date: latest ? latest.date : null,
      idade,
      sexo,
      alturaCm,
      pesoKg,
      bf,
      imc,
      massaMagra: latest ? latest.massaMagraKg : null,
      circ,
      rcq,
      bfAlto,
      bfBaixo,
      pesoAltoParaCalistenia,
      masterAge,
    };
  }

  function scoreExerciseBiomechanics(ex, { grupo, objetivo, focoAnatomico, bio }) {
    const n = normalizeText(ex.nome || '');
    let score = 10;

    if (focoAnatomico === 'peito_superior' && grupo === 'Peito') {
      if (n.includes('inclinad') || n.includes('polia baixa') || n.includes('declinada')) score += 35;
      else if (n.includes('crucifixo') || n.includes('voador') || n.includes('cross')) score += 12;
    } else if (focoAnatomico === 'gluteos_max' && (grupo === 'Glúteos' || grupo === 'Pernas')) {
      if (n.includes('pelvica') || n.includes('hip thrust') || n.includes('gluteo') || n.includes('coice') || n.includes('bulgaro') || n.includes('abdutor')) score += 35;
      else if (n.includes('stiff') || n.includes('afundo') || n.includes('passada') || n.includes('sumo')) score += 20;
    } else if (focoAnatomico === 'quadriceps' && grupo === 'Pernas') {
      if (n.includes('extensora') || n.includes('agachamento') || n.includes('leg press') || n.includes('hack') || n.includes('sissy') || n.includes('afundo')) score += 32;
    } else if (focoAnatomico === 'posteriores' && (grupo === 'Pernas' || grupo === 'Glúteos')) {
      if (n.includes('flexora') || n.includes('stiff') || n.includes('romeno') || n.includes('rdl') || n.includes('bom dia')) score += 35;
    } else if (focoAnatomico === 'biceps_longa' && grupo === 'Bíceps') {
      if (n.includes('inclinad') || n.includes('martelo') || n.includes('w') || n.includes('polia') || n.includes('direta')) score += 30;
    } else if (focoAnatomico === 'ombro_lateral' && grupo === 'Ombros') {
      if (n.includes('lateral') || n.includes('arnold') || n.includes('desenvolvimento')) score += 32;
    } else if (focoAnatomico === 'costas_largura' && grupo === 'Costas') {
      if (n.includes('puxada') || n.includes('barra fixa') || n.includes('pulldown') || n.includes('serrote')) score += 32;
    }

    const isCompound =
      n.includes('supino') ||
      n.includes('agachamento') ||
      n.includes('leg press') ||
      n.includes('puxada') ||
      n.includes('remada') ||
      n.includes('barra fixa') ||
      n.includes('desenvolvimento') ||
      n.includes('stiff') ||
      n.includes('terra') ||
      n.includes('pelvica') ||
      n.includes('paralela') ||
      n.includes('afundo') ||
      n.includes('bulgaro');

    if (objetivo === 'forca') {
      score += isCompound ? 28 : -8;
    } else if (objetivo === 'hipertrofia') {
      score += isCompound ? 16 : 6;
    } else if (objetivo === 'definicao') {
      score += isCompound ? 18 : 8;
    }

    if (bio.sexo === 'feminino' && (grupo === 'Glúteos' || grupo === 'Pernas')) {
      if (n.includes('pelvica') || n.includes('abdutor') || n.includes('bulgaro') || n.includes('stiff') || n.includes('gluteo')) {
        score += 14;
      }
    }
    if (bio.masterAge && (n.includes('maquina') || n.includes('polia') || n.includes('articulado') || n.includes('cadeira') || n.includes('mesa'))) {
      score += 10;
    }

    return score;
  }

  function buildExecutionPrescription({ ex, indexInGroup, objetivo, mesclarCalistenia, focoAnatomico, bio, baseCfg }) {
    const n = normalizeText(ex.nome || '');
    let series = Number(baseCfg.series) || 3;
    let reps = String(baseCfg.reps || '8-12');
    let descanso = Number(baseCfg.descanso) || 90;
    let cadencia = 'Cadenciado 3-1-2';
    let dicaTecnica = 'Amplitude máxima com controle excêntrico e sem impulso.';

    if (objetivo === 'forca') {
      series = indexInGroup === 0 ? 5 : 4;
      reps = indexInGroup === 0 ? '4-6' : '6-8';
      descanso = indexInGroup === 0 ? 150 : 120;
      cadencia = 'Strong 2-1-X (Concêntrica Explosiva)';
      dicaTecnica = 'Pausa de 1s na transição para eliminar rebote e acelere a subida com carga alta.';
    } else if (objetivo === 'definicao') {
      series = bio.bfAlto ? 4 : 3;
      reps = ex.modalidade === 'calistenia' ? '15-20' : '12-15';
      descanso = bio.bfAlto ? 45 : 60;
      cadencia = 'Metabólico Contínuo 2-0-1';
      dicaTecnica = 'Mantenha tensão constante sem travar as articulações no topo para elevar o gasto calórico.';
    } else {
      series = indexInGroup <= 1 ? 4 : 3;
      reps = indexInGroup === 0 ? '8-10' : indexInGroup === 1 ? '10-12' : '12-15';
      descanso = bio.bfAlto ? 75 : 90;
      if (indexInGroup === 0) {
        cadencia = 'Tensão Mecânica 3-1-2';
        dicaTecnica = 'Carga desafiadora com descida controlada em 3s e 1s de pausa no ponto de maior alongamento.';
      } else if (n.includes('pelvica') || n.includes('abdutor') || n.includes('elevacao') || n.includes('voador') || n.includes('crucifixo') || n.includes('extensora') || n.includes('flexora')) {
        cadencia = 'Cadenciado 2-2-1 (Pico Isométrico)';
        dicaTecnica = 'Segure 2 segundos no pico máximo de contração em cada repetição para recrutamento fibrilar.';
      } else {
        cadencia = 'Controle Excêntrico 4-0-1';
        dicaTecnica = 'Segure a fase negativa por 4 segundos completos e suba firme sem roubar com o tronco.';
      }
    }

    if (focoAnatomico === 'peito_superior' && (n.includes('inclinad') || n.includes('polia baixa'))) {
      dicaTecnica = 'Cotovelos levemente fechados (~45°), escápulas retraídas e foco em empurrar para cima e para dentro (feixe clavicular).';
    } else if ((focoAnatomico === 'gluteos_max' || bio.sexo === 'feminino') && (n.includes('pelvica') || n.includes('gluteo') || n.includes('abdutor'))) {
      cadencia = 'Cadenciado 2-2-1 (Pico Glúteo 2s)';
      dicaTecnica = 'Retroversão pélvica no topo, queixo próximo ao peito e pausa de 2s esmagando o glúteo.';
    } else if (mesclarCalistenia && ex.modalidade === 'calistenia') {
      if (bio.pesoAltoParaCalistenia) {
        reps = objetivo === 'forca' ? '6-8' : '8-12';
        dicaTecnica = 'Peso corporal ajustado: priorize amplitude controlada e, se necessário, use apoio/elástico para manter a técnica.';
      } else {
        dicaTecnica = 'Cadeia cinética fechada: core travado, escápulas estabilizadas e execução próxima à falha técnica.';
      }
    }

    if (bio.masterAge && descanso < 75) {
      descanso = 75;
    }

    return { series, reps, descanso, cadencia, dicaTecnica };
  }

  function buildWorkoutWithBot({
    catalog,
    objetivo,
    grupos,
    mesclarCalistenia,
    focoAnatomico,
    profile,
    assessments,
    rng,
  }) {
    const cfg = OBJETIVOS_CONFIG[objetivo] || OBJETIVOS_CONFIG.hipertrofia;
    const selectedGroups = (grupos || []).filter((g) => CATEGORIAS_MUSCULARES.includes(g));
    if (selectedGroups.length === 0) {
      return { nomeSugerido: '', objetivo: cfg.id, grupos: [], exercicios: [], parecerTecnico: null };
    }

    const bio = analyzeUserBiometrics(profile, assessments);
    const foco = focoAnatomico || 'equilibrado';
    const strengthGroups = selectedGroups.filter((g) => g !== 'Cardio Academia');
    const exercicios = [];
    const usedIds = new Set();

    const perGroup =
      strengthGroups.length === 1
        ? 4
        : strengthGroups.length === 2
        ? 3
        : 2;

    const pickWeighted = (list, count, grupo) => {
      if (list.length <= count) return list.slice();
      const scored = list.map((item) => {
        const base = scoreExerciseBiomechanics(item, { grupo, objetivo: cfg.id, focoAnatomico: foco, bio });
        const jitter = (typeof rng === 'function' ? rng() : Math.random()) * 8;
        return { item, total: base + jitter };
      });
      scored.sort((a, b) => b.total - a.total);
      return scored.slice(0, count).map((s) => s.item);
    };

    let bisetCounter = 0;
    const bisetLetters = ['Bi-set A', 'Bi-set B', 'Bi-set C'];

    strengthGroups.forEach((grupo) => {
      const pool = catalog.filter((ex) => ex.categoria === grupo);
      const muscPool = pool.filter((ex) => ex.modalidade !== 'calistenia');
      const calPool = pool.filter((ex) => ex.modalidade === 'calistenia');

      let chosen = [];
      if (mesclarCalistenia && calPool.length > 0) {
        const calTarget = Math.max(1, Math.min(calPool.length, Math.round(perGroup * 0.4)));
        const muscTarget = Math.max(0, perGroup - calTarget);
        chosen = [
          ...pickWeighted(muscPool, muscTarget, grupo),
          ...pickWeighted(calPool, calTarget, grupo),
        ];
        if (chosen.length < perGroup) {
          const extras = pickWeighted(
            [...muscPool, ...calPool].filter((e) => !chosen.some((c) => c.id === e.id)),
            perGroup - chosen.length,
            grupo
          );
          chosen = chosen.concat(extras);
        }
      } else {
        chosen = pickWeighted(muscPool, perGroup, grupo);
        if (chosen.length < perGroup) {
          const extras = pickWeighted(
            calPool.filter((e) => !chosen.some((c) => c.id === e.id)),
            perGroup - chosen.length,
            grupo
          );
          chosen = chosen.concat(extras);
        }
      }

      chosen.sort(
        (a, b) =>
          scoreExerciseBiomechanics(b, { grupo, objetivo: cfg.id, focoAnatomico: foco, bio }) -
          scoreExerciseBiomechanics(a, { grupo, objetivo: cfg.id, focoAnatomico: foco, bio })
      );

      const groupStartIdx = exercicios.length;
      chosen.forEach((ex, idxInGroup) => {
        if (!usedIds.has(ex.id)) {
          usedIds.add(ex.id);
          const presc = buildExecutionPrescription({
            ex,
            indexInGroup: idxInGroup,
            objetivo: cfg.id,
            mesclarCalistenia: Boolean(mesclarCalistenia),
            focoAnatomico: foco,
            bio,
            baseCfg: cfg,
          });
          exercicios.push({
            exerciseId: ex.id,
            bisetGroup: null,
            nome: ex.nome,
            categoria: ex.categoria,
            modalidade: ex.modalidade,
            equipamento: ex.equipamento,
            gif: ex.gif,
            series: presc.series,
            reps: presc.reps,
            descanso: presc.descanso,
            cadencia: presc.cadencia,
            dicaTecnica: presc.dicaTecnica,
          });
        }
      });

      const addedCount = exercicios.length - groupStartIdx;
      if (addedCount >= 2 && bisetCounter < bisetLetters.length) {
        if (cfg.id === 'definicao' && addedCount >= 2) {
          const label = bisetLetters[bisetCounter++];
          exercicios[exercicios.length - 2].bisetGroup = label;
          exercicios[exercicios.length - 1].bisetGroup = label;
          exercicios[exercicios.length - 2].descanso = 0;
          exercicios[exercicios.length - 1].descanso = bio.bfAlto ? 45 : 60;
        } else if (cfg.id === 'hipertrofia' && addedCount >= 3) {
          const label = bisetLetters[bisetCounter++];
          exercicios[groupStartIdx + 1].bisetGroup = label;
          exercicios[groupStartIdx + 2].bisetGroup = label;
          exercicios[groupStartIdx + 1].descanso = 0;
          exercicios[groupStartIdx + 2].descanso = bio.bfAlto ? 75 : 90;
        }
      }
    });

    if (cfg.incluiCardio || selectedGroups.includes('Cardio Academia')) {
      const cardioPool = catalog.filter((ex) => ex.categoria === 'Cardio Academia');
      const cardioChosen = shuffleWithRng(cardioPool, rng).slice(
        0,
        selectedGroups.includes('Cardio Academia') && strengthGroups.length === 0 ? 3 : 1
      );
      const cardioMins = bio.bfAlto || (bio.imc && bio.imc >= 26) ? '20-25 min' : '15-20 min';
      const cardioDica =
        cfg.id === 'definicao'
          ? 'HIIT moderado (1 min ritmo forte / 1 min recuperação ativa) ou Zona 2 contínua (65–75% FCmáx) para oxidação lipídica.'
          : 'Cardio regenerativo em Zona 2 leve para condicionamento sem interferir na hipertrofia.';
      cardioChosen.forEach((fin) => {
        if (!usedIds.has(fin.id)) {
          usedIds.add(fin.id);
          exercicios.push({
            exerciseId: fin.id,
            bisetGroup: null,
            nome: fin.nome,
            categoria: fin.categoria,
            modalidade: fin.modalidade,
            equipamento: fin.equipamento,
            gif: fin.gif,
            series: 1,
            reps: cardioMins,
            descanso: 45,
            cadencia: cfg.id === 'definicao' ? 'HIIT / Zona 2 Lipolítica' : 'Zona 2 Regenerativa',
            dicaTecnica: cardioDica,
            isFinisher: true,
          });
        }
      });
    }

    const bioNotes = [];
    if (bio.hasAssessment) {
      const parts = [];
      if (bio.pesoKg) parts.push(`${bio.pesoKg} kg`);
      if (bio.imc) parts.push(`IMC ${bio.imc}`);
      if (bio.bf !== null) parts.push(`${bio.bf}% gordura`);
      if (bio.massaMagra) parts.push(`${bio.massaMagra} kg massa magra`);
      bioNotes.push(`Avaliação (${bio.date ? bio.date.split('-').reverse().join('/') : 'atual'}): ${parts.join(' · ')}.`);
    } else {
      bioNotes.push('Nenhuma avaliação física cadastrada ainda — usando parâmetros padrão para seu perfil.');
    }

    if (cfg.id === 'definicao') {
      bioNotes.push(
        bio.bfAlto
          ? 'Estratégia: densidade metabólica alta com Bi-set, descansos curtos (45s) e cardio finalizador de 20–25 min para maximizar gasto calórico preservando massa magra.'
          : 'Estratégia: definição muscular mantendo cargas moderadas-altas, Bi-set metabólico e cardio finalizador para preservar volume conquistado.'
      );
    } else if (cfg.id === 'forca') {
      bioNotes.push('Estratégia: prioridade neural em compostos multiarticulares (4–6 reps), descanso pleno (120–150s) e fase concêntrica explosiva (Strong 2-1-X).');
    } else {
      bioNotes.push(
        bio.bfAlto
          ? 'Estratégia: hipertrofia limpa com tensão mecânica no 1º exercício, Bi-set de ângulos complementares e descanso controlado (75s) para otimizar composição corporal.'
          : 'Estratégia: hipertrofia máxima com composto pesado de abertura, Bi-set de pré/pós-exaustão e tempo sob tensão cadenciado.'
      );
    }

    if (mesclarCalistenia) {
      bioNotes.push(
        bio.pesoAltoParaCalistenia
          ? 'Modo Híbrido: calistenia dosada ao peso corporal atual para proteger articulações e manter falha técnica limpa.'
          : 'Modo Híbrido: combinação de cadeia cinética fechada (calistenia) com sobrecarga externa para recrutamento estabilizador.'
      );
    }

    const focoObj = FOCOS_ANATOMICOS.find((f) => f.id === foco);
    if (focoObj && focoObj.id !== 'equilibrado') {
      bioNotes.push(`Ênfase anatômica ativa: ${focoObj.label}.`);
    }

    const gruposLabel =
      selectedGroups.length <= 2
        ? selectedGroups.join(' + ')
        : `${selectedGroups[0]} + ${selectedGroups[1]} (+${selectedGroups.length - 2})`;

    const focoSuffix = focoObj && focoObj.id !== 'equilibrado' ? ` · ${focoObj.label.split(' (')[0]}` : '';

    return {
      nomeSugerido: `${gruposLabel} (${cfg.label.split(' / ')[0]}${focoSuffix})`,
      objetivo: cfg.id,
      grupos: selectedGroups,
      mesclarCalistenia: Boolean(mesclarCalistenia),
      focoAnatomico: foco,
      parecerTecnico: bioNotes.join(' '),
      exercicios,
    };
  }

  function rerollExerciseInDraft({ catalog, currentExercise, excludedIds, preferCalistenia, rng }) {
    const excludeSet = new Set(excludedIds || []);
    excludeSet.add(currentExercise.exerciseId);
    let candidates = catalog.filter(
      (ex) => ex.categoria === currentExercise.categoria && !excludeSet.has(ex.id)
    );
    if (candidates.length === 0) {
      candidates = catalog.filter(
        (ex) => ex.categoria === currentExercise.categoria && ex.id !== currentExercise.exerciseId
      );
    }
    if (candidates.length === 0) return currentExercise;
    if (preferCalistenia) {
      const calCandidates = candidates.filter((c) => c.modalidade === 'calistenia');
      if (calCandidates.length > 0) candidates = calCandidates;
    }
    const shuffled = shuffleWithRng(candidates, rng);
    const next = shuffled[0];
    return {
      ...currentExercise,
      exerciseId: next.id,
      nome: next.nome,
      modalidade: next.modalidade,
      equipamento: next.equipamento,
      gif: next.gif,
    };
  }
  function decideSyncDirection(localUpdatedAt, cloudUpdatedAt, hasCloudRow) {
    if (!hasCloudRow) return 'push';
    const localTime = Date.parse(localUpdatedAt || '') || 0;
    const cloudTime = Date.parse(cloudUpdatedAt || '') || 0;
    if (cloudTime > localTime) return 'pull';
    if (localTime > cloudTime) return 'push';
    return 'equal';
  }

  const EvoFitEngine = {
    CATEGORIAS_MUSCULARES,
    COMPLEMENTARES_MAP,
    OBJETIVOS_CONFIG,
    CATALOGO_BASE_FALLBACK,
    getLocalDateKey,
    diffDaysBetweenKeys,
    normalizeText,
    normalizeCategory,
    normalizeExerciseItem,
    xpForNextLevel,
    getPatenteForLevel,
    calculateLevelInfo,
    advanceStreak,
    activateRestDay,
    calculateAge,
    calculatePollock7,
    calculateBodyComposition,
    calculateCardioXp,
    buildWorkoutWithBot,
    rerollExerciseInDraft,
    decideSyncDirection,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = EvoFitEngine;
  }

  // Se estiver rodando apenas em Node (testes unitários), encerra após exportar motor puro
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  window.EvoFitEngine = EvoFitEngine;

  /* ========================================================================
     2. FALLBACK OFFLINE DE ÍCONES SVG (Estilo Lucide, 100% funcional sem rede)
     ======================================================================== */

  const SVG_ICONS = {
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    dumbbell: '<path d="M14.4 14.4 9.6 9.6"/><path d="M18.657 21.485a2 2 0 1 1-2.829-2.828l-1.767 1.768a2 2 0 1 1-2.829-2.829l6.364-6.364a2 2 0 1 1 2.829 2.829l-1.768 1.767a2 2 0 1 1 2.828 2.829z"/><path d="m21.5 21.5-1.4-1.4"/><path d="M3.9 3.9 2.5 2.5"/><path d="M6.404 12.768a2 2 0 1 1-2.829-2.829l1.768-1.767a2 2 0 1 1-2.828-2.829l2.828-2.828a2 2 0 1 1 2.829 2.828l1.767-1.768a2 2 0 1 1 2.829 2.829z"/>',
    'book-open': '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    'trending-up': '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    'cloud-off': '<path d="m2 2 20 20"/><path d="M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193"/><path d="M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07"/>',
    'refresh-cw': '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    play: '<polygon points="6 3 20 12 6 21 6 3"/>',
    pause: '<rect width="4" height="16" x="6" y="4"/><rect width="4" height="16" x="14" y="4"/>',
    timer: '<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>',
    shuffle: '<path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/>',
    'volume-2': '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
    'volume-x': '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
    droplet: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
    activity: '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
    zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  };

  function iconSvg(name, size) {
    const s = size || 18;
    const body = SVG_ICONS[name] || SVG_ICONS.activity;
    return `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  function escapeHtml(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDaysAgo(dateKey) {
    if (!dateKey) return 'Nunca treinado';
    const diff = diffDaysBetweenKeys(dateKey, getLocalDateKey());
    if (diff === null) return 'Nunca treinado';
    if (diff <= 0) return 'Treinado hoje';
    if (diff === 1) return 'Há 1 dia';
    return `Há ${diff} dias`;
  }

  function formatDateBR(dateKey) {
    if (!dateKey || !dateKey.includes('-')) return dateKey || '—';
    const [y, m, d] = dateKey.split('-');
    return `${d}/${m}/${y}`;
  }

  /* ========================================================================
     3. ESTADO INICIAL DETERMINÍSTICO & PERSISTÊNCIA LOCALSTORAGE
     ======================================================================== */

  function createDefaultState() {
    const today = getLocalDateKey();

    return {
      schemaVersion: 1,
      updated_at: new Date().toISOString(),
      profile: {
        nome: 'Atleta',
        sexo: 'masculino',
        dataNascimento: '1995-01-01',
        alturaCm: 170,
        objetivo: 'hipertrofia',
        metaAguaMl: 2500,
      },
      gamification: {
        xp: 0,
        attributes: {
          forca: 0,
          resistencia: 0,
          vitalidade: 0,
          disciplina: 0,
        },
        streak: {
          count: 0,
          lastDate: null,
          restDays: [],
        },
        prsBroken: 0,
      },
      supplements: [
        { id: 'sup-1', nome: 'Creatina Monohidratada (5g)' },
        { id: 'sup-2', nome: 'Whey Protein (30g)' },
        { id: 'sup-3', nome: 'Multivitamínico + Vitamina D' },
      ],
      dailyLogs: {
        [today]: {
          supplementsChecked: [],
          waterMl: 0,
          waterGoalAwarded: false,
          sleepDone: false,
          dietDone: false,
        },
      },
      muscleLastTrained: {},
      workoutBlocks: [],
      exerciseRecords: {},
      workoutHistory: [],
      cardioHistory: [],
      customExercises: [],
      assessments: [],
      activeWorkout: null,
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const base = createDefaultState();
      return {
        ...base,
        ...parsed,
        profile: { ...base.profile, ...(parsed.profile || {}) },
        gamification: {
          ...base.gamification,
          ...(parsed.gamification || {}),
          attributes: {
            ...base.gamification.attributes,
            ...((parsed.gamification && parsed.gamification.attributes) || {}),
          },
          streak: {
            ...base.gamification.streak,
            ...((parsed.gamification && parsed.gamification.streak) || {}),
          },
        },
      };
    } catch (err) {
      return createDefaultState();
    }
  }

  function saveState(touchTimestamp) {
    if (touchTimestamp !== false) {
      state.updated_at = new Date().toISOString();
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      /* armazenamento cheio ou bloqueado */
    }
  }

  let state = loadState();

  /* Estado transitório da interface (não precisa ir para nuvem) */
  function loadSavedNavState() {
    try {
      const raw = sessionStorage.getItem('evofit_nav_v1');
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return null;
  }
  function saveNavState() {
    try {
      sessionStorage.setItem('evofit_nav_v1', JSON.stringify({
        activeTab: ui.activeTab,
        treinosSubTab: ui.treinosSubTab,
      }));
    } catch (e) {}
  }
  const _savedNav = loadSavedNavState();
  const ui = {
    activeTab: state.activeWorkout ? 'treinos' : ((_savedNav && _savedNav.activeTab) || 'hoje'),
    treinosSubTab: state.activeWorkout ? 'ativo' : ((_savedNav && _savedNav.treinosSubTab) || 'fichas'), // 'fichas' | 'bot' | 'cardio' | 'ativo'
    bot: {
      objetivo: 'hipertrofia',
      grupos: ['Peitoral', 'Triceps'],
      mesclarCalistenia: false,
      focoAnatomico: 'equilibrado',
      draft: null,
      nomeFicha: '',
    },
    biblioteca: {
      query: '',
      categoria: 'Todos',
      modalidade: 'todos',
      pageSize: 24,
    },
    timer: {
      secondsLeft: 0,
      totalSeconds: 0,
      running: false,
      muted: false,
      intervalId: null,
    },
    cloud: {
      status: 'local', // 'local' | 'syncing' | 'synced' | 'offline' | 'error'
      message: 'Modo offline / local',
      lastSyncAt: null,
    },
  };

  /* ========================================================================
     4. CATÁLOGO UNIFICADO (window.BIBLIOTECA_EXERCICIOS + Personalizados)
     ======================================================================== */

  function getFullCatalog() {
    const externalRaw = Array.isArray(window.BIBLIOTECA_EXERCICIOS)
      ? window.BIBLIOTECA_EXERCICIOS
      : [];
    const baseSource =
      externalRaw.length > 0
        ? externalRaw.map((item, idx) => normalizeExerciseItem(item, idx))
        : CATALOGO_BASE_FALLBACK.map((item, idx) => normalizeExerciseItem(item, idx));
    const customs = Array.isArray(state.customExercises)
      ? state.customExercises.map((item, idx) => normalizeExerciseItem({ ...item, custom: true }, idx))
      : [];
    return [...customs, ...baseSource];
  }

  function isUsingExternalLibrary() {
    return Array.isArray(window.BIBLIOTECA_EXERCICIOS) && window.BIBLIOTECA_EXERCICIOS.length > 0;
  }

  /* ========================================================================
     5. TEMA (Claro / Escuro / Sistema) & ÁUDIO (Web Audio API)
     ======================================================================== */

  function getThemePreference() {
    return localStorage.getItem(THEME_STORAGE_KEY) || 'system';
  }

  function applyTheme(pref) {
    const valid = ['light', 'dark', 'system'].includes(pref) ? pref : 'system';
    localStorage.setItem(THEME_STORAGE_KEY, valid);
    const prefersDark =
      window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = valid === 'dark' || (valid === 'system' && prefersDark);
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.setAttribute('data-theme-pref', valid);
    updateHeaderIcons();
  }

  function cycleTheme() {
    const order = ['system', 'light', 'dark'];
    const curr = getThemePreference();
    const next = order[(order.indexOf(curr) + 1) % order.length];
    applyTheme(next);
    const labels = { system: 'Tema: Padrão do Sistema', light: 'Tema: Claro', dark: 'Tema: Escuro' };
    showToast(labels[next]);
    if (ui.activeTab === 'perfil') renderCurrentTab();
  }

  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onMqChange = () => {
      if (getThemePreference() === 'system') applyTheme('system');
    };
    if (mq.addEventListener) mq.addEventListener('change', onMqChange);
    else if (mq.addListener) mq.addListener(onMqChange);
  }

  let audioCtx = null;
  function playAlertTone(kind) {
    if (ui.timer.muted) return;
    try {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextCtor) return;
      if (!audioCtx) audioCtx = new AudioContextCtor();
      const triggerNotes = () => {
        if (!audioCtx || audioCtx.state !== 'running') return;
        const now = audioCtx.currentTime;
        const notes =
          kind === 'levelup'
            ? [523.25, 659.25, 783.99, 1046.5]
            : kind === 'pr'
            ? [587.33, 880]
            : [740, 987.77, 740];
        notes.forEach((freq, i) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = kind === 'levelup' ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(freq, now + i * 0.13);
          gain.gain.setValueAtTime(0.001, now + i * 0.13);
          gain.gain.exponentialRampToValueAtTime(0.18, now + i * 0.13 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.13 + 0.16);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + i * 0.13);
          osc.stop(now + i * 0.13 + 0.18);
        });
      };
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().then(triggerNotes).catch(() => {});
      } else {
        triggerNotes();
      }
    } catch (e) {
      /* Web Audio bloqueado antes da interação */
    }
  }

  /* ========================================================================
     6. GAMIFICAÇÃO: XP, LEVEL UP, TOASTS & CONQUISTAS
     ======================================================================== */

  function showToast(message, xpDelta, isPR) {
    const layer = document.getElementById('xp-toast-layer');
    if (!layer) return;
    // Limita a pilha a no máximo 2 avisos simultâneos para não poluir a tela
    while (layer.children.length >= 2) {
      layer.firstElementChild.remove();
    }
    const el = document.createElement('div');
    el.className = `xp-toast${isPR ? ' is-pr' : ''}`;
    el.innerHTML = `${
      xpDelta
        ? `<span class="xp-toast-amount">${xpDelta > 0 ? '+' : ''}${xpDelta} XP</span>`
        : ''
    }<span>${escapeHtml(message)}</span>`;
    layer.appendChild(el);
    setTimeout(() => {
      el.classList.add('is-leaving');
      setTimeout(() => el.remove(), 220);
    }, 2200);
  }

  function showLevelUpModal(newLevel, newPatente) {
    const overlay = document.getElementById('levelup-overlay');
    if (!overlay) return;
    playAlertTone('levelup');
    overlay.innerHTML = `
      <div class="levelup-card">
        <div class="levelup-badge">
          <span class="level-shield-label">NÍVEL</span>
          <span style="font-family:var(--font-mono);font-size:2rem;font-weight:800;line-height:1">${newLevel}</span>
        </div>
        <h2 id="levelup-title" style="font-size:1.5rem">Subiu de Nível!</h2>
        <p style="color:var(--text-secondary);font-size:0.94rem">
          Você alcançou o <strong>Nível ${newLevel}</strong> com a patente <strong>${escapeHtml(newPatente)}</strong>. Continue mantendo sua consistência.
        </p>
        <button type="button" class="btn btn-primary btn-block" id="close-levelup-btn">
          Continuar Jornada
        </button>
      </div>
    `;
    overlay.classList.remove('hidden');
    const closeBtn = document.getElementById('close-levelup-btn');
    if (closeBtn) {
      closeBtn.focus();
      closeBtn.addEventListener('click', () => {
        overlay.classList.add('hidden');
        overlay.innerHTML = '';
      });
    }
  }

  function awardXP(amount, reason, attrKey, isPR) {
    const delta = Number(amount) || 0;
    if (delta === 0) return;
    const before = calculateLevelInfo(state.gamification.xp);
    state.gamification.xp = Math.max(0, state.gamification.xp + delta);
    if (attrKey && state.gamification.attributes[attrKey] !== undefined) {
      const attrDelta = Math.max(1, Math.round(Math.abs(delta) / 10)) * (delta > 0 ? 1 : -1);
      state.gamification.attributes[attrKey] = Math.max(0, state.gamification.attributes[attrKey] + attrDelta
      );
    }
    saveState();
    const after = calculateLevelInfo(state.gamification.xp);
    showToast(reason, delta, isPR);
    if (delta > 0 && after.level > before.level) {
      showLevelUpModal(after.level, after.patente);
    }
  }

  function getTodayLog() {
    const today = getLocalDateKey();
    if (!state.dailyLogs[today]) {
      state.dailyLogs[today] = {
        supplementsChecked: [],
        waterMl: 0,
        waterGoalAwarded: false,
        sleepDone: false,
        dietDone: false,
      };
    }
    return state.dailyLogs[today];
  }

  function getAchievementsStatus() {
    const lvl = calculateLevelInfo(state.gamification.xp).level;
    const workoutsCount = (state.workoutHistory || []).length;
    const cardioMins = (state.cardioHistory || []).reduce((acc, c) => acc + (Number(c.minutos) || 0), 0);
    const trainedGroups = Object.keys(state.muscleLastTrained || {}).length;
    const todaySupCount = (getTodayLog().supplementsChecked || []).length;
    const supTotal = (state.supplements || []).length;

    return [
      {
        id: 'ach-first',
        titulo: 'Primeiro Treino',
        descricao: 'Conclua ao menos 1 sessão de treino de força.',
        unlocked: workoutsCount >= 1,
        icon: 'dumbbell',
      },
      {
        id: 'ach-streak-7',
        titulo: 'Fogo Contínuo (7 Dias)',
        descricao: 'Alcance uma ofensiva de 7 dias consecutivos.',
        unlocked: (state.gamification.streak.count || 0) >= 7,
        icon: 'flame',
      },
      {
        id: 'ach-pr',
        titulo: 'Quebra de Recorde',
        descricao: 'Supere sua carga máxima anterior em qualquer exercício.',
        unlocked: (state.gamification.prsBroken || 0) >= 1,
        icon: 'zap',
      },
      {
        id: 'ach-sup',
        titulo: 'Protocolo em Dia',
        descricao: 'Marque todos os itens de suplementação do dia.',
        unlocked: supTotal > 0 && todaySupCount >= supTotal,
        icon: 'shield',
      },
      {
        id: 'ach-cardio',
        titulo: 'Coração de Ferro',
        descricao: 'Acumule 60 minutos ou mais de treino aeróbico.',
        unlocked: cardioMins >= 60,
        icon: 'activity',
      },
      {
        id: 'ach-eval',
        titulo: 'Mapeamento Corporal',
        descricao: 'Registre 2 ou mais avaliações físicas completas.',
        unlocked: (state.assessments || []).length >= 2,
        icon: 'trending-up',
      },
      {
        id: 'ach-rotacao',
        titulo: 'Mestre da Rotação',
        descricao: 'Treine pelo menos 6 grupos musculares distintos.',
        unlocked: trainedGroups >= 6,
        icon: 'award',
      },
      {
        id: 'ach-lvl5',
        titulo: 'Patente Praticante',
        descricao: 'Atinja o Nível 5 no sistema de progressão RPG.',
        unlocked: lvl >= 5,
        icon: 'award',
      },
    ];
  }

  /* ========================================================================
     7. CRONÔMETRO DE DESCANSO COM WEB AUDIO API
     ======================================================================== */

  function startRestTimer(seconds) {
    const secs = Math.max(5, Number(seconds) || 60);
    if (ui.timer.intervalId) clearInterval(ui.timer.intervalId);
    ui.timer.totalSeconds = secs;
    ui.timer.secondsLeft = secs;
    ui.timer.running = true;
    ui.timer.intervalId = setInterval(() => {
      if (!ui.timer.running) return;
      ui.timer.secondsLeft -= 1;
      if (ui.timer.secondsLeft <= 0) {
        ui.timer.secondsLeft = 0;
        ui.timer.running = false;
        clearInterval(ui.timer.intervalId);
        ui.timer.intervalId = null;
        playAlertTone('timer');
        showToast('Descanso concluído! Próxima série.');
      }
      renderRestTimerDock();
    }, 1000);
    renderRestTimerDock();
  }

  function stopRestTimer() {
    if (ui.timer.intervalId) clearInterval(ui.timer.intervalId);
    ui.timer.intervalId = null;
    ui.timer.running = false;
    ui.timer.secondsLeft = 0;
    ui.timer.totalSeconds = 0;
    renderRestTimerDock();
  }

  function toggleRestTimerPause() {
    if (ui.timer.secondsLeft <= 0) return;
    ui.timer.running = !ui.timer.running;
    renderRestTimerDock(true);
  }

  function addRestTimerSeconds(extra) {
    if (ui.timer.secondsLeft <= 0) {
      startRestTimer(extra);
      return;
    }
    ui.timer.secondsLeft += extra;
    ui.timer.totalSeconds = Math.max(ui.timer.totalSeconds, ui.timer.secondsLeft);
    renderRestTimerDock();
  }

  function formatTimerMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  function renderRestTimerDock(forceRebuild) {
    const dock = document.getElementById('rest-timer-dock');
    if (!dock) return;
    if (ui.timer.totalSeconds <= 0) {
      dock.classList.add('hidden');
      dock.innerHTML = '';
      dock.removeAttribute('data-mounted');
      return;
    }
    const pct =
      ui.timer.totalSeconds > 0
        ? Math.round((ui.timer.secondsLeft / ui.timer.totalSeconds) * 100)
        : 0;
    dock.classList.remove('hidden');

    // Atualiza apenas texto e barra durante o tick de 1s sem destruir os botões clicáveis
    if (!forceRebuild && dock.getAttribute('data-mounted') === '1') {
      const readout = dock.querySelector('.timer-readout');
      const fill = dock.querySelector('.xp-fill');
      if (readout) readout.textContent = formatTimerMMSS(ui.timer.secondsLeft);
      if (fill) fill.style.width = `${pct}%`;
      return;
    }

    dock.setAttribute('data-mounted', '1');
    dock.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px">
        <div style="display:flex;align-items:center;gap:10px">
          <span style="color:var(--accent)">${iconSvg('timer', 20)}</span>
          <div>
            <div style="font-size:0.74rem;color:var(--text-muted);font-weight:600">Descanso</div>
            <div class="timer-readout tabular-nums">${formatTimerMMSS(ui.timer.secondsLeft)}</div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:6px">
          <button type="button" class="btn btn-secondary btn-sm" data-action="timer-add-15" aria-label="Adicionar 15 segundos">+15s</button>
          <button type="button" class="icon-action-btn" data-action="timer-toggle" aria-label="${ui.timer.running ? 'Pausar cronômetro' : 'Retomar cronômetro'}">
            ${iconSvg(ui.timer.running ? 'pause' : 'play', 16)}
          </button>
          <button type="button" class="icon-action-btn" data-action="timer-mute" aria-label="${ui.timer.muted ? 'Ativar alerta sonoro' : 'Silenciar alerta sonoro'}">
            ${iconSvg(ui.timer.muted ? 'volume-x' : 'volume-2', 16)}
          </button>
          <button type="button" class="icon-action-btn" data-action="timer-close" aria-label="Fechar cronômetro">
            ${iconSvg('x', 16)}
          </button>
        </div>
      </div>
      <div class="xp-track xp-track-sm" style="margin-top:10px">
        <div class="xp-fill" style="width:${pct}%"></div>
      </div>
    `;
  }

  /* ========================================================================
     8. SINCRONIZAÇÃO SUPABASE (Multi-dispositivo Particular)
     ======================================================================== */

  function getCloudProfileId() {
    let saved = localStorage.getItem(CLOUD_PROFILE_STORAGE_KEY);
    if (!saved) {
      saved = 'perfil_' + Math.random().toString(36).substring(2, 8);
      localStorage.setItem(CLOUD_PROFILE_STORAGE_KEY, saved);
    }
    return saved;
  }

  function setCloudProfileId(id) {
    const cleaned = String(id || '').trim() || getCloudProfileId();
    localStorage.setItem(CLOUD_PROFILE_STORAGE_KEY, cleaned);
    return cleaned;
  }

  function getSupabaseConfig() {
    let override = null;
    try {
      const raw = localStorage.getItem(CLOUD_CONFIG_STORAGE_KEY);
      if (raw) override = JSON.parse(raw);
    } catch (e) {
      /* ignore */
    }
    const url = (override && override.url) || DEFAULT_SUPABASE_URL;
    const key = (override && override.anonKey) || DEFAULT_SUPABASE_ANON_KEY;
    const configured =
      Boolean(url && key) &&
      !url.includes('COLE_SUA_SUPABASE') &&
      !key.includes('COLE_SUA_SUPABASE') &&
      url.startsWith('http');
    return { url, key, configured };
  }

  async function syncWithSupabase(silent) {
    const cfg = getSupabaseConfig();
    if (!navigator.onLine) {
      ui.cloud = { status: 'offline', message: 'Sem conexão com a internet (dados salvos localmente)', lastSyncAt: ui.cloud.lastSyncAt };
      updateHeaderIcons();
      if (!silent) showToast('Sem internet: alterações salvas localmente.');
      if (ui.activeTab === 'perfil') renderCurrentTab();
      return;
    }
    if (!cfg.configured) {
      ui.cloud = {
        status: 'local',
        message: 'Configure DEFAULT_SUPABASE_URL e KEY no app.js (ou abaixo) para sincronizar na nuvem',
        lastSyncAt: ui.cloud.lastSyncAt,
      };
      updateHeaderIcons();
      if (!silent) showToast('Supabase ainda não configurado. Usando armazenamento local.');
      if (ui.activeTab === 'perfil') renderCurrentTab();
      return;
    }
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      ui.cloud = { status: 'offline', message: 'SDK Supabase indisponível offline', lastSyncAt: ui.cloud.lastSyncAt };
      updateHeaderIcons();
      if (!silent) showToast('SDK Supabase indisponível no modo offline.');
      if (ui.activeTab === 'perfil') renderCurrentTab();
      return;
    }

    const perfilId = getCloudProfileId();
    ui.cloud = { status: 'syncing', message: `Sincronizando ${perfilId}...`, lastSyncAt: ui.cloud.lastSyncAt };
    updateHeaderIcons();
    if (ui.activeTab === 'perfil') renderCurrentTab();

    try {
      const client = window.supabase.createClient(cfg.url, cfg.key);
      const { data, error } = await client
        .from('meu_app_backup')
        .select('perfil_id, dados, updated_at')
        .eq('perfil_id', perfilId)
        .maybeSingle();

      if (error) throw error;

      const direction = decideSyncDirection(
        state.updated_at,
        data ? data.updated_at : null,
        Boolean(data)
      );

      if (direction === 'pull' && data && data.dados) {
        const base = createDefaultState();
        state = {
          ...base,
          ...data.dados,
          updated_at: data.updated_at,
        };
        saveState(false);
        ui.cloud = {
          status: 'synced',
          message: `Backup restaurado da nuvem (${perfilId})`,
          lastSyncAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        };
        if (!silent) showToast(`Dados mais recentes baixados de ${perfilId}.`);
      } else if (direction === 'push') {
        const payload = {
          perfil_id: perfilId,
          dados: state,
          updated_at: state.updated_at || new Date().toISOString(),
        };
        const { error: upsertErr } = await client
          .from('meu_app_backup')
          .upsert(payload, { onConflict: 'perfil_id' });
        if (upsertErr) throw upsertErr;
        ui.cloud = {
          status: 'synced',
          message: `Nuvem atualizada (${perfilId})`,
          lastSyncAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        };
        if (!silent) showToast(`Backup enviado para ${perfilId}.`);
      } else {
        ui.cloud = {
          status: 'synced',
          message: `Sincronizado (${perfilId})`,
          lastSyncAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        };
        if (!silent) showToast(`Tudo atualizado em ${perfilId}.`);
      }
    } catch (err) {
      ui.cloud = {
        status: 'error',
        message: `Falha ao sincronizar: ${err && err.message ? err.message : 'verifique tabela meu_app_backup'}`,
        lastSyncAt: ui.cloud.lastSyncAt,
      };
      if (!silent) showToast('Não foi possível sincronizar com o Supabase.');
    }

    updateHeaderIcons();
    renderCurrentTab();
  }

  /* ========================================================================
     9. COMPONENTES VISUAIS AUXILIARES (Moldura de GIF + Gráficos SVG)
     ======================================================================== */

  function renderGifFrame(ex, compact) {
    const stageClass = compact ? 'gif-stage gif-stage-compact' : 'gif-stage';
    const altText = escapeHtml(ex.nome || 'Exercício');
    const catText = escapeHtml(ex.categoria || 'Treino');
    const modLabel =
      ex.modalidade === 'calistenia'
        ? 'Calistenia'
        : ex.modalidade === 'aerobico'
        ? 'Aeróbico'
        : 'Musculação';

    const fallbackHtml = `
      <div class="gif-fallback">
        <span style="color:var(--accent)">${iconSvg(ex.modalidade === 'aerobico' ? 'activity' : 'dumbbell', compact ? 22 : 30)}</span>
        <span class="gif-fallback-cat">${catText}</span>
        ${compact ? '' : `<span style="font-size:0.7rem;color:#64748b">${modLabel}</span>`}
      </div>
    `;

    if (!ex.gif) {
      return `<div class="gif-bezel"><div class="${stageClass}">${fallbackHtml}</div></div>`;
    }

    return `
      <div class="gif-bezel">
        <div class="${stageClass}">
          <img
            src="${escapeHtml(ex.gif)}"
            alt="${altText}"
            loading="lazy"
            referrerpolicy="no-referrer"
            onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.classList.remove('hidden');"
          />
          <div class="gif-fallback hidden">${fallbackHtml}</div>
        </div>
      </div>
    `;
  }

  function renderDualLineSvgChart(points, seriesA, seriesB, unit) {
    if (!points || points.length === 0) {
      return `<p style="color:var(--text-muted);font-size:0.86rem;padding:16px 0">Adicione uma avaliação física para visualizar o gráfico.</p>`;
    }
    const w = 540;
    const h = 210;
    const padL = 42;
    const padR = 20;
    const padT = 18;
    const padB = 34;
    const innerW = w - padL - padR;
    const innerH = h - padT - padB;

    const allVals = [];
    points.forEach((p) => {
      if (typeof p[seriesA.key] === 'number') allVals.push(p[seriesA.key]);
      if (seriesB && typeof p[seriesB.key] === 'number') allVals.push(p[seriesB.key]);
    });
    if (allVals.length === 0) {
      return `<p style="color:var(--text-muted);font-size:0.86rem">Sem dados numéricos suficientes.</p>`;
    }
    const rawMin = Math.min(...allVals);
    const rawMax = Math.max(...allVals);
    const margin = Math.max(1.5, (rawMax - rawMin) * 0.18);
    const minY = Math.floor((rawMin - margin) * 10) / 10;
    const maxY = Math.ceil((rawMax + margin) * 10) / 10;
    const spanY = Math.max(1, maxY - minY);

    const xInset = 24;
    const xAt = (i) =>
      points.length === 1
        ? padL + innerW / 2
        : padL + xInset + (i / (points.length - 1)) * Math.max(10, innerW - xInset * 2);
    const yAt = (v) => padT + innerH - ((v - minY) / spanY) * innerH;

    const gridSteps = 3;
    let gridSvg = '';
    for (let g = 0; g <= gridSteps; g++) {
      const val = minY + (spanY * g) / gridSteps;
      const y = yAt(val);
      gridSvg += `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="var(--border-hairline)" stroke-dasharray="3 3" />
        <text x="${padL - 6}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="var(--text-muted)" font-size="10" font-family="var(--font-mono)">${val.toFixed(1)}</text>
      `;
    }

    const buildSeries = (cfg) => {
      const validPts = points
        .map((p, i) => ({ x: xAt(i), y: yAt(p[cfg.key]), val: p[cfg.key], label: p.label }))
        .filter((p) => typeof p.val === 'number' && !isNaN(p.val));
      if (validPts.length === 0) return '';
      const poly = validPts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
      const dots = validPts
        .map(
          (p) => `
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.2" fill="var(--bg-surface)" stroke="${cfg.color}" stroke-width="2.4" />
          <text x="${p.x.toFixed(1)}" y="${(p.y - 9).toFixed(1)}" text-anchor="middle" fill="var(--text-primary)" font-size="10" font-weight="600" font-family="var(--font-mono)">${p.val.toFixed(1)}${unit || ''}</text>
        `
        )
        .join('');
      return `
        ${validPts.length > 1 ? `<polyline fill="none" stroke="${cfg.color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" points="${poly}" />` : ''}
        ${dots}
      `;
    };

    const xLabels = points
      .map(
        (p, i) =>
          `<text x="${xAt(i).toFixed(1)}" y="${h - 10}" text-anchor="middle" fill="var(--text-muted)" font-size="10" font-family="var(--font-mono)">${escapeHtml(p.label)}</text>`
      )
      .join('');

    return `
      <div class="svg-chart-wrap">
        <svg class="svg-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Gráfico de evolução">
          ${gridSvg}
          ${buildSeries(seriesA)}
          ${seriesB ? buildSeries(seriesB) : ''}
          ${xLabels}
        </svg>
      </div>
    `;
  }

  function renderVolumeBarSvgChart(history) {
    const recent = (history || []).slice(-6);
    if (recent.length === 0) {
      return `<p style="color:var(--text-muted);font-size:0.86rem;padding:12px 0">Conclua treinos para acompanhar seu volume de carga levantada (kg).</p>`;
    }
    const w = 960;
    const h = 210;
    const padL = 54;
    const padR = 24;
    const padT = 26;
    const padB = 34;
    const innerW = w - padL - padR;
    const innerH = h - padT - padB;
    const maxVal = Math.max(1000, ...recent.map((r) => Number(r.totalVolumeKg) || 0));
    const slotW = innerW / recent.length;
    const barW = Math.min(68, slotW * 0.46);

    const bars = recent
      .map((item, idx) => {
        const val = Number(item.totalVolumeKg) || 0;
        const barH = Math.max(6, (val / maxVal) * innerH);
        const x = padL + idx * slotW + (slotW - barW) / 2;
        const y = padT + innerH - barH;
        const shortDate = item.date ? item.date.slice(5).split('-').reverse().join('/') : `#${idx + 1}`;
        return `
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" rx="7" fill="var(--accent)" opacity="0.9" />
          <text x="${(x + barW / 2).toFixed(1)}" y="${(y - 8).toFixed(1)}" text-anchor="middle" fill="var(--text-primary)" font-size="13" font-weight="600" font-family="var(--font-mono)">${(val / 1000).toFixed(1)}t</text>
          <text x="${(x + barW / 2).toFixed(1)}" y="${h - 10}" text-anchor="middle" fill="var(--text-muted)" font-size="12" font-family="var(--font-mono)">${shortDate}</text>
        `;
      })
      .join('');

    return `
      <div class="svg-chart-wrap">
        <svg class="svg-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Gráfico de volume de treino">
          <line x1="${padL}" y1="${padT + innerH}" x2="${w - padR}" y2="${padT + innerH}" stroke="var(--border-hairline)" />
          <text x="${padL - 8}" y="${padT + 5}" text-anchor="end" fill="var(--text-muted)" font-size="12" font-family="var(--font-mono)">${(maxVal / 1000).toFixed(1)}t</text>
          <text x="${padL - 8}" y="${padT + innerH + 4}" text-anchor="end" fill="var(--text-muted)" font-size="12" font-family="var(--font-mono)">0</text>
          ${bars}
        </svg>
      </div>
    `;
  }

  /* ========================================================================
     10. RENDERIZAÇÃO DAS 5 ABAS
     ======================================================================== */

  function renderTabHoje() {
    const lvl = calculateLevelInfo(state.gamification.xp);
    const today = getLocalDateKey();
    const log = getTodayLog();
    const streak = state.gamification.streak;
    const isRestToday = (streak.restDays || []).includes(today);
    const isActiveToday = streak.lastDate === today;
    const waterGoal = Number(state.profile.metaAguaMl) || 2500;
    const waterPct = Math.min(100, Math.round(((log.waterMl || 0) / waterGoal) * 100));

    // Recomenda o bloco que está há mais dias sem ser treinado
    let recommendedBlock = null;
    let maxGap = -1;
    (state.workoutBlocks || []).forEach((blk) => {
      const lastDates = (blk.grupos || []).map((g) => state.muscleLastTrained[g] || null);
      const oldest = lastDates.reduce((acc, d) => {
        if (!d) return null;
        if (acc === null) return null;
        return d < acc ? d : acc;
      }, lastDates[0] || null);
      const gap = oldest ? diffDaysBetweenKeys(oldest, today) : 999;
      if (gap > maxGap) {
        maxGap = gap;
        recommendedBlock = { block: blk, oldestDate: oldest };
      }
    });

    const supplementsHtml = (state.supplements || [])
      .map((sup) => {
        const checked = (log.supplementsChecked || []).includes(sup.id);
        return `
          <div class="check-row">
            <button type="button" class="check-trigger" data-action="toggle-supplement" data-id="${escapeHtml(sup.id)}" aria-pressed="${checked}">
              <span class="check-box${checked ? ' is-checked' : ''}">${iconSvg('check', 14)}</span>
              <div>
                <div class="check-title${checked ? ' is-done' : ''}">${escapeHtml(sup.nome)}</div>
                <div class="meta-line">
                  <span class="${checked ? 'meta-accent' : ''}">${checked ? 'Concluído (+15 XP)' : '+15 XP · Vitalidade'}</span>
                </div>
              </div>
            </button>
            <button type="button" class="icon-action-btn" data-action="remove-supplement" data-id="${escapeHtml(sup.id)}" aria-label="Remover suplemento ${escapeHtml(sup.nome)}">
              ${iconSvg('trash', 15)}
            </button>
          </div>
        `;
      })
      .join('');

    return `
      <section class="rpg-hero" aria-label="Resumo RPG do perfil">
        <div class="rpg-hero-top">
          <div class="level-emblem">
            <div class="level-shield" aria-label="Nível ${lvl.level}">
              <span class="level-shield-label">NV</span>
              <span class="level-shield-num">${lvl.level}</span>
            </div>
            <div>
              <h1 class="page-title">Olá, ${escapeHtml(state.profile.nome || 'Atleta')}</h1>
              <div class="meta-line" style="margin-top:3px">
                <span class="meta-accent">${escapeHtml(lvl.patente)}</span>
                <span class="meta-sep">·</span>
                <span class="tabular-nums">${lvl.totalXp} XP totais</span>
                <span class="meta-sep">·</span>
                <span>Objetivo: ${escapeHtml((OBJETIVOS_CONFIG[state.profile.objetivo] || OBJETIVOS_CONFIG.hipertrofia).label.split(' / ')[0])}</span>
              </div>
            </div>
          </div>
          ${
            state.activeWorkout
              ? `<button type="button" class="btn btn-primary" data-action="resume-active-workout">${iconSvg('play', 16)} Retomar Treino Ativo</button>`
              : `<button type="button" class="btn btn-primary" data-action="goto-treinos">${iconSvg('dumbbell', 16)} Ir para Treinos</button>`
          }
        </div>

        <div class="xp-bar-wrap">
          <div class="xp-bar-header">
            <span style="font-weight:600;color:var(--text-secondary)">Progresso para o Nível ${lvl.level + 1}</span>
            <span class="font-mono-num" style="font-weight:700;color:var(--accent)">${lvl.xpIntoLevel} / ${lvl.xpForNext} XP (${lvl.percent}%)</span>
          </div>
          <div class="xp-track" role="progressbar" aria-valuenow="${lvl.percent}" aria-valuemin="0" aria-valuemax="100" aria-label="Barra de experiência">
            <div class="xp-fill" style="width:${lvl.percent}%"></div>
          </div>
        </div>
      </section>

      <!-- Ofensiva Numérica Contínua -->
      <section class="streak-banner" aria-label="Ofensiva contínua">
        <div class="streak-left">
          <div class="streak-flame-box" aria-hidden="true">${iconSvg('flame', 24)}</div>
          <div>
            <div class="streak-count tabular-nums">Dia ${Math.max(1, streak.count || 0)} de Ofensiva</div>
            <div class="streak-sub">
              ${
                isRestToday
                  ? 'Dia de Descanso Programado ativo hoje — sequência protegida.'
                  : isActiveToday
                  ? 'Atividade registrada hoje — sequência em andamento.'
                  : 'Treine, faça cardio ou marque descanso programado para manter sua sequência.'
              }
            </div>
          </div>
        </div>
        <button
          type="button"
          class="btn btn-amber btn-sm"
          data-action="activate-rest-day"
          ${isRestToday ? 'disabled' : ''}
        >
          ${iconSvg('shield', 16)} ${isRestToday ? 'Descanso Ativo Hoje' : 'Dia de Descanso Programado'}
        </button>
      </section>

      <div class="dashboard-layout">
        <div class="dashboard-main-col">
          <!-- Metas Diárias de Hábitos -->
          <section class="card" aria-label="Metas diárias de hábitos">
            <div class="section-header">
              <h2 class="section-title">Metas Diárias de Hábitos</h2>
              <span class="meta-line">+25 XP por meta concluída</span>
            </div>
            <div class="habit-grid">
              <!-- Água -->
              <div class="habit-card${log.waterMl >= waterGoal ? ' is-complete' : ''}">
                <div>
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                    <span style="font-size:0.84rem;font-weight:700;color:var(--text-secondary)">Hidratação</span>
                    <span style="color:var(--sky)">${iconSvg('droplet', 17)}</span>
                  </div>
                  <div class="habit-value tabular-nums" style="margin-top:6px">${log.waterMl} ml</div>
                  <div class="meta-line" style="margin-top:2px">Meta: ${waterGoal} ml (${waterPct}%)</div>
                  <div class="xp-track xp-track-sm" style="margin-top:8px">
                    <div class="xp-fill" style="width:${waterPct}%;background:var(--sky)"></div>
                  </div>
                </div>
                <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">
                  <div style="display:flex;gap:6px">
                    <input type="number" id="custom-water-ml" class="input font-mono-num" min="0" max="15000" step="50" placeholder="Ex: 500" style="padding:6px 8px;font-size:0.85rem;min-width:0;flex:1" />
                    <button type="button" class="btn btn-primary btn-sm" data-action="water-custom" data-mode="add">+ Somar</button>
                    <button type="button" class="btn btn-secondary btn-sm" data-action="water-custom" data-mode="set">Definir</button>
                  </div>
                  <div style="display:flex;gap:6px">
                    <button type="button" class="btn btn-secondary btn-sm" style="flex:1" data-action="water-add" data-delta="250">+250 ml</button>
                    <button type="button" class="btn btn-secondary btn-sm" style="flex:1" data-action="water-add" data-delta="500">+500 ml</button>
                    <button type="button" class="icon-action-btn" data-action="water-add" data-delta="-250" aria-label="Subtrair 250 ml de água">${iconSvg('minus', 15)}</button>
                  </div>
                </div>
              </div>

              <!-- Sono -->
              <div class="habit-card${log.sleepDone ? ' is-complete' : ''}">
                <div>
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                    <span style="font-size:0.84rem;font-weight:700;color:var(--text-secondary)">Sono Reparador</span>
                    <span style="color:var(--indigo)">${iconSvg('moon', 17)}</span>
                  </div>
                  <div class="habit-status-text" style="margin-top:6px">${log.sleepDone ? '7h+ Cumprido' : 'Pendente'}</div>
                  <div class="meta-line" style="margin-top:2px">+25 XP · Vitalidade</div>
                </div>
                <button type="button" class="btn ${log.sleepDone ? 'btn-primary' : 'btn-secondary'} btn-sm btn-block" data-action="toggle-habit" data-habit="sleepDone" aria-pressed="${log.sleepDone}">
                  ${iconSvg('check', 15)} ${log.sleepDone ? 'Meta Concluída' : 'Marcar Sono'}
                </button>
              </div>

              <!-- Dieta Limpa -->
              <div class="habit-card${log.dietDone ? ' is-complete' : ''}">
                <div>
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                    <span style="font-size:0.84rem;font-weight:700;color:var(--text-secondary)">Dieta Limpa</span>
                    <span style="color:var(--accent)">${iconSvg('shield', 17)}</span>
                  </div>
                  <div class="habit-status-text" style="margin-top:6px">${log.dietDone ? 'No Plano' : 'Pendente'}</div>
                  <div class="meta-line" style="margin-top:2px">+25 XP · Disciplina</div>
                </div>
                <button type="button" class="btn ${log.dietDone ? 'btn-primary' : 'btn-secondary'} btn-sm btn-block" data-action="toggle-habit" data-habit="dietDone" aria-pressed="${log.dietDone}">
                  ${iconSvg('check', 15)} ${log.dietDone ? 'Meta Concluída' : 'Marcar Dieta'}
                </button>
              </div>
            </div>
          </section>

          <!-- Recomendação de Rotação Livre -->
          ${
            recommendedBlock
              ? `
              <section class="card" aria-label="Próximo bloco sugerido na rotação">
                <div class="section-header">
                  <div>
                    <h2 class="section-title">Próximo na Rotação Muscular</h2>
                    <div class="meta-line" style="margin-top:2px">Sugerido com base no maior intervalo de descanso</div>
                  </div>
                </div>
                <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap">
                  <div>
                    <div style="font-size:1.1rem;font-weight:700">${escapeHtml(recommendedBlock.block.nome)}</div>
                    <div class="meta-line" style="margin-top:4px">
                      <span>${escapeHtml((recommendedBlock.block.grupos || []).join(', '))}</span>
                      <span class="meta-sep">·</span>
                      <span class="tabular-nums">${recommendedBlock.block.exercicios.length} exercícios</span>
                      <span class="meta-sep">·</span>
                      <span class="meta-amber">${formatDaysAgo(recommendedBlock.oldestDate)}</span>
                    </div>
                  </div>
                  <button type="button" class="btn btn-primary" data-action="start-block" data-id="${escapeHtml(recommendedBlock.block.id)}">
                    ${iconSvg('play', 16)} Iniciar Treino
                  </button>
                </div>
              </section>
            `
              : ''
          }
        </div>

        <div class="dashboard-side-col">
          <!-- Checklist Diário de Suplementação -->
          <section class="card" aria-label="Checklist diário de suplementação">
            <div class="section-header">
              <div>
                <h2 class="section-title">Checklist de Suplementação</h2>
                <div class="meta-line" style="margin-top:2px">
                  <span class="tabular-nums">${(log.supplementsChecked || []).length}/${(state.supplements || []).length} marcados hoje</span>
                  <span class="meta-sep">·</span>
                  <span>+15 XP cada</span>
                </div>
              </div>
            </div>
            <div class="check-list">
              ${
                supplementsHtml ||
                `<p style="color:var(--text-muted);font-size:0.88rem;padding:8px 0">Nenhum suplemento cadastrado. Adicione abaixo.</p>`
              }
            </div>
            <form id="add-supplement-form" style="display:flex;gap:8px;margin-top:14px">
              <label for="new-supplement-input" class="sr-only">Novo suplemento</label>
              <input
                type="text"
                id="new-supplement-input"
                class="input"
                placeholder="Ex: Ômega 3, Beta-alanina..."
                maxlength="60"
                required
              />
              <button type="submit" class="btn btn-secondary" aria-label="Adicionar suplemento">
                ${iconSvg('plus', 16)} Adicionar
              </button>
            </form>
          </section>
        </div>
      </div>
    `;
  }

  function renderTabTreinos() {
    if (ui.treinosSubTab === 'ativo' && state.activeWorkout) {
      return renderActiveWorkoutView();
    }
    const subNav = `
      <div class="page-intro">
        <div>
          <h1 class="page-title">Treinos & Rotação</h1>
          <p class="page-subtitle">Blocos musculares livres, Body-Builder Bot offline e registro de cardio.</p>
        </div>
        ${
          state.activeWorkout
            ? `<button type="button" class="btn btn-primary" data-action="resume-active-workout">${iconSvg('play', 16)} Voltar ao Treino Ativo</button>`
            : ''
        }
      </div>

      <div class="segmented" role="tablist" aria-label="Seções de treinos">
        <button type="button" role="tab" class="segmented-btn${ui.treinosSubTab === 'fichas' ? ' is-active' : ''}" aria-selected="${ui.treinosSubTab === 'fichas'}" data-action="treinos-subtab" data-subtab="fichas">Minhas Fichas</button>
        <button type="button" role="tab" class="segmented-btn${ui.treinosSubTab === 'bot' ? ' is-active' : ''}" aria-selected="${ui.treinosSubTab === 'bot'}" data-action="treinos-subtab" data-subtab="bot">Body-Builder Bot</button>
        <button type="button" role="tab" class="segmented-btn${ui.treinosSubTab === 'cardio' ? ' is-active' : ''}" aria-selected="${ui.treinosSubTab === 'cardio'}" data-action="treinos-subtab" data-subtab="cardio">Cardio / Aeróbico</button>
      </div>
    `;

    if (ui.treinosSubTab === 'bot') {
      return subNav + renderBotMontadorSection();
    }
    if (ui.treinosSubTab === 'cardio') {
      return subNav + renderCardioSection();
    }
    return subNav + renderFichasSection();
  }

  // ============================================================================
  // SISTEMA HÍBRIDO DE FICHAS (CRIAÇÃO MANUAL + EDIÇÃO DE FICHAS DO BOT)
  // ============================================================================
  const hybridEditor = {
    editorState: null,
    pickerContext: null,

    mapCatalogExToBlockItem(ex, objetivo) {
      const cfg = (typeof OBJETIVOS_CONFIG !== 'undefined' && OBJETIVOS_CONFIG[objetivo]) || {
        series: 3,
        reps: '10-12',
        descanso: 90,
      };
      return {
        id: ex.id,
        nome: ex.nome,
        categoria: ex.categoria,
        modalidade: ex.modalidade || 'musculacao',
        equipamento: ex.equipamento || '',
        gif: ex.gif || '',
        bisetGroup: null,
        series: ex.modalidade === 'aerobico' ? 1 : Number(cfg.series) || 3,
        reps: ex.modalidade === 'aerobico' ? '15-20 min' : String(cfg.reps || '10-12'),
        descanso: ex.modalidade === 'aerobico' ? 30 : Number(cfg.descanso) || 90,
      };
    },

    ensureOverlay() {
      let el = document.getElementById('hybrid-editor-overlay');
      if (!el) {
        el = document.createElement('div');
        el.id = 'hybrid-editor-overlay';
        el.style.cssText =
          'position:fixed;inset:0;z-index:9990;background:rgba(2,6,23,0.86);backdrop-filter:blur(6px);display:none;overflow-y:auto;padding:14px;box-sizing:border-box;';
        document.body.appendChild(el);
      }
      return el;
    },

    closeAll() {
      this.editorState = null;
      this.pickerContext = null;
      const el = document.getElementById('hybrid-editor-overlay');
      if (el) {
        el.style.display = 'none';
        el.innerHTML = '';
      }
    },

    openEditor(id) {
      if (id === 'new') {
        this.editorState = {
          id: null,
          nome: '',
          objetivo: (state.profile && state.profile.objetivo) || 'hipertrofia',
          exercicios: [],
        };
      } else {
        const found = (state.workoutBlocks || []).find((b) => b.id === id);
        if (!found) return;
        this.editorState = {
          id: found.id,
          nome: found.nome || '',
          objetivo: found.objetivo || 'hipertrofia',
          exercicios: (found.exercicios || []).map((ex) => ({ ...ex, bisetGroup: ex.bisetGroup || null })),
        };
      }
      this.pickerContext = null;
      this.render();
    },

    openPicker(mode, replaceIndex, defaultCat) {
      this.pickerContext = {
        mode,
        replaceIndex,
        query: '',
        categoria: defaultCat || 'Todos',
      };
      this.render();
    },

    toggleBisetWithNext(idx) {
      if (!this.editorState) return;
      const list = this.editorState.exercicios;
      const curr = list[idx];
      if (!curr) return;

      if (curr.bisetGroup) {
        const grp = curr.bisetGroup;
        list.forEach((item) => {
          if (item.bisetGroup === grp) item.bisetGroup = null;
        });
        this.render();
        return;
      }

      const next = list[idx + 1];
      if (!next) return;
      if (next.bisetGroup) {
        const oldGrp = next.bisetGroup;
        list.forEach((item) => {
          if (item.bisetGroup === oldGrp) item.bisetGroup = null;
        });
      }
      const newGroup = `bs-${Date.now()}`;
      curr.bisetGroup = newGroup;
      next.bisetGroup = newGroup;
      this.render();
    },

    moveExercise(fromIdx, toIdx) {
      if (!this.editorState) return;
      const list = this.editorState.exercicios;
      if (fromIdx < 0 || fromIdx >= list.length || toIdx < 0 || toIdx >= list.length || fromIdx === toIdx) return;
      const [moved] = list.splice(fromIdx, 1);
      list.splice(toIdx, 0, moved);
      this.render();
    },

    bindDragAndDrop(overlay) {
      const container = overlay.querySelector('#ed-ex-list');
      if (!container) return;

      let dragFromIdx = null;
      let dragOverIdx = null;
      let startY = 0;
      let lastClientY = 0;
      let startScrollTop = 0;
      let activeCard = null;
      let activeCardHeight = 0;
      let autoScrollRaf = null;

      const cards = () => Array.from(container.querySelectorAll('[data-ed-card-idx]'));

      const stopAutoScroll = () => {
        if (autoScrollRaf !== null) {
          cancelAnimationFrame(autoScrollRaf);
          autoScrollRaf = null;
        }
      };

      const resetVisuals = () => {
        stopAutoScroll();
        cards().forEach((c) => {
          c.style.transform = '';
          c.style.zIndex = '';
          c.style.boxShadow = '';
          c.style.opacity = '1';
          c.style.outline = '';
          c.style.transition = '';
        });
      };

      const updateLayoutAndTarget = (clientY) => {
        if (dragFromIdx === null || !activeCard) return;
        lastClientY = clientY;

        const scrollDelta = overlay.scrollTop - startScrollTop;
        const dy = clientY - startY + scrollDelta;
        activeCard.style.transform = `translateY(${dy}px) scale(1.02)`;

        const all = cards();
        let targetIdx = dragFromIdx;

        all.forEach((card) => {
          const idx = Number(card.getAttribute('data-ed-card-idx'));
          if (idx === dragFromIdx) return;
          const rect = card.getBoundingClientRect();
          const midY = rect.top + rect.height / 2;
          if (dragFromIdx < idx && clientY > midY) {
            targetIdx = Math.max(targetIdx, idx);
          } else if (dragFromIdx > idx && clientY < midY) {
            targetIdx = Math.min(targetIdx, idx);
          }
        });

        dragOverIdx = targetIdx;

        const shiftPx = activeCardHeight + 10;
        all.forEach((card) => {
          const idx = Number(card.getAttribute('data-ed-card-idx'));
          card.style.outline = '';
          if (idx === dragFromIdx) return;

          card.style.transition = 'transform 140ms ease';
          if (dragFromIdx < dragOverIdx && idx > dragFromIdx && idx <= dragOverIdx) {
            card.style.transform = `translateY(-${shiftPx}px)`;
          } else if (dragFromIdx > dragOverIdx && idx < dragFromIdx && idx >= dragOverIdx) {
            card.style.transform = `translateY(${shiftPx}px)`;
          } else {
            card.style.transform = '';
          }

          if (idx === dragOverIdx && dragOverIdx !== dragFromIdx) {
            card.style.outline = '2px solid var(--accent-primary, #10b981)';
          }
        });
      };

      const startAutoScrollLoop = () => {
        const step = () => {
          if (dragFromIdx === null) return;
          const vh = window.innerHeight || document.documentElement.clientHeight;
          const edgeZone = 95;
          let scrollSpeed = 0;

          if (lastClientY < edgeZone) {
            const intensity = 1 - Math.max(0, lastClientY) / edgeZone;
            scrollSpeed = -Math.ceil(7 + intensity * 18);
          } else if (lastClientY > vh - edgeZone) {
            const intensity = 1 - Math.max(0, vh - lastClientY) / edgeZone;
            scrollSpeed = Math.ceil(7 + intensity * 18);
          }

          if (scrollSpeed !== 0) {
            const prevTop = overlay.scrollTop;
            overlay.scrollTop += scrollSpeed;
            if (overlay.scrollTop !== prevTop) {
              updateLayoutAndTarget(lastClientY);
            }
          }
          autoScrollRaf = requestAnimationFrame(step);
        };
        stopAutoScroll();
        autoScrollRaf = requestAnimationFrame(step);
      };

      container.querySelectorAll('[data-drag-handle]').forEach((handle) => {
        handle.style.touchAction = 'none';
        handle.style.userSelect = 'none';

        const startDrag = (idx, clientY) => {
          dragFromIdx = idx;
          dragOverIdx = idx;
          startY = clientY;
          lastClientY = clientY;
          startScrollTop = overlay.scrollTop;
          activeCard = container.querySelector(`[data-ed-card-idx="${idx}"]`);
          if (activeCard) {
            activeCardHeight = activeCard.getBoundingClientRect().height;
            activeCard.style.transition = 'none';
            activeCard.style.zIndex = '50';
            activeCard.style.opacity = '0.94';
            activeCard.style.boxShadow = '0 14px 30px rgba(0,0,0,0.5)';
          }
          startAutoScrollLoop();
        };

        const endDrag = () => {
          const from = dragFromIdx;
          const to = dragOverIdx;
          dragFromIdx = null;
          dragOverIdx = null;
          activeCard = null;
          resetVisuals();
          if (from !== null && to !== null && from !== to) {
            this.moveExercise(from, to);
          }
        };

        handle.addEventListener('touchstart', (e) => {
          if (!e.touches || !e.touches[0]) return;
          e.preventDefault();
          e.stopPropagation();
          startDrag(Number(handle.getAttribute('data-drag-handle')), e.touches[0].clientY);
        }, { passive: false });

        handle.addEventListener('touchmove', (e) => {
          if (dragFromIdx === null || !e.touches || !e.touches[0]) return;
          e.preventDefault();
          e.stopPropagation();
          updateLayoutAndTarget(e.touches[0].clientY);
        }, { passive: false });

        handle.addEventListener('touchend', () => {
          if (dragFromIdx !== null) endDrag();
        });

        handle.addEventListener('touchcancel', () => {
          if (dragFromIdx !== null) endDrag();
        });

        handle.addEventListener('mousedown', (e) => {
          if (e.button !== 0) return;
          e.preventDefault();
          startDrag(Number(handle.getAttribute('data-drag-handle')), e.clientY);

          const onMouseMove = (mv) => {
            if (dragFromIdx !== null) updateLayoutAndTarget(mv.clientY);
          };
          const onMouseUp = () => {
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onMouseUp);
            if (dragFromIdx !== null) endDrag();
          };
          window.addEventListener('mousemove', onMouseMove);
          window.addEventListener('mouseup', onMouseUp);
        });
      });
    },

    render() {
      if (this.pickerContext) {
        this.renderPicker();
        return;
      }
      if (!this.editorState) return;

      const overlay = this.ensureOverlay();
      overlay.style.display = 'block';
      const st = this.editorState;

      const bisetOrder = [];
      st.exercicios.forEach((ex) => {
        if (ex.bisetGroup && !bisetOrder.includes(ex.bisetGroup)) {
          bisetOrder.push(ex.bisetGroup);
        }
      });

      const itemsHtml = st.exercicios
        .map((ex, idx) => {
          const prev = st.exercicios[idx - 1];
          const next = st.exercicios[idx + 1];
          const isSameAsPrev = ex.bisetGroup && prev && prev.bisetGroup === ex.bisetGroup;
          const isSameAsNext = ex.bisetGroup && next && next.bisetGroup === ex.bisetGroup;
          const inBiset = Boolean(isSameAsPrev || isSameAsNext);
          const bsNum = inBiset ? bisetOrder.indexOf(ex.bisetGroup) + 1 : 0;
          const bsSuffix = isSameAsPrev ? 'B' : 'A';

          const bisetBadge = inBiset
            ? `<span style="display:inline-flex;align-items:center;gap:4px;background:rgba(16,185,129,0.16);color:#34d399;border:1px solid rgba(16,185,129,0.35);font-size:0.72rem;font-weight:800;padding:2px 8px;border-radius:999px;margin-bottom:6px">BI-SET ${bsNum}${bsSuffix}</span>`
            : '';

          const bisetBtn = inBiset
            ? `<button type="button" class="btn btn-secondary btn-sm" data-action="ed-biset" data-idx="${idx}" style="color:#fbbf24">Desfazer Bi-set</button>`
            : next
            ? `<button type="button" class="btn btn-secondary btn-sm" data-action="ed-biset" data-idx="${idx}">+ Bi-set ↓</button>`
            : '';

          return `
          <div class="card card-tight" data-ed-card-idx="${idx}" style="display:flex;flex-direction:column;gap:10px;border:1px solid ${
            inBiset ? 'rgba(16,185,129,0.45)' : 'var(--border-hairline)'
          };${isSameAsPrev ? 'margin-top:-4px;border-top-style:dashed;' : ''}">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
              <div style="display:flex;align-items:center;gap:8px">
                <span data-drag-handle="${idx}" style="touch-action:none;cursor:grab;user-select:none;display:inline-flex;align-items:center;gap:4px;padding:4px 8px;border-radius:6px;background:rgba(148,163,184,0.12);color:var(--text-secondary);font-size:0.76rem;font-weight:700">⠿ Arrastar</span>
                ${bisetBadge}
              </div>
              <div style="display:flex;gap:4px">
                <button type="button" class="btn btn-secondary btn-sm" data-action="ed-move" data-dir="-1" data-idx="${idx}" ${idx === 0 ? 'disabled' : ''}>↑</button>
                <button type="button" class="btn btn-secondary btn-sm" data-action="ed-move" data-dir="1" data-idx="${idx}" ${idx === st.exercicios.length - 1 ? 'disabled' : ''}>↓</button>
                <button type="button" class="icon-action-btn" data-action="ed-remove" data-idx="${idx}" aria-label="Remover">${iconSvg('trash', 14)}</button>
              </div>
            </div>

            <div style="display:flex;align-items:flex-start;gap:10px;width:100%">
              <div style="flex-shrink:0">${renderGifFrame(ex, true)}</div>
              <div style="flex:1;min-width:0">
                <div style="font-weight:700;font-size:0.94rem;line-height:1.25;word-break:normal;overflow-wrap:break-word">${escapeHtml(ex.nome)}</div>
                <div class="meta-line" style="margin-top:3px">${escapeHtml(ex.categoria)}</div>
              </div>
            </div>

            <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">
              <div class="field" style="margin:0">
                <label class="field-label" style="font-size:0.72rem">Séries</label>
                <input type="number" class="input font-mono-num" min="1" max="15" value="${Number(ex.series) || 3}" data-ed-field="series" data-ed-idx="${idx}" />
              </div>
              <div class="field" style="margin:0">
                <label class="field-label" style="font-size:0.72rem">Reps / Tempo</label>
                <input type="text" class="input font-mono-num" maxlength="20" value="${escapeHtml(String(ex.reps || '10-12'))}" data-ed-field="reps" data-ed-idx="${idx}" />
              </div>
              <div class="field" style="margin:0">
                <label class="field-label" style="font-size:0.72rem">Descanso (s)</label>
                <input type="number" class="input font-mono-num" min="0" max="600" step="15" value="${Number(ex.descanso) || 90}" data-ed-field="descanso" data-ed-idx="${idx}" />
              </div>
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;border-top:1px solid var(--border-hairline);padding-top:8px">
              <button type="button" class="btn btn-secondary btn-sm" style="flex:1" data-action="ed-replace" data-idx="${idx}">Trocar Exercício</button>
              ${bisetBtn}
            </div>
          </div>
        `;
        })
        .join('');

      overlay.innerHTML = `
        <div class="card" style="max-width:640px;margin:0 auto;display:flex;flex-direction:column;gap:14px">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
            <h2 class="section-title">${st.id ? 'Editar Ficha de Treino' : 'Nova Ficha Manual'}</h2>
            <button type="button" class="btn btn-secondary btn-sm" data-action="ed-cancel">Cancelar</button>
          </div>

          <div style="display:grid;grid-template-columns:1fr;gap:10px">
            <div class="field" style="margin:0">
              <label for="ed-block-name" class="field-label">Nome da Ficha</label>
              <input type="text" id="ed-block-name" class="input" placeholder="Ex: Treino B — Glúteos e Posterior" value="${escapeHtml(st.nome)}" maxlength="60" />
            </div>
            <div class="field" style="margin:0">
              <label for="ed-block-obj" class="field-label">Objetivo</label>
              <select id="ed-block-obj" class="select">
                <option value="hipertrofia"${st.objetivo === 'hipertrofia' ? ' selected' : ''}>Hipertrofia</option>
                <option value="definicao"${st.objetivo === 'definicao' ? ' selected' : ''}>Definição / Emagrecimento</option>
                <option value="forca"${st.objetivo === 'forca' ? ' selected' : ''}>Força Pura</option>
              </select>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:10px">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
              <span class="field-label" style="margin:0">Exercícios (${st.exercicios.length}) · Segure ⠿ para arrastar</span>
              <button type="button" class="btn btn-primary btn-sm" data-action="ed-add">+ Adicionar Exercício</button>
            </div>
            <div id="ed-ex-list" style="display:flex;flex-direction:column;gap:10px">
              ${itemsHtml || '<div class="card card-tight"><p style="color:var(--text-muted);font-size:0.88rem;margin:0">Nenhum exercício adicionado ainda. Toque em "+ Adicionar Exercício" para montar seu treino.</p></div>'}
            </div>
          </div>

          <div style="display:flex;gap:10px;margin-top:4px">
            <button type="button" class="btn btn-secondary" style="flex:1" data-action="ed-cancel">Cancelar</button>
            <button type="button" class="btn btn-primary" style="flex:1" data-action="ed-save">${iconSvg('check', 16)} Salvar Ficha</button>
          </div>
        </div>
      `;

      const nameInp = document.getElementById('ed-block-name');
      if (nameInp) nameInp.addEventListener('input', (e) => { st.nome = e.target.value; });

      const objSel = document.getElementById('ed-block-obj');
      if (objSel) objSel.addEventListener('change', (e) => { st.objetivo = e.target.value; });

      overlay.querySelectorAll('[data-ed-field]').forEach((inp) => {
        inp.addEventListener('change', (e) => {
          const idx = Number(e.target.getAttribute('data-ed-idx'));
          const field = e.target.getAttribute('data-ed-field');
          if (!st.exercicios[idx]) return;
          if (field === 'series' || field === 'descanso') {
            st.exercicios[idx][field] = Number(e.target.value) || 0;
          } else {
            st.exercicios[idx][field] = e.target.value;
          }
        });
      });

      this.bindDragAndDrop(overlay);
    },

    renderPicker() {
      const overlay = this.ensureOverlay();
      overlay.style.display = 'block';
      const ctx = this.pickerContext;

      const catalog = getFullCatalog();
      const q = normalizeText(ctx.query);
      const filtered = catalog.filter((ex) => {
        if (ctx.categoria !== 'Todos' && ex.categoria !== ctx.categoria) return false;
        if (q) {
          const hay = normalizeText(`${ex.nome} ${ex.categoria} ${ex.equipamento}`);
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      const cats = ['Todos', ...CATEGORIAS_MUSCULARES];
      const catOptions = cats
        .map(
          (c) =>
            `<option value="${escapeHtml(c)}"${ctx.categoria === c ? ' selected' : ''}>${
              c === 'Todos' ? 'Todas as categorias musculares' : escapeHtml(c)
            }</option>`
        )
        .join('');

      const listHtml = filtered
        .slice(0, 70)
        .map(
          (ex) => `
          <div style="display:flex;flex-direction:column;gap:10px;padding:12px;border:1px solid var(--border-hairline);border-radius:10px;background:var(--bg-surface)">
            <div style="display:flex;align-items:flex-start;gap:12px;width:100%">
              <div style="flex-shrink:0">${renderGifFrame(ex, true)}</div>
              <div style="flex:1;min-width:0">
                <div style="font-weight:700;font-size:0.94rem;line-height:1.3;word-break:normal;overflow-wrap:break-word">${escapeHtml(ex.nome)}</div>
                <div class="meta-line" style="margin-top:4px;line-height:1.4">${escapeHtml(ex.categoria)}${ex.equipamento ? ` · ${escapeHtml(ex.equipamento)}` : ''}</div>
              </div>
            </div>
            <button type="button" class="btn btn-primary btn-sm btn-block" data-action="hybrid-select-ex" data-ex-id="${escapeHtml(ex.id)}">
              ${ctx.replaceIndex >= 0 ? 'Trocar por Este Exercício' : '+ Adicionar à Ficha'}
            </button>
          </div>
        `
        )
        .join('');

      overlay.innerHTML = `
        <div class="card" style="max-width:640px;margin:0 auto;display:flex;flex-direction:column;gap:14px">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
            <div>
              <h2 class="section-title">${ctx.replaceIndex >= 0 ? 'Trocar Exercício' : 'Adicionar Exercício'}</h2>
              <div class="meta-line">Qualquer grupo muscular (${filtered.length} encontrados)</div>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" data-action="hybrid-close-picker">Voltar</button>
          </div>

          <div style="display:flex;flex-direction:column;gap:10px">
            <input type="search" id="hybrid-picker-search" class="input" placeholder="Buscar por nome (ex: Mesa Flexora, Supino, Remada...)" value="${escapeHtml(ctx.query)}" />
            <select id="hybrid-picker-cat" class="select">${catOptions}</select>
          </div>

          <div style="display:flex;flex-direction:column;gap:8px;max-height:58vh;overflow-y:auto;padding-right:2px">
            ${listHtml || '<p style="color:var(--text-muted);font-size:0.9rem">Nenhum exercício encontrado com esses filtros.</p>'}
          </div>
        </div>
      `;

      const searchInput = document.getElementById('hybrid-picker-search');
      if (searchInput) {
        searchInput.addEventListener('input', (e) => {
          ctx.query = e.target.value;
          const cursorPos = e.target.selectionStart;
          this.renderPicker();
          const reInput = document.getElementById('hybrid-picker-search');
          if (reInput) {
            reInput.focus();
            reInput.setSelectionRange(cursorPos, cursorPos);
          }
        });
      }

      const catSelect = document.getElementById('hybrid-picker-cat');
      if (catSelect) {
        catSelect.addEventListener('change', (e) => {
          ctx.categoria = e.target.value;
          this.renderPicker();
        });
      }
    },

    selectExercise(exId) {
      if (!this.pickerContext) return;
      const chosen = getFullCatalog().find((item) => item.id === exId);
      if (!chosen) return;

      const ctx = this.pickerContext;

      if (ctx.mode === 'active' && state.activeWorkout && state.activeWorkout.exercicios[ctx.replaceIndex]) {
        const curr = state.activeWorkout.exercicios[ctx.replaceIndex];
        state.activeWorkout.exercicios[ctx.replaceIndex] = {
          ...curr,
          exerciseId: chosen.id,
          nome: chosen.nome,
          categoria: chosen.categoria,
          modalidade: chosen.modalidade || 'musculacao',
          equipamento: chosen.equipamento || '',
          gif: chosen.gif || '',
        };
        saveState();
        this.closeAll();
        renderCurrentTab();
        showToast(`Exercício alterado para: ${chosen.nome}`);
        return;
      }

      if (ctx.mode === 'bot' && ui.bot && ui.bot.draft) {
        const mapped = this.mapCatalogExToBlockItem(chosen, ui.bot.draft.objetivo);
        if (ctx.replaceIndex >= 0) {
          ui.bot.draft.exercicios[ctx.replaceIndex] = mapped;
        } else {
          ui.bot.draft.exercicios.push(mapped);
        }
        if (!ui.bot.draft.grupos.includes(chosen.categoria)) {
          ui.bot.draft.grupos.push(chosen.categoria);
        }
        this.closeAll();
        renderCurrentTab();
        showToast(`"${chosen.nome}" incluído na sugestão!`);
        return;
      }

      if (ctx.mode === 'editor' && this.editorState) {
        const mapped = this.mapCatalogExToBlockItem(chosen, this.editorState.objetivo);
        if (ctx.replaceIndex >= 0) {
          const prevBiset = this.editorState.exercicios[ctx.replaceIndex]?.bisetGroup || null;
          mapped.bisetGroup = prevBiset;
          this.editorState.exercicios[ctx.replaceIndex] = mapped;
        } else {
          this.editorState.exercicios.push(mapped);
        }
        this.pickerContext = null;
        this.render();
      }
    },

    saveEditor() {
      const st = this.editorState;
      if (!st) return;
      if (st.exercicios.length === 0) {
        showToast('Adicione pelo menos 1 exercício antes de salvar.');
        return;
      }
      const nomeFinal = (st.nome || 'Treino Personalizado').trim();
      const gruposUnicos = [...new Set(st.exercicios.map((x) => x.categoria).filter(Boolean))];
      if (st.id) {
        const idx = (state.workoutBlocks || []).findIndex((b) => b.id === st.id);
        if (idx >= 0) {
          state.workoutBlocks[idx] = {
            ...state.workoutBlocks[idx],
            nome: nomeFinal,
            objetivo: st.objetivo,
            grupos: gruposUnicos,
            exercicios: st.exercicios.map((x) => ({ ...x })),
          };
        }
      } else {
        state.workoutBlocks.unshift({
          id: `blk-${Date.now()}`,
          nome: nomeFinal,
          objetivo: st.objetivo,
          grupos: gruposUnicos,
          exercicios: st.exercicios.map((x) => ({ ...x })),
        });
      }
      saveState();
      this.closeAll();
      ui.treinosSubTab = 'fichas';
      renderCurrentTab();
      showToast(`Ficha "${nomeFinal}" salva com sucesso!`);
    },
  };
  function renderFichasSection() {
    const blocks = state.workoutBlocks || [];
    const cards = blocks
      .map((blk) => {
        const lastDates = (blk.grupos || []).map((g) => ({
          grupo: g,
          last: state.muscleLastTrained[g] || null,
        }));
        const statusSummary = lastDates
          .map((d) => `${d.grupo}: ${formatDaysAgo(d.last)}`)
          .join(' · ');
        const objLabel = (OBJETIVOS_CONFIG[blk.objetivo] || OBJETIVOS_CONFIG.hipertrofia).label.split(' / ')[0];

        return `
          <article class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px;width:100%;max-width:100%;margin:0 auto;box-sizing:border-box;min-width:0">
            <div>
              <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px">
                <h2 class="section-title" style="font-size:1.1rem">${escapeHtml(blk.nome)}</h2>
                <button type="button" class="icon-action-btn" data-action="delete-block" data-id="${escapeHtml(blk.id)}" aria-label="Excluir ficha ${escapeHtml(blk.nome)}">
                  ${iconSvg('trash', 15)}
                </button>
              </div>
              <div class="meta-line" style="margin-top:6px">
                <span class="meta-accent">${escapeHtml(objLabel)}</span>
                <span class="meta-sep">·</span>
                <span class="tabular-nums">${(blk.exercicios || []).length} exercícios</span>
              </div>
              <div class="meta-line" style="margin-top:6px">${escapeHtml(statusSummary)}</div>
              <div class="divider-line"></div>
              <ul style="list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:6px;font-size:0.86rem;color:var(--text-secondary)">
                ${(blk.exercicios || [])
                  .slice(0, 5)
                  .map(
                    (ex) =>
                      `<li style="display:flex;justify-content:space-between;gap:8px"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(ex.nome)}</span><span class="font-mono-num" style="color:var(--text-muted);flex-shrink:0">${ex.series}x${escapeHtml(ex.reps)}</span></li>`
                  )
                  .join('')}
                ${
                  (blk.exercicios || []).length > 5
                    ? `<li style="color:var(--text-muted);font-size:0.8rem">+ ${blk.exercicios.length - 5} exercício(s)</li>`
                    : ''
                }
              </ul>
            </div>

            <div style="display:flex;gap:8px">
              <button type="button" class="btn btn-secondary" data-action="open-block-editor" data-id="${escapeHtml(blk.id)}" aria-label="Editar ficha ${escapeHtml(blk.nome)}">
                ${iconSvg('edit', 15)} Editar
              </button>
              <button type="button" class="btn btn-primary" style="flex:1" data-action="start-block" data-id="${escapeHtml(blk.id)}">
                ${iconSvg('play', 16)} Iniciar Treino
              </button>
            </div>
          </article>
        `;
      })
      .join('');

    // Visão rápida das 13 categorias musculares e há quantos dias cada uma foi treinada
    const muscleRadar = CATEGORIAS_MUSCULARES.map((cat) => {
      const last = state.muscleLastTrained[cat] || null;
      return `
        <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border-hairline);font-size:0.86rem">
          <span style="font-weight:600">${escapeHtml(cat)}</span>
          <span class="tabular-nums" style="color:${last ? 'var(--text-secondary)' : 'var(--text-muted)'}">${formatDaysAgo(last)}</span>
        </div>
      `;
    }).join('');

    return `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
        <div class="meta-line">Rotação livre sem dias fixos da semana — crie manualmente ou use o Bot.</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;width:100%">
          <button type="button" class="btn btn-primary btn-sm" style="flex:1" data-action="open-block-editor" data-id="new">
            ${iconSvg('plus', 15)} Criar Ficha Manual
          </button>
          <button type="button" class="btn btn-secondary btn-sm" style="flex:1" data-action="treinos-subtab" data-subtab="bot">
            ${iconSvg('shuffle', 15)} Montar com Bot
          </button>
        </div>
      </div>

      <div class="grid-auto-cards" style="display:flex;flex-direction:column;gap:12px;width:100%;max-width:100%;margin:0 auto;box-sizing:border-box">
        ${cards || `<div class="card"><p style="color:var(--text-muted)">Nenhuma ficha salva ainda. Use o Body-Builder Bot para gerar seu primeiro bloco muscular.</p></div>`}
      </div>

      <section class="card" aria-label="Intervalo por grupo muscular">
        <div class="section-header">
          <h2 class="section-title">Histórico das 13 Categorias Musculares</h2>
          <span class="meta-line">Último estímulo registrado</span>
        </div>
        <div class="grid-3" style="column-gap:24px;row-gap:0">
          ${muscleRadar}
        </div>
      </section>
    `;
  }

  function renderBotMontadorSection() {
    const bot = ui.bot;
    const objOptions = Object.values(OBJETIVOS_CONFIG)
      .map(
        (cfg) => `
        <button
          type="button"
          class="card card-tight"
          style="text-align:left;border-color:${bot.objetivo === cfg.id ? 'var(--accent)' : 'var(--border-hairline)'};background:${bot.objetivo === cfg.id ? 'var(--accent-soft)' : 'var(--bg-surface)'}"
          data-action="bot-set-objetivo"
          data-objetivo="${cfg.id}"
          aria-pressed="${bot.objetivo === cfg.id}"
        >
          <div style="font-weight:700;font-size:0.95rem;color:var(--text-primary)">${escapeHtml(cfg.label)}</div>
          <div style="font-size:0.79rem;color:var(--text-secondary);margin-top:4px">${escapeHtml(cfg.resumo)}</div>
        </button>
      `
      )
      .join('');

    const groupButtons = CATEGORIAS_MUSCULARES.map((cat) => {
      const selected = bot.grupos.includes(cat);
      return `
        <button
          type="button"
          class="filter-btn${selected ? ' is-active' : ''}"
          data-action="bot-toggle-grupo"
          data-grupo="${escapeHtml(cat)}"
          aria-pressed="${selected}"
        >
          ${escapeHtml(cat)}
        </button>
      `;
    }).join('');

    // Sugestões complementares para Costas (Trapézio/Eretores) e Pernas (Glúteo/Panturrilha)
    const compSuggestions = [];
    if (bot.grupos.includes('Costas')) {
      COMPLEMENTARES_MAP.Costas.forEach((c) => {
        if (!bot.grupos.includes(c)) compSuggestions.push({ parent: 'Costas', target: c });
      });
    }
    if (bot.grupos.includes('Pernas')) {
      COMPLEMENTARES_MAP.Pernas.forEach((c) => {
        if (!bot.grupos.includes(c)) compSuggestions.push({ parent: 'Pernas', target: c });
      });
    }

    const compHtml =
      compSuggestions.length > 0
        ? `
        <div style="padding:12px 14px;border-radius:12px;background:var(--bg-subtle);border:1px solid var(--border-hairline);display:flex;flex-direction:column;gap:8px">
          <div style="font-size:0.82rem;font-weight:600;color:var(--text-secondary)">Complementares recomendados para sua seleção:</div>
          <div class="filter-bar">
            ${compSuggestions
              .map(
                (s) =>
                  `<button type="button" class="btn btn-outline btn-sm" data-action="bot-toggle-grupo" data-grupo="${escapeHtml(s.target)}">${iconSvg('plus', 14)} Incluir ${escapeHtml(s.target)} (${escapeHtml(s.parent)})</button>`
              )
              .join('')}
          </div>
        </div>
      `
        : '';

    let draftHtml = '';
    if (bot.draft && bot.draft.exercicios.length > 0) {
      const draftItems = bot.draft.exercicios
        .map(
          (ex, idx) => `
          <div class="card card-tight" style="display:flex;flex-direction:column;gap:10px">
            <div style="display:flex;align-items:flex-start;gap:12px;width:100%">
              <div style="flex-shrink:0">${renderGifFrame(ex, true)}</div>
              <div style="flex:1;min-width:0">
                <div style="font-weight:700;font-size:0.95rem;line-height:1.3;word-break:normal;overflow-wrap:break-word">${escapeHtml(ex.nome)}</div>
                <div class="meta-line" style="margin-top:4px;line-height:1.4">
                  <span>${escapeHtml(ex.categoria)}</span>
                  <span class="meta-sep">·</span>
                  <span class="${ex.modalidade === 'calistenia' ? 'meta-accent' : ''}">${ex.modalidade === 'calistenia' ? 'Calistenia' : ex.modalidade === 'aerobico' ? 'Cardio' : 'Musculação'}</span>
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:5px">
                  ${ex.bisetGroup ? `<span style="font-size:0.72rem;font-weight:700;padding:2px 8px;border-radius:999px;background:rgba(16,185,129,0.16);color:#34d399;border:1px solid rgba(16,185,129,0.4)">🔗 ${escapeHtml(ex.bisetGroup)}</span>` : ''}
                  ${ex.cadencia ? `<span style="font-size:0.72rem;font-weight:600;padding:2px 8px;border-radius:999px;background:var(--bg-subtle);color:var(--text-primary);border:1px solid var(--border-hairline)">⏱️ ${escapeHtml(ex.cadencia)}</span>` : ''}
                </div>
                <div class="font-mono-num" style="font-size:0.8rem;color:var(--text-secondary);margin-top:5px">
                  ${ex.series} séries × ${escapeHtml(ex.reps)} · ${ex.descanso === 0 ? 'Sem descanso (ir direto ao par do Bi-set)' : `Descanso ${ex.descanso}s`}
                </div>
                ${ex.dicaTecnica ? `<div style="font-size:0.78rem;color:var(--text-secondary);margin-top:5px;line-height:1.35;background:var(--bg-subtle);padding:6px 9px;border-radius:8px;border-left:2px solid var(--accent)">💡 ${escapeHtml(ex.dicaTecnica)}</div>` : ''}
              </div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;border-top:1px solid var(--border-hairline);padding-top:8px">
              <button type="button" class="btn btn-secondary btn-sm" style="flex:1" data-action="bot-reroll" data-index="${idx}">
                ${iconSvg('shuffle', 14)} Sortear Outro
              </button>
              <button type="button" class="btn btn-secondary btn-sm" style="flex:1" data-action="bot-pick-manual" data-index="${idx}">
                ${iconSvg('search', 14)} Escolher Manual
              </button>
              <button type="button" class="icon-action-btn" data-action="bot-remove-item" data-index="${idx}" aria-label="Remover exercício">
                ${iconSvg('trash', 14)}
              </button>
            </div>
          </div>
        `
        )
        .join('');

      draftHtml = `
        <section class="card" aria-label="Ficha sugerida pelo Body-Builder Bot">
          <div class="section-header">
            <div>
              <h2 class="section-title">Ficha Sugerida (${bot.draft.exercicios.length} exercícios)</h2>
              <div class="meta-line" style="margin-top:2px">Sorteie, troque manualmente ou adicione qualquer exercício da biblioteca antes de salvar.</div>
            </div>
          </div>

          ${bot.draft.parecerTecnico ? `
            <div style="margin-bottom:14px;padding:10px 12px;border-radius:10px;background:var(--accent-soft);border:1px solid var(--accent);font-size:0.81rem;line-height:1.45;color:var(--text-primary)">
              <strong>📋 Parecer do Personal Trainer:</strong> ${escapeHtml(bot.draft.parecerTecnico)}
            </div>
          ` : ''}

          <div class="field" style="margin-bottom:14px">
            <label for="bot-draft-name" class="field-label">Nome da Ficha</label>
            <input type="text" id="bot-draft-name" class="input" value="${escapeHtml(bot.nomeFicha || bot.draft.nomeSugerido)}" maxlength="60" />
          </div>

          <div style="display:flex;flex-direction:column;gap:10px">
            ${draftItems}
          </div>

          <button type="button" class="btn btn-outline btn-sm btn-block" style="margin-top:10px" data-action="bot-pick-manual" data-index="-1">
            ${iconSvg('plus', 15)} + Adicionar Exercício da Biblioteca
          </button>

          <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap">
            <button type="button" class="btn btn-secondary" style="flex:1" data-action="bot-save-draft" data-start="0">
              ${iconSvg('check', 16)} Salvar Ficha
            </button>
            <button type="button" class="btn btn-primary" style="flex:1" data-action="bot-save-draft" data-start="1">
              ${iconSvg('play', 16)} Salvar e Iniciar Agora
            </button>
          </div>
        </section>
      `;
    }

    return `
      <section class="card" aria-label="Configuração do Body-Builder Bot de Treinos">
        <div class="section-header">
          <div>
            <h2 class="section-title">Body-Builder Bot de Treinos (Offline)</h2>
            <div class="meta-line" style="margin-top:2px">
              Consultando ${getFullCatalog().length} exercícios ${isUsingExternalLibrary() ? 'de biblioteca.js' : '(catálogo interno pronto para biblioteca.js)'}
            </div>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:18px">
          <div>
            <div class="field-label" style="margin-bottom:8px">1. Escolha o Objetivo</div>
            <div class="grid-3">${objOptions}</div>
          </div>

          <div>
            <div class="field-label" style="margin-bottom:6px">1.1 Foco Anatômico (Opcional · Biomecânica)</div>
            <div class="filter-bar">
              ${(EvoFitEngine.FOCOS_ANATOMICOS || []).map((f) => `
                <button
                  type="button"
                  class="filter-btn${(bot.focoAnatomico || 'equilibrado') === f.id ? ' is-active' : ''}"
                  data-action="bot-set-foco"
                  data-foco="${f.id}"
                >
                  ${escapeHtml(f.label)}
                </button>
              `).join('')}
            </div>
          </div>

          <div>
            <div class="field-label" style="margin-bottom:8px">2. Selecione os Grupos Musculares (${bot.grupos.length} selecionado(s))</div>
            <div class="filter-bar">${groupButtons}</div>
          </div>

          ${compHtml}

          <div class="toggle-row">
            <div>
              <div style="font-weight:700;font-size:0.93rem">3. Mesclar Calistenia / Funcional</div>
              <div style="font-size:0.8rem;color:var(--text-secondary);margin-top:2px">
                Quando ativada, substitui 30% a 50% dos exercícios por movimentos de peso corporal e barra fixa.
              </div>
            </div>
            <button
              type="button"
              role="switch"
              class="toggle-switch"
              aria-checked="${bot.mesclarCalistenia}"
              aria-label="Mesclar Calistenia / Funcional"
              data-action="bot-toggle-calistenia"
            >
              <span class="toggle-thumb"></span>
            </button>
          </div>

          <button type="button" class="btn btn-primary btn-block" data-action="bot-generate">
            ${iconSvg('zap', 17)} Gerar Ficha de Treino
          </button>
        </div>
      </section>

      ${draftHtml}
    `;
  }

  function renderActiveWorkoutView() {
    const aw = state.activeWorkout;
    if (!aw) return renderFichasSection();

    let totalSets = 0;
    let doneSets = 0;
    aw.exercicios.forEach((ex) => {
      ex.sets.forEach((s) => {
        totalSets += 1;
        if (s.done) doneSets += 1;
      });
    });

    const elapsedMin = Math.max(1, Math.round((Date.now() - aw.startedAt) / 60000));

    const bisetOrder = [];
    aw.exercicios.forEach((ex) => {
      if (ex.bisetGroup && !bisetOrder.includes(ex.bisetGroup)) {
        bisetOrder.push(ex.bisetGroup);
      }
    });

    const exerciseCards = aw.exercicios
      .map((ex, exIdx) => {
        const record = state.exerciseRecords[ex.exerciseId] || null;
        const lastLabel = record ? `Última: ${record.lastWeight} kg · PR: ${record.maxWeight} kg` : 'Sem histórico de carga';

        const prev = aw.exercicios[exIdx - 1];
        const next = aw.exercicios[exIdx + 1];
        const isSameAsPrev = ex.bisetGroup && prev && prev.bisetGroup === ex.bisetGroup;
        const isSameAsNext = ex.bisetGroup && next && next.bisetGroup === ex.bisetGroup;
        const inBiset = Boolean(isSameAsPrev || isSameAsNext);
        const bsNum = inBiset ? bisetOrder.indexOf(ex.bisetGroup) + 1 : 0;
        const bsSuffix = isSameAsPrev ? 'B' : 'A';

        const exDoneCount = ex.sets.filter((s) => s.done).length;
        const exTotalCount = ex.sets.length;
        const isCollapsed = Boolean(ex.collapsed);

        const bisetBanner = inBiset
          ? `<div style="display:inline-flex;align-items:center;gap:6px;background:rgba(16,185,129,0.16);color:#34d399;border:1px solid rgba(16,185,129,0.35);font-size:0.72rem;font-weight:800;padding:2px 9px;border-radius:999px;width:fit-content">BI-SET ${bsNum}${bsSuffix} · com ${escapeHtml((isSameAsPrev ? prev.nome : next.nome))}</div>`
          : '';

        const setCards = ex.sets
          .map(
            (set, setIdx) => `
            <div style="display:flex;flex-direction:column;gap:6px;padding:8px 10px;border-radius:8px;border:1px solid ${
              set.done ? 'rgba(16,185,129,0.45)' : 'var(--border-hairline)'
            };background:${set.done ? 'rgba(16,185,129,0.08)' : 'var(--bg-surface)'}">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                <span class="font-mono-num" style="font-weight:800;font-size:0.8rem;color:${
                  set.done ? '#34d399' : 'var(--text-primary)'
                }">Série ${setIdx + 1}</span>
                <span class="font-mono-num" style="font-size:0.74rem;color:var(--text-muted)">Ant: ${
                  record ? ` kg` : '—'
                }</span>
              </div>

              <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">
                <div class="field" style="margin:0">
                  <label class="field-label" for="w-${exIdx}-${setIdx}" style="font-size:0.68rem;margin-bottom:2px">Carga (kg)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    id="w-${exIdx}-${setIdx}"
                    class="input font-mono-num"
                    style="text-align:center;font-weight:700;padding:5px 6px;font-size:0.88rem;height:34px"
                    value="${set.weight !== '' && set.weight !== null ? set.weight : ''}"
                    placeholder="kg"
                    data-action="active-set-input"
                    data-ex-index="${exIdx}"
                    data-set-index="${setIdx}"
                    data-field="weight"
                  />
                </div>

                <div class="field" style="margin:0">
                  <label class="field-label" for="r-${exIdx}-${setIdx}" style="font-size:0.68rem;margin-bottom:2px">Repetições</label>
                  <input
                    type="text"
                    id="r-${exIdx}-${setIdx}"
                    class="input font-mono-num"
                    style="text-align:center;font-weight:700;padding:5px 6px;font-size:0.88rem;height:34px"
                    value="${escapeHtml(set.reps)}"
                    placeholder="reps"
                    data-action="active-set-input"
                    data-ex-index="${exIdx}"
                    data-set-index="${setIdx}"
                    data-field="reps"
                  />
                </div>
              </div>

              <button
                type="button"
                class="btn ${set.done ? 'btn-primary' : 'btn-secondary'} btn-sm btn-block"
                style="justify-content:center;padding:6px 10px;font-size:0.82rem;font-weight:700"
                data-action="toggle-active-set"
                data-ex-index="${exIdx}"
                data-set-index="${setIdx}"
                aria-pressed="${set.done}"
                aria-label="Concluir série ${setIdx + 1} de ${escapeHtml(ex.nome)}"
              >
                ${iconSvg('check', 14)} ${set.done ? 'Concluída' : 'Concluir Série'}
              </button>
            </div>
          `
          )
          .join('');

        return `
          <article class="card" style="width:100%;max-width:100%;margin:0 auto;box-sizing:border-box;${inBiset ? 'border:1px solid rgba(16,185,129,0.45);' : ''}${
          isSameAsPrev ? 'margin-top:-6px;' : ''
        }">
            <div style="display:flex;flex-direction:column;gap:10px">
              ${bisetBanner}
              <div style="display:flex;flex-direction:column;gap:8px;width:100%">
                <div style="display:flex;align-items:flex-start;gap:12px;width:100%">
                  <div style="flex-shrink:0">${renderGifFrame(ex, true)}</div>
                  <div style="flex:1;min-width:0">
                    <h3 style="font-size:0.98rem;line-height:1.25;word-break:normal;overflow-wrap:break-word">${escapeHtml(ex.nome)}</h3>
                    <div class="meta-line" style="margin-top:4px">
                      <span>${escapeHtml(ex.categoria)}</span>
                      <span class="meta-sep">·</span>
                      <span class="font-mono-num">${exDoneCount}/${exTotalCount} séries</span>
                      <span class="meta-sep">·</span>
                      <span class="font-mono-num">${ex.descanso}s</span>
                    </div>
                    <div class="meta-line" style="margin-top:2px">
                      <span class="meta-amber">${escapeHtml(lastLabel)}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  class="btn btn-secondary btn-sm btn-block"
                  style="justify-content:center;padding:6px 10px;font-weight:700;width:100%"
                  data-action="toggle-active-collapse"
                  data-ex-index="${exIdx}"
                  aria-expanded="${!isCollapsed}"
                  title="Recolher ou expandir exercício"
                >
                  ${isCollapsed ? '▸ Expandir Séries' : '▾ Recolher Séries'}
                </button>
              </div>

              ${
                isCollapsed
                  ? ''
                  : `
              <div style="display:grid;grid-template-columns:1fr 1.35fr;gap:8px">
                <button type="button" class="btn btn-outline btn-sm" style="justify-content:center" data-action="open-swap-modal" data-ex-index="${exIdx}">
                  ${iconSvg('shuffle', 14)} Substituir
                </button>
                <button type="button" class="btn btn-secondary btn-sm" style="justify-content:center;border-color:var(--accent);color:var(--accent)" data-action="open-bot-coach" data-ex-index="${exIdx}" onclick="window.openBotExerciseCoachModal && window.openBotExerciseCoachModal(${exIdx})">
                  🤖 Chamar Personal
                </button>
              </div>

              <div style="display:flex;flex-direction:column;gap:7px">
                ${setCards}
              </div>

              <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">
                <button type="button" class="btn btn-secondary btn-sm" style="justify-content:center" data-action="add-active-set" data-ex-index="${exIdx}">
                  ${iconSvg('plus', 14)} + Série
                </button>
                <button type="button" class="btn btn-outline btn-sm" style="justify-content:center" data-action="start-rest-preset" data-seconds="${ex.descanso || 90}">
                  ${iconSvg('timer', 14)} Descanso ${ex.descanso || 90}s
                </button>
              </div>
              `
              }
            </div>
          </article>
        `;
      })
      .join('');
    return `
      <section class="card" aria-label="Cabeçalho do treino ativo">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
          <div>
            <div class="meta-line">
              <span class="meta-accent">Treino em Andamento</span>
              <span class="meta-sep">·</span>
              <span class="tabular-nums">${doneSets}/${totalSets} séries</span>
              <span class="meta-sep">·</span>
              <span class="tabular-nums">${elapsedMin} min</span>
            </div>
            <h1 class="page-title" style="margin-top:4px">${escapeHtml(aw.blockName)}</h1>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-secondary btn-sm" data-action="toggle-all-active-collapse">${aw.exercicios.some((e) => !e.collapsed) ? '▾ Recolher Tudo' : '▸ Expandir Tudo'}</button>
            <button type="button" class="btn btn-outline btn-sm" data-action="treinos-subtab" data-subtab="fichas">Ver Fichas</button>
            <button type="button" class="btn btn-danger-ghost btn-sm" data-action="cancel-active-workout">Descartar</button>
            <button type="button" class="btn btn-primary btn-sm" data-action="finish-active-workout">${iconSvg('check', 16)} Finalizar (+100 XP)</button>
          </div>
        </div>

        <div class="divider-line"></div>

        <!-- Presets rápidos do Cronômetro de Descanso -->
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
          <div style="display:flex;align-items:center;gap:6px;font-size:0.84rem;font-weight:600;color:var(--text-secondary)">
            ${iconSvg('timer', 16)} Cronômetro de Descanso:
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
            ${[45, 60, 90, 120]
              .map(
                (sec) =>
                  `<button type="button" class="btn btn-secondary btn-sm font-mono-num" data-action="start-rest-preset" data-seconds="${sec}">${sec}s</button>`
              )
              .join('')}
            <button type="button" class="icon-action-btn" data-action="timer-mute" aria-label="${ui.timer.muted ? 'Ativar som do cronômetro' : 'Silenciar som do cronômetro'}">
              ${iconSvg(ui.timer.muted ? 'volume-x' : 'volume-2', 16)}
            </button>
          </div>
        </div>
      </section>

      <div style="display:flex;flex-direction:column;gap:14px">
        ${exerciseCards}
      </div>

      <button type="button" class="btn btn-primary btn-block" data-action="finish-active-workout">
        ${iconSvg('check', 18)} Finalizar Treino e Resgatar +100 XP
      </button>
    `;
  }

  function renderCardioSection() {
    const cardioExercises = getFullCatalog().filter((ex) => ex.categoria === 'Cardio Academia');
    const historyRows = (state.cardioHistory || [])
      .slice()
      .reverse()
      .map(
        (c) => `
        <div class="check-row">
          <div>
            <div style="font-weight:700;font-size:0.93rem">${escapeHtml(c.modalidade)}</div>
            <div class="meta-line" style="margin-top:2px">
              <span>${formatDateBR(c.date)}</span>
              <span class="meta-sep">·</span>
              <span class="tabular-nums">${c.minutos} min</span>
              ${c.distanciaKm ? `<span class="meta-sep">·</span><span class="tabular-nums">${c.distanciaKm} km</span>` : ''}
              <span class="meta-sep">·</span>
              <span>Intensidade ${escapeHtml(c.intensidade)}</span>
            </div>
          </div>
          <span class="font-mono-num meta-accent">+${c.xpGanho} XP</span>
        </div>
      `
      )
      .join('');

    return `
      <div class="dashboard-layout">
        <section class="card" aria-label="Registrar sessão de cardio">
          <div class="section-header">
            <div>
              <h2 class="section-title">Registrar Cardio / Aeróbico</h2>
              <div class="meta-line" style="margin-top:2px">+40 XP a cada 15 minutos · Sobe o atributo Resistência</div>
            </div>
          </div>

          <form id="cardio-form" style="display:flex;flex-direction:column;gap:14px">
            <div class="field">
              <label for="cardio-preset" class="field-label">Modalidade (da pasta Cardio Academia ou personalizada)</label>
              <select id="cardio-preset" class="select">
                ${cardioExercises
                  .map((ex) => `<option value="${escapeHtml(ex.nome)}">${escapeHtml(ex.nome)} (GIF)</option>`)
                  .join('')}
                <option value="Corrida ao Ar Livre">Corrida ao Ar Livre</option>
                <option value="Ciclismo / Bike">Ciclismo / Bike</option>
                <option value="Pular Corda">Pular Corda</option>
                <option value="Caminhada Rápida">Caminhada Rápida</option>
                <option value="__custom__">Outra modalidade...</option>
              </select>
            </div>

            <div class="field hidden" id="cardio-custom-wrap">
              <label for="cardio-custom-name" class="field-label">Nome da Modalidade</label>
              <input type="text" id="cardio-custom-name" class="input" placeholder="Ex: Natação, Elíptico, Muay Thai..." maxlength="60" />
            </div>

            <div class="grid-3">
              <div class="field">
                <label for="cardio-minutos" class="field-label">Tempo (min)</label>
                <input type="number" id="cardio-minutos" class="input font-mono-num" min="1" max="360" value="30" required />
              </div>
              <div class="field">
                <label for="cardio-distancia" class="field-label">Distância (km, opcional)</label>
                <input type="number" id="cardio-distancia" class="input font-mono-num" min="0" max="200" step="0.1" placeholder="Ex: 4.5" />
              </div>
              <div class="field">
                <label for="cardio-intensidade" class="field-label">Intensidade</label>
                <select id="cardio-intensidade" class="select">
                  <option value="Leve">Leve</option>
                  <option value="Moderada" selected>Moderada</option>
                  <option value="Alta">Alta</option>
                </select>
              </div>
            </div>

            <button type="submit" class="btn btn-primary btn-block">
              ${iconSvg('activity', 17)} Salvar Cardio (+<span id="cardio-xp-preview">80</span> XP)
            </button>
          </form>
        </section>

        <section class="card" aria-label="Histórico de cardio">
          <div class="section-header">
            <h2 class="section-title">Histórico Aeróbico</h2>
            <span class="meta-line tabular-nums">${(state.cardioHistory || []).length} sessões</span>
          </div>
          <div class="check-list">
            ${historyRows || `<p style="color:var(--text-muted);font-size:0.88rem">Nenhuma sessão de cardio registrada ainda.</p>`}
          </div>
        </section>
      </div>
    `;
  }

  function renderTabBiblioteca() {
    const catalog = getFullCatalog();
    const q = normalizeText(ui.biblioteca.query);
    const filtered = catalog.filter((ex) => {
      if (ui.biblioteca.categoria !== 'Todos' && ex.categoria !== ui.biblioteca.categoria) {
        return false;
      }
      if (ui.biblioteca.modalidade !== 'todos' && ex.modalidade !== ui.biblioteca.modalidade) {
        return false;
      }
      if (q) {
        const hay = normalizeText(`${ex.nome} ${ex.categoria} ${ex.equipamento}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const visible = filtered.slice(0, ui.biblioteca.pageSize);

    const cards = visible
      .map((ex) => {
        const modLabel =
          ex.modalidade === 'calistenia'
            ? 'Calistenia'
            : ex.modalidade === 'aerobico'
            ? 'Aeróbico'
            : 'Musculação';
        return `
          <article class="card card-tight" style="display:flex;flex-direction:column;gap:10px">
            ${renderGifFrame(ex, false)}
            <div style="flex:1">
              <h2 style="font-size:0.96rem;line-height:1.3">${escapeHtml(ex.nome)}</h2>
              <div class="meta-line" style="margin-top:4px">
                <span>${escapeHtml(ex.categoria)}</span>
                <span class="meta-sep">·</span>
                <span class="${ex.modalidade === 'calistenia' ? 'meta-accent' : ''}">${modLabel}</span>
                <span class="meta-sep">·</span>
                <span>${escapeHtml(ex.equipamento)}</span>
              </div>
            </div>
            <button type="button" class="btn btn-secondary btn-sm btn-block" data-action="open-exercise-detail" data-id="${escapeHtml(ex.id)}">
              Ver Detalhes & Adicionar
            </button>
          </article>
        `;
      })
      .join('');

    const catOptions = ['Todos', ...CATEGORIAS_MUSCULARES]
      .map(
        (cat) => `
        <option value="${escapeHtml(cat)}"${ui.biblioteca.categoria === cat ? ' selected' : ''}>
          ${cat === 'Todos' ? 'Todas as categorias musculares' : escapeHtml(cat)}
        </option>
      `
      )
      .join('');

    return `
      <div class="page-intro">
        <div>
          <h1 class="page-title">Biblioteca de Exercícios</h1>
          <p class="page-subtitle">
            ${catalog.length} exercícios disponíveis ${isUsingExternalLibrary() ? 'via biblioteca.js local' : '(pronta para carregar os 480 GIFs de biblioteca.js)'}.
          </p>
        </div>
        <button type="button" class="btn btn-primary" data-action="open-new-exercise-modal">
          ${iconSvg('plus', 16)} + Novo Exercício
        </button>
      </div>

      <section class="card card-tight" style="display:flex;flex-direction:column;gap:12px" aria-label="Filtros da biblioteca">
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
          <div style="position:relative;flex:1;min-width:220px">
            <label for="bib-search-input" class="sr-only">Buscar exercício por nome</label>
            <input
              type="search"
              id="bib-search-input"
              class="input"
              placeholder="Buscar exercício por nome ou equipamento..."
              value="${escapeHtml(ui.biblioteca.query)}"
            />
          </div>

          <div class="segmented bib-mod-segmented" role="group" aria-label="Filtrar por modalidade">
            ${[
              { id: 'todos', label: 'Todos' },
              { id: 'musculacao', label: 'Musculação' },
              { id: 'calistenia', label: 'Calistenia' },
              { id: 'aerobico', label: 'Aeróbico' },
            ]
              .map(
                (m) => `
                <button
                  type="button"
                  class="segmented-btn${ui.biblioteca.modalidade === m.id ? ' is-active' : ''}"
                  data-action="bib-set-mod"
                  data-modalidade="${m.id}"
                >
                  ${m.label}
                </button>
              `
              )
              .join('')}
          </div>
        </div>

        <div class="field" style="margin:0">
          <label for="bib-cat-select" class="field-label">Grupo Muscular</label>
          <select id="bib-cat-select" class="select" aria-label="Filtrar pelas 13 categorias musculares">
            ${catOptions}
          </select>
        </div>
      </section>

      <div class="meta-line">
        <span class="tabular-nums">Exibindo ${visible.length} de ${filtered.length} exercícios</span>
        ${ui.biblioteca.categoria !== 'Todos' ? `<span class="meta-sep">·</span><span>Categoria: ${escapeHtml(ui.biblioteca.categoria)}</span>` : ''}
      </div>

      <div class="grid-auto-cards" style="display:flex;flex-direction:column;gap:12px;width:100%;max-width:100%;margin:0 auto;box-sizing:border-box">
        ${
          cards ||
          `<div class="card"><p style="color:var(--text-muted)">Nenhum exercício encontrado com esses filtros. Tente outro termo ou cadastre um novo exercício.</p></div>`
        }
      </div>

      ${
        filtered.length > visible.length
          ? `<button type="button" class="btn btn-secondary btn-block" data-action="bib-load-more">Carregar mais exercícios (${filtered.length - visible.length} restantes)</button>`
          : ''
      }
    `;
  }

  function renderTabEvolucao() {
    const sorted = (state.assessments || [])
      .slice()
      .sort((a, b) => (a.date > b.date ? 1 : -1));
    const latest = sorted.length > 0 ? sorted[sorted.length - 1] : null;
    const prev = sorted.length > 1 ? sorted[sorted.length - 2] : null;

    const chartPoints = sorted.slice(-8).map((av) => ({
      label: av.date ? av.date.slice(5).split('-').reverse().join('/') : '—',
      pesoKg: Number(av.pesoKg),
      massaMagraKg: av.massaMagraKg !== null ? Number(av.massaMagraKg) : null,
      gorduraPct: av.gorduraPct !== null ? Number(av.gorduraPct) : null,
    }));

    const buildCompareRow = (label, unit, currVal, prevVal, lowerIsBetter) => {
      if (currVal === undefined || currVal === null || currVal === '') return '';
      const cNum = Number(currVal);
      const pNum = prevVal !== undefined && prevVal !== null && prevVal !== '' ? Number(prevVal) : null;
      let deltaHtml = '<span class="delta-flat">—</span>';
      if (pNum !== null && !isNaN(pNum)) {
        const diff = Number((cNum - pNum).toFixed(1));
        if (diff === 0) {
          deltaHtml = '<span class="delta-flat">0,0 (igual)</span>';
        } else {
          const arrow = diff > 0 ? '↑' : '↓';
          const good = lowerIsBetter ? diff < 0 : diff > 0;
          deltaHtml = `<span class="${good ? 'delta-up' : 'delta-down'}">${arrow} ${diff > 0 ? '+' : ''}${diff.toFixed(1)} ${unit}</span>`;
        }
      }
      return `
        <div class="compare-metric-card" style="padding:12px 14px;border-radius:12px;border:1px solid var(--border-subtle,rgba(148,163,184,0.22));background:var(--bg-surface-alt,rgba(148,163,184,0.05));display:flex;flex-direction:column;gap:10px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <span style="font-weight:700;font-size:0.94rem;color:var(--text-primary)">${escapeHtml(label)}</span>
            <span class="font-mono-num" style="font-size:0.82rem;font-weight:700;">${deltaHtml}</span>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <div style="padding:8px 10px;border-radius:8px;background:rgba(148,163,184,0.08);border:1px solid rgba(148,163,184,0.14);">
              <div style="font-size:0.68rem;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted);margin-bottom:2px;">Anterior</div>
              <div class="font-mono-num" style="font-size:0.95rem;font-weight:500;color:var(--text-muted);">${pNum !== null ? `${pNum.toFixed(1)} ${unit}` : '—'}</div>
            </div>
            <div style="padding:8px 10px;border-radius:8px;background:rgba(16,185,129,0.10);border:1px solid rgba(16,185,129,0.32);">
              <div style="font-size:0.68rem;text-transform:uppercase;letter-spacing:0.05em;color:#10b981;font-weight:700;margin-bottom:2px;">Atual</div>
              <div class="font-mono-num" style="font-size:1.05rem;font-weight:800;color:var(--text-primary);">${cNum.toFixed(1)} ${unit}</div>
            </div>
          </div>
        </div>
      `;
    };

    const cCurr = (latest && latest.circunferencias) || {};
    const cPrev = (prev && prev.circunferencias) || {};

    const comparisonRows = latest
      ? [
          buildCompareRow('Peso Corporal', 'kg', latest.pesoKg, prev && prev.pesoKg, false),
          buildCompareRow('% de Gordura', '%', latest.gorduraPct, prev && prev.gorduraPct, true),
          buildCompareRow('Massa Magra', 'kg', latest.massaMagraKg, prev && prev.massaMagraKg, false),
          buildCompareRow('IMC', '', latest.imc, prev && prev.imc, false),
          buildCompareRow('Ombros', 'cm', cCurr.ombros, cPrev.ombros, false),
          buildCompareRow('Tórax', 'cm', cCurr.torax, cPrev.torax, false),
          buildCompareRow('Cintura', 'cm', cCurr.cintura, cPrev.cintura, true),
          buildCompareRow('Abdômen', 'cm', cCurr.abdomen, cPrev.abdomen, true),
          buildCompareRow('Quadril', 'cm', cCurr.quadril, cPrev.quadril, false),
          buildCompareRow('Braço Relaxado (Dir)', 'cm', cCurr.bracoRelaxDir, cPrev.bracoRelaxDir, false),
          buildCompareRow('Braço Relaxado (Esq)', 'cm', cCurr.bracoRelaxEsq, cPrev.bracoRelaxEsq, false),
          buildCompareRow('Braço Contraído (Dir)', 'cm', cCurr.bracoContrDir, cPrev.bracoContrDir, false),
          buildCompareRow('Braço Contraído (Esq)', 'cm', cCurr.bracoContrEsq, cPrev.bracoContrEsq, false),
          buildCompareRow('Antebraço (Dir)', 'cm', cCurr.antebracoDir, cPrev.antebracoDir, false),
          buildCompareRow('Antebraço (Esq)', 'cm', cCurr.antebracoEsq, cPrev.antebracoEsq, false),
          buildCompareRow('Coxa (Dir)', 'cm', cCurr.coxaDir, cPrev.coxaDir, false),
          buildCompareRow('Coxa (Esq)', 'cm', cCurr.coxaEsq, cPrev.coxaEsq, false),
          buildCompareRow('Panturrilha (Dir)', 'cm', cCurr.panturrilhaDir, cPrev.panturrilhaDir, false),
          buildCompareRow('Panturrilha (Esq)', 'cm', cCurr.panturrilhaEsq, cPrev.panturrilhaEsq, false),
        ].join('')
      : '';

    return `
      <div class="page-intro">
        <div>
          <h1 class="page-title">Evolução Física</h1>
          <p class="page-subtitle">Avaliações antropométricas, Pollock 7 dobras e gráficos leves sem fotos.</p>
        </div>
        <button type="button" class="btn btn-primary" data-action="open-assessment-modal">
          ${iconSvg('plus', 16)} Nova Avaliação (+150 XP)
        </button>
      </div>

      <!-- KPIs da Última Avaliação -->
      <section class="grid-auto-cards" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr))" aria-label="Resumo corporal atual">
        <div class="card card-tight">
          <div class="meta-line">Peso Atual</div>
          <div class="habit-value tabular-nums" style="margin-top:4px">${latest ? `${Number(latest.pesoKg).toFixed(1)} kg` : '—'}</div>
        </div>
        <div class="card card-tight">
          <div class="meta-line">Massa Magra</div>
          <div class="habit-value tabular-nums" style="margin-top:4px;color:var(--accent)">${latest && latest.massaMagraKg !== null ? `${Number(latest.massaMagraKg).toFixed(1)} kg` : '—'}</div>
        </div>
        <div class="card card-tight">
          <div class="meta-line">% de Gordura</div>
          <div class="habit-value tabular-nums" style="margin-top:4px;color:var(--amber)">${latest && latest.gorduraPct !== null ? `${Number(latest.gorduraPct).toFixed(1)}%` : '—'}</div>
        </div>
        <div class="card card-tight">
          <div class="meta-line">IMC</div>
          <div class="habit-value tabular-nums" style="margin-top:4px">${latest && latest.imc !== null ? Number(latest.imc).toFixed(1) : '—'}</div>
        </div>
      </section>

      <!-- Gráficos Leves SVG -->
      <div class="grid-2">
        <section class="card" aria-label="Gráfico Peso vs Massa Magra">
          <div class="section-header">
            <h2 class="section-title">Peso Total vs. Massa Magra</h2>
            <div class="meta-line">
              <span style="color:var(--sky);font-weight:700">Peso (kg)</span>
              <span class="meta-sep">·</span>
              <span style="color:var(--accent);font-weight:700">Massa Magra (kg)</span>
            </div>
          </div>
          ${renderDualLineSvgChart(
            chartPoints,
            { key: 'pesoKg', color: 'var(--sky)' },
            { key: 'massaMagraKg', color: 'var(--accent)' },
            ''
          )}
        </section>

        <section class="card" aria-label="Gráfico Percentual de Gordura">
          <div class="section-header">
            <h2 class="section-title">Evolução do % de Gordura</h2>
            <span class="meta-line">Protocolo Pollock 7 / Manual</span>
          </div>
          ${renderDualLineSvgChart(
            chartPoints,
            { key: 'gorduraPct', color: 'var(--amber)' },
            null,
            '%'
          )}
        </section>
      </div>

      <section class="card" aria-label="Gráfico Volume de Treino">
        <div class="section-header">
          <h2 class="section-title">Volume de Treino (Toneladas Levantadas)</h2>
          <span class="meta-line">Últimas sessões concluídas</span>
        </div>
        ${renderVolumeBarSvgChart(state.workoutHistory)}
      </section>

      <!-- Tabela Comparativa Atual vs Anterior -->
      <section class="card" aria-label="Tabela comparativa de avaliações">
        <div class="section-header">
          <div>
            <h2 class="section-title">Comparativo: Atual vs. Anterior</h2>
            <div class="meta-line" style="margin-top:2px">
              ${latest ? `Atual: ${formatDateBR(latest.date)}` : 'Sem avaliações'}
              ${prev ? ` · Anterior: ${formatDateBR(prev.date)}` : ''}
            </div>
          </div>
        </div>
        ${
          latest
            ? `
            <div style="display:flex;flex-direction:column;gap:10px;width:100%;">
              ${comparisonRows}
            </div>
          `
            : `<p style="color:var(--text-muted);font-size:0.9rem">Registre sua primeira avaliação física para comparar circunferências, composição corporal e dobras cutâneas.</p>`
        }
      </section>
    `;
  }

  function renderTabPerfil() {
    const p = state.profile;
    const age = calculateAge(p.dataNascimento);
    const lvl = calculateLevelInfo(state.gamification.xp);
    const attrs = state.gamification.attributes;
    const themePref = getThemePreference();
    const cloudKey = getCloudProfileId();
    const supCfg = getSupabaseConfig();
    const achievements = getAchievementsStatus();
    const unlockedCount = achievements.filter((a) => a.unlocked).length;

    const attrDefs = [
      { key: 'forca', nome: 'Força', desc: 'Séries, cargas e recordes (PR)', color: 'var(--accent)' },
      { key: 'resistencia', nome: 'Resistência', desc: 'Minutos e sessões de cardio', color: 'var(--sky)' },
      { key: 'vitalidade', nome: 'Vitalidade', desc: 'Suplementação, água e sono', color: 'var(--indigo)' },
      { key: 'disciplina', nome: 'Disciplina', desc: 'Ofensiva, dieta e avaliações', color: 'var(--amber)' },
    ];

    const attrHtml = attrDefs
      .map((a) => {
        const pts = Number(attrs[a.key]) || 1;
        const aLvl = Math.floor(pts / 10) + 1;
        const pct = Math.min(100, (pts % 10) * 10 || (pts >= 10 ? 100 : 10));
        return `
          <div class="attr-row">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
              <div>
                <span style="font-weight:700;font-size:0.93rem">${a.nome}</span>
                <span class="meta-line" style="display:inline;margin-left:8px">${a.desc}</span>
              </div>
              <span class="font-mono-num" style="font-size:0.84rem;font-weight:700">Nv. ${aLvl} (${pts} pts)</span>
            </div>
            <div class="xp-track xp-track-sm">
              <div class="attr-bar-fill" style="width:${pct}%;background:${a.color}"></div>
            </div>
          </div>
        `;
      })
      .join('');

    const achHtml = achievements
      .map(
        (ach) => `
        <div class="achievement-card${ach.unlocked ? ' is-unlocked' : ''}">
          <div class="achievement-icon">${iconSvg(ach.icon, 20)}</div>
          <div>
            <div style="font-weight:700;font-size:0.9rem;color:${ach.unlocked ? 'var(--text-primary)' : 'var(--text-muted)'}">${escapeHtml(ach.titulo)}</div>
            <div style="font-size:0.79rem;color:var(--text-secondary);margin-top:2px">${escapeHtml(ach.descricao)}</div>
            <div class="meta-line" style="margin-top:4px">
              <span class="${ach.unlocked ? 'meta-accent' : ''}">${ach.unlocked ? 'Desbloqueada' : 'Bloqueada'}</span>
            </div>
          </div>
        </div>
      `
      )
      .join('');

    return `
      <div class="page-intro">
        <div>
          <h1 class="page-title">Perfil, RPG & Dados</h1>
          <p class="page-subtitle">Nível ${lvl.level} · ${escapeHtml(lvl.patente)} · Sincronização particular e backup JSON.</p>
        </div>
      </div>

      <div class="dashboard-layout">
        <div class="dashboard-main-col">
          <!-- Dados Pessoais -->
          <section class="card" aria-label="Dados pessoais do perfil">
            <div class="section-header">
              <h2 class="section-title">Dados Pessoais</h2>
              <span class="meta-line tabular-nums">Idade calculada: ${age} anos</span>
            </div>
            <form id="profile-form" style="display:flex;flex-direction:column;gap:14px">
              <div class="grid-2">
                <div class="field">
                  <label for="prof-nome" class="field-label">Nome</label>
                  <input type="text" id="prof-nome" class="input" value="${escapeHtml(p.nome)}" maxlength="40" required />
                </div>
                <div class="field">
                  <label for="prof-sexo" class="field-label">Sexo Biológico (Protocolo Pollock)</label>
                  <select id="prof-sexo" class="select">
                    <option value="masculino"${p.sexo === 'masculino' ? ' selected' : ''}>Masculino</option>
                    <option value="feminino"${p.sexo === 'feminino' ? ' selected' : ''}>Feminino</option>
                  </select>
                </div>
              </div>

              <div class="grid-3">
                <div class="field">
                  <label for="prof-nasc" class="field-label">Data de Nascimento</label>
                  <input type="date" id="prof-nasc" class="input font-mono-num" value="${escapeHtml(p.dataNascimento)}" required />
                </div>
                <div class="field">
                  <label for="prof-altura" class="field-label">Altura (cm)</label>
                  <input type="number" id="prof-altura" class="input font-mono-num" min="100" max="250" value="${Number(p.alturaCm) || 175}" required />
                </div>
                <div class="field">
                  <label for="prof-agua" class="field-label">Meta de Água (ml)</label>
                  <input type="number" id="prof-agua" class="input font-mono-num" min="500" max="8000" step="250" value="${Number(p.metaAguaMl) || 2500}" required />
                </div>
              </div>

              <div class="field">
                <label for="prof-objetivo" class="field-label">Objetivo Principal</label>
                <select id="prof-objetivo" class="select">
                  <option value="hipertrofia"${p.objetivo === 'hipertrofia' ? ' selected' : ''}>Hipertrofia</option>
                  <option value="definicao"${p.objetivo === 'definicao' ? ' selected' : ''}>Perda de Peso / Definição</option>
                  <option value="forca"${p.objetivo === 'forca' ? ' selected' : ''}>Força Pura</option>
                </select>
              </div>

              <button type="submit" class="btn btn-primary">
                ${iconSvg('check', 16)} Salvar Dados Pessoais
              </button>
            </form>
          </section>

          <!-- Atributos RPG -->
          <section class="card" aria-label="Atributos RPG">
            <div class="section-header">
              <h2 class="section-title">Atributos RPG</h2>
              <span class="meta-line tabular-nums">${lvl.totalXp} XP acumulados</span>
            </div>
            ${attrHtml}
          </section>

          <!-- Conquistas -->
          <section class="card" aria-label="Conquistas desbloqueáveis">
            <div class="section-header">
              <h2 class="section-title">Conquistas</h2>
              <span class="meta-line tabular-nums">${unlockedCount}/${achievements.length} desbloqueadas</span>
            </div>
            <div class="grid-2">${achHtml}</div>
          </section>
        </div>

        <div class="dashboard-side-col">
          <!-- Seletor de Tema -->
          <section class="card" aria-label="Aparência e Tema">
            <div class="section-header">
              <h2 class="section-title">Tema Visual</h2>
              <span class="meta-line">Salvo no aparelho</span>
            </div>
            <div class="segmented" role="group" aria-label="Selecionar tema do aplicativo">
              ${[
                { id: 'light', label: 'Claro' },
                { id: 'dark', label: 'Escuro' },
                { id: 'system', label: 'Sistema' },
              ]
                .map(
                  (t) => `
                  <button
                    type="button"
                    class="segmented-btn${themePref === t.id ? ' is-active' : ''}"
                    data-action="set-theme"
                    data-theme="${t.id}"
                    aria-pressed="${themePref === t.id}"
                  >
                    ${t.label}
                  </button>
                `
                )
                .join('')}
            </div>
          </section>

          <!-- Sincronização Supabase -->
          <section class="card" aria-label="Sincronização Supabase na nuvem">
            <div class="section-header">
              <h2 class="section-title">Sincronização Supabase</h2>
              <span class="meta-line">${ui.cloud.lastSyncAt ? `Última: ${ui.cloud.lastSyncAt}` : 'Tabela meu_app_backup'}</span>
            </div>

            <div style="display:flex;flex-direction:column;gap:12px">
              <div style="font-size:0.83rem;color:var(--text-secondary)">
                ${escapeHtml(ui.cloud.message)}
              </div>

              <div class="field">
                <label for="cloud-profile-input" class="field-label">Chave de Perfil na Nuvem (perfil_id)</label>
                <input type="text" id="cloud-profile-input" class="input font-mono-num" value="${escapeHtml(cloudKey)}" placeholder="Ex: perfil_seu_nome" />
              </div>

              <button type="button" class="btn btn-primary btn-block" data-action="sync-now">
                ${iconSvg('refresh-cw', 16)} Sincronizar Agora
              </button>

              ${
                !supCfg.configured
                  ? `<p style="font-size:0.78rem;color:var(--text-muted)">Dica: preencha <code>DEFAULT_SUPABASE_URL</code> e <code>DEFAULT_SUPABASE_ANON_KEY</code> no topo do arquivo <code>app.js</code> antes de gerar o APK.</p>`
                  : ''
              }
            </div>
          </section>

          <!-- Backup Manual (Compatível com Android WebView) -->
          <section class="card" aria-label="Backup manual JSON">
            <div class="section-header">
              <h2 class="section-title">Backup Manual (Android WebView)</h2>
              <span class="meta-line">100% offline</span>
            </div>

            <div style="display:flex;flex-direction:column;gap:10px">
              <button type="button" class="btn btn-secondary btn-block" data-action="export-json-file">
                ${iconSvg('download', 16)} Exportar Backup (.json)
              </button>
              <button type="button" class="btn btn-outline btn-block" data-action="copy-json-clipboard">
                ${iconSvg('copy', 16)} Copiar JSON para Área de Transferência
              </button>

              <div class="divider-line"></div>

              <div class="field">
                <label for="import-json-file" class="field-label">Importar arquivo .json</label>
                <input type="file" id="import-json-file" accept=".json,application/json" class="input" style="padding:8px" />
              </div>

              <div class="field">
                <label for="import-json-text" class="field-label">Ou colar JSON de backup</label>
                <textarea id="import-json-text" class="textarea" placeholder='Cole aqui o conteúdo JSON exportado do EvoFit...'></textarea>
              </div>

              <button type="button" class="btn btn-secondary btn-block" data-action="import-json-text">
                ${iconSvg('upload', 16)} Importar / Restaurar JSON
              </button>
            </div>
          </section>
        </div>
      </div>

      <button type="button" id="btn-native-reset" data-action="reset-all-progress">
        ↺ Reiniciar progresso
      </button>
    `;
  }

  /* ========================================================================
     11. MODAIS / BOTTOM SHEETS (Novo Exercício, Trocar Variação, Avaliação, Detalhe)
     ======================================================================== */

  function openModal(title, bodyHtml, footerHtml) {
    const root = document.getElementById('modal-root');
    if (!root) return;
    root.innerHTML = `
      <div class="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="modal-sheet-title">
        <div class="modal-header">
          <h2 id="modal-sheet-title" class="section-title">${escapeHtml(title)}</h2>
          <button type="button" class="icon-action-btn" data-action="close-modal" aria-label="Fechar janela">
            ${iconSvg('x', 18)}
          </button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
        ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}
      </div>
    `;
    root.classList.remove('hidden');
    root.style.display = 'flex';
    root.setAttribute('aria-hidden', 'false');
  }

  function closeModal() {
    const root = document.getElementById('modal-root');
    if (!root) return;
    root.classList.add('hidden');
    root.style.display = '';
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = '';
  }

  function buildLiveExerciseGuidance(ex, exIndex, aw) {
    const p = state.profile || {};
    const list = Array.isArray(state.assessments)
      ? state.assessments.slice().sort((a, b) => (a.date > b.date ? 1 : -1))
      : [];
    const latest = list.length > 0 ? list[list.length - 1] : null;
    const idade = calculateAge(p.dataNascimento);
    const sexo = normalizeText(p.sexo).startsWith('f') ? 'feminino' : 'masculino';
    const alturaCm = Number(p.alturaCm) || 0;
    const pesoKg = latest && latest.pesoKg ? Number(latest.pesoKg) : 0;
    const bf = latest && latest.gorduraPct !== null && latest.gorduraPct !== undefined ? Number(latest.gorduraPct) : null;
    const imc = latest && latest.imc ? Number(latest.imc) : (pesoKg > 0 && alturaCm > 0 ? Number((pesoKg / ((alturaCm / 100) ** 2)).toFixed(1)) : null);
    const bfAlto = bf !== null ? (sexo === 'feminino' ? bf >= 28 : bf >= 20) : (imc !== null && imc >= 27);
    const pesoAltoParaCalistenia = imc !== null && imc >= 27.5;
    const masterAge = idade >= 45;

    const blk = (state.workoutBlocks || []).find((b) => b.id === aw.blockId);
    const objetivo = (blk && blk.objetivo) || p.objetivo || 'hipertrofia';
    const cfg = OBJETIVOS_CONFIG[objetivo] || OBJETIVOS_CONFIG.hipertrofia;
    const rec = (state.exerciseRecords && state.exerciseRecords[ex.exerciseId]) || null;
    const n = normalizeText(ex.nome || '');
    const cat = normalizeText(ex.categoria || '');

    let cadencia = ex.cadencia || 'Cadenciado 3-1-2';
    let descansoSugerido = Number(ex.descanso) || Number(cfg.descanso) || 90;
    let seriesRepsSug = `${ex.sets ? ex.sets.length : cfg.series} séries × ${ex.reps || cfg.reps}`;
    let metodoNome = 'Hipertrofia & Tensão Mecânica';

    if (ex.modalidade === 'aerobico' || cat.includes('cardio')) {
      metodoNome = objetivo === 'definicao' ? 'Oxidação Lipídica (HIIT / Zona 2)' : 'Condicionamento Cardiovascular';
      cadencia = objetivo === 'definicao' ? '1 min forte (85% FCmáx) / 1 min leve' : 'Ritmo contínuo confortável (Zona 2)';
      descansoSugerido = 45;
    } else if (objetivo === 'forca') {
      metodoNome = 'Força Neural & Potência';
      cadencia = 'Strong 2-1-X (Descida 2s · Pausa 1s · Subida Explosiva)';
      descansoSugerido = exIndex === 0 ? 150 : 120;
    } else if (objetivo === 'definicao') {
      metodoNome = 'Densidade Metabólica & Preservação Muscular';
      cadencia = ex.bisetGroup ? 'Metabólico Bi-set 2-0-1 (Sem pausa entre o par)' : 'Metabólico Contínuo 2-0-1';
      descansoSugerido = ex.bisetGroup ? 0 : (bfAlto ? 45 : 60);
    } else {
      metodoNome = 'Hipertrofia Miofibrilar & Metabólica';
      if (exIndex === 0) {
        cadencia = 'Tensão Mecânica 3-1-2 (Pausa 1s no alongamento)';
        descansoSugerido = bfAlto ? 75 : 90;
      } else if (n.includes('pelvica') || n.includes('abdutor') || n.includes('voador') || n.includes('crucifixo') || n.includes('extensora') || n.includes('flexora') || n.includes('elevacao')) {
        cadencia = 'Cadenciado 2-2-1 (Pico Isométrico de 2s no topo)';
        descansoSugerido = bfAlto ? 60 : 75;
      } else {
        cadencia = 'Controle Excêntrico 4-0-1 (4s segurando a descida)';
        descansoSugerido = bfAlto ? 75 : 90;
      }
    }

    if (masterAge && descansoSugerido > 0 && descansoSugerido < 75) {
      descansoSugerido = 75;
    }

    const cues = [];
    if (cat.includes('peito')) {
      cues.push('Retraia e deprima as escápulas contra o banco antes de iniciar para proteger os ombros.');
      if (n.includes('inclinad') || n.includes('polia baixa')) {
        cues.push('Foco no feixe clavicular (peitoral superior): cotovelos a ~45° do tronco, desça até alongar o peitoral alto e empurre convergindo sem bater os pesos.');
      } else {
        cues.push('Controle a descida até a linha média do peitoral e empurre mantendo o tórax estufado.');
      }
    } else if (cat.includes('costas') || cat.includes('trapezio') || cat.includes('eretor')) {
      cues.push('Inicie o movimento deprimindo os ombros (longe das orelhas) e puxando pelos cotovelos, não pelas mãos.');
      cues.push('Segure 1 segundo com as escápulas fechadas no final da puxada/remada antes de retornar alongando.');
    } else if (cat.includes('biceps')) {
      cues.push('Mantenha os cotovelos fixos ao lado (ou ligeiramente à frente) do tronco, evitando balançar a lombar.');
      cues.push('Supine bem o punho na subida e controle os 3 segundos da descida até quase estender o braço.');
    } else if (cat.includes('triceps')) {
      cues.push('Trave os úmeros (braços) imóveis e mova apenas os antebraços na extensão completa.');
      cues.push('Evite abrir os cotovelos para fora na fase final para manter a tensão na cabeça longa e lateral.');
    } else if (cat.includes('ombro')) {
      cues.push('Abdômen contraído para não hiperextender a lombar; conduza o movimento pelos cotovelos.');
      if (n.includes('lateral')) {
        cues.push('Suba até a linha dos ombros com leve inclinação do tronco à frente e controle a descida sem soltar o peso.');
      }
    } else if (cat.includes('gluteo') || n.includes('pelvica') || n.includes('gluteo') || n.includes('abdutor')) {
      cues.push('Mantenha o queixo próximo ao peito e faça retroversão pélvica no topo para isolar o glúteo sem sobrecarregar a lombar.');
      cues.push('Sustente 2 segundos de contração máxima no ponto mais alto de cada repetição.');
    } else if (cat.includes('perna') || cat.includes('panturrilha')) {
      cues.push('Alinhe joelhos na direção da ponta dos pés e mantenha o calcanhar firme no apoio durante toda a força.');
      if (n.includes('stiff') || n.includes('flexora')) {
        cues.push('Empurre o quadril para trás mantendo a coluna neutra até sentir alongamento máximo dos posteriores.');
      } else {
        cues.push('Desça em amplitude completa controlada sem perder a curvatura natural da lombar.');
      }
    } else if (cat.includes('abdomen') || cat.includes('core')) {
      cues.push('Expire forçando o umbigo para dentro no pico da flexão e evite puxar o pescoço com as mãos.');
    } else {
      cues.push('Mantenha postura estável, respiração coordenada (expire no esforço) e amplitude completa sem impulsos.');
    }

    if (ex.modalidade === 'calistenia') {
      cues.push(
        pesoAltoParaCalistenia
          ? 'Calistenia adaptada ao peso corporal atual: priorize amplitude limpa e pause 1s antes da falha técnica.'
          : 'Cadeia cinética fechada: mantenha glúteos e abdômen travados para transferir força sem perda de energia.'
      );
    }

    if (ex.bisetGroup) {
      cues.push(`Este exercício integra o ${ex.bisetGroup}: passe imediatamente para o próximo exercício do par sem descansar entre eles.`);
    }

    const bioResumo = latest
      ? `${sexo === 'feminino' ? 'Perfil Feminino' : 'Perfil Masculino'} · ${idade} anos · ${pesoKg ? pesoKg + ' kg' : ''}${imc ? ' · IMC ' + imc : ''}${bf !== null ? ' · ' + bf + '% gordura' : ''}`
      : `${sexo === 'feminino' ? 'Perfil Feminino' : 'Perfil Masculino'} · ${idade} anos (cadastre uma avaliação física para ajuste biométrico fino)`;

    const cargaResumo = rec
      ? `Última carga: ${rec.lastWeight} kg · Recorde (PR): ${rec.maxWeight} kg`
      : 'Sem carga registrada ainda — comece com peso moderado para dominar a cadência.';

    return {
      metodoNome,
      objetivoLabel: cfg.label,
      cadencia,
      descansoSugerido,
      seriesRepsSug,
      cues,
      bioResumo,
      cargaResumo,
      dicaCompacta: cues[0],
    };
  }

  window.openBotExerciseCoachModal = openBotExerciseCoachModal;
  function openBotExerciseCoachModal(exIndex) {
    try {
      const aw = state.activeWorkout;
      if (!aw || !aw.exercicios || !aw.exercicios[exIndex]) {
        showToast('Exercício não localizado no treino ativo.');
        return;
      }
      const ex = aw.exercicios[exIndex];
      const g = buildLiveExerciseGuidance(ex, exIndex, aw);

      const cuesHtml = g.cues
        .map((c) => `<li style="margin-bottom:6px;line-height:1.45">${escapeHtml(c)}</li>`)
        .join('');

      const body = `
        <div style="display:flex;flex-direction:column;gap:14px">
          <div style="display:flex;align-items:center;gap:12px">
            <div style="flex-shrink:0">${renderGifFrame(ex, true)}</div>
            <div style="min-width:0">
              <div style="font-size:0.74rem;font-weight:700;color:var(--accent);text-transform:uppercase;letter-spacing:0.04em">🤖 Personal Trainer Bot · Ao Vivo</div>
              <div style="font-weight:800;font-size:1.02rem;line-height:1.25;margin-top:2px">${escapeHtml(ex.nome)}</div>
              <div class="meta-line" style="margin-top:4px">${escapeHtml(g.objetivoLabel)} · ${escapeHtml(g.metodoNome)}</div>
            </div>
          </div>

          <div style="padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border-hairline);font-size:0.8rem;line-height:1.45">
            <div><strong>📊 Seus Dados:</strong> ${escapeHtml(g.bioResumo)}</div>
            <div style="margin-top:4px"><strong>🏋️ Histórico neste exercício:</strong> ${escapeHtml(g.cargaResumo)}</div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">
            <div style="padding:10px;border-radius:10px;background:var(--accent-soft);border:1px solid var(--accent)">
              <div style="font-size:0.72rem;font-weight:700;color:var(--accent);text-transform:uppercase">⏱️ Cadência Sugerida</div>
              <div style="font-weight:700;font-size:0.86rem;margin-top:3px;line-height:1.3">${escapeHtml(g.cadencia)}</div>
            </div>
            <div style="padding:10px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border-hairline)">
              <div style="font-size:0.72rem;font-weight:700;color:var(--text-secondary);text-transform:uppercase">⏸️ Pausa & Volume</div>
              <div class="font-mono-num" style="font-weight:700;font-size:0.86rem;margin-top:3px">${g.descansoSugerido === 0 ? '0s (Bi-set direto)' : g.descansoSugerido + 's descanso'}</div>
              <div class="font-mono-num" style="font-size:0.76rem;color:var(--text-secondary);margin-top:2px">${escapeHtml(g.seriesRepsSug)}</div>
            </div>
          </div>

          <div>
            <div style="font-weight:700;font-size:0.86rem;margin-bottom:6px">🎯 Como Executar com Perfeição:</div>
            <ul style="margin:0;padding-left:18px;font-size:0.84rem;color:var(--text-secondary)">
              ${cuesHtml}
            </ul>
          </div>

          <div style="display:flex;flex-direction:column;gap:8px;margin-top:4px">
            ${g.descansoSugerido > 0 ? `
              <button type="button" class="btn btn-secondary btn-block" data-action="coach-start-rest" data-seconds="${g.descansoSugerido}">
                ${iconSvg('timer', 15)} Iniciar Descanso Sugerido (${g.descansoSugerido}s)
              </button>
            ` : ''}
            <button type="button" class="btn btn-primary btn-block" data-action="coach-apply-exercise" data-ex-index="${exIndex}">
              ${iconSvg('check', 15)} Aplicar Cadência e Dica neste Exercício
            </button>
          </div>
        </div>
      `;
      openModal('Orientação do Personal Trainer', body);
    } catch (err) {
      console.error('Erro ao abrir Personal:', err);
      showToast('Erro ao abrir Personal: ' + (err && err.message ? err.message : 'tente novamente'));
    }
  }

  function openNewExerciseModal() {
    const body = `
      <form id="new-exercise-form" style="display:flex;flex-direction:column;gap:14px">
        <div class="field">
          <label for="nex-nome" class="field-label">Nome do Exercício</label>
          <input type="text" id="nex-nome" class="input" placeholder="Ex: Supino Reto Convergente" required maxlength="80" />
        </div>
        <div class="grid-2">
          <div class="field">
            <label for="nex-categoria" class="field-label">Categoria Muscular</label>
            <select id="nex-categoria" class="select">
              ${CATEGORIAS_MUSCULARES.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="nex-modalidade" class="field-label">Modalidade</label>
            <select id="nex-modalidade" class="select">
              <option value="musculacao">Musculação</option>
              <option value="calistenia">Calistenia / Funcional</option>
              <option value="aerobico">Aeróbico</option>
            </select>
          </div>
        </div>
        <div class="grid-2">
          <div class="field">
            <label for="nex-equipamento" class="field-label">Equipamento</label>
            <input type="text" id="nex-equipamento" class="input" placeholder="Ex: Halteres, Barra, Peso Corporal" value="Academia" maxlength="40" />
          </div>
          <div class="field">
            <label for="nex-gif" class="field-label">Caminho do GIF (opcional)</label>
            <input type="text" id="nex-gif" class="input font-mono-num" placeholder="./gifs/Peitoral/exemplo.gif" />
          </div>
        </div>
        <button type="submit" class="btn btn-primary btn-block">${iconSvg('plus', 16)} Salvar Exercício na Biblioteca</button>
      </form>
    `;
    openModal('Novo Exercício', body);
  }

  function openExerciseDetailModal(exerciseId) {
    const ex = getFullCatalog().find((e) => e.id === exerciseId);
    if (!ex) return;
    const rec = state.exerciseRecords[ex.id];
    const blocks = state.workoutBlocks || [];
    const body = `
      ${renderGifFrame(ex, false)}
      <div>
        <h3 style="font-size:1.15rem">${escapeHtml(ex.nome)}</h3>
        <div class="meta-line" style="margin-top:4px">
          <span>${escapeHtml(ex.categoria)}</span>
          <span class="meta-sep">·</span>
          <span>${ex.modalidade === 'calistenia' ? 'Calistenia' : ex.modalidade === 'aerobico' ? 'Aeróbico' : 'Musculação'}</span>
          <span class="meta-sep">·</span>
          <span>${escapeHtml(ex.equipamento)}</span>
        </div>
        <div class="meta-line" style="margin-top:6px">
          <span class="meta-amber">${rec ? `Última carga: ${rec.lastWeight} kg · Recorde (PR): ${rec.maxWeight} kg` : 'Nenhuma carga registrada ainda'}</span>
        </div>
      </div>
      ${
        blocks.length > 0
          ? `
          <form id="add-to-block-form" style="display:flex;flex-direction:column;gap:10px">
            <input type="hidden" id="atb-exercise-id" value="${escapeHtml(ex.id)}" />
            <div class="field">
              <label for="atb-block-id" class="field-label">Adicionar a uma ficha existente</label>
              <select id="atb-block-id" class="select">
                ${blocks.map((b) => `<option value="${escapeHtml(b.id)}">${escapeHtml(b.nome)}</option>`).join('')}
              </select>
            </div>
            <button type="submit" class="btn btn-primary btn-block">${iconSvg('plus', 16)} Adicionar à Ficha</button>
          </form>
        `
          : ''
      }
    `;
    openModal('Detalhes do Exercício', body);
  }

  function openSwapVariationModal(exIndex, filterMod) {
    const aw = state.activeWorkout;
    if (!aw || !aw.exercicios[exIndex]) return;
    const current = aw.exercicios[exIndex];
    const modFilter = filterMod || 'todos';
    const alternatives = getFullCatalog().filter((ex) => {
      if (ex.categoria !== current.categoria) return false;
      if (ex.id === current.exerciseId) return false;
      if (modFilter !== 'todos' && ex.modalidade !== modFilter) return false;
      return true;
    });

    const body = `
      <div class="meta-line">Substituindo: <strong>${escapeHtml(current.nome)}</strong> (${escapeHtml(current.categoria)})</div>
      <div class="segmented" role="group" aria-label="Filtrar variações">
        ${[
          { id: 'todos', label: 'Todos' },
          { id: 'musculacao', label: 'Musculação' },
          { id: 'calistenia', label: 'Calistenia' },
        ]
          .map(
            (m) => `
            <button type="button" class="segmented-btn${modFilter === m.id ? ' is-active' : ''}" data-action="filter-swap-modal" data-ex-index="${exIndex}" data-mod="${m.id}">${m.label}</button>
          `
          )
          .join('')}
      </div>
      <div style="display:flex;flex-direction:column;gap:8px">
        ${
          alternatives.length > 0
            ? alternatives
                .slice(0, 25)
                .map(
                  (alt) => `
                <button type="button" class="card card-tight" style="display:flex;align-items:center;justify-content:space-between;gap:12px;text-align:left;width:100%" data-action="confirm-swap-variation" data-ex-index="${exIndex}" data-new-id="${escapeHtml(alt.id)}">
                  <div>
                    <div style="font-weight:700;font-size:0.92rem">${escapeHtml(alt.nome)}</div>
                    <div class="meta-line" style="margin-top:2px">
                      <span>${alt.modalidade === 'calistenia' ? 'Calistenia' : 'Musculação'}</span>
                      <span class="meta-sep">·</span>
                      <span>${escapeHtml(alt.equipamento)}</span>
                    </div>
                  </div>
                  <span class="meta-accent" style="font-size:0.82rem">Trocar</span>
                </button>
              `
                )
                .join('')
            : `<p style="color:var(--text-muted);font-size:0.88rem">Nenhuma outra variação encontrada neste filtro para ${escapeHtml(current.categoria)}.</p>`
        }
      </div>
    `;
    openModal('Trocar Variação', body);
  }

  function openAssessmentModal() {
    const today = getLocalDateKey();
    const age = calculateAge(state.profile.dataNascimento);
    const body = `
      <form id="assessment-form" style="display:flex;flex-direction:column;gap:16px">
        <div class="grid-3">
          <div class="field">
            <label for="av-date" class="field-label">Data</label>
            <input type="date" id="av-date" class="input font-mono-num" value="${today}" required />
          </div>
          <div class="field">
            <label for="av-peso" class="field-label">Peso (kg)</label>
            <input type="number" step="0.1" min="25" max="300" id="av-peso" class="input font-mono-num" placeholder="79.5" required />
          </div>
          <div class="field">
            <label for="av-gordura" class="field-label">% Gordura (manual ou Pollock)</label>
            <input type="number" step="0.1" min="2" max="65" id="av-gordura" class="input font-mono-num" placeholder="Auto ou manual" />
          </div>
        </div>

        <div id="av-comp-preview" class="card card-tight" style="background:var(--bg-subtle)">
          <div class="meta-line">
            <span>Altura: ${Number(state.profile.alturaCm) || 175} cm</span>
            <span class="meta-sep">·</span>
            <span>Sexo: ${state.profile.sexo === 'feminino' ? 'Feminino' : 'Masculino'}</span>
            <span class="meta-sep">·</span>
            <span>Idade: ${age} anos</span>
          </div>
          <div id="av-calc-summary" style="font-size:0.86rem;font-weight:600;margin-top:6px;color:var(--accent-text)">
            Preencha o peso e o % de gordura (ou as 7 dobras abaixo) para calcular Massa Magra e IMC.
          </div>
        </div>

        <!-- 7 Dobras Cutâneas (Pollock) -->
        <div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;flex-wrap:wrap">
            <span class="field-label" style="font-size:0.9rem;color:var(--text-primary)">Dobras Cutâneas — Protocolo Pollock 7 (mm)</span>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-calc-pollock">Calcular % Gordura (Pollock 7)</button>
          </div>
          <div class="grid-3">
            ${[
              ['d-triceps', 'Tríceps (mm)'],
              ['d-subescapular', 'Subescapular (mm)'],
              ['d-peitoral', 'Peitoral (mm)'],
              ['d-axilar', 'Axilar Média (mm)'],
              ['d-suprailiaca', 'Supra-ilíaca (mm)'],
              ['d-abdominal', 'Abdominal (mm)'],
              ['d-coxa', 'Coxa (mm)'],
            ]
              .map(
                ([id, label]) => `
                <div class="field">
                  <label for="${id}" class="field-label">${label}</label>
                  <input type="number" step="0.5" min="1" max="90" id="${id}" class="input font-mono-num" placeholder="mm" />
                </div>
              `
              )
              .join('')}
          </div>
        </div>

        <!-- Circunferências (cm) -->
        <div>
          <div class="field-label" style="font-size:0.9rem;color:var(--text-primary);margin-bottom:8px">Circunferências (cm)</div>
          <div class="grid-3">
            ${[
              ['c-ombros', 'Ombros'],
              ['c-torax', 'Tórax'],
              ['c-cintura', 'Cintura'],
              ['c-abdomen', 'Abdômen'],
              ['c-quadril', 'Quadril'],
              ['c-bracoRelaxDir', 'Braço Relax. Dir'],
              ['c-bracoRelaxEsq', 'Braço Relax. Esq'],
              ['c-bracoContrDir', 'Braço Contr. Dir'],
              ['c-bracoContrEsq', 'Braço Contr. Esq'],
              ['c-antebracoDir', 'Antebraço Dir'],
              ['c-antebracoEsq', 'Antebraço Esq'],
              ['c-coxaDir', 'Coxa Dir'],
              ['c-coxaEsq', 'Coxa Esq'],
              ['c-panturrilhaDir', 'Panturrilha Dir'],
              ['c-panturrilhaEsq', 'Panturrilha Esq'],
            ]
              .map(
                ([id, label]) => `
                <div class="field">
                  <label for="${id}" class="field-label">${label} (cm)</label>
                  <input type="number" step="0.1" min="10" max="220" id="${id}" class="input font-mono-num" placeholder="cm" />
                </div>
              `
              )
              .join('')}
          </div>
        </div>

        <button type="submit" class="btn btn-primary btn-block">
          ${iconSvg('check', 17)} Salvar Avaliação Física (+150 XP)
        </button>
      </form>
    `;
    openModal('Nova Avaliação Física', body);
  }

  /* ========================================================================
     12. AÇÕES DE NEGÓCIO (Treinos, Hábitos, Avaliação, Backup)
     ======================================================================== */

  function startWorkoutFromBlock(blockId) {
    const blk = (state.workoutBlocks || []).find((b) => b.id === blockId);
    if (!blk) return;
    state.activeWorkout = {
      blockId: blk.id,
      blockName: blk.nome,
      grupos: [...(blk.grupos || [])],
      startedAt: Date.now(),
      exercicios: (blk.exercicios || []).map((ex, idx) => {
        const rec = state.exerciseRecords[ex.exerciseId];
        const defaultWeight = rec ? rec.lastWeight : '';
        const numSets = Math.max(1, Number(ex.series) || 3);
        const sets = [];
        for (let i = 0; i < numSets; i++) {
          sets.push({
            weight: defaultWeight,
            reps: ex.reps || '10',
            done: false,
            xpAwarded: false,
            prAwarded: false,
          });
        }
        return {
          ...ex,
          bisetGroup: ex.bisetGroup || null,
          collapsed: idx > 0 && !(ex.bisetGroup && blk.exercicios[0] && blk.exercicios[0].bisetGroup === ex.bisetGroup),
          sets,
        };
      }),
    };
    saveState();
    ui.activeTab = 'treinos';
    ui.treinosSubTab = 'ativo';
    renderApp();
    showToast(`Treino "${blk.nome}" iniciado!`);
  }

  function finishActiveWorkout() {
    const aw = state.activeWorkout;
    if (!aw) return;
    let totalSets = 0;
    let totalVolumeKg = 0;
    const today = getLocalDateKey();

    aw.exercicios.forEach((ex) => {
      ex.sets.forEach((s) => {
        if (s.done) {
          totalSets += 1;
          const w = Number(s.weight) || 0;
          const repsMatch = String(s.reps || '').match(/\d+/);
          const repsNum = repsMatch ? Number(repsMatch[0]) : 10;
          totalVolumeKg += w * repsNum;
          if (w > 0) {
            const prev = state.exerciseRecords[ex.exerciseId] || { lastWeight: 0, maxWeight: 0 };
            state.exerciseRecords[ex.exerciseId] = {
              lastWeight: w,
              maxWeight: Math.max(prev.maxWeight || 0, w),
            };
          }
        }
      });
      if (ex.categoria) {
        state.muscleLastTrained[ex.categoria] = today;
      }
    });

    (aw.grupos || []).forEach((g) => {
      state.muscleLastTrained[g] = today;
    });

    const durationMin = Math.max(1, Math.round((Date.now() - aw.startedAt) / 60000));
    state.workoutHistory.push({
      id: `wh-${Date.now()}`,
      date: today,
      blockName: aw.blockName,
      grupos: aw.grupos,
      totalSets,
      totalVolumeKg: Math.round(totalVolumeKg),
      durationMin,
    });

    state.gamification.streak = advanceStreak(state.gamification.streak, today);
    state.activeWorkout = null;
    stopRestTimer();
    awardXP(100, `Treino "${aw.blockName}" concluído!`, 'disciplina');
    ui.treinosSubTab = 'fichas';
    renderApp();
  }

  function exportJsonBackupFile() {
    try {
      const json = JSON.stringify(state, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `evofit-backup-${getLocalDateKey()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Arquivo de backup .json exportado.');
    } catch (e) {
      showToast('Download bloqueado no WebView. Use "Copiar JSON".');
    }
  }

  async function copyJsonToClipboard() {
    const json = JSON.stringify(state, null, 2);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(json);
        showToast('Backup JSON copiado para a área de transferência!');
        return;
      }
    } catch (e) {
      /* fallback execCommand */
    }
    const ta = document.createElement('textarea');
    ta.value = json;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Backup JSON copiado para a área de transferência!');
    } catch (err) {
      showToast('Não foi possível copiar automaticamente.');
    }
    ta.remove();
  }

  function restoreJsonBackup(rawText) {
    const trimmed = String(rawText || '').trim();
    if (!trimmed) {
      showToast('Cole ou selecione um arquivo JSON válido antes de importar.');
      return;
    }
    try {
      const parsed = JSON.parse(trimmed);
      if (!parsed || typeof parsed !== 'object' || !parsed.profile || !parsed.gamification) {
        showToast('JSON inválido: estrutura do EvoFit não reconhecida.');
        return;
      }
      const base = createDefaultState();
      state = {
        ...base,
        ...parsed,
        profile: { ...base.profile, ...(parsed.profile || {}) },
        gamification: {
          ...base.gamification,
          ...(parsed.gamification || {}),
          attributes: {
            ...base.gamification.attributes,
            ...((parsed.gamification && parsed.gamification.attributes) || {}),
          },
          streak: {
            ...base.gamification.streak,
            ...((parsed.gamification && parsed.gamification.streak) || {}),
          },
        },
      };
      saveState();
      renderApp();
      showToast('Backup restaurado com sucesso!');
    } catch (e) {
      showToast('Erro ao ler JSON. Verifique se o conteúdo está completo.');
    }
  }

  /* ========================================================================
     13. ATUALIZAÇÃO DE SHELL, NAVEGAÇÃO & DELEGAÇÃO DE EVENTOS
     ======================================================================== */

  function updateHeaderIcons() {
    const themeIconWrap = document.getElementById('header-theme-icon');
    const themeBtn = document.getElementById('header-theme-btn');
    const pref = getThemePreference();
    if (themeIconWrap) {
      const iconName = pref === 'light' ? 'sun' : pref === 'dark' ? 'moon' : 'monitor';
      themeIconWrap.innerHTML = iconSvg(iconName, 18);
    }
    if (themeBtn) {
      const labelMap = { light: 'Tema Claro (clique para alternar)', dark: 'Tema Escuro (clique para alternar)', system: 'Tema Sistema (clique para alternar)' };
      themeBtn.setAttribute('aria-label', labelMap[pref] || 'Alternar tema');
      themeBtn.setAttribute('title', labelMap[pref] || 'Alternar tema');
    }

    const cloudIconWrap = document.getElementById('header-cloud-icon');
    const cloudBtn = document.getElementById('header-cloud-btn');
    if (cloudIconWrap && cloudBtn) {
      cloudBtn.classList.remove('status-synced', 'status-offline', 'status-syncing');
      if (ui.cloud.status === 'syncing') {
        cloudBtn.classList.add('status-syncing');
        cloudIconWrap.innerHTML = iconSvg('refresh-cw', 18);
      } else if (ui.cloud.status === 'synced') {
        cloudBtn.classList.add('status-synced');
        cloudIconWrap.innerHTML = iconSvg('cloud', 18);
      } else if (ui.cloud.status === 'offline') {
        cloudBtn.classList.add('status-offline');
        cloudIconWrap.innerHTML = iconSvg('cloud-off', 18);
      } else {
        cloudIconWrap.innerHTML = iconSvg('cloud', 18);
      }
      cloudBtn.setAttribute('title', ui.cloud.message);
    }
  }

  function updateNavHighlight() {
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      const isActive = btn.getAttribute('data-tab') === ui.activeTab;
      btn.classList.toggle('is-active', isActive);
      if (isActive) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
  }

  function renderBottomNavIcons() {
    document.querySelectorAll('.bottom-nav-icon[data-icon]').forEach((span) => {
      span.innerHTML = iconSvg(span.getAttribute('data-icon'), 21);
    });
  }

  function renderCurrentTab() {
    const container = document.getElementById('tab-content');
    if (!container) return;
    if (ui.activeTab === 'hoje') container.innerHTML = renderTabHoje();
    else if (ui.activeTab === 'treinos') container.innerHTML = renderTabTreinos();
    else if (ui.activeTab === 'biblioteca') container.innerHTML = renderTabBiblioteca();
    else if (ui.activeTab === 'evolucao') container.innerHTML = renderTabEvolucao();
    else if (ui.activeTab === 'perfil') container.innerHTML = renderTabPerfil();
    bindDynamicFormListeners();
  }

  function renderApp() {
    saveNavState();
    updateHeaderIcons();
    updateNavHighlight();
    renderCurrentTab();
    renderRestTimerDock();
  }

  function switchTab(tab) {
    if (!['hoje', 'treinos', 'biblioteca', 'evolucao', 'perfil'].includes(tab)) return;
    ui.activeTab = tab;
    renderApp();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function bindDynamicFormListeners() {
    // Filtro dropdown de categoria muscular na Biblioteca
    const bibCatSelect = document.getElementById('bib-cat-select');
    if (bibCatSelect) {
      bibCatSelect.addEventListener('change', (e) => {
        ui.biblioteca.categoria = e.target.value || 'Todos';
        ui.biblioteca.pageSize = 24;
        renderCurrentTab();
      });
    }

    // Adicionar suplemento
    const supForm = document.getElementById('add-supplement-form');
    if (supForm) {
      supForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const inp = document.getElementById('new-supplement-input');
        const val = inp ? inp.value.trim() : '';
        if (!val) return;
        state.supplements.push({ id: `sup-${Date.now()}`, nome: val });
        saveState();
        renderCurrentTab();
        showToast(`Suplemento "${val}" adicionado.`);
      });
    }

    // Busca instantânea na Biblioteca (mantém foco e cursor!)
    const bibSearch = document.getElementById('bib-search-input');
    if (bibSearch) {
      bibSearch.addEventListener('input', (e) => {
        ui.biblioteca.query = e.target.value;
        ui.biblioteca.pageSize = 24;
        const pos = e.target.selectionStart;
        renderCurrentTab();
        const nextInp = document.getElementById('bib-search-input');
        if (nextInp) {
          nextInp.focus();
          try {
            nextInp.setSelectionRange(pos, pos);
          } catch (err) {
            /* ignore */
          }
        }
      });
    }

    // Nome da ficha gerada pelo Bot
    const botNameInput = document.getElementById('bot-draft-name');
    if (botNameInput) {
      botNameInput.addEventListener('input', (e) => {
        ui.bot.nomeFicha = e.target.value;
      });
    }

    // Formulário de Cardio
    const cardioForm = document.getElementById('cardio-form');
    if (cardioForm) {
      const presetSel = document.getElementById('cardio-preset');
      const customWrap = document.getElementById('cardio-custom-wrap');
      const minInput = document.getElementById('cardio-minutos');
      const xpPreview = document.getElementById('cardio-xp-preview');
      if (presetSel && customWrap) {
        presetSel.addEventListener('change', () => {
          customWrap.classList.toggle('hidden', presetSel.value !== '__custom__');
        });
      }
      if (minInput && xpPreview) {
        minInput.addEventListener('input', () => {
          xpPreview.textContent = String(calculateCardioXp(minInput.value));
        });
      }
      cardioForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const preset = presetSel ? presetSel.value : 'Esteira';
        const customName = (document.getElementById('cardio-custom-name') || {}).value || '';
        const modalidade = preset === '__custom__' ? customName.trim() : preset;
        const minutos = Number(minInput ? minInput.value : 0);
        const distanciaVal = (document.getElementById('cardio-distancia') || {}).value;
        const distanciaKm = distanciaVal ? Number(distanciaVal) : null;
        const intensidade = (document.getElementById('cardio-intensidade') || {}).value || 'Moderada';
        if (!modalidade || minutos <= 0) {
          showToast('Informe a modalidade e o tempo em minutos.');
          return;
        }
        const xpGanho = calculateCardioXp(minutos);
        const today = getLocalDateKey();
        state.cardioHistory.push({
          id: `ch-${Date.now()}`,
          date: today,
          modalidade,
          minutos,
          distanciaKm,
          intensidade,
          xpGanho,
        });
        state.muscleLastTrained['Cardio Academia'] = today;
        state.gamification.streak = advanceStreak(state.gamification.streak, today);
        awardXP(xpGanho, `Cardio registrado (${minutos} min)`, 'resistencia');
        renderCurrentTab();
      });
    }

    // Formulário de Dados Pessoais
    const profForm = document.getElementById('profile-form');
    if (profForm) {
      profForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nome = (document.getElementById('prof-nome') || {}).value.trim();
        const sexo = (document.getElementById('prof-sexo') || {}).value;
        const dataNascimento = (document.getElementById('prof-nasc') || {}).value;
        const alturaCm = Number((document.getElementById('prof-altura') || {}).value);
        const metaAguaMl = Number((document.getElementById('prof-agua') || {}).value);
        const objetivo = (document.getElementById('prof-objetivo') || {}).value;
        if (!nome || !alturaCm) return;
        state.profile = {
          nome,
          sexo,
          dataNascimento,
          alturaCm,
          metaAguaMl: Math.max(500, metaAguaMl || 2500),
          objetivo,
        };
        saveState();
        renderCurrentTab();
        showToast('Dados pessoais salvos!');
      });
    }

    // Campo editável da chave de perfil na nuvem
    const cloudInput = document.getElementById('cloud-profile-input');
    if (cloudInput) {
      cloudInput.addEventListener('change', (e) => {
        const val = setCloudProfileId(e.target.value);
        showToast(`Chave na nuvem definida: ${val}`);
        renderCurrentTab();
      });
    }

    // Upload de arquivo .json de backup
    const importFileInput = document.getElementById('import-json-file');
    if (importFileInput) {
      importFileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => restoreJsonBackup(reader.result);
        reader.readAsText(file);
      });
    }
  }

  function bindModalListeners() {
    const root = document.getElementById('modal-root');
    if (!root) return;

    // Novo Exercício
    const newExForm = document.getElementById('new-exercise-form');
    if (newExForm) {
      newExForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nome = (document.getElementById('nex-nome') || {}).value.trim();
        if (!nome) return;
        const categoria = (document.getElementById('nex-categoria') || {}).value;
        const modalidade = (document.getElementById('nex-modalidade') || {}).value;
        const equipamento = (document.getElementById('nex-equipamento') || {}).value.trim() || 'Academia';
        const gif = (document.getElementById('nex-gif') || {}).value.trim();
        state.customExercises.push({
          id: `custom-${Date.now()}`,
          nome,
          categoria,
          modalidade,
          equipamento,
          gif,
          custom: true,
        });
        saveState();
        closeModal();
        renderCurrentTab();
        showToast(`Exercício "${nome}" adicionado à biblioteca!`);
      });
    }

    // Adicionar exercício da biblioteca a uma ficha
    const atbForm = document.getElementById('add-to-block-form');
    if (atbForm) {
      atbForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const exId = (document.getElementById('atb-exercise-id') || {}).value;
        const blkId = (document.getElementById('atb-block-id') || {}).value;
        const ex = getFullCatalog().find((x) => x.id === exId);
        const blk = (state.workoutBlocks || []).find((b) => b.id === blkId);
        if (!ex || !blk) return;
        blk.exercicios.push({
          exerciseId: ex.id,
        bisetGroup: ex.bisetGroup || null,
          nome: ex.nome,
          categoria: ex.categoria,
          modalidade: ex.modalidade,
          equipamento: ex.equipamento,
          gif: ex.gif,
          series: 3,
          reps: ex.modalidade === 'aerobico' ? '15 min' : '10-12',
          descanso: 60,
        });
        if (!blk.grupos.includes(ex.categoria)) blk.grupos.push(ex.categoria);
        saveState();
        closeModal();
        showToast(`"${ex.nome}" adicionado em ${blk.nome}!`);
      });
    }

    // Avaliação Física + Pollock 7 Dobras
    const avForm = document.getElementById('assessment-form');
    if (avForm) {
      const updatePreview = () => {
        const peso = Number((document.getElementById('av-peso') || {}).value);
        const bfRaw = (document.getElementById('av-gordura') || {}).value;
        const comp = calculateBodyComposition(peso, state.profile.alturaCm, bfRaw);
        const summary = document.getElementById('av-calc-summary');
        if (!summary) return;
        if (!peso) {
          summary.textContent = 'Informe o peso para calcular IMC e Massa Magra automaticamente.';
          return;
        }
        const parts = [];
        if (comp.imc !== null) parts.push(`IMC: ${comp.imc.toFixed(1)}`);
        if (comp.massaMagra !== null) parts.push(`Massa Magra: ${comp.massaMagra.toFixed(1)} kg`);
        if (comp.massaGorda !== null) parts.push(`Massa Gorda: ${comp.massaGorda.toFixed(1)} kg`);
        summary.textContent = parts.join(' · ');
      };

      const pesoInp = document.getElementById('av-peso');
      const bfInp = document.getElementById('av-gordura');
      if (pesoInp) pesoInp.addEventListener('input', updatePreview);
      if (bfInp) bfInp.addEventListener('input', updatePreview);

      const btnPollock = document.getElementById('btn-calc-pollock');
      if (btnPollock) {
        btnPollock.addEventListener('click', () => {
          const dobras = {
            triceps: Number((document.getElementById('d-triceps') || {}).value),
            subescapular: Number((document.getElementById('d-subescapular') || {}).value),
            peitoral: Number((document.getElementById('d-peitoral') || {}).value),
            axilarMedia: Number((document.getElementById('d-axilar') || {}).value),
            supraIliaca: Number((document.getElementById('d-suprailiaca') || {}).value),
            abdominal: Number((document.getElementById('d-abdominal') || {}).value),
            coxa: Number((document.getElementById('d-coxa') || {}).value),
          };
          const res = calculatePollock7({
            sexo: state.profile.sexo,
            idade: calculateAge(state.profile.dataNascimento),
            dobras,
          });
          if (!res.valid) {
            showToast('Preencha todas as 7 dobras cutâneas (em mm) para calcular Pollock 7.');
            return;
          }
          if (bfInp) bfInp.value = String(res.bodyFat);
          updatePreview();
          showToast(`Pollock 7 calculado: ${res.bodyFat}% de gordura (soma ${res.somaDobras} mm).`);
        });
      }

      avForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const date = (document.getElementById('av-date') || {}).value || getLocalDateKey();
        const pesoKg = Number((document.getElementById('av-peso') || {}).value);
        if (!pesoKg || pesoKg <= 0) {
          showToast('Informe o peso corporal em kg.');
          return;
        }
        const readNum = (id) => {
          const el = document.getElementById(id);
          const v = el && el.value !== '' ? Number(el.value) : null;
          return v !== null && !isNaN(v) ? v : null;
        };

        const dobras = {
          triceps: readNum('d-triceps'),
          subescapular: readNum('d-subescapular'),
          peitoral: readNum('d-peitoral'),
          axilarMedia: readNum('d-axilar'),
          supraIliaca: readNum('d-suprailiaca'),
          abdominal: readNum('d-abdominal'),
          coxa: readNum('d-coxa'),
        };

        let gorduraPct = readNum('av-gordura');
        let metodoGordura = 'manual';
        const pollockCheck = calculatePollock7({
          sexo: state.profile.sexo,
          idade: calculateAge(state.profile.dataNascimento),
          dobras,
        });
        if (gorduraPct === null && pollockCheck.valid) {
          gorduraPct = pollockCheck.bodyFat;
          metodoGordura = 'pollock7';
        } else if (pollockCheck.valid && Math.abs((gorduraPct || 0) - pollockCheck.bodyFat) < 0.2) {
          metodoGordura = 'pollock7';
        }

        const comp = calculateBodyComposition(pesoKg, state.profile.alturaCm, gorduraPct);
        const circunferencias = {
          ombros: readNum('c-ombros'),
          torax: readNum('c-torax'),
          cintura: readNum('c-cintura'),
          abdomen: readNum('c-abdomen'),
          quadril: readNum('c-quadril'),
          bracoRelaxDir: readNum('c-bracoRelaxDir'),
          bracoRelaxEsq: readNum('c-bracoRelaxEsq'),
          bracoContrDir: readNum('c-bracoContrDir'),
          bracoContrEsq: readNum('c-bracoContrEsq'),
          antebracoDir: readNum('c-antebracoDir'),
          antebracoEsq: readNum('c-antebracoEsq'),
          coxaDir: readNum('c-coxaDir'),
          coxaEsq: readNum('c-coxaEsq'),
          panturrilhaDir: readNum('c-panturrilhaDir'),
          panturrilhaEsq: readNum('c-panturrilhaEsq'),
        };

        state.assessments.push({
          id: `av-${Date.now()}`,
          date,
          pesoKg,
          gorduraPct,
          massaMagraKg: comp.massaMagra,
          imc: comp.imc,
          metodoGordura,
          circunferencias,
          dobras,
        });

        closeModal();
        awardXP(150, 'Avaliação física registrada!', 'disciplina');
        renderCurrentTab();
      });
    }
  }

  /* ========================================================================
     14. EVENT DELEGATION GLOBAL (Cliques e Inputs)
     ======================================================================== */

  document.addEventListener('click', (e) => {
    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn) {
      e.preventDefault();
      switchTab(tabBtn.getAttribute('data-tab'));
      return;
    }

    if (e.target.id === 'modal-root') {
      closeModal();
      return;
    }

    const actionEl = e.target.closest('[data-action]');
    if (!actionEl) return;
    const action = actionEl.getAttribute('data-action');



    switch (action) {
      case 'open-block-editor':
        hybridEditor.openEditor(actionEl.getAttribute('data-id'));
        break;

      case 'bot-pick-manual': {
        if (!ui.bot || !ui.bot.draft) break;
        const idx = Number(actionEl.getAttribute('data-index'));
        const cur = idx >= 0 ? ui.bot.draft.exercicios[idx] : null;
        hybridEditor.openPicker('bot', idx, (cur && cur.categoria) || 'Todos');
        break;
      }

      case 'bot-remove-item': {
        if (!ui.bot || !ui.bot.draft) break;
        const idx = Number(actionEl.getAttribute('data-index'));
        ui.bot.draft.exercicios.splice(idx, 1);
        renderCurrentTab();
        break;
      }

      case 'hybrid-close-picker':
        hybridEditor.pickerContext = null;
        if (hybridEditor.editorState) hybridEditor.render();
        else hybridEditor.closeAll();
        break;

      case 'hybrid-select-ex':
        hybridEditor.selectExercise(actionEl.getAttribute('data-ex-id'));
        break;

      case 'ed-add':
        hybridEditor.openPicker('editor', -1, 'Todos');
        break;

      case 'ed-replace': {
        if (!hybridEditor.editorState) break;
        const idx = Number(actionEl.getAttribute('data-idx'));
        const cur = hybridEditor.editorState.exercicios[idx];
        hybridEditor.openPicker('editor', idx, (cur && cur.categoria) || 'Todos');
        break;
      }

      case 'ed-remove': {
        if (!hybridEditor.editorState) break;
        const idx = Number(actionEl.getAttribute('data-idx'));
        hybridEditor.editorState.exercicios.splice(idx, 1);
        hybridEditor.render();
        break;
      }

      case 'ed-move': {
        if (!hybridEditor.editorState) break;
        const idx = Number(actionEl.getAttribute('data-idx'));
        const dir = Number(actionEl.getAttribute('data-dir'));
        const target = idx + dir;
        const list = hybridEditor.editorState.exercicios;
        if (target >= 0 && target < list.length) {
          const tmp = list[idx];
          list[idx] = list[target];
          list[target] = tmp;
          hybridEditor.render();
        }
        break;
      }

      case 'toggle-all-active-collapse': {
        const aw = state.activeWorkout;
        if (aw && Array.isArray(aw.exercicios)) {
          const shouldCollapse = aw.exercicios.some((e) => !e.collapsed);
          aw.exercicios.forEach((e) => { e.collapsed = shouldCollapse; });
          saveState();
          renderCurrentTab();
        }
        break;
      }

      case 'toggle-active-collapse': {
        const exIdx = Number(actionEl.getAttribute('data-ex-index'));
        const aw = state.activeWorkout;
        if (aw && aw.exercicios[exIdx]) {
          aw.exercicios[exIdx].collapsed = !aw.exercicios[exIdx].collapsed;
          saveState();
          renderCurrentTab();
        }
        break;
      }

      case 'ed-biset': {
        const idx = Number(actionEl.getAttribute('data-idx'));
        hybridEditor.toggleBisetWithNext(idx);
        break;
      }

      case 'water-custom': {
        const inp = document.getElementById('custom-water-ml');
        const val = inp ? Number(inp.value) : NaN;
        if (!Number.isFinite(val) || val < 0) {
          showToast('Digite um valor válido em ml.');
          break;
        }
        const mode = actionEl.getAttribute('data-mode');
        const log = getTodayLog();
        const goal = Number(state.profile.metaAguaMl) || 2500;
        log.waterMl = mode === 'set' ? Math.round(val) : Math.max(0, (log.waterMl || 0) + Math.round(val));
        if (log.waterMl >= goal && !log.waterGoalAwarded) {
          log.waterGoalAwarded = true;
          awardXP(25, 'Meta diária de hidratação batida!', 'vitalidade');
        } else {
          saveState();
        }
        renderCurrentTab();
        showToast(mode === 'set' ? `Hidratação ajustada para ${log.waterMl} ml.` : `+${Math.round(val)} ml registrados!`);
        break;
      }

      case 'ed-cancel':
        hybridEditor.closeAll();
        break;

      case 'ed-save':
        hybridEditor.saveEditor();
        break;
      case 'close-modal':
        closeModal();
        break;

      case 'goto-treinos':
        switchTab('treinos');
        break;

      case 'resume-active-workout':
        ui.activeTab = 'treinos';
        ui.treinosSubTab = 'ativo';
        renderApp();
        break;

      case 'activate-rest-day': {
        const today = getLocalDateKey();
        state.gamification.streak = activateRestDay(state.gamification.streak, today);
        saveState();
        showToast('Dia de Descanso Programado ativado! Sequência protegida.');
        renderCurrentTab();
        break;
      }

      case 'toggle-supplement': {
        const id = actionEl.getAttribute('data-id');
        const log = getTodayLog();
        const idx = log.supplementsChecked.indexOf(id);
        if (idx === -1) {
          log.supplementsChecked.push(id);
          awardXP(15, 'Suplementação registrada', 'vitalidade');
        } else {
          log.supplementsChecked.splice(idx, 1);
          awardXP(-15, 'Suplementação desmarcada', 'vitalidade');
        }
        renderCurrentTab();
        break;
      }

      case 'remove-supplement': {
        const id = actionEl.getAttribute('data-id');
        state.supplements = state.supplements.filter((s) => s.id !== id);
        const log = getTodayLog();
        log.supplementsChecked = log.supplementsChecked.filter((cid) => cid !== id);
        saveState();
        renderCurrentTab();
        break;
      }

      case 'water-add': {
        const delta = Number(actionEl.getAttribute('data-delta')) || 0;
        const log = getTodayLog();
        const goal = Number(state.profile.metaAguaMl) || 2500;
        log.waterMl = Math.max(0, (log.waterMl || 0) + delta);
        if (log.waterMl >= goal && !log.waterGoalAwarded) {
          log.waterGoalAwarded = true;
          awardXP(25, 'Meta diária de hidratação batida!', 'vitalidade');
        } else {
          saveState();
        }
        renderCurrentTab();
        break;
      }

      case 'toggle-habit': {
        const habit = actionEl.getAttribute('data-habit');
        const log = getTodayLog();
        log[habit] = !log[habit];
        const attr = habit === 'sleepDone' ? 'vitalidade' : 'disciplina';
        const label = habit === 'sleepDone' ? 'Meta de sono' : 'Meta de dieta limpa';
        awardXP(log[habit] ? 25 : -25, log[habit] ? `${label} concluída!` : `${label} desmarcada`, attr);
        renderCurrentTab();
        break;
      }

      case 'treinos-subtab':
        ui.treinosSubTab = actionEl.getAttribute('data-subtab') || 'fichas';
        renderCurrentTab();
        break;

      case 'start-block':
        startWorkoutFromBlock(actionEl.getAttribute('data-id'));
        break;

      case 'delete-block': {
        const id = actionEl.getAttribute('data-id');
        state.workoutBlocks = (state.workoutBlocks || []).filter((b) => b.id !== id);
        saveState();
        showToast('Ficha removida.');
        renderCurrentTab();
        break;
      }

      case 'bot-set-objetivo':
        ui.bot.objetivo = actionEl.getAttribute('data-objetivo') || 'hipertrofia';
        renderCurrentTab();
        break;

      case 'bot-set-foco': {
        ui.bot.focoAnatomico = actionEl.getAttribute('data-foco') || 'equilibrado';
        renderCurrentTab();
        break;
      }

      case 'bot-toggle-grupo': {
        const g = actionEl.getAttribute('data-grupo');
        const pos = ui.bot.grupos.indexOf(g);
        if (pos === -1) ui.bot.grupos.push(g);
        else ui.bot.grupos.splice(pos, 1);
        renderCurrentTab();
        break;
      }

      case 'bot-toggle-calistenia':
        ui.bot.mesclarCalistenia = !ui.bot.mesclarCalistenia;
        renderCurrentTab();
        break;

      case 'bot-generate': {
        if (ui.bot.grupos.length === 0) {
          showToast('Selecione ao menos 1 grupo muscular para montar a ficha.');
          return;
        }
        ui.bot.draft = buildWorkoutWithBot({
          catalog: getFullCatalog(),
          objetivo: ui.bot.objetivo,
          grupos: ui.bot.grupos,
          mesclarCalistenia: ui.bot.mesclarCalistenia,
          focoAnatomico: ui.bot.focoAnatomico || 'equilibrado',
          profile: state.profile,
          assessments: state.assessments,
        });
        ui.bot.nomeFicha = ui.bot.draft.nomeSugerido;
        renderCurrentTab();
        showToast(`Ficha gerada com ${ui.bot.draft.exercicios.length} exercícios!`);
        break;
      }

      case 'bot-reroll': {
        const idx = Number(actionEl.getAttribute('data-index'));
        if (!ui.bot.draft || !ui.bot.draft.exercicios[idx]) return;
        const curr = ui.bot.draft.exercicios[idx];
        const excludedIds = ui.bot.draft.exercicios.map((e) => e.exerciseId);
        const swapped = rerollExerciseInDraft({
          catalog: getFullCatalog(),
          currentExercise: curr,
          excludedIds,
          preferCalistenia: curr.modalidade === 'calistenia' && ui.bot.mesclarCalistenia,
        });
        ui.bot.draft.exercicios[idx] = swapped;
        renderCurrentTab();
        showToast(`Trocado para: ${swapped.nome}`);
        break;
      }

      case 'bot-save-draft': {
        if (!ui.bot.draft || ui.bot.draft.exercicios.length === 0) return;
        const nomeFinal = (ui.bot.nomeFicha || ui.bot.draft.nomeSugerido || 'Nova Ficha').trim();
        const newBlock = {
          id: `blk-${Date.now()}`,
          nome: nomeFinal,
          objetivo: ui.bot.draft.objetivo,
          grupos: [...ui.bot.draft.grupos],
          exercicios: ui.bot.draft.exercicios.map((e) => ({ ...e })),
        };
        state.workoutBlocks.unshift(newBlock);
        ui.bot.draft = null;
        ui.bot.nomeFicha = '';
        saveState();
        if (actionEl.getAttribute('data-start') === '1') {
          startWorkoutFromBlock(newBlock.id);
        } else {
          ui.treinosSubTab = 'fichas';
          renderCurrentTab();
          showToast(`Ficha "${nomeFinal}" salva em Minhas Fichas!`);
        }
        break;
      }

      case 'toggle-active-set': {
        const exIdx = Number(actionEl.getAttribute('data-ex-index'));
        const setIdx = Number(actionEl.getAttribute('data-set-index'));
        const aw = state.activeWorkout;
        if (!aw || !aw.exercicios[exIdx] || !aw.exercicios[exIdx].sets[setIdx]) return;
        const ex = aw.exercicios[exIdx];
        const set = ex.sets[setIdx];
        set.done = !set.done;

        if (set.done) {
          const w = Number(set.weight) || 0;
          const prevRec = state.exerciseRecords[ex.exerciseId];
          const prevMax = prevRec ? Number(prevRec.maxWeight) || 0 : 0;
          if (!set.xpAwarded) {
            set.xpAwarded = true;
            awardXP(15, `Série concluída (${ex.nome})`, 'forca');
          }
          if (w > 0 && prevMax > 0 && w > prevMax && !set.prAwarded) {
            set.prAwarded = true;
            state.gamification.prsBroken = (state.gamification.prsBroken || 0) + 1;
            state.exerciseRecords[ex.exerciseId] = { lastWeight: w, maxWeight: w };
            playAlertTone('pr');
            awardXP(30, `Novo Recorde (PR): ${w} kg!`, 'forca', true);
          } else {
            saveState();
          }
          startRestTimer(ex.descanso || 90);
        } else {
          if (set.xpAwarded) {
            set.xpAwarded = false;
            awardXP(-15, 'Série desmarcada', 'forca');
          } else {
            saveState();
          }
        }
        renderCurrentTab();
        break;
      }

      case 'add-active-set': {
        const exIdx = Number(actionEl.getAttribute('data-ex-index'));
        const aw = state.activeWorkout;
        if (!aw || !aw.exercicios[exIdx]) return;
        const ex = aw.exercicios[exIdx];
        const last = ex.sets[ex.sets.length - 1] || { weight: '', reps: ex.reps || '10' };
        ex.sets.push({
          weight: last.weight,
          reps: last.reps,
          done: false,
          xpAwarded: false,
          prAwarded: false,
        });
        saveState();
        renderCurrentTab();
        break;
      }

      case 'open-bot-coach': {
        const exIdx = Number(actionEl.getAttribute('data-ex-index'));
        openBotExerciseCoachModal(exIdx);
        break;
      }

      case 'coach-start-rest': {
        const secs = Number(actionEl.getAttribute('data-seconds')) || 60;
        closeModal();
        startRestTimer(secs);
        break;
      }

      case 'coach-apply-exercise': {
        const exIdx = Number(actionEl.getAttribute('data-ex-index'));
        const aw = state.activeWorkout;
        if (!aw || !aw.exercicios[exIdx]) break;
        const ex = aw.exercicios[exIdx];
        const g = buildLiveExerciseGuidance(ex, exIdx, aw);
        ex.cadencia = g.cadencia;
        ex.dicaTecnica = g.dicaCompacta;
        ex.descanso = g.descansoSugerido;
        saveState();
        closeModal();
        renderCurrentTab();
        showToast('Orientação do Personal aplicada ao exercício!');
        break;
      }
      case 'open-swap-modal': {
        const exIdx = Number(actionEl.getAttribute('data-ex-index'));
        hybridEditor.openPicker('active', exIdx, 'Todos');
        break;
      }

      case 'filter-swap-modal': {
        const exIdx = Number(actionEl.getAttribute('data-ex-index'));
        const mod = actionEl.getAttribute('data-mod');
        openSwapVariationModal(exIdx, mod);
        break;
      }

      case 'confirm-swap-variation': {
        const exIdx = Number(actionEl.getAttribute('data-ex-index'));
        const newId = actionEl.getAttribute('data-new-id');
        const aw = state.activeWorkout;
        const replacement = getFullCatalog().find((x) => x.id === newId);
        if (!aw || !aw.exercicios[exIdx] || !replacement) return;
        const curr = aw.exercicios[exIdx];
        aw.exercicios[exIdx] = {
          ...curr,
          exerciseId: replacement.id,
          nome: replacement.nome,
          modalidade: replacement.modalidade,
          equipamento: replacement.equipamento,
          gif: replacement.gif,
        };
        saveState();
        closeModal();
        renderCurrentTab();
        showToast(`Variação alterada para: ${replacement.nome}`);
        break;
      }

      case 'start-rest-preset':
        startRestTimer(Number(actionEl.getAttribute('data-seconds')) || 60);
        break;

      case 'timer-add-15':
        addRestTimerSeconds(15);
        break;

      case 'timer-toggle':
        toggleRestTimerPause();
        break;

      case 'timer-mute':
        ui.timer.muted = !ui.timer.muted;
        renderRestTimerDock(true);
        if (ui.activeTab === 'treinos' && ui.treinosSubTab === 'ativo') renderCurrentTab();
        showToast(ui.timer.muted ? 'Som do cronômetro silenciado.' : 'Som do cronômetro ativado.');
        break;

      case 'timer-close':
        stopRestTimer();
        break;

      case 'finish-active-workout':
        finishActiveWorkout();
        break;

      case 'cancel-active-workout':
        state.activeWorkout = null;
        stopRestTimer();
        saveState();
        ui.treinosSubTab = 'fichas';
        renderApp();
        showToast('Treino ativo descartado.');
        break;

      case 'bib-set-cat':
        ui.biblioteca.categoria = actionEl.getAttribute('data-categoria') || 'Todos';
        ui.biblioteca.pageSize = 24;
        renderCurrentTab();
        break;

      case 'bib-set-mod':
        ui.biblioteca.modalidade = actionEl.getAttribute('data-modalidade') || 'todos';
        ui.biblioteca.pageSize = 24;
        renderCurrentTab();
        break;

      case 'bib-load-more':
        ui.biblioteca.pageSize += 24;
        renderCurrentTab();
        break;

      case 'open-new-exercise-modal':
        openNewExerciseModal();
        bindModalListeners();
        break;

      case 'open-exercise-detail':
        openExerciseDetailModal(actionEl.getAttribute('data-id'));
        bindModalListeners();
        break;

      case 'open-assessment-modal':
        openAssessmentModal();
        bindModalListeners();
        break;

      case 'set-theme':
        applyTheme(actionEl.getAttribute('data-theme'));
        renderCurrentTab();
        break;

      case 'set-cloud-profile': {
        const key = setCloudProfileId(actionEl.getAttribute('data-profile'));
        showToast(`Perfil na nuvem alterado para ${key}.`);
        renderCurrentTab();
        break;
      }

      case 'sync-now':
        syncWithSupabase(false);
        break;

      case 'export-json-file':
        exportJsonBackupFile();
        break;

      case 'copy-json-clipboard':
        copyJsonToClipboard();
        break;

      case 'reset-all-progress': {
        if (!actionEl.dataset.confirmReset) {
          actionEl.dataset.confirmReset = '1';
          actionEl.classList.add('is-confirming');
          actionEl.textContent = 'Toque novamente para confirmar';
          setTimeout(() => {
            if (document.body.contains(actionEl)) {
              delete actionEl.dataset.confirmReset;
              actionEl.classList.remove('is-confirming');
              actionEl.textContent = '↺ Reiniciar progresso';
            }
          }, 4000);
        } else {
          localStorage.removeItem(STORAGE_KEY);
          sessionStorage.clear();
          state = createDefaultState();
          saveState();
          ui.activeTab = 'hoje';
          ui.treinosSubTab = 'fichas';
          renderApp();
          showToast('Progresso zerado! Aplicativo reiniciado no Nível 1 (0 XP).');
        }
        break;
      }

      case 'import-json-text': {
        const ta = document.getElementById('import-json-text');
        restoreJsonBackup(ta ? ta.value : '');
        break;
      }

      default:
        break;
    }
  });

  // Atualização em tempo real dos campos de carga e reps no Treino Ativo
  document.addEventListener('input', (e) => {
    const target = e.target;
    if (!target || target.getAttribute('data-action') !== 'active-set-input') return;
    const exIdx = Number(target.getAttribute('data-ex-index'));
    const setIdx = Number(target.getAttribute('data-set-index'));
    const field = target.getAttribute('data-field');
    const aw = state.activeWorkout;
    if (!aw || !aw.exercicios[exIdx] || !aw.exercicios[exIdx].sets[setIdx]) return;
    aw.exercicios[exIdx].sets[setIdx][field] =
      field === 'weight' ? (target.value === '' ? '' : Number(target.value)) : target.value;
    saveState();
  });

  // Protecao contra fechamento acidental pelo botao Voltar do celular (Android / PWA)
  let lastBackExitPromptAt = 0;
  function pushAppHistoryGuard() {
    try {
      if (window.history && typeof window.history.pushState === 'function') {
        window.history.pushState({ evofitGuard: true }, '');
      }
    } catch (e) {}
  }
  pushAppHistoryGuard();

  window.addEventListener('popstate', () => {
    const modalRoot = document.getElementById('modal-root');
    const hybridOverlay = document.getElementById('hybrid-editor-overlay');
    const lvlOverlay = document.getElementById('levelup-overlay');

    // 1. Fecha modais/sobreposicoes abertos primeiro
    if (hybridOverlay && !hybridOverlay.classList.contains('hidden')) {
      if (typeof hybridEditor !== 'undefined' && hybridEditor.closeAll) hybridEditor.closeAll();
      else hybridOverlay.classList.add('hidden');
      pushAppHistoryGuard();
      return;
    }
    if (modalRoot && !modalRoot.classList.contains('hidden')) {
      closeModal();
      pushAppHistoryGuard();
      return;
    }
    if (lvlOverlay && !lvlOverlay.classList.contains('hidden')) {
      lvlOverlay.classList.add('hidden');
      lvlOverlay.innerHTML = '';
      pushAppHistoryGuard();
      return;
    }

    // 2. Navega de volta dentro do app antes de permitir sair
    if (ui.activeTab === 'treinos' && ui.treinosSubTab !== 'fichas') {
      ui.treinosSubTab = 'fichas';
      renderApp();
      pushAppHistoryGuard();
      return;
    }
    if (ui.activeTab !== 'hoje') {
      switchTab('hoje');
      pushAppHistoryGuard();
      return;
    }

    // 3. Ja esta na tela inicial Hoje: exige segundo toque em 2s para sair
    const now = Date.now();
    if (now - lastBackExitPromptAt > 2200) {
      lastBackExitPromptAt = now;
      showToast('Pressione Voltar novamente para sair do EvoFit.');
      pushAppHistoryGuard();
    }
  });
  // Atalho Escape para fechar modais
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      const lvlOverlay = document.getElementById('levelup-overlay');
      if (lvlOverlay && !lvlOverlay.classList.contains('hidden')) {
        lvlOverlay.classList.add('hidden');
        lvlOverlay.innerHTML = '';
      }
    }
  });

  /* ========================================================================
     15. INICIALIZAÇÃO DO APLICATIVO
     ======================================================================== */

  function init() {
    const styleReset = document.createElement('style');
    styleReset.textContent = `
      #btn-native-reset {
        position: fixed;
        right: 16px;
        bottom: 80px;
        z-index: 999;
        padding: 10px 16px;
        border-radius: 999px;
        border: 1px solid #dc2626;
        background: #dc2626;
        color: #ffffff;
        font-weight: 700;
        font-size: 12.5px;
        letter-spacing: 0.2px;
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.22);
        cursor: pointer;
        transition: all 0.2s ease;
      }
      html.dark #btn-native-reset {
        background: #ffffff;
        color: #dc2626;
        border-color: #ffffff;
      }
      #btn-native-reset.is-confirming {
        background: #991b1b !important;
        color: #ffffff !important;
        border-color: #991b1b !important;
      }
    `;
    document.head.appendChild(styleReset);

    applyTheme(getThemePreference());
    renderBottomNavIcons();

    const brandLink = document.getElementById('brand-home-link');
    if (brandLink) {
      brandLink.addEventListener('click', (e) => {
        e.preventDefault();
        switchTab('hoje');
      });
    }

    const themeBtn = document.getElementById('header-theme-btn');
    if (themeBtn) {
      themeBtn.addEventListener('click', cycleTheme);
    }

    const cloudBtn = document.getElementById('header-cloud-btn');
    if (cloudBtn) {
      cloudBtn.addEventListener('click', () => {
        if (getSupabaseConfig().configured) {
          syncWithSupabase(false);
        } else {
          switchTab('perfil');
        }
      });
    }

    renderApp();

    // Tenta sincronização silenciosa ao abrir online caso o Supabase já esteja configurado
    if (navigator.onLine && getSupabaseConfig().configured) {
      syncWithSupabase(true);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : globalThis);

// ==========================================
// MANTER TELA ACESA DURANTE O TREINO (WAKE LOCK)
// ==========================================
let wakeLock = null;

async function ativarTelaAcesa() {
  if ('wakeLock' in navigator) {
    try {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => {
        wakeLock = null;
      });
    } catch (err) {}
  }
}

document.addEventListener('DOMContentLoaded', ativarTelaAcesa);
document.addEventListener('click', () => {
  if (!wakeLock) ativarTelaAcesa();
}, { passive: true });

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    ativarTelaAcesa();
  }
});

// ==========================================
// BLOQUEAR ZOOM DE PINÇA E TOQUE DUPLO
// ==========================================
(function bloquearZoomNativo() {
  const style = document.createElement('style');
  style.textContent = '* { box-sizing: border-box !important; touch-action: pan-y !important; } html, body { max-width: 100vw !important; overflow-x: hidden !important; overscroll-behavior-x: none !important; } img, svg, input, select, button { max-width: 100% !important; }';
  document.head.appendChild(style);

  document.addEventListener('touchstart', function (e) {
    if (e.touches.length > 1) {
      e.preventDefault();
    }
  }, { passive: false });

  let ultimoToque = 0;
  document.addEventListener('touchend', function (e) {
    const agora = Date.now();
    if (agora - ultimoToque <= 300) {
      e.preventDefault();
    }
    ultimoToque = agora;
  }, { passive: false });
})();



// ==========================================
// CENTRALIZAR FORMULÁRIOS E AJUSTAR SUB-ABAS
// ==========================================
(function centralizarFormularios() {
  const style = document.createElement('style');
  style.textContent = `
    .app-shell {
      width: 100% !important;
      max-width: 100vw !important;
      overflow-x: hidden !important;
    }

    main.app-main {
      width: 100% !important;
      max-width: 100vw !important;
      padding-left: 16px !important;
      padding-right: 16px !important;
      margin-left: 0 !important;
      margin-right: 0 !important;
      box-sizing: border-box !important;
    }

    .app-container,
    .page-intro,
    .dashboard-layout,
    .dashboard-main-col,
    .dashboard-side-col {
      width: 100% !important;
      max-width: 100% !important;
      min-width: 0 !important;
      margin-left: auto !important;
      margin-right: auto !important;
      padding-left: 0 !important;
      padding-right: 0 !important;
      box-sizing: border-box !important;
    }

    section.card {
      width: 100% !important;
      max-width: 100% !important;
      min-width: 0 !important;
      margin-left: auto !important;
      margin-right: auto !important;
      padding-left: 16px !important;
      padding-right: 16px !important;
      box-sizing: border-box !important;
      overflow-x: hidden !important;
    }

    #profile-form,
    #profile-form .field,
    #profile-form input,
    #profile-form select,
    #profile-form button {
      width: 100% !important;
      max-width: 100% !important;
      min-width: 0 !important;
      box-sizing: border-box !important;
    }

    /* Sub-abas da tela Treinos (Minhas Fichas / Body-Builder Bot / Cardio) sem corte */
    .segmented.bib-mod-segmented { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
    .segmented {
      display: grid !important;
      grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
      gap: 6px !important;
      width: 100% !important;
      max-width: 100% !important;
      padding: 5px !important;
      overflow: visible !important;
      box-sizing: border-box !important;
    }

    .segmented .segmented-btn {
      width: 100% !important;
      min-width: 0 !important;
      padding: 8px 6px !important;
      font-size: 0.78rem !important;
      line-height: 1.2 !important;
      white-space: normal !important;
      word-break: break-word !important;
      text-align: center !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      min-height: 40px !important;
      box-sizing: border-box !important;
    }

    @media (max-width: 640px) {
      #profile-form .grid-2,
      #profile-form .grid-3 {
        display: grid !important;
        grid-template-columns: 1fr !important;
        gap: 12px !important;
        width: 100% !important;
      }
    }
  `;
  document.head.appendChild(style);
})();



// ==========================================
// CADASTRO INICIAL GENÉRICO E BACKUP JSON
// ==========================================
(function iniciarOnboardingGenerico() {
  function obterChaveEstadoPrincipal() {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.toLowerCase().includes('evofit') && k !== 'evofit_theme') {
        try {
          const parsed = JSON.parse(localStorage.getItem(k));
          if (parsed && parsed.profile && typeof parsed.profile.nome === 'string') {
            return { key: k, data: parsed };
          }
        } catch (e) {}
      }
    }
    return null;
  }

  function exibirModalCadastro() {
    const encontrado = obterChaveEstadoPrincipal();
    if (!encontrado) return;
    const nomeAtual = (encontrado.data.profile.nome || '').trim();
    if (nomeAtual && nomeAtual.toLowerCase() !== 'atleta') return;
    if (document.getElementById('evofit-onboarding-modal')) return;

    const overlay = document.createElement('div');
    overlay.id = 'evofit-onboarding-modal';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,0.85);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px;';

    overlay.innerHTML = `
      <div style="width:100%;max-width:400px;background:var(--bg-card,#1e293b);color:var(--text-primary,#f8fafc);border:1px solid rgba(16,185,129,0.3);border-radius:16px;padding:24px;box-shadow:0 20px 25px -5px rgba(0,0,0,0.5);">
        <div style="text-align:center;margin-bottom:18px;">
          <span style="display:inline-block;padding:4px 10px;border-radius:999px;background:rgba(16,185,129,0.15);color:#10b981;font-size:0.75rem;font-weight:700;letter-spacing:0.04em;margin-bottom:8px;">BEM-VINDO AO EVOFIT</span>
          <h2 style="font-size:1.25rem;font-weight:700;margin:0 0 6px;">Crie seu Perfil de Atleta</h2>
          <p style="font-size:0.85rem;opacity:0.8;margin:0;">Seus treinos e evolução ficam salvos diretamente neste aparelho.</p>
        </div>
        <form id="evofit-onboarding-form" style="display:flex;flex-direction:column;gap:12px;">
          <div>
            <label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Seu Nome ou Apelido *</label>
            <input type="text" id="onb-nome" required placeholder="Ex: Carlos" style="width:100%;padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.3);background:rgba(15,23,42,0.5);color:inherit;font-size:0.95rem;box-sizing:border-box;" />
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <div>
              <label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Sexo</label>
              <select id="onb-sexo" style="width:100%;padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.3);background:rgba(15,23,42,0.5);color:inherit;font-size:0.9rem;box-sizing:border-box;">
                <option value="masculino">Masculino</option>
                <option value="feminino">Feminino</option>
              </select>
            </div>
            <div>
              <label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Altura (cm)</label>
              <input type="number" id="onb-altura" value="170" min="100" max="250" style="width:100%;padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.3);background:rgba(15,23,42,0.5);color:inherit;font-size:0.9rem;box-sizing:border-box;" />
            </div>
          </div>
          <div>
            <label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Objetivo Principal</label>
            <select id="onb-objetivo" style="width:100%;padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.3);background:rgba(15,23,42,0.5);color:inherit;font-size:0.9rem;box-sizing:border-box;">
              <option value="hipertrofia">Hipertrofia Muscular</option>
              <option value="emagrecimento">Emagrecimento / Definição</option>
              <option value="condicionamento">Condicionamento & Saúde</option>
              <option value="forca">Ganho de Força</option>
            </select>
          </div>
          <button type="submit" style="margin-top:6px;width:100%;padding:12px;border:none;border-radius:10px;background:#10b981;color:#fff;font-weight:700;font-size:0.95rem;cursor:pointer;">
            Começar Meus Treinos
          </button>
        </form>
      </div>
    `;

    document.body.appendChild(overlay);

    document.getElementById('evofit-onboarding-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const novoNome = document.getElementById('onb-nome').value.trim();
      if (!novoNome) return;

      const atual = obterChaveEstadoPrincipal();
      if (atual) {
        atual.data.profile.nome = novoNome;
        atual.data.profile.sexo = document.getElementById('onb-sexo').value;
        atual.data.profile.alturaCm = Number(document.getElementById('onb-altura').value) || 170;
        atual.data.profile.objetivo = document.getElementById('onb-objetivo').value;
        atual.data.updated_at = new Date().toISOString();
        localStorage.setItem(atual.key, JSON.stringify(atual.data));

        const slug = novoNome.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '_');
        const sufixo = Math.random().toString(36).substring(2, 6);
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.includes('cloud') && k.includes('profile')) {
            localStorage.setItem(k, 'perfil_' + slug + '_' + sufixo);
          }
        }
      }
      overlay.remove();
      window.location.reload();
    });
  }

  function injetarBotoesBackupNaAbaPerfil() {
    const cloudInput = document.getElementById('cloud-profile-input');
    if (!cloudInput || document.getElementById('evofit-local-backup-box')) return;

    const cardPai = cloudInput.closest('section') || cloudInput.parentElement;
    if (!cardPai) return;

    const box = document.createElement('div');
    box.id = 'evofit-local-backup-box';
    box.style.cssText = 'margin-top:16px;padding-top:14px;border-top:1px solid rgba(148,163,184,0.2);display:flex;flex-direction:column;gap:8px;';
    box.innerHTML = `
      <span style="font-size:0.8rem;font-weight:600;opacity:0.85;">Backup Manual no Aparelho (Arquivo JSON)</span>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <button type="button" id="btn-exportar-json" class="btn" style="padding:9px;border-radius:8px;border:1px solid rgba(16,185,129,0.4);background:rgba(16,185,129,0.1);color:#10b981;font-size:0.82rem;font-weight:600;cursor:pointer;">Exportar Dados</button>
        <button type="button" id="btn-importar-json" class="btn" style="padding:9px;border-radius:8px;border:1px solid rgba(148,163,184,0.3);background:transparent;color:inherit;font-size:0.82rem;font-weight:600;cursor:pointer;">Importar Dados</button>
      </div>
      <input type="file" id="input-importar-json" accept=".json,application/json" style="display:none;" />
    `;
    cardPai.appendChild(box);

    document.getElementById('btn-exportar-json').addEventListener('click', () => {
      const encontrado = obterChaveEstadoPrincipal();
      if (!encontrado) return;
      const blob = new Blob([JSON.stringify(encontrado.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const nomeLimpo = (encontrado.data.profile.nome || 'atleta').toLowerCase().replace(/\s+/g, '_');
      a.href = url;
      a.download = `evofit_backup_${nomeLimpo}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });

    const fileInput = document.getElementById('input-importar-json');
    document.getElementById('btn-importar-json').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const imported = JSON.parse(ev.target.result);
          const encontrado = obterChaveEstadoPrincipal();
          if (imported && imported.profile && encontrado) {
            localStorage.setItem(encontrado.key, JSON.stringify(imported));
            alert('Backup restaurado com sucesso! O aplicativo será recarregado.');
            window.location.reload();
          } else {
            alert('Arquivo de backup inválido.');
          }
        } catch (err) {
          alert('Não foi possível ler o arquivo selecionado.');
        }
      };
      reader.readAsText(file);
    });
  }

  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(exibirModalCadastro, 250);
    const observer = new MutationObserver(() => injetarBotoesBackupNaAbaPerfil());
    observer.observe(document.body, { childList: true, subtree: true });
  });

})();

























