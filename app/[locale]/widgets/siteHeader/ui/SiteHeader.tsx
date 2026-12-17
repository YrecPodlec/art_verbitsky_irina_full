'use client';

import {useEffect, useId, useRef, useState} from 'react';
import {useTranslations} from 'next-intl';
import {Link, usePathname} from '@/i18n/navigation';
import {LanguageSwitcher} from '@/app/[locale]/features/languageSwitcher/ui/LanguageSwitcher';
import {ProfileButton} from '@/app/[locale]/features/profileButton/ui/ProfileButton';
import {NavLink} from './NavLink';
import {useFixedHeaderOffset} from '@/app/[locale]/shared/lib/layout/useFixedHeaderOffset';
import {site} from '@/app/[locale]/shared/config/site';
import {ArrowUpRight} from '@/app/[locale]/shared/UI/icons/ArrowUpRight';
import {getHeaderNavigation} from '../model/headerNavigation';
import {ContactDetails} from '@/app/[locale]/shared/UI/contactDetails/ContactDetails';
import styles from './SiteHeader.module.scss';

// Одна шапка для всех страниц: по маршруту меняется только центральное меню.
export function SiteHeader() {
  const t = useTranslations('siteHeader');
  const pathname = usePathname();
  const {section, links, scrollAdjustment} = getHeaderNavigation(pathname);
  // Храним маршрут открытия: переход на другую страницу автоматически скрывает меню.
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const closeMenu = () => setMenuPath(null);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileMenuId = useId();

  // У Interior сохраняем -5rem; у остальных страниц — зазор 1rem под шапкой.
  useFixedHeaderOffset(headerRef, scrollAdjustment);

  useEffect(() => {
    if (!menuOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (!headerRef.current?.contains(event.target as Node)) setMenuPath(null);
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuPath(null);
        menuButtonRef.current?.focus();
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className={styles.header} ref={headerRef} data-site-header="true" data-header-section={section}>
      <Link className={styles.brand} href="/" aria-label={t('brandLabel')} onClick={closeMenu}>
        {/* Заглушку заменим изображением логотипа, когда оно будет готово. */}
        <span className={styles.logoPlaceholder} aria-hidden="true" translate="no">IV</span>
        <span className={styles.brandName} translate="no">{t('brandName')}<small>{t('brandCaption')}</small></span>
      </Link>

      <nav className={styles.desktopNav} aria-label={t('mainNavigation')} data-header-navigation="desktop">
        {links.map(({id, href}) => (
          <NavLink key={id} href={href} accented={id === 'showroom'}>
            {id === 'showroom' && <span className={styles.cube} aria-hidden="true">◇</span>}
            {t(id)}{id === 'showroom' && <span aria-hidden="true"> ↗</span>}
          </NavLink>
        ))}
      </nav>

      <div className={styles.actions}>
        <LanguageSwitcher />
        <ProfileButton />
        <a className={styles.contact} href={`mailto:${site.email}`} aria-label={t('write')} title={site.email} onClick={closeMenu}>
          <span>{t('write')}</span><ArrowUpRight />
        </a>
        <button
          className={`${styles.menuButton} ${menuOpen ? styles.menuButtonOpen : ''}`}
          type="button"
          ref={menuButtonRef}
          aria-label={t(menuOpen ? 'closeMenu' : 'openMenu')}
          aria-expanded={menuOpen}
          aria-controls={mobileMenuId}
          onClick={() => setMenuPath(menuOpen ? null : pathname)}
        >
          <span /><span />
        </button>
      </div>

      <nav className={`${styles.mobileMenu} ${menuOpen ? styles.mobileMenuOpen : ''}`} id={mobileMenuId} aria-label={t('mobileNavigation')} aria-hidden={!menuOpen} inert={!menuOpen}>
        {!links.some(({href}) => href === '/') && <NavLink href="/" mobile onClick={closeMenu}>{t('home')}</NavLink>}
        {links.map(({id, href}) => (
          <NavLink key={id} href={href} mobile accented={id === 'showroom'} onClick={closeMenu}>
            {t(id)}{id === 'showroom' && <span aria-hidden="true"> ↗</span>}
          </NavLink>
        ))}
        <ContactDetails className={styles.mobileContacts} />
      </nav>
    </header>
  );
}
