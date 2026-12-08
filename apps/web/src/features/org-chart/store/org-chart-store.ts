import { create } from "zustand";

interface OrgChartState {
  selectedEmployeeId: string | null;
  selectEmployee: (id: string) => void;
  closeDetails: () => void;
  search: string;
  setSearch: (search: string) => void;
}

export const useOrgChartStore = create<OrgChartState>((set) => ({
  selectedEmployeeId: null,
  selectEmployee: (id) => set({ selectedEmployeeId: id }),
  closeDetails: () => set({ selectedEmployeeId: null }),
  search: "",
  setSearch: (search) => set({ search }),
}));
