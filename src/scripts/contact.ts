import content from '../content/site.json';

export interface Lead {
  name: string;
  phone: string;
  email: string;
  profile: 'personal' | 'business';
  vehicles?: number;
  city: string;
  message: string;
  consent: boolean;
  website: string;
}
export type LeadErrors = Partial<Record<keyof Lead, string>>;
export interface LeadAdapterConfig { adapter: 'webhook' | 'whatsapp'; endpoint?: string; whatsappNumber?: string }
export interface LeadResult { state: 'sent' | 'opened'; message: string; url?: string }
export interface LeadAdapter { send(lead: Lead): Promise<LeadResult> }

export function validateLead(lead: Lead): LeadErrors {
  const errors: LeadErrors = {};
  if (lead.name.trim().length < 2 || lead.name.length > 100) errors.name = 'Informe seu nome, com pelo menos 2 caracteres.';
  if (!/^\d{10,15}$/.test(lead.phone.replace(/\D/g, ''))) errors.phone = 'Informe um telefone válido, incluindo DDD.';
  if (lead.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) errors.email = 'Confira o endereço de e-mail.';
  if (lead.profile === 'business' && (!Number.isInteger(lead.vehicles) || (lead.vehicles ?? 0) < 1 || (lead.vehicles ?? 0) > 100000)) errors.vehicles = 'Informe o número de veículos da empresa.';
  if (lead.city.trim().length < 2 || lead.city.length > 120) errors.city = 'Informe sua cidade e estado.';
  if (!lead.consent) errors.consent = 'Marque a autorização para que a equipe possa entrar em contato.';
  if (lead.website) errors.website = 'Não foi possível validar a solicitação.';
  return errors;
}

export function buildWhatsAppUrl(number: string, message: string): string {
  const digits = number.replace(/\D/g, '');
  if (!/^\d{10,15}$/.test(digits)) throw new Error('O WhatsApp de atendimento ainda não foi configurado. Nenhum dado foi enviado.');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function leadMessage(lead: Lead): string {
  return [content.ui.leadIntro.value, `Nome: ${lead.name}`, `Contato: ${lead.phone}`, ...(lead.email ? [`E-mail: ${lead.email}`] : []), `Perfil: ${lead.profile === 'business' ? 'Empresa' : 'Pessoa física'}`, ...(lead.profile === 'business' ? [`Veículos: ${lead.vehicles}`] : []), `Cidade: ${lead.city}`, ...(lead.message ? [`Mensagem: ${lead.message}`] : []), 'Contato autorizado pelo formulário.'].join('\n');
}

export function createLeadAdapter(config: LeadAdapterConfig): LeadAdapter {
  return {
    async send(lead) {
      if (Object.keys(validateLead(lead)).length) throw new Error('Confira os campos indicados antes de continuar.');
      if (config.adapter === 'whatsapp') {
        return { state: 'opened', url: buildWhatsAppUrl(config.whatsappNumber ?? '', leadMessage(lead)), message: 'Sua mensagem está pronta no WhatsApp. Confirme o envio na conversa para falar com a equipe.' };
      }
      if (!config.endpoint) throw new Error('O recebimento de propostas ainda não foi configurado nesta demonstração. Nenhum dado foi enviado.');
      const endpoint = new URL(config.endpoint);
      if (endpoint.protocol !== 'https:' && !(endpoint.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(endpoint.hostname))) throw new Error('O endereço de atendimento precisa de uma conexão segura. Nenhum dado foi enviado.');
      const { website: _honeypot, ...payload } = lead;
      const response = await fetch(endpoint.href, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...payload, consentVersion: 'local-v1', source: 'helptech-site' }), credentials: 'omit', signal: AbortSignal.timeout(12000) });
      if (!response.ok) throw new Error('Não foi possível concluir o envio. Tente novamente ou use o WhatsApp, se disponível.');
      return { state: 'sent', message: 'Solicitação enviada. A equipe poderá entrar em contato pelo número informado.' };
    },
  };
}

function readLead(form: HTMLFormElement): Lead {
  const fields = new FormData(form);
  const value = (name: string): string => String(fields.get(name) ?? '').trim();
  return { name: value('name'), phone: value('phone'), email: value('email'), profile: value('profile') === 'business' ? 'business' : 'personal', vehicles: value('vehicles') ? Number(value('vehicles')) : undefined, city: value('city'), message: value('message'), consent: fields.has('consent'), website: value('website') };
}

function mountLeadForm(form: HTMLFormElement): void {
  const startedAt = Date.now();
  const submit = form.querySelector<HTMLButtonElement>('[data-submit]');
  const status = form.querySelector<HTMLElement>('[data-form-status]');
  const profile = form.elements.namedItem('profile') as HTMLSelectElement;
  const vehicles = form.elements.namedItem('vehicles') as HTMLInputElement;
  const vehiclesField = form.querySelector<HTMLElement>('[data-vehicles-field]');
  if (!submit || !status) return;
  submit.disabled = false;
  form.noValidate = true;
  const syncProfile = (): void => {
    const business = profile.value === 'business';
    vehicles.required = business;
    if (vehiclesField) vehiclesField.hidden = !business;
    if (!business) vehicles.value = '';
  };
  profile.addEventListener('change', syncProfile);
  syncProfile();
  const adapter = createLeadAdapter({ adapter: form.dataset.adapter === 'whatsapp' ? 'whatsapp' : 'webhook', endpoint: form.dataset.endpoint, whatsappNumber: form.dataset.whatsapp });
  if (new URLSearchParams(window.location.search).get('perfil') === 'empresa') { profile.value = 'business'; syncProfile(); }
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    const lead = readLead(form);
    const errors = validateLead(lead);
    form.querySelectorAll<HTMLElement>('[data-error-for]').forEach((element) => {
      const key = element.dataset.errorFor as keyof Lead;
      element.textContent = errors[key] ?? '';
      const input = form.elements.namedItem(key);
      if (input instanceof HTMLElement) input.setAttribute('aria-invalid', String(Boolean(errors[key])));
    });
    if (Object.keys(errors).length) {
      status.dataset.state = 'error';
      status.textContent = 'Confira os campos indicados para continuar.';
      const first = form.elements.namedItem(Object.keys(errors)[0] ?? 'name');
      if (first instanceof HTMLElement) first.focus();
      return;
    }
    if (Date.now() - startedAt < 2500) {
      status.dataset.state = 'error';
      status.textContent = 'Aguarde um instante e tente novamente para validar a solicitação.';
      return;
    }
    submit.disabled = true;
    submit.textContent = 'Enviando…';
    status.dataset.state = 'loading';
    status.textContent = 'Preparando sua solicitação…';
    try {
      const result = await adapter.send(lead);
      if (result.url) window.location.assign(result.url);
      status.dataset.state = 'success';
      status.textContent = result.message;
      if (result.state === 'sent') { form.reset(); syncProfile(); }
    } catch (error) {
      status.dataset.state = 'error';
      status.textContent = error instanceof Error ? error.message : 'Não foi possível concluir o envio. Tente novamente.';
    } finally {
      submit.disabled = false;
      submit.textContent = 'Receber uma proposta';
    }
  });
}

if (typeof document !== 'undefined') document.querySelectorAll<HTMLFormElement>('[data-lead-form]').forEach(mountLeadForm);
