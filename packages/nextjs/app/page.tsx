import Link from "next/link";
import {
  CubeTransparentIcon,
  DocumentPlusIcon,
  FingerPrintIcon,
  LockClosedIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";

export default function Home() {
  const features = [
    {
      icon: FingerPrintIcon,
      title: "SHA-256",
      description: "Криптографический отпечаток содержимого файла.",
    },
    {
      icon: LockClosedIcon,
      title: "Конфиденциальность",
      description: "Файлы обрабатываются локально в браузере и не загружаются в блокчейн.",
    },
    {
      icon: CubeTransparentIcon,
      title: "Блокчейн",
      description: "Регистрация и отзыв документов фиксируются в Ethereum.",
    },
  ];

  return (
    <main className="min-h-screen w-full bg-slate-950 text-white">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <section className="pt-8 pb-16 text-center">
          <span className="rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-teal-400">
            Децентрализованный реестр документов
          </span>

          <h1 className="mx-auto mt-8 max-w-4xl text-5xl font-bold leading-tight md:text-7xl">
            Ваши документы.
            <br />
            <span className="text-teal-400">Проверяемая целостность.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-400">
            Регистрируйте цифровые отпечатки документов в блокчейне, проверяйте их целостность и отслеживайте статус
            регистрации.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              href="/register"
              className="flex items-center gap-3 rounded-xl bg-teal-400 px-7 py-4 font-bold text-slate-950 transition hover:bg-teal-300"
            >
              <DocumentPlusIcon className="h-6 w-6" />
              Зарегистрировать документ
            </Link>

            <Link
              href="/verify"
              className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-900 px-7 py-4 font-bold transition hover:border-teal-400"
            >
              <MagnifyingGlassIcon className="h-6 w-6" />
              Проверить документ
            </Link>
          </div>
        </section>

        <section className="grid gap-5 md:grid-cols-3">
          {features.map(feature => (
            <div key={feature.title} className="rounded-2xl border border-slate-800 bg-slate-900 p-7">
              <feature.icon className="mb-5 h-10 w-10 text-teal-400" />

              <h2 className="mb-3 text-xl font-bold">{feature.title}</h2>

              <p className="leading-relaxed text-slate-400">{feature.description}</p>
            </div>
          ))}
        </section>

        <section className="mt-12 rounded-2xl border border-slate-800 bg-slate-900 p-8">
          <h2 className="mb-8 text-2xl font-bold">Как это работает</h2>

          <div className="grid gap-8 md:grid-cols-3">
            {[
              ["01", "Выберите файл", "PDF, DOCX, изображение или другой документ."],
              ["02", "Получите SHA-256", "Приложение вычислит цифровой отпечаток файла."],
              ["03", "Зарегистрируйте или проверьте", "Сопоставьте отпечаток с записью в блокчейне."],
            ].map(([number, title, description]) => (
              <div key={number}>
                <span className="text-3xl font-bold text-teal-400">{number}</span>

                <h3 className="mt-3 font-bold">{title}</h3>

                <p className="mt-2 text-sm text-slate-400">{description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex items-start gap-4">
            <LockClosedIcon className="h-7 w-7 shrink-0 text-teal-400" />

            <div>
              <h2 className="font-bold">Ваши файлы остаются у вас</h2>

              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                ProofBox сохраняет только криптографический хеш документа и сведения о регистрации. Содержимое файла не
                передается в блокчейн. Сервис подтверждает соответствие файла зарегистрированной версии, но не
                устанавливает юридическое авторство.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
