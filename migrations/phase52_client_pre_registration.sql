-- ==============================================================================
-- Migração Fase 52: Pré-Cadastro Rápido de Clientes na Agenda e Conclusão de Cadastro
-- Compatibilidade Estrita e Idempotente (Não altera nem apaga dados existentes)
-- ==============================================================================

-- 1. Permitir password_hash nulo para pré-cadastros criados pelo gestor/profissional
ALTER TABLE public.cap_clients
  ALTER COLUMN password_hash DROP NOT NULL;

-- 2. Coluna indicadora de conclusão do cadastro (clientes existentes permanecem TRUE)
ALTER TABLE public.cap_clients
  ADD COLUMN IF NOT EXISTS registration_completed BOOLEAN NOT NULL DEFAULT TRUE;

COMMENT ON COLUMN public.cap_clients.registration_completed IS 'Indica se o cliente já concluiu seu cadastro definindo uma senha (FALSE para pré-cadastros da recepção)';
