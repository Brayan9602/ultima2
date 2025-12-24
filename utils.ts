import { Msg, GlobalState } from './types';

export const WEBHOOK_URL = 'https://desenvolvimento-n8n-webhook.ox3wrw.easypanel.host/webhook/223812aa-eb2e-4db2-beb6-e949356e84e9';
export const DASHBOARD_VERSION = 'v1.4.3';

export const getTimestampMs = (ts: any): number => {
  if (!ts) return 0;
  if (ts instanceof Date) return ts.getTime();
  if (typeof ts === 'string' && /^\d+$/.test(ts)) ts = parseInt(ts, 10);
  if (typeof ts === 'number') {
    if (ts < 10000000000) return ts * 1000;
    return ts;
  }
  const d = new Date(ts);
  return isNaN(d.getTime()) ? 0 : d.getTime();
};

export const formatarData = (ts: any) => {
  if (!ts) return '-';
  try {
    return new Date(ts).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  } catch {
    return String(ts);
  }
};

export const getMsgRole = (m: Msg): string => {
  if (m.msg_da_IA === true || String(m.msg_da_IA).toLowerCase() === 'true') return 'assistant';
  let role = '';
  if (typeof m.conversation_history === 'object' && m.conversation_history !== null) {
    role = m.conversation_history.role;
  } else if (typeof m.conversation_history === 'string') {
    try { role = JSON.parse(m.conversation_history).role; } catch { }
  }
  if (!role && m.role) role = m.role;
  if (!role && m.msg_da_IA === false) role = 'user';
  return role || 'unknown';
};

export const extrairTexto = (hist: any): string => {
  if (!hist) return 'Sem texto';
  let data = hist;
  if (typeof hist === 'string') { try { data = JSON.parse(hist); } catch { return hist; } }
  if (data.parts && Array.isArray(data.parts) && data.parts[0] && data.parts[0].text) return data.parts[0].text;
  if (data.text) return data.text;
  if (data.content) return data.content;
  return 'Formato desconhecido';
};

export const normalizarMsg = (m: any): Msg => {
  const ts = m.timestamp || m.timestemp || null;
  let isIA = m.msg_da_IA;
  if (typeof isIA === 'string') isIA = isIA.toLowerCase() === 'true';
  if (typeof isIA === 'number') isIA = isIA === 1;
  return { ...m, timestamp: ts, msg_da_IA: isIA, nao_mostrar: m.nao_mostrar };
};

export const fragmentarTextoPorPontuacao = (texto: string): string[] => {
  if (!texto) return [texto];
  const regex = /([.!?\n]+)(\s*[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F000}-\u{1F02F}]+)*/gu;
  const partes: string[] = [];
  let cursor = 0;
  let puncCount = 0;
  let match;

  while ((match = regex.exec(texto)) !== null) {
    puncCount++;
    if (puncCount % 2 === 0) {
      const end = match.index + match[0].length;
      const frase = texto.substring(cursor, end).trim();
      if (frase) partes.push(frase);
      cursor = end;
    }
  }
  const resto = texto.substring(cursor).trim();
  if (resto) partes.push(resto);
  return partes.length > 0 ? partes : [texto];
};

export interface MessagePart {
  type: 'text' | 'audio' | 'video' | 'image';
  content: string;
}

export const processarPartesDaMensagem = (texto: string): MessagePart[] => {
  if (!texto || typeof texto !== 'string') return [{ type: 'text', content: 'Conteúdo vazio' }];
  let cleanText = texto
    .replace(/<thoughtSignature>[\s\S]*?<\/thoughtSignature>/gi, '')
    .replace(/<functionCall>[\s\S]*?<\/functionCall>/gi, '')
    .replace(/<functionResponse>[\s\S]*?<\/functionResponse>/gi, '')
    .replace(/referencia:[\s\S]*?(\n|$)/gi, '')
    .trim();

  if (cleanText.includes('mensagem:')) {
    const splitMsg = cleanText.split('mensagem:');
    if (splitMsg.length > 1) cleanText = splitMsg.slice(1).join('mensagem:');
  }
  if (!cleanText && texto.length < 50) cleanText = texto.replace(/referencia:|mensagem:/gi, '').trim();

  // Base64 Audio
  const base64Match = cleanText.match(/^base64:\s*([A-Za-z0-9+/=]+)/);
  if (base64Match && base64Match[1]) {
    return [{ type: 'audio', content: `data:audio/webm;base64,${base64Match[1]}` }];
  }

  // Drive Audio
  const driveMatch = cleanText.match(/https:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)(\/view)?/i);
  if (driveMatch && driveMatch[1]) {
    return [{ type: 'audio', content: `https://drive.google.com/uc?export=download&id=${driveMatch[1]}` }];
  }

  const complexRegex = /<(video|audio|image)(?:[^>]*)>(.*?)<\/\1>|<template_de_resposta>([\s\S]*?)<\/template_de_resposta>/gi;
  const partes: MessagePart[] = [];
  let lastIndex = 0;
  let match;

  while ((match = complexRegex.exec(cleanText)) !== null) {
    const textBefore = cleanText.substring(lastIndex, match.index).trim();
    if (textBefore) partes.push({ type: 'text', content: textBefore });

    if (match[3] !== undefined) {
      partes.push({ type: 'text', content: match[3] });
    } else {
      const type = match[1].toLowerCase() as 'video' | 'audio' | 'image';
      const src = match[2].trim();
      partes.push({ type, content: src });
    }
    lastIndex = complexRegex.lastIndex;
  }

  const textAfter = cleanText.substring(lastIndex).trim();
  if (textAfter) partes.push({ type: 'text', content: textAfter });

  return partes.length > 0 ? partes : [{ type: 'text', content: cleanText }];
};

export const analyzingDuvidas = (msgs: Msg[]) => {
  const categorias: Record<string, string[]> = {
    'Preço/Orçamento': ['preço', 'valor', 'custo', 'quanto', 'custa', 'promoção', 'pagamento', 'pix'],
    'Agendamento': ['horário', 'agendar', 'marcar', 'aberto', 'data', 'amanhã', 'hoje'],
    'Localização': ['onde', 'endereço', 'local', 'fica', 'rua'],
    'Serviços': ['fazem', 'trabalha', 'serviço', 'limpeza', 'faxina'],
    'Suporte': ['duvida', 'ajuda', 'problema', 'não consigo']
  };
  const cont: Record<string, number> = { 'Preço/Orçamento': 0, 'Agendamento': 0, 'Localização': 0, 'Serviços': 0, 'Suporte': 0 };
  let tot = 0;
  const msgsUsuario = msgs.filter(m => getMsgRole(m) === 'user');
  msgsUsuario.forEach(msg => {
    const txt = extrairTexto(msg.conversation_history).toLowerCase();
    let cat = false;
    for (const [k, w] of Object.entries(categorias)) {
      if (w.some(x => txt.includes(x))) { cont[k]++; cat = true; }
    }
    if (cat) tot++;
  });
  const sort = Object.entries(cont).filter(([k, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  if (sort.length === 0 && msgs.length > 0) return [{ nome: "Geral", percentual: 100 }];
  return sort.slice(0, 5).map(([n, v]) => ({ nome: n, percentual: tot > 0 ? Math.round((v / tot) * 100) : 0 }));
};

export function deepSearchIds(obj: any, foundIA: string[], foundHumano: string[], namesMap: Record<string, string>) {
  if (!obj || typeof obj !== 'object') return;
  if (Array.isArray(obj)) {
    obj.forEach(item => deepSearchIds(item, foundIA, foundHumano, namesMap));
    return;
  }
  if (obj.nome_lead) {
    const id = obj.IA || obj.remotejid_ia || obj.Atendente || obj.remotejid_atendente;
    if (id) {
      const clean = String(id).replace(/['"\[\]\s]/g, '').trim();
      if (clean.includes('@')) namesMap[clean] = obj.nome_lead;
    }
  }
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const val = obj[key];
      const lowerKey = key.toLowerCase();
      if (lowerKey === 'ia' || lowerKey.includes('remotejid_ia')) processIdValue(val, foundIA);
      else if (lowerKey === 'atendente' || lowerKey.includes('remotejid_atendente')) processIdValue(val, foundHumano);
      else if (typeof val === 'object') deepSearchIds(val, foundIA, foundHumano, namesMap);
    }
  }
}

function processIdValue(value: any, targetArray: string[]) {
  if (!value) return;
  const strVal = String(value);
  const parts = strVal.split(/[,;]+/);
  parts.forEach(p => {
    const clean = p.replace(/['"\[\]\s]/g, '').trim();
    if (clean.includes('@')) targetArray.push(clean);
  });
}

export const getCRMData = (id: string) => {
  const store = localStorage.getItem('crm_data');
  const data = store ? JSON.parse(store) : {};
  return data[id] || { stage: 'Novo Lead', tags: [], notes: '', email: '', nome: '' };
};

export const saveCRMData = (id: string, field: string, value: any) => {
  const store = localStorage.getItem('crm_data');
  let data = store ? JSON.parse(store) : {};
  if (!data[id]) data[id] = { stage: 'Novo Lead', tags: [], notes: '', email: '', nome: '' };
  data[id][field] = value;
  localStorage.setItem('crm_data', JSON.stringify(data));
};
