// Les thèmes de la doc : une icône chacun, pour les lignes de la recherche.
import { createElement, type ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

// Fichiers pris un à un : l'index de Papicons a des imports sans extension que Node refuse.
const papicons = import.meta.glob<{ default: ComponentType<any> }>(
  '/node_modules/@getpapillon/papicons/lib/module/icons-web/{Clock,ExternalLink,Gears,Globe,Link,List,Lock,Moon,PiggyBank,Search,Sparkles,Star,Sun,TextBubble,User}.js',
  { eager: true },
);
// Rendu au build : aucun JavaScript React n'arrive dans la page.
export const icon = (name: string) => {
  const component = papicons[`/node_modules/@getpapillon/papicons/lib/module/icons-web/${name}.js`].default;
  return renderToStaticMarkup(createElement(component, { size: 20, 'aria-hidden': true }));
};

// L'ordre compte : la recherche prend le premier thème dont `match` reconnaît l'adresse.
export const topics = [
  { id: 'start', icon: icon('Sparkles'), match: 'premiers-pas/' },
  { id: 'protection', icon: icon('Lock'), match: '(moderation)/(anti-raid|automod|aegis/|double-comptes|configuration-rapide|vue-ensemble|pseudos)' },
  { id: 'integrations', icon: icon('Link'), match: 'aide/(mcp|aegisai)|webhooks|liens-salons|cross-serveur' },
  { id: 'team', icon: icon('List'), match: 'staff/|tickets' },
  { id: 'moderation', icon: icon('User'), match: 'moderation/' },
  { id: 'community', icon: icon('TextBubble'), match: 'communaute/' },
  { id: 'levels', icon: icon('Star'), match: 'xp/' },
  { id: 'economy', icon: icon('PiggyBank'), match: 'economie/' },
  { id: 'settings', icon: icon('Gears'), match: '.' },
] as const;

export const topicOf = (path: string) => topics.find((entry) => new RegExp(entry.match).test(path))!;
