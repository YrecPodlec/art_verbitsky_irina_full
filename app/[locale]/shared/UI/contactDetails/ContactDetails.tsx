import {useTranslations} from 'next-intl';
import {site} from '@/app/[locale]/shared/config/site';
import styles from './ContactDetails.module.scss';

type Props = {inline?: boolean; className?: string};

// Общие контакты без копий адреса по виджетам. Компонент работает на сервере,
// а в мобильном меню использует тот же небольшой словарь из общего провайдера.
export function ContactDetails({inline = false, className}: Props) {
  const t = useTranslations('contacts');
  return <dl className={[styles.list, inline && styles.inline, className].filter(Boolean).join(' ')} data-site-contacts="true">
    <div><dt>{t('email')}</dt><dd><a href={`mailto:${site.email}`}>{site.email}</a></dd></div>
    <div><dt>{t('phone')}</dt><dd><span>{site.phone}</span><small>{t('phonePending')}</small></dd></div>
  </dl>;
}
