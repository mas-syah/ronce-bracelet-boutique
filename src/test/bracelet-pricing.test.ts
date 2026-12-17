import { describe, expect, it } from "vitest";

import { braceletPrice, cartTotal, cleanName } from "@/lib/bracelet";

describe("harga gelang custom", () => {
  it("menjumlahkan bahan, manik huruf dan charm", () => {
    // kaca 25.000 + 4 huruf x 1.500 + charm hati 5.000
    expect(braceletPrice({ material: "kaca", name: "SARI", charm: "hati" })).toBe(36000);
  });

  it("tanpa tulisan dan charm hanya harga bahan", () => {
    expect(braceletPrice({ material: "akrilik", name: "", charm: "none" })).toBe(15000);
  });

  it("hanya menghitung huruf dan angka, maksimal 8 manik", () => {
    expect(cleanName("ayu & budi selamanya")).toBe("AYUBUDIS");
    expect(braceletPrice({ material: "batu", name: "a-b c", charm: "none" })).toBe(45000 + 3 * 1500);
  });

  it("total keranjang mengalikan harga dengan jumlah", () => {
    expect(
      cartTotal([
        { id: 1, title: "a", detail: "", price: 36000, qty: 2 },
        { id: 2, title: "b", detail: "", price: 28000, qty: 1 },
      ]),
    ).toBe(100000);
  });
});
