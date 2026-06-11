/**
 * Perfil da Empresa / Gestor — usado nos documentos (PDF de orçamento, etc.).
 * Persistido em localStorage. Editável no Painel do Desenvolvedor → Identidade.
 */

export interface CompanyProfile {
  name: string;        // Nome da empresa / gestor
  contactName: string; // Nome do responsável (botão "Falar com ...")
  document: string;    // CNPJ ou CPF
  phone: string;       // Telefone / WhatsApp
  email: string;
  address: string;     // Endereço completo
  city: string;
  website: string;
  pixKey: string;       // Chave PIX padrão (módulo Pagar)
  logoDataUrl: string;  // Logo em base64 (data URL) ou vazio
  photoDataUrl: string; // Foto (fachada/responsável) em base64 ou vazio
  accent: string;       // Cor de destaque dos documentos
}

const STORAGE_KEY = 'caro_company';

export const DEFAULT_COMPANY: CompanyProfile = {
  name: 'CA.RO TECH',
  contactName: '',
  document: '',
  phone: '',
  email: 'contato@carostudio.com.br',
  address: '',
  city: '',
  website: 'carostudio.com.br',
  pixKey: '',
  logoDataUrl: '',
  photoDataUrl: '',
  accent: '#c5a059',
};

export function getCompany(): CompanyProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULT_COMPANY, ...JSON.parse(raw) };
  } catch { /* ignore */ }
  return DEFAULT_COMPANY;
}

export function saveCompany(profile: CompanyProfile): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  // Sincroniza com o banco (Neon) sem bloquear a UI
  try {
    const token = localStorage.getItem('caro_token') || '';
    fetch('/api/state?key=caro_company', {
      method: 'PUT',
      headers: { 'content-type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(profile),
    }).catch(() => {});
  } catch { /* ignore */ }
}
