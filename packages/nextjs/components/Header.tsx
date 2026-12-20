"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { hardhat } from "viem/chains";
import { DocumentPlusIcon, HomeIcon, MagnifyingGlassIcon, ShieldCheckIcon } from "@heroicons/react/24/outline";
import { FaucetButton, RainbowKitCustomConnectButton } from "~~/components/scaffold-eth";
import { useTargetNetwork } from "~~/hooks/scaffold-eth";

export const menuLinks = [
  {
    label: "Главная",
    href: "/",
    icon: <HomeIcon className="h-4 w-4" />,
  },
  {
    label: "Регистрация",
    href: "/register",
    icon: <DocumentPlusIcon className="h-4 w-4" />,
  },
  {
    label: "Проверка",
    href: "/verify",
    icon: <MagnifyingGlassIcon className="h-4 w-4" />,
  },
];

export const HeaderMenuLinks = () => {
  const pathname = usePathname();

  return (
    <>
      {menuLinks.map(({ label, href, icon }) => (
        <li key={href}>
          <Link
            href={href}
            className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition ${
              pathname === href ? "bg-teal-950 text-teal-400" : "text-slate-400 hover:bg-slate-800 hover:text-white"
            }`}
          >
            {icon}
            {label}
          </Link>
        </li>
      ))}
    </>
  );
};

export const Header = () => {
  const { targetNetwork } = useTargetNetwork();
  const isLocalNetwork = targetNetwork.id === hardhat.id;

  return (
    <header className="sticky top-0 z-30 w-full shrink-0 border-b border-slate-800 bg-slate-950 text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <div className="rounded-xl border border-teal-900 bg-teal-950 p-2">
            <ShieldCheckIcon className="h-7 w-7 text-teal-400" />
          </div>

          <div>
            <div className="text-xl font-bold leading-tight">
              Proof<span className="text-teal-400">Box</span>
            </div>

            <div className="text-xs text-slate-500">Document integrity</div>
          </div>
        </Link>

        <nav className="order-last w-full lg:order-none lg:w-auto">
          <ul className="m-0 flex list-none flex-wrap justify-center gap-1 p-0">
            <HeaderMenuLinks />
          </ul>
        </nav>

        <div className="flex flex-wrap items-center gap-2">
          <RainbowKitCustomConnectButton />
          {isLocalNetwork && <FaucetButton />}
        </div>
      </div>
    </header>
  );
};
