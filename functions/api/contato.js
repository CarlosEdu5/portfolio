// POST /api/contato
// Recebe o formulário do site e guarda no banco D1 (binding "DB").
// Regra de ouro: tudo é validado AQUI no servidor; a validação da tela é só conforto.

// Troque esta data SEMPRE que mudar o texto da Política de Privacidade (fica guardada como prova do aceite).
const POLITICA_VERSAO = '2026-12-10';

const LIMITE_POR_HORA = 8; // tentativas por pessoa, por hora
const MAX_CORPO = 8 * 1024; // bytes
const PLANOS = ['Ainda não sei', 'Essencial', 'Completo', 'Manutenção'];

const CABECALHOS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
};

const resp = (status, corpo, extra) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...CABECALHOS, ...(extra || {}) } });

const limpa = (v, max) =>
  typeof v === 'string'
    ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max + 1)
    : '';

async function embaralha(texto) {
  const dados = new TextEncoder().encode(texto);
  const h = await crypto.subtle.digest('SHA-256', dados);
  return [...new Uint8Array(h)].slice(0, 16).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function origemPermitida(request, env) {
  const origem = request.headers.get('Origin');
  if (!origem) return false; // navegador sempre manda; quem não manda não é o nosso site
  const proprio = new URL(request.url).origin;
  const extras = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  return origem === proprio || extras.includes(origem);
}

export async function onRequestPost({ request, env }) {
  try {
    if (!env.DB) return resp(500, { ok: false, erro: 'Serviço indisponível no momento.' });
    if (!origemPermitida(request, env)) return resp(403, { ok: false, erro: 'Requisição não permitida.' });
    if (!(request.headers.get('Content-Type') || '').includes('application/json'))
      return resp(415, { ok: false, erro: 'Formato não suportado.' });
    if (Number(request.headers.get('Content-Length') || 0) > MAX_CORPO)
      return resp(413, { ok: false, erro: 'Mensagem grande demais.' });

    const texto = await request.text();
    if (texto.length > MAX_CORPO) return resp(413, { ok: false, erro: 'Mensagem grande demais.' });
    let d;
    try {
      d = JSON.parse(texto);
    } catch {
      return resp(400, { ok: false, erro: 'Dados inválidos.' });
    }
    if (!d || typeof d !== 'object' || Array.isArray(d)) return resp(400, { ok: false, erro: 'Dados inválidos.' });

    // Campo-armadilha: robô preenche, gente não. Finge que deu certo e não grava nada.
    if (typeof d.website === 'string' && d.website.trim() !== '') return resp(200, { ok: true });

    // Limite de tentativas (por pessoa, por hora). Guarda só um código embaralhado do IP.
    const ip = request.headers.get('CF-Connecting-IP') || 'sem-ip';
    const chave = await embaralha((env.HASH_SALT || 'cantusfaber') + '|' + ip);
    const janela = Math.floor(Date.now() / 3600000);
    const conta = await env.DB.prepare(
      'INSERT INTO limites (chave, janela, n) VALUES (?, ?, 1) ON CONFLICT (chave, janela) DO UPDATE SET n = n + 1 RETURNING n'
    )
      .bind(chave, janela)
      .first();
    if (conta && conta.n > LIMITE_POR_HORA)
      return resp(429, { ok: false, erro: 'Muitas tentativas. Tente de novo mais tarde.' }, { 'Retry-After': '3600' });
    if (Math.random() < 0.05)
      await env.DB.prepare('DELETE FROM limites WHERE janela < ?').bind(janela - 3).run();

    // Validação (a palavra final é sempre do servidor)
    const nome = limpa(d.nome, 100);
    const email = limpa(d.email, 254).toLowerCase();
    const telefone = limpa(d.telefone, 20);
    const plano = limpa(d.plano, 30);
    const mensagem = limpa(d.mensagem, 2000);
    const idem = typeof d.idem === 'string' ? d.idem.trim() : '';
    const campos = {};
    if (nome.length < 2 || nome.length > 100) campos.nome = 'Informe seu nome.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) campos.email = 'Informe um e-mail válido.';
    if (telefone && (telefone.length > 20 || !/^[0-9+()\-.\s]{8,20}$/.test(telefone)))
      campos.telefone = 'Confira o telefone.';
    if (!PLANOS.includes(plano)) campos.plano = 'Escolha um plano da lista.';
    if (mensagem.length < 10 || mensagem.length > 2000) campos.mensagem = 'Conte um pouco mais (de 10 a 2000 caracteres).';
    if (d.aceite !== true) campos.aceite = 'É preciso concordar com a Política de Privacidade.';
    if (!/^[A-Za-z0-9-]{8,64}$/.test(idem)) campos.idem = 'Recarregue a página e tente de novo.';
    if (Object.keys(campos).length) return resp(400, { ok: false, campos });

    // Grava. Se a mesma chave (idem) já foi gravada, não duplica: responde sucesso do mesmo jeito.
    const agora = new Date().toISOString();
    const r = await env.DB.prepare(
      `INSERT INTO contatos (idem, nome, email, telefone, plano, mensagem, consentimento, consentimento_em, politica_versao)
       VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)
       ON CONFLICT (idem) DO NOTHING`
    )
      .bind(idem, nome, email, telefone || null, plano, mensagem, agora, POLITICA_VERSAO)
      .run();
    return resp(200, { ok: true, duplicado: !(r.meta && r.meta.changes > 0) });
  } catch (e) {
    console.error('contato: falha ao processar', e && e.message); // nunca registra os dados da pessoa
    return resp(500, { ok: false, erro: 'Não foi possível enviar agora.' });
  }
}

// Qualquer outro método (GET, PUT...) não é aceito.
export async function onRequest() {
  return resp(405, { ok: false, erro: 'Método não permitido.' }, { Allow: 'POST' });
}
