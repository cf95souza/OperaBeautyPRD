import { describe, it, expect } from '@jest/globals';
import fs from 'fs';
import path from 'path';

const rootDir = process.cwd().endsWith('backend')
  ? path.resolve(process.cwd(), '..')
  : process.cwd();

describe('Fase 52 / G41: Pré-Cadastro Rápido de Clientes na Agenda e Conclusão pelo Cliente', () => {
  it('deve existir a migração phase52_client_pre_registration.sql permitindo password_hash NULL e registration_completed', () => {
    const migrationPath = path.resolve(rootDir, 'migrations/phase52_client_pre_registration.sql');
    expect(fs.existsSync(migrationPath)).toBe(true);

    const content = fs.readFileSync(migrationPath, 'utf8');
    expect(content).toContain('ALTER COLUMN password_hash DROP NOT NULL');
    expect(content).toContain('registration_completed BOOLEAN NOT NULL DEFAULT TRUE');
  });

  it('clientService.js e clients.js devem expor pré-cadastro rápido para manager e professional', () => {
    const serviceContent = fs.readFileSync(path.resolve(rootDir, 'backend/services/clientService.js'), 'utf8');
    const routeContent = fs.readFileSync(path.resolve(rootDir, 'backend/routes/clients.js'), 'utf8');

    expect(serviceContent).toContain('export const quickPreRegisterClient');
    expect(serviceContent).toContain('registration_completed');
    expect(routeContent).toContain("'/pre-register'");
    expect(routeContent).toContain("requireRole(['manager', 'professional'])");
  });

  it('authService.js e auth.js devem suportar action complete_registration e POST /complete-registration', () => {
    const authService = fs.readFileSync(path.resolve(rootDir, 'backend/services/authService.js'), 'utf8');
    const authRoutes = fs.readFileSync(path.resolve(rootDir, 'backend/routes/auth.js'), 'utf8');

    expect(authService).toContain('isPreRegistered');
    expect(authService).toContain('export const completePreRegistration');
    expect(authRoutes).toContain("'complete_registration'");
    expect(authRoutes).toContain("'/complete-registration'");
  });

  it('Frontend (NewAppointmentModal, AcessoTelefone, CadastroCliente e api.js) deve integrar o fluxo ponta a ponta', () => {
    const apiContent = fs.readFileSync(path.resolve(rootDir, 'src/lib/api.js'), 'utf8');
    const modalContent = fs.readFileSync(path.resolve(rootDir, 'src/components/NewAppointmentModal.jsx'), 'utf8');
    const acessoContent = fs.readFileSync(path.resolve(rootDir, 'src/pages/AcessoTelefone.jsx'), 'utf8');
    const cadastroContent = fs.readFileSync(path.resolve(rootDir, 'src/pages/CadastroCliente.jsx'), 'utf8');

    expect(apiContent).toContain('async preRegister');
    expect(apiContent).toContain('async completeRegistration');
    expect(modalContent).toContain('handlePreRegisterSubmit');
    expect(modalContent).toContain('Pré-cadastrar novo cliente rapidamente');
    expect(acessoContent).toContain("action === 'complete_registration'");
    expect(cadastroContent).toContain('isPreRegistered');
    expect(cadastroContent).toContain('completeRegistration');
  });
});
