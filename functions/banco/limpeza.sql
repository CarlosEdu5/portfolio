-- Limpeza periódica (a política de privacidade diz: mensagens sem contrato ficam até 12 meses).
-- Rode de tempos em tempos (ex.: uma vez por mês). Veja o README.
DELETE FROM contatos WHERE criado_em < strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-12 months') AND status <> 'respondido';
DELETE FROM limites  WHERE janela < (CAST(strftime('%s', 'now') AS INTEGER) / 3600) - 3;
