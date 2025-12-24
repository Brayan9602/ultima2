export interface User {
  nome: string;
  email: string;
  webhook_teste?: string;
  senha?: string;
}

export interface Msg {
  remotejid: string;
  text?: string;
  conversation_history?: any;
  timestamp: string | number;
  msg_da_IA?: boolean | string | number;
  role?: string;
  fromMe?: boolean;
  nao_mostrar?: boolean;
  pending?: boolean;
  id?: string;
  sender?: string;
  status?: 'sent' | 'delivered' | 'read';
  time?: string;
}

export interface CRMData {
  stage: string;
  tags: string[];
  notes: string;
  email: string;
  nome: string;
}

export interface Stats {
  conversasTotal: number;
  conversasHoje: number;
  conversasSemana: number;
  conversasMes: number;
  totalMsgs: number;
  taxaAutomacao: number;
  tempoEconomizado: string;
  inicioPeriodo: string;
  foraHorario: number;
  tempoMedioResposta: string;
  statusAtendimentoHtml: string;
  volumePorHora: number[];
  topDuvidas: { nome: string; percentual: number }[];
}

export interface GlobalState {
  logado: boolean;
  user: User | null;
  cliente: string;
  msgs: Msg[];
  clientes: string[];
  pendingMsgs: Msg[];
  listaOficialHumano: string[];
  listaOficialIA: string[];
  etiquetasDisponiveis: string[];
  tagIdMap: Record<string, string>;
  leadNames: Record<string, string>;
  recentNameEdits: Record<string, number>;
  recentlyDeleted: Record<string, number>;
  whatsappName: string;
  stats: Stats;
  atualizando: boolean;
  lastPollStart: number;
  ultimoHash: string | null;
  telaAtual: 'dashboard' | 'conversas' | 'leads' | 'relatorios' | 'treinamento';
  conversaSelecionada: string | null;
  menuAberto: boolean;
  filtroConversa: string;
  filtroDataInicio: string;
  filtroDataFim: string;
  whatsappStatus: string;
  filtroStatus: 'todos' | 'ia' | 'humano';
  filtroEtiqueta: string;
  filtroRelatorioInicio: string;
  filtroRelatorioFim: string;
  lastChatHTML: string;
  connecting: boolean;
  iaGlobalmentePausada: boolean;
  abaAtendimentosVisivel: boolean;
  abaLeadsVisivel: boolean;
  crmOpen: boolean;
  lastTagEdit: Record<string, number>;
  webhookTeste: string | null;
  treinamentoMsgs: Msg[];
  treinamentoIsTyping: boolean;
  lastTreinamentoClearTime: number;
  toggleProcessing: Record<string, { targetIA?: boolean; targetPaused?: boolean; timestamp: number }>;
}