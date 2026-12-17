// Pilihan gelang custom dan aturan harganya.

export const WHATSAPP_NUMBER = "6285731390000"; // format internasional tanpa "+"

export const MATERIALS = [
  { id: "akrilik", label: "Akrilik", note: "Ringan & warna-warni", price: 15000 },
  { id: "kaca", label: "Kaca", note: "Berkilau, terasa sejuk", price: 25000 },
  { id: "mutiara", label: "Mutiara air tawar", note: "Lembut & elegan", price: 35000 },
  { id: "batu", label: "Batu alam", note: "Tiap butir unik", price: 45000 },
] as const;

export const CHARMS = [
  { id: "none", label: "Tanpa charm", price: 0 },
  { id: "hati", label: "Hati", price: 5000 },
  { id: "bintang", label: "Bintang", price: 5000 },
  { id: "bunga", label: "Bunga", price: 7000 },
] as const;

export const SIZES = [
  { id: "S", label: "S", note: "14–15 cm", beads: 20 },
  { id: "M", label: "M", note: "16–17 cm", beads: 22 },
  { id: "L", label: "L", note: "18–19 cm", beads: 24 },
] as const;

export const BEAD_COLORS = [
  { id: "koral", label: "Koral", hex: "#E8674F" },
  { id: "mentega", label: "Mentega", hex: "#F3C969" },
  { id: "sage", label: "Sage", hex: "#9DB89A" },
  { id: "langit", label: "Biru langit", hex: "#8DB9D8" },
  { id: "lila", label: "Lila", hex: "#B79AD1" },
  { id: "pink", label: "Pink", hex: "#F2A7B8" },
  { id: "tosca", label: "Tosca", hex: "#4FA9A0" },
  { id: "susu", label: "Putih susu", hex: "#F6EFE3" },
  { id: "cokelat", label: "Cokelat", hex: "#8A5A44" },
  { id: "hitam", label: "Hitam", hex: "#2E2630" },
] as const;

export type MaterialId = (typeof MATERIALS)[number]["id"];
export type CharmId = (typeof CHARMS)[number]["id"];
export type SizeId = (typeof SIZES)[number]["id"];
export type ColorId = (typeof BEAD_COLORS)[number]["id"];

export const LETTER_PRICE = 1500;
export const MAX_NAME_LENGTH = 8;
export const MAX_COLORS = 4;

export type BraceletDesign = {
  material: MaterialId;
  colors: ColorId[];
  name: string;
  charm: CharmId;
  size: SizeId;
};

/** Hanya huruf A–Z dan angka, huruf besar, maksimal MAX_NAME_LENGTH. */
export function cleanName(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, MAX_NAME_LENGTH);
}

/** Harga = bahan + Rp1.500 per manik huruf + charm. Ukuran tidak mengubah harga. */
export function braceletPrice(design: Pick<BraceletDesign, "material" | "name" | "charm">): number {
  const material = MATERIALS.find((m) => m.id === design.material);
  const charm = CHARMS.find((c) => c.id === design.charm);
  return (
    (material?.price ?? 0) + cleanName(design.name).length * LETTER_PRICE + (charm?.price ?? 0)
  );
}

export function formatRupiah(amount: number): string {
  return "Rp" + amount.toLocaleString("id-ID");
}

export function describeDesign(design: BraceletDesign): string {
  const material = MATERIALS.find((m) => m.id === design.material)?.label ?? "";
  const colors = design.colors
    .map((id) => BEAD_COLORS.find((c) => c.id === id)?.label ?? id)
    .join(", ");
  const charm = CHARMS.find((c) => c.id === design.charm);
  const name = cleanName(design.name);
  const parts = [`Bahan ${material}`, `warna ${colors}`, `ukuran ${design.size}`];
  if (name) parts.push(`tulisan "${name}"`);
  if (charm && charm.id !== "none") parts.push(`charm ${charm.label.toLowerCase()}`);
  return parts.join(" · ");
}

export type CartItem = {
  id: number;
  title: string;
  detail: string;
  price: number;
  qty: number;
};

export function cartTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

export function whatsappOrderUrl(items: CartItem[], number: string = WHATSAPP_NUMBER): string {
  const lines = items.map(
    (item, i) =>
      `${i + 1}. ${item.title} x${item.qty} — ${formatRupiah(item.price * item.qty)}\n   ${item.detail}`,
  );
  const text = `Halo Ronce Manis, saya mau pesan:\n\n${lines.join("\n")}\n\nTotal: ${formatRupiah(cartTotal(items))}`;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
