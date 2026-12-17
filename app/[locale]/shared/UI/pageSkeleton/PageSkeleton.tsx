import styles from './PageSkeleton.module.scss';

// Мгновенный серверный скелетон при переходе на страницы с данными из БД (особенно на мобильной сети).
export function PageSkeleton({cards = 3}: {cards?: number}) {
  return (
    <main id="main" className={styles.page} aria-busy="true">
      <div className={styles.eyebrow} aria-hidden="true" />
      <div className={styles.heading} aria-hidden="true" />
      <div className={styles.lead} aria-hidden="true" />
      {cards > 0 && (
        <div className={styles.grid} aria-hidden="true">
          {Array.from({length: cards}, (_, index) => (
            <div key={index} className={styles.card} />
          ))}
        </div>
      )}
    </main>
  );
}
