import type { APIRoute } from 'astro';
export const GET: APIRoute = () => new Response('User-agent: *\nDisallow: /\n# Previa local: habilitar indexacao apenas apos aprovacoes e dominio final.\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
