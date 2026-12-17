import {notFound} from 'next/navigation';
import {setRequestLocale} from 'next-intl/server';

type Props = {params: Promise<{locale: string; rest: string[]}>};

// Несуществующие адреса внутри /ru, /en и /sr направляем в локализованный app/[locale]/not-found.tsx.
export default async function CatchAllNotFound({params}: Props) {
  const {locale} = await params;
  setRequestLocale(locale);
  notFound();
}
