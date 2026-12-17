import { createFileRoute } from "@tanstack/react-router";
import { Check, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import heroImg from "@/assets/hero-meja-ronce.jpg";
import bumiImg from "@/assets/gelang-bumi.jpg";
import lautImg from "@/assets/gelang-laut.jpg";
import pastelImg from "@/assets/gelang-pastel.jpg";
import { BraceletPreview } from "@/components/BraceletPreview";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  BEAD_COLORS,
  CHARMS,
  LETTER_PRICE,
  MATERIALS,
  MAX_COLORS,
  MAX_NAME_LENGTH,
  SIZES,
  braceletPrice,
  cartTotal,
  cleanName,
  describeDesign,
  formatRupiah,
  whatsappOrderUrl,
  type BraceletDesign,
  type CartItem,
  type ColorId,
} from "@/lib/bracelet";
import { cn } from "@/lib/utils";

const TITLE = "Ronce Manis — Gelang Ronce Custom Buatan Tangan";
const DESCRIPTION =
  "Rancang gelang ronce sendiri: pilih bahan, warna manik, tulisan nama dan charm. Dirangkai dengan tangan, pesan lewat WhatsApp.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const COLLECTION = [
  {
    id: "pastel",
    name: "Permen Pastel",
    detail: "Akrilik pink, lila & putih susu dengan charm hati",
    price: 28000,
    image: pastelImg,
  },
  {
    id: "laut",
    name: "Angin Laut",
    detail: "Kaca tosca, biru langit & putih dengan charm bintang",
    price: 35000,
    image: lautImg,
  },
  {
    id: "bumi",
    name: "Tanah Hangat",
    detail: "Batu alam cokelat & terakota dengan aksen mutiara",
    price: 48000,
    image: bumiImg,
  },
] as const;

const STEPS = [
  { title: "Rancang", text: "Pilih bahan, warna, tulisan dan charm. Hasilnya langsung terlihat." },
  { title: "Pesan", text: "Kirim rancangan lewat WhatsApp, kami konfirmasi harga dan ongkir." },
  { title: "Dirangkai", text: "Gelang dirangkai satu per satu dengan tangan, lalu dikirim ke rumahmu." },
];

const INITIAL_DESIGN: BraceletDesign = {
  material: "kaca",
  colors: ["koral", "mentega", "sage"],
  name: "",
  charm: "hati",
  size: "M",
};

function Chip({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "rounded-2xl border px-4 py-3 text-left text-sm transition-colors focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40",
        selected
          ? "border-primary bg-primary/10 text-foreground"
          : "border-border bg-card hover:border-primary/50",
      )}
    >
      {children}
    </button>
  );
}

function Index() {
  const [design, setDesign] = useState<BraceletDesign>(INITIAL_DESIGN);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const nextId = useRef(1);

  const price = braceletPrice(design);
  const itemCount = cart.reduce((sum, item) => sum + item.qty, 0);

  function toggleColor(id: ColorId) {
    const has = design.colors.includes(id);
    if (has && design.colors.length === 1) return;
    if (!has && design.colors.length >= MAX_COLORS) {
      toast(`Maksimal ${MAX_COLORS} warna dalam satu gelang`);
      return;
    }
    setDesign({
      ...design,
      colors: has ? design.colors.filter((c) => c !== id) : [...design.colors, id],
    });
  }

  function addToCart(title: string, detail: string, itemPrice: number) {
    const id = nextId.current++;
    setCart((items) => {
      const same = items.find((i) => i.title === title && i.detail === detail);
      if (same) return items.map((i) => (i === same ? { ...i, qty: i.qty + 1 } : i));
      return [...items, { id, title, detail, price: itemPrice, qty: 1 }];
    });
    toast.success(`${title} masuk keranjang`);
  }

  function changeQty(id: number, delta: number) {
    setCart((items) =>
      items
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0),
    );
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <a href="#atas" className="font-display text-2xl font-semibold text-foreground">
            Ronce <span className="text-primary italic">Manis</span>
          </a>
          <nav className="hidden items-center gap-7 text-sm font-medium text-muted-foreground sm:flex">
            <a href="#rancang" className="hover:text-foreground">
              Rancang gelang
            </a>
            <a href="#koleksi" className="hover:text-foreground">
              Koleksi siap pakai
            </a>
            <a href="#cara-pesan" className="hover:text-foreground">
              Cara pesan
            </a>
          </nav>
          <Sheet open={cartOpen} onOpenChange={setCartOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" className="shrink-0 rounded-full">
                <ShoppingBag />
                Keranjang
                <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                  {itemCount}
                </span>
              </Button>
            </SheetTrigger>
            <SheetContent className="flex w-full flex-col sm:max-w-md">
              <SheetHeader>
                <SheetTitle className="font-display text-2xl">Keranjang</SheetTitle>
                <SheetDescription>
                  Pesananmu dikirim ke WhatsApp kami untuk dikonfirmasi.
                </SheetDescription>
              </SheetHeader>
              {cart.length === 0 ? (
                <p className="mt-10 text-center text-sm text-muted-foreground">
                  Keranjang masih kosong. Yuk rancang gelang pertamamu.
                </p>
              ) : (
                <>
                  <ul className="mt-4 flex-1 space-y-4 overflow-y-auto pr-1">
                    {cart.map((item) => (
                      <li key={item.id} className="rounded-2xl border border-border bg-card p-4">
                        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                          <div className="min-w-0">
                            <p className="font-semibold">{item.title}</p>
                            <p className="mt-1 text-xs text-muted-foreground">{item.detail}</p>
                          </div>
                          <p className="shrink-0 font-semibold">
                            {formatRupiah(item.price * item.qty)}
                          </p>
                        </div>
                        <div className="mt-3 flex items-center gap-2">
                          <Button
                            size="icon"
                            variant="outline"
                            className="size-8 rounded-full"
                            aria-label={`Kurangi ${item.title}`}
                            onClick={() => changeQty(item.id, -1)}
                          >
                            <Minus />
                          </Button>
                          <span className="w-6 text-center text-sm font-medium">{item.qty}</span>
                          <Button
                            size="icon"
                            variant="outline"
                            className="size-8 rounded-full"
                            aria-label={`Tambah ${item.title}`}
                            onClick={() => changeQty(item.id, 1)}
                          >
                            <Plus />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="ml-auto size-8 rounded-full text-muted-foreground"
                            aria-label={`Hapus ${item.title}`}
                            onClick={() => changeQty(item.id, -item.qty)}
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="border-t border-border pt-4">
                    <div className="flex items-center justify-between text-lg font-semibold">
                      <span>Total</span>
                      <span data-testid="cart-total">{formatRupiah(cartTotal(cart))}</span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">Belum termasuk ongkos kirim.</p>
                    <Button asChild size="lg" className="mt-4 w-full rounded-full">
                      <a href={whatsappOrderUrl(cart)} target="_blank" rel="noreferrer">
                        Pesan lewat WhatsApp
                      </a>
                    </Button>
                  </div>
                </>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <main id="atas">
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-12 md:grid-cols-2 md:py-20">
          <div>
            <p className="inline-block rounded-full bg-accent px-4 py-1.5 text-xs font-semibold tracking-wide text-accent-foreground uppercase">
              Dirangkai dengan tangan
            </p>
            <h1 className="mt-5 text-5xl leading-[1.05] font-semibold text-balance md:text-6xl">
              Gelang ronce yang <span className="text-primary italic">kamu banget</span>.
            </h1>
            <p className="mt-5 max-w-md text-lg text-muted-foreground">
              Pilih sendiri bahan, warna manik, tulisan nama dan charm-nya. Kami rangkai satu per
              satu, khusus untukmu.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full px-7">
                <a href="#rancang">Rancang gelangmu</a>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full px-7">
                <a href="#koleksi">Lihat koleksi</a>
              </Button>
            </div>
            <p className="mt-6 text-sm text-muted-foreground">
              Mulai dari <span className="font-semibold text-foreground">{formatRupiah(15000)}</span>
            </p>
          </div>
          <div className="relative">
            <div className="absolute -inset-3 -z-10 rotate-2 rounded-[2.5rem] bg-secondary" />
            <img
              src={heroImg}
              alt="Meja kerja dengan gelang ronce warna-warni dan mangkuk berisi manik"
              width={1536}
              height={1024}
              fetchPriority="high"
              className="aspect-[3/2] w-full rounded-[2rem] object-cover shadow-soft"
            />
          </div>
        </section>

        <section id="rancang" className="scroll-mt-20 bg-muted/60 py-16">
          <div className="mx-auto max-w-6xl px-5">
            <h2 className="text-4xl font-semibold">Rancang gelangmu</h2>
            <p className="mt-2 text-muted-foreground">
              Setiap pilihan langsung terlihat di pratinjau.
            </p>

            <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
              <div className="lg:sticky lg:top-24 lg:self-start">
                <div className="rounded-[2rem] border border-border bg-card p-6 shadow-soft">
                  <div className="mx-auto max-w-xs">
                    <BraceletPreview design={design} />
                  </div>
                  <p className="mt-2 text-center text-sm text-muted-foreground">
                    {describeDesign(design)}
                  </p>
                  <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-t border-border pt-5">
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">Harga</p>
                      <p className="font-display text-3xl font-semibold" data-testid="builder-price">
                        {formatRupiah(price)}
                      </p>
                    </div>
                    <Button
                      size="lg"
                      className="shrink-0 rounded-full"
                      onClick={() => addToCart("Gelang custom", describeDesign(design), price)}
                    >
                      <Plus />
                      Tambah ke keranjang
                    </Button>
                  </div>
                </div>
              </div>

              <div className="space-y-8">
                <fieldset>
                  <legend className="text-lg font-semibold">1. Bahan manik</legend>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {MATERIALS.map((m) => (
                      <Chip
                        key={m.id}
                        selected={design.material === m.id}
                        onClick={() => setDesign((d) => ({ ...d, material: m.id }))}
                      >
                        <span className="flex items-baseline justify-between gap-3">
                          <span className="font-semibold">{m.label}</span>
                          <span className="shrink-0 text-muted-foreground">
                            {formatRupiah(m.price)}
                          </span>
                        </span>
                        <span className="mt-0.5 block text-xs text-muted-foreground">{m.note}</span>
                      </Chip>
                    ))}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="text-lg font-semibold">
                    2. Warna{" "}
                    <span className="text-sm font-normal text-muted-foreground">
                      (pilih 1–{MAX_COLORS}, berulang sesuai urutan)
                    </span>
                  </legend>
                  <div className="mt-3 flex flex-wrap gap-3">
                    {BEAD_COLORS.map((c) => {
                      const selected = design.colors.includes(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          aria-pressed={selected}
                          aria-label={c.label}
                          title={c.label}
                          onClick={() => toggleColor(c.id)}
                          className={cn(
                            "grid size-11 place-items-center rounded-full border-2 transition-transform focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40",
                            selected
                              ? "scale-110 border-foreground"
                              : "border-border hover:scale-105",
                          )}
                          style={{ backgroundColor: c.hex }}
                        >
                          {selected && (
                            <Check
                              className="size-4"
                              style={{
                                color: c.id === "hitam" || c.id === "cokelat" ? "#fff" : "#2E2630",
                              }}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <div>
                  <Label htmlFor="nama" className="text-lg font-semibold">
                    3. Tulisan nama{" "}
                    <span className="text-sm font-normal text-muted-foreground">(opsional)</span>
                  </Label>
                  <Input
                    id="nama"
                    value={design.name}
                    maxLength={MAX_NAME_LENGTH}
                    placeholder="Contoh: SARI"
                    onChange={(e) => setDesign((d) => ({ ...d, name: cleanName(e.target.value) }))}
                    className="mt-3 h-12 max-w-xs rounded-2xl bg-card text-base tracking-widest uppercase"
                  />
                  <p className="mt-2 text-xs text-muted-foreground">
                    Huruf atau angka, maksimal {MAX_NAME_LENGTH}. {formatRupiah(LETTER_PRICE)} per
                    manik huruf.
                  </p>
                </div>

                <fieldset>
                  <legend className="text-lg font-semibold">4. Charm</legend>
                  <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {CHARMS.map((c) => (
                      <Chip
                        key={c.id}
                        selected={design.charm === c.id}
                        onClick={() => setDesign((d) => ({ ...d, charm: c.id }))}
                      >
                        <span className="block font-semibold">{c.label}</span>
                        <span className="block text-xs text-muted-foreground">
                          {c.price === 0 ? "Gratis" : `+${formatRupiah(c.price)}`}
                        </span>
                      </Chip>
                    ))}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="text-lg font-semibold">5. Ukuran pergelangan</legend>
                  <div className="mt-3 grid grid-cols-3 gap-3">
                    {SIZES.map((s) => (
                      <Chip
                        key={s.id}
                        selected={design.size === s.id}
                        onClick={() => setDesign((d) => ({ ...d, size: s.id }))}
                      >
                        <span className="block font-semibold">{s.label}</span>
                        <span className="block text-xs text-muted-foreground">{s.note}</span>
                      </Chip>
                    ))}
                  </div>
                </fieldset>
              </div>
            </div>
          </div>
        </section>

        <section id="koleksi" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16">
          <h2 className="text-4xl font-semibold">Koleksi siap pakai</h2>
          <p className="mt-2 text-muted-foreground">
            Tidak sempat merancang? Pilih rangkaian favorit kami.
          </p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {COLLECTION.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-[1.75rem] border border-border bg-card"
              >
                <img
                  src={item.image}
                  alt={`Gelang ${item.name}`}
                  width={1024}
                  height={1024}
                  loading="lazy"
                  className="aspect-square w-full object-cover"
                />
                <div className="p-5">
                  <h3 className="text-2xl font-semibold">{item.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{item.detail}</p>
                  <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                    <p className="text-lg font-semibold">{formatRupiah(item.price)}</p>
                    <Button
                      variant="secondary"
                      className="shrink-0 rounded-full"
                      onClick={() => addToCart(item.name, item.detail, item.price)}
                    >
                      <Plus />
                      Tambah
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="cara-pesan" className="scroll-mt-20 bg-secondary/60 py-16">
          <div className="mx-auto max-w-6xl px-5">
            <h2 className="text-4xl font-semibold">Cara pesan</h2>
            <ol className="mt-8 grid gap-6 md:grid-cols-3">
              {STEPS.map((step, i) => (
                <li key={step.title} className="rounded-[1.75rem] bg-card p-6">
                  <span className="grid size-10 place-items-center rounded-full bg-primary font-display text-lg font-semibold text-primary-foreground">
                    {i + 1}
                  </span>
                  <h3 className="mt-4 text-2xl font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-6xl px-5 py-10 text-sm text-muted-foreground">
        <p className="font-display text-xl font-semibold text-foreground">Ronce Manis</p>
        <p className="mt-1">Gelang ronce custom, dirangkai dengan tangan.</p>
      </footer>
    </div>
  );
}
