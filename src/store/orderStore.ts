'use client';

import { create } from 'zustand';

export type Step1Data = {
  direccionRecoleccion: string;
  fechaProgramada: unknown;
  nombres: string;
  apellidos: string;
  correo: string;
  telefono: string;
  direccionDestino: string;
  departamento?: string;
  municipio?: string;
  puntoReferencia?: string;
  indicaciones?: string;
  pce?: boolean;
  montoPce?: number;
};

export type PackageItem = {
  id: string;
  length: number;
  width: number;
  height: number;
  weight: number;
  description?: string;
};

type OrderState = {
  step1: Step1Data | null;
  packages: PackageItem[];
  montoLiquidar: number;
  setStep1: (data: Step1Data | null) => void;
  setMontoLiquidar: (monto: number) => void;
  addPackage: (pkg: Omit<PackageItem, 'id'>) => void;
  removePackage: (id: string) => void;
  clearOrder: () => void;
};

export const useOrderStore = create<OrderState>((set) => ({
  step1: null,
  packages: [],
  montoLiquidar: 0,
  setStep1: (step1) => set({ step1 }),
  setMontoLiquidar: (montoLiquidar) => set({ montoLiquidar }),
  addPackage: (pkg) =>
    set((s) => ({
      packages: [...s.packages, { ...pkg, id: crypto.randomUUID() }],
    })),
  removePackage: (id) =>
    set((s) => ({
      packages: s.packages.filter((p) => p.id !== id),
    })),
  clearOrder: () => set({ step1: null, packages: [], montoLiquidar: 0 }),
}));
