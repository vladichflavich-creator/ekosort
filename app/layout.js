import './globals.css';

export const metadata = {
  title: 'ЭкоСорт',
  description: 'Помощник, который подсказывает, в какой контейнер выбросить мусор',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}