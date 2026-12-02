import content from '../content/site.json';

const env = import.meta.env;
const cleanPhone = (value: string): string => value.replace(/\D/g, '');
const safeHttps = (value: string | undefined): string => {
  if (!value) return '';
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || (env.DEV && url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname)) ? url.href : '';
  } catch { return ''; }
};
const whatsappNumber = cleanPhone(env.PUBLIC_WHATSAPP_NUMBER || content.contact.whatsapp.value);
const whatsappMessage = env.PUBLIC_WHATSAPP_MESSAGE || content.contact.whatsappMessage.value;

export const site = {
  name: content.brand.name.value,
  description: content.brand.description.value,
  domain: safeHttps(env.PUBLIC_SITE_URL),
  whatsappNumber,
  whatsappMessage,
  whatsappUrl: /^\d{10,15}$/.test(whatsappNumber) ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}` : '',
  platformUrl: safeHttps(env.PUBLIC_PLATFORM_URL || content.contact.platformUrl.value),
  leadAdapter: env.PUBLIC_LEAD_ADAPTER === 'whatsapp' ? 'whatsapp' as const : 'webhook' as const,
  leadEndpoint: safeHttps(env.PUBLIC_LEAD_ENDPOINT),
  showProvisional: env.PUBLIC_SHOW_PROVISIONAL !== 'false',
};

export default site;
