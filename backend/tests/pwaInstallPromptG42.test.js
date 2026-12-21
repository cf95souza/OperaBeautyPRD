import { describe, it, expect } from '@jest/globals';
import fs from 'fs';
import path from 'path';

const rootDir = process.cwd().endsWith('backend')
  ? path.resolve(process.cwd(), '..')
  : process.cwd();

describe('Fase 53 / G42: Detecção de PWA Instalado e Modal White-Label de Instalação', () => {
  it('PwaInstallContext.jsx deve gerenciar beforeinstallprompt, standalone, iOS e cooldown de 3 dias', () => {
    const ctxPath = path.resolve(rootDir, 'src/context/PwaInstallContext.jsx');
    expect(fs.existsSync(ctxPath)).toBe(true);

    const content = fs.readFileSync(ctxPath, 'utf8');
    expect(content).toContain('beforeinstallprompt');
    expect(content).toContain('appinstalled');
    expect(content).toContain('display-mode: standalone');
    expect(content).toContain('getInstalledRelatedApps');
    expect(content).toContain('3 * 24 * 60 * 60 * 1000');
  });

  it('ModalInstalarPwa.jsx deve adaptar fluxo entre Android (1 clique) e iOS Safari com branding White-Label', () => {
    const modalPath = path.resolve(rootDir, 'src/components/ui/ModalInstalarPwa.jsx');
    expect(fs.existsSync(modalPath)).toBe(true);

    const content = fs.readFileSync(modalPath, 'utf8');
    expect(content).toContain('Instalar App Agora');
    expect(content).toContain('Adicionar à Tela de Início');
    expect(content).toContain('Agora não');
    expect(content).toContain('tenant?.logo_url');
  });

  it('App.jsx, HomeCliente.jsx e AdminLayout.jsx devem integrar o PwaInstallProvider e o ModalInstalarPwa', () => {
    const appContent = fs.readFileSync(path.resolve(rootDir, 'src/App.jsx'), 'utf8');
    const homeContent = fs.readFileSync(path.resolve(rootDir, 'src/pages/HomeCliente.jsx'), 'utf8');
    const adminContent = fs.readFileSync(path.resolve(rootDir, 'src/components/admin/AdminLayout.jsx'), 'utf8');

    expect(appContent).toContain('<PwaInstallProvider>');
    expect(homeContent).toContain('<ModalInstalarPwa');
    expect(homeContent).toContain('client:');
    expect(adminContent).toContain('<ModalInstalarPwa');
    expect(adminContent).toContain('isStaff');
  });
});
