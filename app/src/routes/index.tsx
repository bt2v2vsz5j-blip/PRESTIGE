import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Menu,
  MessageCircle,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Truck,
  X,
} from "lucide-react";

import catalogData from "@/data/products.json";
import { STORE_API_URL, STORE_PUBLIC_KEY } from "@/data/store-config";

export const Route = createFileRoute("/")({ component: Index });

type Language = "fr" | "ar";
type Collection = "n" | "d" | "g" | "x";
type Volume = number | "full";
type Product = {
  id: string;
  name: string;
  brand: string;
  collection: Collection;
  price10: number | null;
  full_ml: number | null;
  full_price: number | null;
  min_ml: number | null;
  max_ml: number | null;
  inspired_by: string | null;
  image: string | null;
};
type CartLine = { id: string; ml: Volume; qty: number };
type CartProduct = { line: CartLine; product: Product; unitPrice: number };

const PRODUCTS = catalogData as Product[];
const WHATSAPP = "22242754546";
const COLLECTIONS: { id: "all" | Collection; fr: string; ar: string }[] = [
  { id: "all", fr: "Tout voir", ar: "عرض الكل" },
  { id: "n", fr: "Niche", ar: "نيش" },
  { id: "d", fr: "Designer", ar: "مصمم" },
  { id: "g", fr: "Golden Collection", ar: "المجموعة الذهبية" },
  { id: "x", fr: "Dupe", ar: "بدائل العطور" },
];

const normalize = (value: string) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function collectionName(collection: Collection, language: Language) {
  const item = COLLECTIONS.find((entry) => entry.id === collection);
  return item ? item[language] : "";
}

function getVolumeOptions(product: Product): Volume[] {
  const options: Volume[] = product.price10
    ? [...new Set([product.min_ml ?? 10, 10, 20, 30, 50])]
        .filter((ml) => ml >= (product.min_ml ?? 10) && ml <= (product.max_ml ?? 50))
        .sort((a, b) => a - b)
    : [];
  if (product.full_price) options.push("full");
  return options;
}

function getPrice(product: Product, volume: Volume) {
  if (volume === "full") return product.full_price ?? 0;
  const decant = Math.round(((product.price10 ?? 0) * volume) / 10);
  return product.full_price ? Math.min(decant, product.full_price) : decant;
}

function getStartingPrice(product: Product) {
  const prices: number[] = [];
  if (product.price10) prices.push(getPrice(product, product.min_ml ?? 10));
  if (product.full_price) prices.push(product.full_price);
  return prices.length ? Math.min(...prices) : 0;
}

function money(value: number, language: Language) {
  const formatted = new Intl.NumberFormat(language === "ar" ? "ar-MR" : "fr-FR", {
    maximumFractionDigits: 0,
  }).format(value);
  return `${formatted} ${language === "ar" ? "أوقية جديدة" : "MRU"}`;
}

function volumeLabel(volume: Volume, product: Product, language: Language) {
  if (volume === "full") {
    return language === "ar"
      ? `القارورة الكاملة ${product.full_ml ?? ""} مل`
      : `Flacon complet ${product.full_ml ?? ""} ml`;
  }
  return language === "ar" ? `${volume} مل` : `${volume} ml`;
}

function Index() {
  const [language, setLanguage] = useState<Language>("fr");
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartReady, setCartReady] = useState(false);
  const [query, setQuery] = useState("");
  const [collection, setCollection] = useState<"all" | Collection>("all");
  const [brand, setBrand] = useState("all");
  const [sort, setSort] = useState("featured");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedVolume, setSelectedVolume] = useState<Volume>(10);
  const [selectedQty, setSelectedQty] = useState(1);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [customer, setCustomer] = useState({ name: "", phone: "", address: "", note: "" });
  const [checkoutError, setCheckoutError] = useState("");
  const [viewerRotation, setViewerRotation] = useState({ x: 0, y: -8 });
  const [viewerDrag, setViewerDrag] = useState<{ x: number; y: number; rx: number; ry: number } | null>(null);

  useEffect(() => {
    try {
      const savedLanguage = window.localStorage.getItem("prestige-lang");
      if (savedLanguage === "fr" || savedLanguage === "ar") setLanguage(savedLanguage);
      const savedCart = JSON.parse(window.localStorage.getItem("prestige-cart") || "[]");
      if (Array.isArray(savedCart)) {
        setCart(
          savedCart.filter(
            (line: CartLine) =>
              PRODUCTS.some((product) => product.id === line.id) &&
              Number.isInteger(line.qty) &&
              line.qty > 0 &&
              (line.ml === "full" || Number.isInteger(line.ml)),
          ),
        );
      }
    } catch {
      setCart([]);
    }
    setCartReady(true);
  }, []);

  useEffect(() => {
    if (!cartReady) return;
    try {
      window.localStorage.setItem("prestige-cart", JSON.stringify(cart));
    } catch {
      // The cart still works for the current visit when storage is unavailable.
    }
  }, [cart, cartReady]);

  useEffect(() => {
    const controller = new AbortController();
    const fallbackById = new Map(PRODUCTS.map((product) => [product.id, product]));
    fetch(
      `${STORE_API_URL.replace(/\/+$/, "")}/rest/v1/perfumes?select=id,name,brand,collection,price10,full_ml,full_price,min_ml,max_ml,inspired_by,image_url&active=eq.true&order=pos.asc,created_at.asc&limit=1000`,
      {
        headers: { apikey: STORE_PUBLIC_KEY, Authorization: `Bearer ${STORE_PUBLIC_KEY}` },
        signal: controller.signal,
      },
    )
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error("Catalogue unavailable"))))
      .then((rows: Array<Record<string, unknown>>) => {
        if (!Array.isArray(rows) || rows.length === 0) return;
        const next = rows.map((row) => {
          const fallback = fallbackById.get(String(row.id));
          return {
            id: String(row.id),
            name: String(row.name ?? ""),
            brand: String(row.brand ?? ""),
            collection: String(row.collection ?? "n") as Collection,
            price10: typeof row.price10 === "number" ? row.price10 : null,
            full_ml: typeof row.full_ml === "number" ? row.full_ml : null,
            full_price: typeof row.full_price === "number" ? row.full_price : null,
            min_ml: typeof row.min_ml === "number" ? row.min_ml : null,
            max_ml: typeof row.max_ml === "number" ? row.max_ml : null,
            inspired_by: typeof row.inspired_by === "string" ? row.inspired_by : null,
            image: typeof row.image_url === "string" && row.image_url.startsWith("https://") ? row.image_url : fallback?.image ?? null,
          } satisfies Product;
        });
        setProducts(next);
      })
      .catch(() => {
        // The embedded catalogue remains available if the original data service is offline.
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.documentElement.dataset.theme = "light";
    try {
      window.localStorage.setItem("prestige-lang", language);
    } catch {
      // Language remains available for the current visit.
    }
  }, [language]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedProduct(null);
        setCartOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const t = (fr: string, ar: string) => (language === "ar" ? ar : fr);
  const brands = useMemo(
    () => [...new Set(products.filter((product) => product.collection !== "g").map((product) => product.brand))].sort((a, b) => a.localeCompare(b)),
    [products],
  );

  const filteredProducts = useMemo(() => {
    const needle = normalize(query.trim());
    const result = products.filter((product) => {
      const matchesText =
        !needle ||
        normalize(`${product.name} ${product.brand} ${product.inspired_by ?? ""}`).includes(needle);
      const matchesCollection = collection === "all" || product.collection === collection;
      const matchesBrand = brand === "all" || product.brand === brand;
      return matchesText && matchesCollection && matchesBrand;
    });
    if (sort === "low") result.sort((a, b) => getStartingPrice(a) - getStartingPrice(b));
    if (sort === "high") result.sort((a, b) => getStartingPrice(b) - getStartingPrice(a));
    if (sort === "name") result.sort((a, b) => a.name.localeCompare(b.name));
    return result;
  }, [products, query, collection, brand, sort]);

  const cartProducts = useMemo<CartProduct[]>(
    () =>
      cart
        .map((line) => {
          const product = products.find((item) => item.id === line.id);
          return product ? { line, product, unitPrice: getPrice(product, line.ml) } : null;
        })
        .filter((item): item is CartProduct => item !== null),
    [cart, products],
  );
  const cartTotal = cartProducts.reduce((sum, item) => sum + item.unitPrice * item.line.qty, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const sampleProduct =
    products.find((product) => normalize(product.name).includes("creed wild vetiver") && product.price10) ??
    products.find((product) => product.price10 && product.image) ??
    products.find((product) => product.price10) ??
    products[0];

  const openProduct = (product: Product) => {
    const options = getVolumeOptions(product);
    setSelectedProduct(product);
    setSelectedVolume(options[0] ?? "full");
    setSelectedQty(1);
  };

  const addSelectedToCart = () => {
    if (!selectedProduct) return;
    setCart((current) => {
      const match = current.find(
        (line) => line.id === selectedProduct.id && line.ml === selectedVolume,
      );
      if (match) {
        return current.map((line) =>
          line === match ? { ...line, qty: Math.min(20, line.qty + selectedQty) } : line,
        );
      }
      return [...current, { id: selectedProduct.id, ml: selectedVolume, qty: selectedQty }].slice(0, 30);
    });
    setSelectedProduct(null);
  };

  const changeCartQty = (line: CartLine, delta: number) => {
    setCart((current) =>
      current
        .map((item) =>
          item.id === line.id && item.ml === line.ml
            ? { ...item, qty: Math.min(20, item.qty + delta) }
            : item,
        )
        .filter((item) => item.qty > 0),
    );
  };

  const removeCartLine = (line: CartLine) => {
    setCart((current) => current.filter((item) => !(item.id === line.id && item.ml === line.ml)));
  };

  const submitWhatsAppOrder = () => {
    if (!cartProducts.length) return;
    if (customer.name.trim().length < 2) {
      setCheckoutError(t("Veuillez saisir votre nom.", "يرجى إدخال الاسم."));
      return;
    }
    if (customer.phone.replace(/\D/g, "").length < 6) {
      setCheckoutError(t("Veuillez vérifier votre numéro de téléphone.", "يرجى التحقق من رقم الهاتف."));
      return;
    }
    setCheckoutError("");
    const lines = cartProducts.flatMap((item, index) => [
      `${index + 1}. ${item.product.name} (${item.product.brand})`,
      `   ${volumeLabel(item.line.ml, item.product, language)} · ${money(item.unitPrice, language)} · x${item.line.qty}`,
      `   ${t("Sous-total", "المجموع الفرعي")}: ${money(item.unitPrice * item.line.qty, language)}`,
      "",
    ]);
    const message = [
      "Salam PRESTIGE",
      t("Nouvelle commande", "طلب جديد"),
      "",
      `${t("Nom", "الاسم")}: ${customer.name.trim()}`,
      `${t("Téléphone", "الهاتف")}: ${customer.phone.trim()}`,
      ...(customer.address.trim() ? [`${t("Adresse", "العنوان")}: ${customer.address.trim()}`] : []),
      "",
      ...lines,
      `${t("TOTAL", "الإجمالي")}: ${money(cartTotal, language)}`,
      t("Hors livraison. Merci de confirmer la disponibilité et le délai.", "لا يشمل التوصيل. يرجى تأكيد التوفر وموعد التسليم."),
      ...(customer.note.trim() ? ["", `${t("Note", "ملاحظة")}: ${customer.note.trim()}`] : []),
    ].join("\n");
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  };

  const selectCollection = (next: "all" | Collection) => {
    setCollection(next);
    setBrand("all");
    document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth" });
  };

  const collectionCards = [
    {
      id: "n" as Collection,
      title: t("Niche", "عطور نيش"),
      sub: t("Des créations singulières", "تركيبات عطرية متفردة"),
      image: products.find((product) => product.collection === "n" && product.image)?.image,
      className: "collection-tile--large",
    },
    {
      id: "d" as Collection,
      title: t("Designer", "عطور المصممين"),
      sub: t("Les signatures iconiques", "توقيعات عطرية شهيرة"),
      image: products.find((product) => product.collection === "d" && product.image)?.image,
      className: "",
    },
    {
      id: "g" as Collection,
      title: t("Golden Collection", "المجموعة الذهبية"),
      sub: t("Une sélection à part", "اختيارات مميزة"),
      image: products.find((product) => product.collection === "g" && product.image)?.image,
      className: "",
    },
  ];

  return (
    <div className={`site ${language === "ar" ? "site-rtl" : ""}`} dir={language === "ar" ? "rtl" : "ltr"}>
      <header className="site-header">
        <a className="brand-lockup" href="#top" aria-label="PRESTIGE, accueil">
          <img src="/assets/brand/prestige-mark.png" alt="" />
          <span>PRESTIGE</span>
        </a>
        <nav className={`main-nav ${mobileNavOpen ? "is-open" : ""}`} aria-label={t("Navigation principale", "التنقل الرئيسي")}>
          <a href="#collections" onClick={() => setMobileNavOpen(false)}>{t("Collections", "المجموعات")}</a>
          <a href="#catalogue" onClick={() => setMobileNavOpen(false)}>{t("Parfums", "العطور")}</a>
          <a href="#essayer" onClick={() => setMobileNavOpen(false)}>{t("Essayer", "جرّب العطر")}</a>
          <a href="#contact" onClick={() => setMobileNavOpen(false)}>{t("Contact", "تواصل معنا")}</a>
        </nav>
        <div className="header-tools">
          <button className="language-switch" type="button" onClick={() => setLanguage(language === "fr" ? "ar" : "fr")}>
            {language === "fr" ? "العربية" : "Français"}
          </button>
          <button className="cart-trigger" type="button" onClick={() => setCartOpen(true)} aria-label={t("Ouvrir le panier", "فتح السلة")}>
            <ShoppingBag size={18} strokeWidth={1.6} />
            <span>{t("Ma commande", "سلتي")}</span>
            <b>{cartCount}</b>
          </button>
          <button className="menu-trigger" type="button" onClick={() => setMobileNavOpen(!mobileNavOpen)} aria-label={t("Ouvrir le menu", "فتح القائمة")}>
            {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      <main id="top">
        <section className="prestige-hero" aria-label={t("Présentation de PRESTIGE", "تقديم بريستيج")}>
          <div className="hero-copy"><p className="eyebrow">{t("L'ART DU PARFUM · MAURITANIE", "فن العطور · موريتانيا")}</p><h1>{t("Une signature.
Une présence.", "بصمة عطرية.
حضور لا يُنسى.")}</h1><p>{t("Explorez une collection de parfums de niche, de maisons iconiques et de créations choisies. Découvrez chaque fragrance, choisissez votre format et commandez en toute simplicité.", "اكتشف مجموعة من عطور النيش والدور العالمية والإصدارات المختارة. تعرّف على كل عطر، واختر حجمه، واطلبه بسهولة.")}</p><div className="hero-actions"><a className="hero-primary" href="#catalogue">{t("Explorer la collection", "استكشف المجموعة")} <ArrowUpRight size={18}/></a><span>{t("141 références · Prix en MRU", "141 عطراً · الأسعار بالأوقية الجديدة")}</span></div></div>
          <div className="hero-object-scene"><div className="hero-orbit hero-orbit-one"/><div className="hero-orbit hero-orbit-two"/><div className="hero-object-image">{products.find((p) => p.collection === "n" && p.image)?.image ? <img src={products.find((p) => p.collection === "n" && p.image)?.image ?? ""} alt=""/> : null}</div><span className="hero-object-caption">{t("L'EXTRAORDINAIRE AU QUOTIDIEN", "تميّز يرافق يومك")}</span><span className="hero-object-index">01 / 03</span></div><a className="hero-scroll-link" href="#collections">{t("DÉCOUVRIR LES UNIVERS", "اكتشف المجموعات")} <span>↓</span></a>
        </section>

        <section className="intro-section section-wrap">
          <div className="intro-mark">P.</div>
          <div className="intro-copy">
            <h2>{t("L'exception se découvre à votre rythme.", "اكتشف العطر الاستثنائي على مهل.")}</h2>
            <p>{t("Un catalogue choisi, des formats souples et des prix affichés avant de commander. Votre prochain parfum commence par un essai.", "مجموعة مختارة، وأحجام مرنة، وأسعار واضحة قبل الطلب. عطرك القادم يبدأ بتجربة صغيرة.")}</p>
          </div>
          <a className="intro-link" href="#catalogue"><span>{t("Découvrir les parfums", "اكتشف العطور")}</span><ArrowUpRight size={19} /></a>
        </section>

        <section className="collections-section section-wrap" id="collections">
          <div className="section-heading section-heading--wide">
            <div>
              <h2>{t("Choisissez votre univers.", "اختر عالمك العطري.")}</h2>
            </div>
            <p className="section-aside">{t("Des maisons de niche aux grandes signatures, chaque collection a son caractère.", "من دور العطور المتخصصة إلى التوقيعات العالمية، لكل مجموعة طابعها الخاص.")}</p>
          </div>
          <div className="collections-grid">
            {collectionCards.map((item, index) => (
              <button className={`collection-tile ${item.className}`} key={item.id} type="button" onClick={() => selectCollection(item.id)}>
                <div className="collection-art">
                  {item.image ? <img src={item.image} alt="" loading="lazy" /> : <span>PRESTIGE</span>}
                </div>
                <div className="collection-copy">
                  <span className="collection-index">0{index + 1}</span>
                  <div><h3>{item.title}</h3><p>{item.sub}</p></div>
                  <ArrowUpRight size={22} />
                </div>
              </button>
            ))}
            <button className="collection-tile collection-tile--soon" type="button" onClick={() => window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t("Bonjour PRESTIGE, je souhaite être informé de la collection Dupe.", "مرحباً بريستيج، أود معرفة موعد توفر مجموعة البدائل."))}`, "_blank", "noopener,noreferrer")}>
              <div className="soon-monogram">D.</div>
              <div className="collection-copy">
                <span className="collection-index">04</span>
                <div><h3>{t("Dupe", "بدائل العطور")}</h3><p>{t("Bientôt disponible", "قريباً")}</p></div>
                <ArrowUpRight size={22} />
              </div>
            </button>
          </div>
        </section>

        <section className="catalogue-section section-wrap" id="catalogue">
          <div className="catalogue-heading">
            <div>
              <p className="eyebrow">{t("La bibliothèque olfactive", "مكتبة العطور")}</p>
              <h2>{t("Trouvez votre signature.", "اعثر على عطرك المميز.")}</h2>
              <p className="catalogue-count">{t(`${products.length} parfums dans le catalogue`, `${products.length} عطراً في الكتالوج`)}</p>
            </div>
            <div className="catalogue-tools">
              <label className="search-box">
                <Search size={18} strokeWidth={1.6} />
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("Rechercher un parfum ou une maison", "ابحث عن عطر أو دار عطور")} />
              </label>
              <label className="select-box">
                <SlidersHorizontal size={16} />
                <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label={t("Trier les parfums", "ترتيب العطور")}>
                  <option value="featured">{t("Sélection", "الاختيار")}</option>
                  <option value="low">{t("Prix croissant", "السعر من الأقل")}</option>
                  <option value="high">{t("Prix décroissant", "السعر من الأعلى")}</option>
                  <option value="name">{t("Nom A à Z", "الاسم أ إلى ي")}</option>
                </select>
                <ChevronDown size={15} />
              </label>
            </div>
          </div>

          <div className="catalogue-filters">
            <div className="collection-filters" role="group" aria-label={t("Filtrer par collection", "تصفية حسب المجموعة")}>
              {COLLECTIONS.map((item) => (
                <button key={item.id} type="button" className={collection === item.id ? "filter-chip is-active" : "filter-chip"} onClick={() => { setCollection(item.id); setBrand("all"); }}>
                  {item[language]}
                </button>
              ))}
            </div>
            <label className="brand-filter">
              <span>{t("Maison", "الدار")}</span>
              <select value={brand} onChange={(event) => setBrand(event.target.value)}>
                <option value="all">{t("Toutes les maisons", "كل الدور")}</option>
                {brands.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
              <ChevronDown size={14} />
            </label>
          </div>

          {filteredProducts.length ? (
            <div className="catalogue-groups">
              {(collection === "all" ? (["n", "d", "g"] as Collection[]) : [collection]).map((group, groupIndex) => {
                const groupProducts = filteredProducts.filter((product) => product.collection === group);
                if (!groupProducts.length) return null;
                return (
                  <section className="catalogue-group" key={group} aria-label={collectionName(group, language)}>
                    <div className="catalogue-group-heading">
                      <span className="catalogue-group-number">0{groupIndex + 1}</span>
                      <div><p className="eyebrow">{t("Collection PRESTIGE", "مجموعة بريستيج")}</p><h3>{collectionName(group, language)}</h3></div>
                      <span className="catalogue-group-count">{groupProducts.length} {t("références", "عطراً")}</span>
                    </div>
                    <div className="product-grid">
                      {groupProducts.map((product) => (
                        <button className="product-card" key={product.id} type="button" onClick={() => openProduct(product)}
                          onPointerMove={(event) => { const r = event.currentTarget.getBoundingClientRect(); const x = (event.clientX-r.left)/r.width-.5; const y = (event.clientY-r.top)/r.height-.5; event.currentTarget.style.setProperty("--tilt-x", `${-y*7}deg`); event.currentTarget.style.setProperty("--tilt-y", `${x*9}deg`); }}
                          onPointerLeave={(event) => { event.currentTarget.style.setProperty("--tilt-x", "0deg"); event.currentTarget.style.setProperty("--tilt-y", "0deg"); }}>
                          <div className="product-photo">
                            <span className="product-orbit product-orbit--one" /><span className="product-orbit product-orbit--two" />
                            <div className="product-object">
                              {product.image ? <img src={product.image} alt={product.name} loading="lazy" decoding="async" /> : <span className="photo-fallback">{product.brand.slice(0, 1)}</span>}
                            </div>
                            <span className="product-open"><ArrowUpRight size={18} /></span>
                            <span className="product-quick-label">{t("Voir le parfum", "استعرض العطر")}</span>
                          </div>
                          <div className="product-meta"><span>{collectionName(product.collection, language)}</span><span>{product.brand}</span></div>
                          <h3>{product.name}</h3>
                          {product.inspired_by ? <p className="product-inspired">{t("Inspiré de", "مستوحى من")} {product.inspired_by}</p> : <p className="product-inspired">{t("Disponible en plusieurs formats", "متوفر بأحجام مختلفة")}</p>}
                          <p className="product-price"><span>{t("Dès", "ابتداءً من")}</span> <b>{money(getStartingPrice(product), language)}</b></p>
                        </button>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="empty-catalogue">
              <Sparkles size={26} strokeWidth={1.3} />
              <h3>{collection === "x" ? t("La collection Dupe arrive bientôt.", "مجموعة البدائل ستتوفر قريباً.") : t("Aucun parfum ne correspond à votre recherche.", "لا يوجد عطر يطابق بحثك.")}</h3>
              <p>{t("Essayez un autre nom ou contactez-nous pour une recommandation.", "جرّب اسماً آخر أو تواصل معنا للحصول على اقتراح.")}</p>
              <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">{t("Nous écrire", "راسلنا")} <ArrowUpRight size={16} /></a>
            </div>
          )}
        </section>

        {sampleProduct ? (
          <section className="sampling-section section-wrap" id="essayer">
            <div className="sampling-image">
              {sampleProduct.image ? <img src={sampleProduct.image} alt={sampleProduct.name} loading="lazy" /> : <span>PRESTIGE</span>}
              <span className="sampling-stamp">{t("L'art de l'essai", "فن التجربة")}</span>
            </div>
            <div className="sampling-copy">
              <h2>{t("Le bon parfum. La bonne quantité.", "العطر المناسب. بالكمية المناسبة.")}</h2>
              <p>{t("Commencez par un format découverte, prenez le temps de le porter, puis choisissez votre flacon. Le prix évolue avec le volume choisi.", "ابدأ بحجم تجريبي، وخذ وقتك في استخدامه، ثم اختر قارورتك. يتغير السعر بحسب الحجم الذي تختاره.")}</p>
              <div className="sampling-price-list">
                {getVolumeOptions(sampleProduct).map((volume) => (
                  <div className="sampling-price-row" key={String(volume)}>
                    <span>{volumeLabel(volume, sampleProduct, language)}</span>
                    <b>{money(getPrice(sampleProduct, volume), language)}</b>
                  </div>
                ))}
              </div>
              <button className="sampling-cta" type="button" onClick={() => openProduct(sampleProduct)}>
                {t("Choisir ce parfum", "اختر هذا العطر")} <ArrowUpRight size={18} />
              </button>
            </div>
          </section>
        ) : null}

        <section className="service-section section-wrap" id="service">
          <div className="section-heading">
            <h2>{t("Votre parfum, en trois gestes.", "عطرك، في ثلاث خطوات.")}</h2>
          </div>
          <div className="service-steps">
            <article><span>01</span><h3>{t("Choisissez", "اختر")}</h3><p>{t("Parcourez les maisons et trouvez la fragrance qui vous attire.", "تصفح الدور واختر الرائحة التي تعجبك.")}</p></article>
            <article><span>02</span><h3>{t("Définissez le volume", "حدد الحجم")}</h3><p>{t("Sélectionnez 10, 20, 30, 50 ml ou le flacon complet selon disponibilité.", "اختر 10 أو 20 أو 30 أو 50 مل، أو القارورة الكاملة حسب التوفر.")}</p></article>
            <article><span>03</span><h3>{t("Confirmez", "أكد الطلب")}</h3><p>{t("Envoyez votre panier sur WhatsApp. PRESTIGE confirme la disponibilité et la livraison.", "أرسل سلتك عبر واتساب. تؤكد بريستيج التوفر والتوصيل.")}</p></article>
          </div>
          <div className="delivery-note"><Truck size={21} strokeWidth={1.5} /><p>{t("Livraison et disponibilité confirmées directement avec PRESTIGE avant validation finale.", "يتم تأكيد التوصيل والتوفر مباشرة مع بريستيج قبل اعتماد الطلب النهائي.")}</p></div>
        </section>

        <section className="contact-section section-wrap" id="contact">
          <div className="contact-wordmark">PRESTIGE</div>
          <div className="contact-content">
            <div><p className="eyebrow">{t("Une question, un conseil ?", "لديك سؤال أو تحتاج إلى نصيحة؟")}</p><h2>{t("Parlons de votre prochain parfum.", "لنتحدث عن عطرك القادم.")}</h2></div>
            <div className="contact-actions">
              <a className="whatsapp-link" href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer"><MessageCircle size={19} /> WhatsApp +222 42 75 45 46 <ArrowUpRight size={18} /></a>
              <a className="tiktok-link" href="https://www.tiktok.com/@pr.parfum" target="_blank" rel="noreferrer">TikTok @pr.parfum <ArrowUpRight size={16} /></a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="footer-brand" href="#top">PRESTIGE</a>
        <p>{t("La maison des bonnes odeurs", "دار الروائح الجميلة")}</p>
        <span>{t("Prix en MRU · Livraison à confirmer avec PRESTIGE", "الأسعار بالأوقية الجديدة · يتم تأكيد التوصيل مع بريستيج")}</span>
        <a href="#top" className="back-top">{t("Retour en haut", "العودة إلى الأعلى")} ↑</a>
      </footer>

      {selectedProduct ? (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedProduct(null); }}>
          <section className="product-modal" role="dialog" aria-modal="true" aria-labelledby="product-modal-title">
            <button className="modal-close" type="button" onClick={() => setSelectedProduct(null)} aria-label={t("Fermer", "إغلاق")}><X size={20} /></button>
            <div className="modal-photo modal-photo-3d" onPointerDown={(event) => { setViewerDrag({ x: event.clientX, y: event.clientY, rx: viewerRotation.x, ry: viewerRotation.y }); event.currentTarget.setPointerCapture(event.pointerId); }} onPointerMove={(event) => { if (viewerDrag) setViewerRotation({ x: Math.max(-18, Math.min(18, viewerDrag.rx + (event.clientY - viewerDrag.y) * -.35)), y: viewerDrag.ry + (event.clientX - viewerDrag.x) * .55 }); }} onPointerUp={() => setViewerDrag(null)} onPointerCancel={() => setViewerDrag(null)}><div className="viewer-light"/><div className="viewer-plinth"/><div className="viewer-object" style={{ transform: `rotateX(${viewerRotation.x}deg) rotateY(${viewerRotation.y}deg)` }}>{selectedProduct.image ? <><span className="viewer-side viewer-side-left"/><span className="viewer-side viewer-side-right"/><img src={selectedProduct.image} alt={selectedProduct.name} draggable={false}/><span className="viewer-glass-highlight"/></> : <span className="viewer-monogram">{selectedProduct.brand.slice(0, 1)}</span>}</div><span className="viewer-hint">{t("FAITES GLISSER POUR EXPLORER EN 3D", "اسحب بإصبعك لاستعراض العطر ثلاثي الأبعاد")}</span></div>
            <div className="modal-info">
              <p className="eyebrow">{collectionName(selectedProduct.collection, language)} · {selectedProduct.brand}</p>
              <h2 id="product-modal-title">{selectedProduct.name}</h2>
              {selectedProduct.inspired_by ? <p className="modal-inspired">{t("Inspiré de", "مستوحى من")} {selectedProduct.inspired_by}</p> : null}
              <div className="modal-rule" />
              <h3>{t("Choisissez votre quantité", "اختر الكمية")}</h3>
              <div className="volume-options">
                {getVolumeOptions(selectedProduct).map((volume) => (
                  <button key={String(volume)} type="button" className={selectedVolume === volume ? "volume-option is-selected" : "volume-option"} onClick={() => setSelectedVolume(volume)}>
                    <span>{volumeLabel(volume, selectedProduct, language)}</span>
                    <b>{money(getPrice(selectedProduct, volume), language)}</b>
                  </button>
                ))}
              </div>
              {selectedProduct.price10 && selectedVolume !== "full" ? (
                <div className="volume-slider">
                  <div className="volume-slider-heading"><span>{t("Ajuster le volume", "تعديل الحجم")}</span><b>{t(`${selectedVolume} ml`, `${selectedVolume} مل`)}</b></div>
                  <input
                    aria-label={t("Volume en millilitres", "الحجم بالملليلتر")}
                    type="range"
                    min={selectedProduct.min_ml ?? 10}
                    max={selectedProduct.max_ml ?? 50}
                    step={5}
                    value={typeof selectedVolume === "number" ? selectedVolume : (selectedProduct.min_ml ?? 10)}
                    onChange={(event) => setSelectedVolume(Number(event.target.value))}
                  />
                  <div className="volume-slider-ends"><span>{selectedProduct.min_ml ?? 10} ml</span><span>{selectedProduct.max_ml ?? 50} ml</span></div>
                </div>
              ) : null}
              <div className="modal-quantity-row">
                <span>{t("Quantité", "العدد")}</span>
                <div className="quantity-control">
                  <button type="button" onClick={() => setSelectedQty(Math.max(1, selectedQty - 1))} aria-label={t("Diminuer", "تقليل")}><Minus size={15} /></button>
                  <b>{selectedQty}</b>
                  <button type="button" onClick={() => setSelectedQty(Math.min(20, selectedQty + 1))} aria-label={t("Augmenter", "زيادة")}><Plus size={15} /></button>
                </div>
              </div>
              <div className="modal-total"><span>{t("Total", "الإجمالي")}</span><strong>{money(getPrice(selectedProduct, selectedVolume) * selectedQty, language)}</strong></div>
              <button className="add-to-cart" type="button" onClick={addSelectedToCart}>{t("Ajouter au panier", "أضف إلى السلة")} <ShoppingBag size={18} /></button>
              <p className="modal-footnote">{t("Le prix affiché correspond au volume choisi. Livraison à confirmer sur WhatsApp.", "السعر المعروض خاص بالحجم المختار. يتم تأكيد التوصيل عبر واتساب.")}</p>
            </div>
          </section>
        </div>
      ) : null}

      {cartOpen ? (
        <div className="drawer-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false); }}>
          <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
            <div className="drawer-heading"><div><p className="eyebrow">PRESTIGE</p><h2 id="cart-title">{t("Votre commande", "طلبك")}</h2></div><button type="button" className="modal-close" onClick={() => setCartOpen(false)} aria-label={t("Fermer", "إغلاق")}><X size={20} /></button></div>
            {cartProducts.length ? (
              <>
                <div className="cart-lines">
                  {cartProducts.map(({ line, product, unitPrice }) => (
                    <article className="cart-line" key={`${line.id}-${line.ml}`}>
                      <div className="cart-line-photo">{product.image ? <img src={product.image} alt="" /> : <span>{product.brand.slice(0, 1)}</span>}</div>
                      <div className="cart-line-main"><h3>{product.name}</h3><p>{volumeLabel(line.ml, product, language)} · {money(unitPrice, language)}</p><b>{money(unitPrice * line.qty, language)}</b><div className="quantity-control quantity-control--small"><button type="button" onClick={() => changeCartQty(line, -1)} aria-label={t("Diminuer", "تقليل")}><Minus size={13} /></button><b>{line.qty}</b><button type="button" onClick={() => changeCartQty(line, 1)} aria-label={t("Augmenter", "زيادة")}><Plus size={13} /></button></div></div>
                      <button className="remove-line" type="button" onClick={() => removeCartLine(line)} aria-label={t("Retirer", "حذف")}><X size={15} /></button>
                    </article>
                  ))}
                </div>
                <div className="cart-total"><span>{t("Total de la commande", "إجمالي الطلب")}</span><strong>{money(cartTotal, language)}</strong></div>
                <p className="cart-delivery-note">{t("Hors livraison. Le montant final et la disponibilité sont confirmés par PRESTIGE.", "لا يشمل التوصيل. تؤكد بريستيج المبلغ النهائي والتوفر.")}</p>
                <div className="checkout-fields">
                  <label>{t("Votre nom", "اسمك")}<input value={customer.name} onChange={(event) => setCustomer({ ...customer, name: event.target.value })} placeholder={t("Nom complet", "الاسم الكامل")} autoComplete="name" /></label>
                  <label>{t("Téléphone", "رقم الهاتف")}<input value={customer.phone} onChange={(event) => setCustomer({ ...customer, phone: event.target.value })} placeholder="+222" type="tel" dir="ltr" autoComplete="tel" /></label>
                  <label>{t("Adresse de livraison", "عنوان التوصيل")}<input value={customer.address} onChange={(event) => setCustomer({ ...customer, address: event.target.value })} placeholder={t("Ville, quartier...", "المدينة، الحي...")} autoComplete="street-address" /></label>
                  <label>{t("Note (facultatif)", "ملاحظة (اختياري)")}<textarea value={customer.note} onChange={(event) => setCustomer({ ...customer, note: event.target.value })} placeholder={t("Une précision pour votre commande", "أي تفاصيل إضافية للطلب")} rows={2} /></label>
                  {checkoutError ? <p className="checkout-error" role="alert">{checkoutError}</p> : null}
                  <button className="whatsapp-checkout" type="button" onClick={submitWhatsAppOrder}><MessageCircle size={18} /> {t("Commander sur WhatsApp", "اطلب عبر واتساب")} <ArrowUpRight size={17} /></button>
                </div>
              </>
            ) : (
              <div className="empty-cart"><ShoppingBag size={34} strokeWidth={1.2} /><h3>{t("Votre panier est vide.", "سلتك فارغة.")}</h3><p>{t("Ajoutez un parfum pour commencer votre commande.", "أضف عطراً لبدء طلبك.")}</p><button type="button" onClick={() => setCartOpen(false)}>{t("Découvrir les parfums", "اكتشف العطور")} <ArrowUpRight size={16} /></button></div>
            )}
          </aside>
        </div>
      ) : null}
    </div>
  );
}
