import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildWhatsAppUrl, createLeadAdapter, leadMessage, validateLead, type Lead } from '../../src/scripts/contact';

const validLead = (overrides: Partial<Lead> = {}): Lead => ({
  name: 'Teste Automatizado', phone: '(11) 99999-0000', email: '', profile: 'personal',
  city: 'São Paulo, SP', message: 'Uma proposta para meu veículo.', consent: true, website: '', ...overrides,
});

afterEach(() => vi.unstubAllGlobals());

describe('validação do contato', () => {
  it('aceita pessoa física sem e-mail e identifica telefone e e-mail inválidos', () => {
    expect(validateLead(validLead())).toEqual({});
    expect(validateLead(validLead({ phone: '123', email: 'endereço-inválido' }))).toMatchObject({ phone: expect.any(String), email: expect.any(String) });
  });

  it('exige quantidade inteira positiva para empresa, sem exigir para pessoa física', () => {
    for (const vehicles of [undefined, 0, -1, 1.5, 100001]) {
      expect(validateLead(validLead({ profile: 'business', vehicles })).vehicles).toBeTruthy();
    }
    expect(validateLead(validLead({ profile: 'business', vehicles: 3 }))).toEqual({});
    expect(validateLead(validLead({ profile: 'personal' }))).toEqual({});
  });

  it('bloqueia ausência de consentimento e honeypot preenchido antes de qualquer transmissão', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const adapter = createLeadAdapter({ adapter: 'webhook', endpoint: 'https://leads.example.test/propostas' });
    for (const lead of [validLead({ consent: false }), validLead({ website: 'spam' })]) {
      expect(Object.keys(validateLead(lead))).not.toHaveLength(0);
      await expect(adapter.send(lead)).rejects.toThrow('Confira os campos');
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('adaptadores de contato', () => {
  it('recusa WhatsApp ausente ou inválido', async () => {
    for (const number of ['', '123', 'abc', '1234567890123456']) {
      expect(() => buildWhatsAppUrl(number, 'Olá')).toThrow('Nenhum dado foi enviado');
    }
    await expect(createLeadAdapter({ adapter: 'whatsapp' }).send(validLead())).rejects.toThrow('Nenhum dado foi enviado');
  });

  it('codifica caracteres especiais e prepara conversa sem afirmar envio no WhatsApp', async () => {
    const lead = validLead({ name: 'João & Ana', message: 'Olá! Proposta? Rota A/B + frota #1', profile: 'business', vehicles: 3 });
    const result = await createLeadAdapter({ adapter: 'whatsapp', whatsappNumber: '+55 (11) 99999-0000' }).send(lead);
    expect(result.state).toBe('opened');
    const url = new URL(result.url!);
    expect(url.origin).toBe('https://wa.me');
    expect(url.pathname).toBe('/5511999990000');
    expect(url.searchParams.get('text')).toBe(leadMessage(lead));
    expect(url.searchParams.get('text')).toContain('Veículos: 3');
    expect(result.message).toContain('Confirme o envio na conversa');
  });

  it('envia JSON sem honeypot e só confirma após resposta HTTP bem-sucedida', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);
    const lead = validLead({ profile: 'business', vehicles: 3 });
    const result = await createLeadAdapter({ adapter: 'webhook', endpoint: 'https://leads.example.test/propostas' }).send(lead);
    expect(result.state).toBe('sent');
    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, options] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://leads.example.test/propostas');
    expect(options).toMatchObject({ method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json' } });
    expect(JSON.parse(options.body)).toMatchObject({ name: lead.name, vehicles: 3, consent: true, consentVersion: 'local-v1', source: 'helptech-site' });
    expect(JSON.parse(options.body)).not.toHaveProperty('website');
  });

  it('propaga falha HTTP e falha de rede sem produzir resultado enviado', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(new Response(null, { status: 503 })).mockRejectedValueOnce(new Error('Rede indisponível'));
    vi.stubGlobal('fetch', fetchMock);
    const adapter = createLeadAdapter({ adapter: 'webhook', endpoint: 'https://leads.example.test/propostas' });
    await expect(adapter.send(validLead())).rejects.toThrow('Não foi possível concluir o envio');
    await expect(adapter.send(validLead())).rejects.toThrow('Rede indisponível');
  });

  it('nunca chama fetch com destino ausente ou HTTP externo', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    await expect(createLeadAdapter({ adapter: 'webhook' }).send(validLead())).rejects.toThrow('Nenhum dado foi enviado');
    await expect(createLeadAdapter({ adapter: 'webhook', endpoint: 'http://leads.example.test/propostas' }).send(validLead())).rejects.toThrow('conexão segura');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
