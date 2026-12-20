import Link from "next/link";
import { CodeBracketIcon, CubeTransparentIcon, ShieldCheckIcon } from "@heroicons/react/24/outline";

export const Footer = () => {
  return (
    <footer className="w-full border-t border-slate-800 bg-slate-950 text-slate-400">
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <ShieldCheckIcon className="h-9 w-9 text-teal-400" />

            <div>
              <p className="m-0 text-lg font-bold text-white">
                Proof<span className="text-teal-400">Box</span>
              </p>

              <p className="m-0 text-xs text-slate-500">Децентрализованный реестр документов</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/blockexplorer"
              className="flex items-center gap-2 rounded-lg border border-slate-800 px-4 py-2 text-xs transition hover:border-teal-500 hover:text-teal-400"
            >
              <CubeTransparentIcon className="h-4 w-4" />
              Block Explorer
            </Link>

            <Link
              href="/debug"
              className="flex items-center gap-2 rounded-lg border border-slate-800 px-4 py-2 text-xs transition hover:border-teal-500 hover:text-teal-400"
            >
              <CodeBracketIcon className="h-4 w-4" />
              Смарт-контракты
            </Link>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-800 pt-6">
          <div className="flex flex-wrap justify-between gap-4 text-xs">
            <div>
              <p className="m-0 text-slate-300">Томилов Егор Павлович · РИ-430949</p>

              <p className="mt-1 text-slate-500">УрФУ · ИРИТ-РТФ · 2026</p>
            </div>

            <div className="text-slate-500">
              <p className="m-0">Solidity · Ethereum · Next.js</p>

              <p className="mt-1">На базе Scaffold-ETH 2</p>
            </div>

            <div className="flex items-center gap-2 self-start">
              <span className="h-2 w-2 rounded-full bg-teal-400" />

              <span className="text-teal-400">Локальная сеть Hardhat</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
