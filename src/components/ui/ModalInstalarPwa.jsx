import React, { useEffect, useState } from 'react';
import { X, Download, Smartphone, Share, PlusSquare, CheckCircle2, Sparkles } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { usePwaInstall } from '../../context/PwaInstallContext';

/**
 * Modal White-Label de Instalação do App PWA (Fase 53 - G42)
 * Adapta-se automaticamente ao Android/Desktop (1 clique via beforeinstallprompt)
 * e iPhone/iPad Safari (guia visual de 2 passos).
 * Se o usuário recusar, oculta por 3 dias por escopo (cliente ou equipe).
 */
export const ModalInstalarPwa = ({ scope, isStaff = false, disabled = false }) => {
  const { tenant } = useTenant();
  const {
    isIos,
    hasNativePrompt,
    canShowInstallPrompt,
    triggerNativeInstall,
    dismissInstallPrompt,
    markInstalled,
  } = usePwaInstall();

  const [isOpen, setIsOpen] = useState(false);
  const [installing, setInstalling] = useState(false);

  const canShow = !disabled && Boolean(scope) && canShowInstallPrompt(scope);

  useEffect(() => {
    if (!canShow) {
      setIsOpen(false);
      return;
    }
    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 1500);
    return () => clearTimeout(timer);
  }, [canShow]);

  if (!isOpen || !canShow) return null;

  const salonName = tenant?.name || 'OperaBeauty';
  const initialLetter = salonName.trim().charAt(0).toUpperCase();

  const handleInstallClick = async () => {
    setInstalling(true);
    try {
      const result = await triggerNativeInstall(scope);
      if (result.outcome === 'accepted' || result.outcome === 'dismissed') {
        setIsOpen(false);
      }
    } finally {
      setInstalling(false);
    }
  };

  const handleDismiss = () => {
    dismissInstallPrompt(scope);
    setIsOpen(false);
  };

  const handleAlreadyInstalled = () => {
    markInstalled(scope);
    setIsOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/55 backdrop-blur-xs animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-install-pwa-title"
      onClick={handleDismiss}
    >
      <div
        className="w-full sm:max-w-md bg-surface rounded-t-[28px] sm:rounded-[28px] border border-line shadow-2xl overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho com Identidade White-Label do Salão */}
        <div className="px-6 pt-6 pb-4 bg-brand-tint/25 border-b border-line/70 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-white border border-line shadow-sm flex items-center justify-center overflow-hidden shrink-0">
              {tenant?.logo_url ? (
                <img
                  src={tenant.logo_url}
                  alt={salonName}
                  className="w-full h-full object-cover p-1 rounded-2xl"
                />
              ) : (
                <span className="font-display font-bold text-2xl text-brand">
                  {initialLetter}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-brand bg-brand-tint px-2 py-0.5 rounded-full mb-1">
                <Sparkles size={11} />
                {isStaff ? 'App da Equipe' : 'App Oficial'}
              </span>
              <h2
                id="modal-install-pwa-title"
                className="font-display font-bold text-lg text-ink leading-tight truncate"
              >
                {isStaff ? `Instalar painel do ${salonName}` : `Instale o app do ${salonName}`}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Fechar"
            className="p-2 rounded-full text-ink-soft hover:text-ink hover:bg-black/5 transition-colors cursor-pointer shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Corpo */}
        <div className="p-6 space-y-4">
          <p className="text-sm text-ink-soft leading-relaxed">
            {isStaff
              ? 'Adicione o painel à tela inicial do seu celular para abrir sua agenda e atendimentos com 1 toque, sem precisar abrir o navegador.'
              : 'Tenha o aplicativo na tela inicial do seu celular para agendar em segundos, ver seus horários e acompanhar novidades com muito mais praticidade.'}
          </p>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="p-3 rounded-2xl bg-bg/70 border border-line/70 flex items-center gap-2 text-ink">
              <Smartphone size={16} className="text-brand shrink-0" />
              <span className="font-medium leading-tight">Acesso em 1 toque na tela inicial</span>
            </div>
            <div className="p-3 rounded-2xl bg-bg/70 border border-line/70 flex items-center gap-2 text-ink">
              <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
              <span className="font-medium leading-tight">Leve e não ocupa memória</span>
            </div>
          </div>

          {/* Modo Android / Desktop com Prompt Nativo */}
          {hasNativePrompt ? (
            <div className="pt-2 space-y-2.5">
              <button
                type="button"
                disabled={installing}
                onClick={handleInstallClick}
                className="w-full py-3.5 px-5 rounded-full bg-brand hover:bg-brand-hover text-white text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Download size={18} />
                <span>{installing ? 'Instalando...' : 'Instalar App Agora'}</span>
              </button>

              <button
                type="button"
                onClick={handleDismiss}
                className="w-full py-2.5 px-4 rounded-full text-xs font-semibold text-ink-soft hover:text-ink hover:bg-black/5 transition-colors cursor-pointer"
              >
                Agora não
              </button>
            </div>
          ) : isIos ? (
            /* Modo iPhone / iPad Safari (Guia visual em 2 passos) */
            <div className="space-y-3 pt-1">
              <div className="p-4 rounded-2xl bg-bg border border-line space-y-3">
                <p className="text-xs font-bold text-ink uppercase tracking-wider">
                  Como instalar no seu iPhone:
                </p>
                <div className="flex items-start gap-3 text-xs text-ink">
                  <div className="w-7 h-7 rounded-xl bg-brand-tint text-brand flex items-center justify-center shrink-0">
                    <Share size={15} />
                  </div>
                  <p className="leading-relaxed">
                    <strong>1.</strong> Toque no ícone de <strong>Compartilhar</strong> na barra inferior do Safari.
                  </p>
                </div>
                <div className="flex items-start gap-3 text-xs text-ink">
                  <div className="w-7 h-7 rounded-xl bg-brand-tint text-brand flex items-center justify-center shrink-0">
                    <PlusSquare size={15} />
                  </div>
                  <p className="leading-relaxed">
                    <strong>2.</strong> Role para baixo, toque em <strong>"Adicionar à Tela de Início"</strong> e confirme em <strong>Adicionar</strong>.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleDismiss}
                  className="flex-1 py-3 px-4 rounded-full border border-line text-xs font-semibold text-ink-soft hover:text-ink hover:bg-black/5 transition-colors cursor-pointer"
                >
                  Agora não
                </button>
                <button
                  type="button"
                  onClick={handleAlreadyInstalled}
                  className="flex-1 py-3 px-4 rounded-full bg-brand hover:bg-brand-hover text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
                >
                  Já adicionei
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default ModalInstalarPwa;
