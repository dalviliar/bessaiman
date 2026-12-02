'use client'

import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X, Globe, ShoppingCart } from 'lucide-react'

const InstagramIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <circle cx="12" cy="12" r="4"/>
    <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none"/>
  </svg>
)

const WhatsAppIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
    <path d="M12 0C5.373 0 0 5.373 0 12c0 2.096.54 4.07 1.487 5.785L0 24l6.374-1.467A11.94 11.94 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.796 9.796 0 01-5.003-1.373l-.36-.213-3.713.855.884-3.612-.233-.372A9.796 9.796 0 012.182 12C2.182 6.57 6.57 2.182 12 2.182c5.43 0 9.818 4.388 9.818 9.818 0 5.43-4.388 9.818-9.818 9.818z"/>
  </svg>
)
import { useLang } from '@/context/LanguageContext'
import { seasonTheme, isCompanyBirthday, companyAge } from '@/lib/season'
import SeasonParticles from './SeasonParticles'
import { useCart } from '@/context/CartContext'
import type { Lang } from '@/types'

const LANGS: { code: Lang; label: string }[] = [
  { code: 'ru', label: 'RU' },
  { code: 'kk', label: 'KK' },
  { code: 'en', label: 'EN' },
]

export default function Navbar({ previewDate }: { previewDate?: Date } = {}) {
  const { lang, setLang, tr } = useLang()
  const { totalItems } = useCart()
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  // previewDate lets /season-preview render this same component pinned to a
  // fixed date for each season, instead of only ever showing today's — kept
  // optional so ordinary pages behave exactly as before.
  //
  // The page HTML is pre-rendered at build time, so the server picks the
  // season of the build date (e.g. autumn for a November deploy). React keeps
  // those server colours on hydration even though the client date says
  // winter, which gave an autumn bar with snow falling on it. So the season
  // is taken from the visitor's clock after mount, and the bar is remounted
  // once (key below) so the real colours replace the build-time ones.
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const season = useMemo(() => seasonTheme(previewDate), [previewDate, mounted])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const birthday = useMemo(() => isCompanyBirthday(previewDate), [previewDate, mounted])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const age = useMemo(() => companyAge(previewDate), [previewDate, mounted])
  // Birthday needs a computed age mixed into its text, every other special
  // day just shows its fixed season.badge — one pill covers both.
  const badgeText = birthday ? `${age} ${tr.nav.birthday}` : season.badge

  // The admin panel is a fixed full-screen overlay everywhere except its
  // login screen (which sits in normal document flow), so this is the one
  // admin route the public chrome would otherwise show through on.
  if (pathname?.startsWith('/admin')) return null

  const links = [
    { href: '/',         label: tr.nav.home },
    { href: '/catalog',  label: tr.nav.catalog },
    { href: '/nauka',    label: tr.nav.nauka },
    { href: '/about',    label: tr.nav.about },
    { href: '/contacts', label: tr.nav.contacts },
  ]

  return (
    <nav
      key={mounted ? 'client' : 'build'}
      className="sticky top-0 z-50"
      style={{
        position: 'relative',
        background: `linear-gradient(180deg, ${season.soft} 0%, rgba(255,255,255,0.85) 100%)`,
        backdropFilter: 'blur(16px)',
        borderBottom: `1px solid ${season.edge}`,
        boxShadow: '0 2px 10px rgba(15,23,42,0.06)',
      }}
    >
      {/* Top strip — the season's colour, always. When there's a greeting
          for the day it grows tall enough to hold that text; the row below
          loses exactly as much vertical padding as the strip gains, so the
          navbar's total height never changes either way. Doesn't touch the
          logo/links/icons row at all, so it can't affect its width either. */}
      <div style={{
        position: 'relative',
        zIndex: 1,
        height: badgeText ? 24 : 3,
        display: badgeText ? 'flex' : undefined,
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fff',
        fontSize: 12,
        fontWeight: 700,
        letterSpacing: '0.02em',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        padding: badgeText ? '0 12px' : undefined,
        background: `linear-gradient(90deg, ${season.strip[1]} 0%, ${season.strip[0]} 50%, ${season.strip[1]} 100%)`,
      }}>
        {badgeText}
      </div>

      {/* Seasonal particles drift across the whole navbar, behind the logo/links */}
      <SeasonParticles kind={season.particle} rise={season.rise} />

      <div
        className="max-w-[100rem] mx-auto px-4 sm:px-6 flex items-center justify-between gap-4"
        style={{ position: 'relative', paddingTop: badgeText ? 2 : 12, paddingBottom: badgeText ? 2 : 12 }}
      >

        {/* Logo — noticeably smaller only below sm: at the full 82px it was
            wider than a phone's own content area once the cart/hamburger
            buttons sat next to it. */}
        <Link href="/" className="flex items-center select-none shrink-0">
          <Image
            src="/logo-full.png"
            alt="Bes Saiman Group"
            width={1600}
            height={396}
            priority
            className="h-12 sm:h-[102px] w-auto"
          />
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-1 lg:gap-1.5 shrink-0">
          {links.map((link) => {
            const active = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                className="relative whitespace-nowrap px-3.5 lg:px-6 py-3.5 text-lg font-semibold tracking-wide rounded-lg transition-colors duration-200"
                style={{
                  color: active ? '#FFFFFF' : '#334155',
                  background: active ? season.solid : 'transparent',
                  boxShadow: active ? `0 4px 12px ${season.solid}38` : 'none',
                }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.background = season.soft }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent' }}
              >
                {link.label}
              </Link>
            )
          })}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Social icons — desktop only; on mobile they'd crowd the logo
              against the cart/hamburger, so they move into the dropdown. */}
          <a
            href="https://www.instagram.com/bes_saiman_group?igsh=MTFlb2F5ODlldDEwNg=="
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:flex items-center justify-center w-11 h-11 rounded-lg transition-all"
            style={{ color: '#94A3B8', border: '1px solid transparent' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = '#E1306C'; (e.currentTarget as HTMLElement).style.border = '1px solid rgba(225,48,108,0.2)'; (e.currentTarget as HTMLElement).style.background = 'rgba(225,48,108,0.06)' }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = '#94A3B8'; (e.currentTarget as HTMLElement).style.border = '1px solid transparent'; (e.currentTarget as HTMLElement).style.background = 'transparent' }}
          >
            <InstagramIcon />
          </a>
          <a
            href="https://wa.me/77076202890"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:flex items-center justify-center w-11 h-11 rounded-lg transition-all"
            style={{ color: '#94A3B8', border: '1px solid transparent' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = '#25D366'; (e.currentTarget as HTMLElement).style.border = '1px solid rgba(37,211,102,0.2)'; (e.currentTarget as HTMLElement).style.background = 'rgba(37,211,102,0.06)' }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = '#94A3B8'; (e.currentTarget as HTMLElement).style.border = '1px solid transparent'; (e.currentTarget as HTMLElement).style.background = 'transparent' }}
          >
            <WhatsAppIcon />
          </a>

          {/* KP Cart */}
          <Link href="/kp" className="relative flex items-center justify-center w-11 h-11 rounded-lg transition-all"
            style={{
              background: totalItems > 0 ? 'rgba(21,101,192,0.08)' : 'transparent',
              border: totalItems > 0 ? '1px solid rgba(21,101,192,0.2)' : '1px solid transparent',
              color: totalItems > 0 ? '#1565C0' : '#94A3B8',
            }}>
            <ShoppingCart size={18} />
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full flex items-center justify-center text-[11px] font-black"
                style={{ background: '#1565C0', color: 'white' }}>
                {totalItems > 9 ? '9+' : totalItems}
              </span>
            )}
          </Link>

          {/* Language — desktop only, same reason as the social icons */}
          <div className="hidden md:block relative">
            <button
              onClick={() => setLangOpen(!langOpen)}
              className="flex items-center gap-1.5 px-4 py-2.5 text-[15px] font-mono font-semibold tracking-wider transition-colors"
              style={{
                color: '#64748B',
                border: '1px solid #CBD5E1',
                borderRadius: 6, background: 'transparent',
              }}
            >
              <Globe size={15} />
              {lang.toUpperCase()}
            </button>
            {langOpen && (
              <div
                className="absolute right-0 top-full mt-1 py-1 z-50"
                style={{
                  background: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: 8, minWidth: 72,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                }}
              >
                {LANGS.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => { setLang(l.code); setLangOpen(false) }}
                    className="w-full text-left px-4 py-2.5 text-[15px] font-mono font-semibold tracking-wider transition-colors"
                    style={{
                      color: lang === l.code ? '#1565C0' : '#64748B',
                      background: lang === l.code ? 'rgba(21,101,192,0.06)' : 'transparent',
                    }}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            className="md:hidden p-2 transition-colors"
            style={{ color: '#64748B' }}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu — also carries the social icons and language switcher
          that don't fit in the top bar on a phone */}
      {menuOpen && (
        <div className="md:hidden px-4 pb-4 pt-2" style={{ borderTop: `1px solid ${season.edge}` }}>
          {links.map((link) => {
            const active = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="block px-4 py-3.5 text-lg font-semibold tracking-wide mb-1 rounded-lg transition-colors"
                style={{
                  color: active ? '#FFFFFF' : '#334155',
                  background: active ? season.solid : 'transparent',
                }}
              >
                {link.label}
              </Link>
            )
          })}

          <div className="flex items-center justify-between gap-2 mt-2 pt-3 px-4"
            style={{ borderTop: `1px solid ${season.edge}` }}>
            <div className="flex items-center gap-1.5">
              <a
                href="https://www.instagram.com/bes_saiman_group?igsh=MTFlb2F5ODlldDEwNg=="
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center w-10 h-10 rounded-lg"
                style={{ color: '#94A3B8', border: '1px solid #E2E8F0' }}
              >
                <InstagramIcon />
              </a>
              <a
                href="https://wa.me/77076202890"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center w-10 h-10 rounded-lg"
                style={{ color: '#94A3B8', border: '1px solid #E2E8F0' }}
              >
                <WhatsAppIcon />
              </a>
            </div>
            <div className="flex items-center gap-1">
              {LANGS.map((l) => (
                <button
                  key={l.code}
                  onClick={() => setLang(l.code)}
                  className="px-3 py-2 text-[13px] font-mono font-semibold tracking-wider rounded-md"
                  style={{
                    color: lang === l.code ? '#1565C0' : '#64748B',
                    background: lang === l.code ? 'rgba(21,101,192,0.08)' : 'transparent',
                  }}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}
