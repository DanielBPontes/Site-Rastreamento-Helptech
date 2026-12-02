import type { APIRoute } from 'astro';
export const GET: APIRoute = () => {
  const domain=import.meta.env.PUBLIC_SITE_URL;
  const urls=domain?['/','/planos/','/empresas/','/perguntas-frequentes/','/contato/','/privacidade/','/termos/']:[];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(url=>`<url><loc>${new URL(url,domain).href.replaceAll('&','&amp;').replaceAll('<','&lt;')}</loc></url>`).join('')}</urlset>`,{headers:{'Content-Type':'application/xml; charset=utf-8'}});
};
