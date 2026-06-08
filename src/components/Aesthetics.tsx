/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

export const LUXURY_THEME = {
  colors: {
    bgLight: '#0d0d0d',
    bgDark: '#0d0d0d',
    cardLight: '#121212',
    cardDark: '#121212',
    gold: '#c5a059', // Elysian Gold
    goldLight: '#e1cd9a',
    goldDark: '#8e6d2a',
    charcoal: '#121212',
    stone: '#7C7873',
    stoneLight: 'rgba(255, 255, 255, 0.08)',
    olive: '#23381F', // Forest Green
    oliveLight: '#D0E1CC',
    petroleum: '#1A2F3D', // Petrol Blue
    petroleumLight: '#CDE1ED',
    crimson: '#541212', // Critical Alerts
    crimsonLight: '#EACDCD'
  },
  shadows: {
    premium: '0 4px 20px -2px rgba(0, 0, 0, 0.4), 0 2px 6px -1px rgba(0, 0, 0, 0.3)',
    premiumDark: '0 10px 30px -5px rgba(0, 0, 0, 0.6)'
  }
};

export function Card({ children, className = '', dark = false, id }: { children: React.ReactNode; className?: string; dark?: boolean; id?: string; key?: any }) {
  return (
    <div
      id={id}
      className={`rounded-xl bg-[#121212] border border-white/8 text-[#e5e5e5] transition-all duration-300 relative overflow-hidden p-6 ${className}`}
      style={{ boxShadow: LUXURY_THEME.shadows.premium }}
    >
      {children}
    </div>
  );
}

export function LuxuryButton({
  children,
  onClick,
  variant = 'primary',
  className = '',
  disabled = false,
  id
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'gold' | 'outline' | 'ghost' | 'danger';
  className?: string;
  disabled?: boolean;
  id?: string;
}) {
  let styleClasses = '';
  switch (variant) {
    case 'primary':
      styleClasses = 'bg-white text-black hover:bg-[#e5e5e5] border border-white';
      break;
    case 'gold':
      styleClasses = 'bg-[#c5a059] text-black hover:bg-[#8e6d2a] font-medium border border-[#c5a059]';
      break;
    case 'secondary':
      styleClasses = 'bg-[#1e1e1e] text-white hover:bg-[#2c2c2c] border border-white/10';
      break;
    case 'outline':
      styleClasses = 'bg-transparent text-white border border-white/20 hover:bg-white/5';
      break;
    case 'ghost':
      styleClasses = 'bg-transparent text-[#7C7873] hover:text-white hover:bg-white/5';
      break;
    case 'danger':
      styleClasses = 'bg-[#541212] text-[#EACDCD] border border-red-950/30 hover:bg-red-950';
      break;
  }

  return (
    <button
      id={id}
      onClick={onClick}
      disabled={disabled}
      className={`px-4 py-2 rounded-lg text-sm tracking-wide transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed uppercase text-xs font-mono font-medium ${styleClasses} ${className}`}
    >
      {children}
    </button>
  );
}

export function PremiumBadge({
  label,
  type
}: {
  label: string;
  type: 'VIP' | 'Corporate' | 'Premium' | 'success' | 'warning' | 'critical' | 'neutral' | 'info';
}) {
  let badgeStyles = '';
  switch (type) {
    case 'VIP':
      badgeStyles = 'bg-black text-[#c5a059] border border-[#c5a059]/40';
      break;
    case 'Corporate':
      badgeStyles = 'bg-blue-950/40 text-blue-300 border border-blue-900/40';
      break;
    case 'Premium':
      badgeStyles = 'bg-purple-950/40 text-purple-300 border border-purple-900/40';
      break;
    case 'success':
      badgeStyles = 'bg-green-950/40 text-green-300 border border-green-900/40';
      break;
    case 'warning':
      badgeStyles = 'bg-amber-950/40 text-amber-300 border border-amber-900/40';
      break;
    case 'critical':
      badgeStyles = 'bg-red-950/40 text-red-300 border border-red-900/40';
      break;
    case 'info':
      badgeStyles = 'bg-sky-950/40 text-sky-300 border border-[#1A2F3D]/40';
      break;
    default:
      badgeStyles = 'bg-neutral-900 text-neutral-400 border border-neutral-850';
      break;
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-mono leading-4 uppercase font-semibold text-center border ${badgeStyles}`}>
      {label}
    </span>
  );
}

export function LuxuryLogo({ className = '' }: { className?: string }) {
  return (
    <div className={`flex flex-col items-center select-none text-center ${className}`}>
      <span className="font-serif tracking-[0.2em] text-[#c5a059] text-xl font-light">CA.RO TECH</span>
      <span className="text-[9px] uppercase font-mono tracking-[0.38em] text-white/40 -mt-1">GESTÃO</span>
    </div>
  );
}
