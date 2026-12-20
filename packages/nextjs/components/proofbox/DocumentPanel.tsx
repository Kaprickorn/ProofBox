"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useAccount } from "wagmi";
import { ArrowLeftIcon, ArrowUpTrayIcon, DocumentCheckIcon, FingerPrintIcon } from "@heroicons/react/24/outline";
import { useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";

type Props = {
  mode: "register" | "verify";
};

type DocumentHash = `0x${string}`;

export default function DocumentPanel({ mode }: Props) {
  const { address } = useAccount();

  const fileInput = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [hash, setHash] = useState<DocumentHash>();
  const [hashing, setHashing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [txHash, setTxHash] = useState("");

  const {
    data: document,
    refetch,
    isFetching,
    isError: readError,
  } = useScaffoldReadContract({
    contractName: "ProofBox",
    functionName: "getDocument",
    args: [hash],
  });

  const { writeContractAsync, isPending, isMining } = useScaffoldWriteContract({
    contractName: "ProofBox",
  });

  const owner = document?.[0];
  const registeredAt = document?.[1];
  const revokedAt = document?.[2];
  const exists = document?.[3] ?? false;
  const revoked = document?.[4] ?? false;

  const isOwner = !!address && !!owner && address.toLowerCase() === owner.toLowerCase();

  const locked = busy || isPending || isMining || hashing;

  const ready = !!hash && !!document && !isFetching && !readError;

  function formatDate(timestamp?: bigint) {
    if (!timestamp || timestamp === 0n) {
      return "—";
    }

    return new Date(Number(timestamp) * 1000).toLocaleString("ru-RU");
  }

  async function selectFile(selected?: File) {
    if (!selected || locked) return;

    setFile(selected);
    setHash(undefined);
    setError("");
    setSuccess("");
    setTxHash("");
    setHashing(true);

    try {
      const buffer = await selected.arrayBuffer();

      const digest = await crypto.subtle.digest("SHA-256", buffer);

      const hex = Array.from(new Uint8Array(digest))
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");

      setHash(`0x${hex}`);
    } catch {
      setError("Не удалось вычислить SHA-256 файла");
    } finally {
      setHashing(false);
    }
  }

  async function submit(action: "register" | "revoke") {
    setError("");
    setSuccess("");
    setTxHash("");

    if (!hash || !ready || locked) return;

    if (!address) {
      setError("Подключите кошелек MetaMask");
      return;
    }

    if (action === "register" && exists) {
      setError("Документ уже зарегистрирован");
      return;
    }

    if (action === "revoke" && (!isOwner || revoked)) {
      setError("Отзыв регистрации недоступен");
      return;
    }

    setBusy(true);

    try {
      let confirmed = false;

      const result = await writeContractAsync(
        {
          functionName: action === "register" ? "registerDocument" : "revokeDocument",
          args: [hash],
        },
        {
          blockConfirmations: 1,

          onBlockConfirmation: receipt => {
            confirmed = receipt.status === "success";
          },
        },
      );

      if (!result || !confirmed) {
        throw new Error("Транзакция не была успешно подтверждена");
      }

      setTxHash(result);

      setSuccess(
        action === "register" ? "Документ успешно зарегистрирован в блокчейне" : "Регистрация успешно отозвана",
      );

      await refetch();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Не удалось выполнить транзакцию");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen w-full bg-slate-950 text-white">
      <div className="mx-auto max-w-5xl px-6 py-12">
        <Link href="/" className="mt-8 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-teal-400">
          <ArrowLeftIcon className="h-4 w-4" />
          На главную
        </Link>

        <section className="mb-10 mt-8">
          <p className="mb-3 text-sm font-bold tracking-widest text-teal-400">
            {mode === "register" ? "РЕЕСТР ДОКУМЕНТОВ" : "КОНТРОЛЬ ЦЕЛОСТНОСТИ"}
          </p>

          <h1 className="text-4xl font-bold md:text-5xl">
            {mode === "register" ? "Регистрация документа" : "Проверка документа"}
          </h1>

          <p className="mt-4 text-slate-400">
            {mode === "register"
              ? "Зафиксируйте цифровой отпечаток файла в блокчейне."
              : "Узнайте, соответствует ли файл зарегистрированной версии."}
          </p>
        </section>

        <div className="mb-6 rounded-xl border border-slate-800 bg-slate-900 p-5">
          <p className="mb-2 text-sm text-slate-400">Подключенный кошелек</p>

          <p className="break-all font-mono text-sm text-teal-400">{address ?? "Кошелек не подключен"}</p>
        </div>

        <input
          ref={fileInput}
          type="file"
          className="hidden"
          disabled={locked}
          onChange={e => {
            void selectFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />

        <button
          type="button"
          disabled={locked}
          onClick={() => fileInput.current?.click()}
          onDragOver={e => {
            e.preventDefault();
            if (!locked) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={e => {
            e.preventDefault();
            setDragging(false);
            if (!locked) {
              void selectFile(e.dataTransfer.files[0]);
            }
          }}
          className={`w-full rounded-2xl border-2 border-dashed p-12 text-center transition ${
            dragging ? "border-teal-400 bg-teal-950" : "border-slate-700 bg-slate-900 hover:border-teal-400"
          }`}
        >
          <ArrowUpTrayIcon className="mx-auto mb-5 h-12 w-12 text-teal-400" />

          <p className="text-xl font-bold">{hashing ? "Вычисление SHA-256..." : "Перетащите файл сюда"}</p>

          <p className="mt-2 text-sm text-slate-400">Или нажмите, чтобы выбрать файл</p>

          <p className="mt-5 text-xs text-slate-500">Любой формат · Локальная обработка</p>
        </button>

        {file && (
          <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="flex items-center gap-4">
              <DocumentCheckIcon className="h-10 w-10 shrink-0 text-teal-400" />

              <div className="min-w-0">
                <p className="break-all text-lg font-bold">{file.name}</p>

                <p className="text-sm text-slate-400">{(file.size / 1024).toFixed(2)} KB</p>
              </div>
            </div>

            {hash && (
              <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950 p-4">
                <div className="mb-3 flex items-center gap-2 text-teal-400">
                  <FingerPrintIcon className="h-5 w-5" />
                  <span className="font-bold">SHA-256</span>
                </div>

                <p className="break-all font-mono text-sm">{hash}</p>

                <button
                  className="mt-4 rounded-lg border border-slate-700 px-4 py-2 text-xs hover:border-teal-400"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(hash);
                    } catch {
                      setError("Не удалось скопировать хеш");
                    }
                  }}
                >
                  Копировать хеш
                </button>
              </div>
            )}
          </section>
        )}

        {hash && (
          <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="mb-5 text-xl font-bold">Статус документа</h2>

            {readError ? (
              <p className="text-red-400">Не удалось получить данные из блокчейна.</p>
            ) : !ready ? (
              <p className="text-slate-400">Проверяем запись в блокчейне...</p>
            ) : (
              <>
                <div
                  className={`rounded-xl border p-5 ${
                    !exists
                      ? "border-amber-900 bg-amber-950/40 text-amber-400"
                      : revoked
                        ? "border-red-900 bg-red-950/40 text-red-400"
                        : "border-teal-900 bg-teal-950/40 text-teal-400"
                  }`}
                >
                  <p className="text-lg font-bold">
                    {!exists
                      ? "Документ не зарегистрирован"
                      : revoked
                        ? "Регистрация отозвана"
                        : "Документ зарегистрирован"}
                  </p>

                  <p className="mt-2 text-sm opacity-80">
                    {!exists
                      ? "Хеш данного файла отсутствует в реестре."
                      : revoked
                        ? "История регистрации сохранена, но запись больше не активна."
                        : "Хеш файла совпадает с активной записью в блокчейне."}
                  </p>
                </div>

                {exists && (
                  <div className="mt-6 space-y-5">
                    <div>
                      <p className="text-sm text-slate-400">Адрес регистратора</p>

                      <p className="mt-1 break-all font-mono text-sm">{owner}</p>

                      {isOwner && <p className="mt-1 text-xs text-teal-400">Это ваша регистрация</p>}
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="rounded-xl bg-slate-950 p-4">
                        <p className="text-sm text-slate-400">Дата регистрации</p>

                        <p className="mt-2 font-bold">{formatDate(registeredAt)}</p>
                      </div>

                      <div className="rounded-xl bg-slate-950 p-4">
                        <p className="text-sm text-slate-400">Дата отзыва</p>

                        <p className="mt-2 font-bold">{formatDate(revokedAt)}</p>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {mode === "register" && (
          <button
            disabled={locked || !ready || !address || exists}
            onClick={() => void submit("register")}
            className="mt-6 w-full rounded-xl bg-teal-400 px-6 py-4 font-bold text-slate-950 transition hover:bg-teal-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {locked ? "Обработка операции..." : "Зарегистрировать в блокчейне"}
          </button>
        )}

        {mode === "verify" && ready && exists && !revoked && isOwner && (
          <button
            disabled={locked}
            onClick={() => {
              if (window.confirm("Отозвать регистрацию? Повторная регистрация этого хеша будет невозможна.")) {
                void submit("revoke");
              }
            }}
            className="mt-6 w-full rounded-xl border border-red-800 bg-red-950/40 px-6 py-4 font-bold text-red-400 hover:bg-red-950 disabled:opacity-40"
          >
            {locked ? "Ожидание транзакции..." : "Отозвать регистрацию"}
          </button>
        )}

        {busy && (
          <div className="mt-5 rounded-xl border border-slate-700 bg-slate-900 p-4 text-slate-300">
            <span className="loading loading-spinner loading-sm mr-3" />
            Подтвердите транзакцию в кошельке и дождитесь блока.
          </div>
        )}

        {error && (
          <div className="mt-5 break-all rounded-xl border border-red-900 bg-red-950/40 p-5 text-sm text-red-400">
            {error}
          </div>
        )}

        {success && (
          <div className="mt-5 rounded-xl border border-teal-900 bg-teal-950/40 p-5 text-teal-400">
            <p className="font-bold">{success}</p>

            {txHash && (
              <div className="mt-4">
                <p className="mb-2 text-xs text-slate-400">Хеш транзакции</p>

                <p className="break-all font-mono text-xs">{txHash}</p>
              </div>
            )}
          </div>
        )}

        <footer className="mt-12 border-t border-slate-800 pt-6 text-center text-xs leading-relaxed text-slate-500">
          Файлы не отправляются в блокчейн.
          <br />
          В реестре сохраняются только SHA-256 и сведения о регистрации.
          <br />
          ProofBox подтверждает целостность файла, но не юридическое авторство.
        </footer>
      </div>
    </main>
  );
}
