import { describe, it, expect } from '@jest/globals';
import fs from 'fs';
import path from 'path';

const rootDir = process.cwd().endsWith('backend')
  ? path.resolve(process.cwd(), '..')
  : process.cwd();

describe('Ciclo de Vida do Salão no Super Admin (Suspensão, Status e Exclusão Condicional)', () => {
  it('superadminService.js deve normalizar nome do salão na suspensão e validar ausência de clientes na exclusão', () => {
    const servicePath = path.resolve(rootDir, 'backend/services/superadminService.js');
    const content = fs.readFileSync(servicePath, 'utf8');

    expect(content).toContain('normalizeTenantName');
    expect(content).toContain('client_count');
    expect(content).toContain('Não é possível excluir este salão pois ele possui');
    expect(content).toContain("action: 'DELETE_TENANT'");
  });

  it('superadmin.js deve aceitar enum active|inactive|suspended e repassar confirm_tenant_name na exclusão', () => {
    const routePath = path.resolve(rootDir, 'backend/routes/superadmin.js');
    const content = fs.readFileSync(routePath, 'utf8');

    expect(content).toContain("z.enum(['active', 'inactive', 'suspended'])");
    expect(content).toContain('deleteTenant(id, confirmTenantName, req)');
  });

  it('TenantDetailAdmin.jsx deve usar status inactive (sem cancelled), normalizar nome e exibir ModalExcluirSalao', () => {
    const pagePath = path.resolve(rootDir, 'src/pages/superadmin/TenantDetailAdmin.jsx');
    const content = fs.readFileSync(pagePath, 'utf8');

    expect(content).not.toContain("status: 'cancelled'");
    expect(content).toContain("status: 'inactive'");
    expect(content).toContain('normalizeTenantName');
    expect(content).toContain('ModalExcluirSalao');
    expect(content).toContain('Excluir salão permanentemente');
  });

  it('api.js deve permitir enviar payload opcional em deleteTenant', () => {
    const apiPath = path.resolve(rootDir, 'src/lib/api.js');
    const content = fs.readFileSync(apiPath, 'utf8');

    expect(content).toContain('async deleteTenant(id, payload = null)');
  });
});
