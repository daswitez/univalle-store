import { StrictMode, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
    BadgeCheck,
    Check,
    ChevronRight,
    Minus,
    PackageCheck,
    Plus,
    Search,
    ShieldCheck,
    ShoppingBag,
    Trash2,
    Truck,
} from 'lucide-react';
import '../css/app.css';

const storeData = window.__STORE_DATA__ ?? { products: [], campus: 'Santa Cruz', currency: 'BOB' };

function formatMoney(cents) {
    return new Intl.NumberFormat('es-BO', {
        style: 'currency',
        currency: storeData.currency ?? 'BOB',
        minimumFractionDigits: 2,
    }).format((cents ?? 0) / 100);
}

function App() {
    const [cart, setCart] = useState({});
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState('todos');
    const [lastAdded, setLastAdded] = useState(null);

    const products = storeData.products ?? [];
    const featuredProduct = products.find((product) => product.featured) ?? products[0];

    const categories = useMemo(() => {
        const unique = new Map();
        products.forEach((product) => unique.set(product.category.slug, product.category));
        return [{ name: 'Todos', slug: 'todos' }, ...unique.values()];
    }, [products]);

    const filteredProducts = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase();

        return products.filter((product) => {
            const matchesCategory = category === 'todos' || product.category.slug === category;
            const matchesQuery = [product.name, product.description, product.category.name]
                .join(' ')
                .toLowerCase()
                .includes(normalizedQuery);

            return matchesCategory && matchesQuery;
        });
    }, [category, products, query]);

    const cartItems = useMemo(() => {
        return Object.entries(cart)
            .map(([id, quantity]) => {
                const product = products.find((item) => item.id === Number(id));
                return product ? { ...product, quantity } : null;
            })
            .filter(Boolean);
    }, [cart, products]);

    const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cartItems.reduce((sum, item) => sum + item.quantity * item.priceCents, 0);
    const activeCategory = categories.find((item) => item.slug === category)?.name ?? 'Todos';

    function addToCart(product) {
        setCart((current) => ({
            ...current,
            [product.id]: Math.min((current[product.id] ?? 0) + 1, product.stock),
        }));
        setLastAdded(product.name);
    }

    function updateQuantity(productId, nextQuantity) {
        setCart((current) => {
            const next = { ...current };

            if (nextQuantity <= 0) {
                delete next[productId];
                return next;
            }

            const product = products.find((item) => item.id === productId);
            next[productId] = Math.min(nextQuantity, product?.stock ?? nextQuantity);
            return next;
        });
    }

    return (
        <main className="min-h-screen bg-[#f7f6f2] text-zinc-950">
            <TopBar totalItems={totalItems} />

            <Hero product={featuredProduct} onAdd={addToCart} />
            <MarketingHighlights />

            <section className="mx-auto grid max-w-7xl gap-6 px-4 pb-28 pt-7 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:px-8">
                <div className="min-w-0 space-y-6">
                    <div className="rounded-lg border border-zinc-200/80 bg-white/90 p-3 shadow-[0_18px_50px_rgba(24,24,27,0.06)] backdrop-blur">
                        <div className="grid gap-3 lg:grid-cols-[1fr_auto] lg:items-center">
                            <label className="relative block">
                                <span className="sr-only">Buscar producto</span>
                                <Search
                                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                                    size={18}
                                    aria-hidden="true"
                                />
                                <input
                                    value={query}
                                    onChange={(event) => setQuery(event.target.value)}
                                    className="h-11 w-full rounded-lg border border-transparent bg-zinc-100 pl-10 pr-3 text-sm text-zinc-900 outline-none transition-[background-color,border-color,box-shadow] duration-200 ease-ui placeholder:text-zinc-500 focus:border-red-800/30 focus:bg-white focus:shadow-[0_0_0_4px_rgba(153,27,27,0.10)]"
                                    placeholder="Buscar productos de la tienda"
                                />
                            </label>

                            <div className="flex gap-2 overflow-x-auto pb-1 lg:pb-0">
                                {categories.map((item) => (
                                    <button
                                        key={item.slug}
                                        type="button"
                                        onClick={() => setCategory(item.slug)}
                                        className={`pressable h-11 shrink-0 rounded-lg border px-4 text-sm font-semibold transition-[background-color,border-color,color,transform] duration-200 ease-ui ${
                                            category === item.slug
                                                ? 'border-zinc-950 bg-zinc-950 text-white'
                                                : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400 hover:text-zinc-950'
                                        }`}
                                    >
                                        {item.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="text-sm font-medium text-red-800">{activeCategory}</p>
                            <h2 className="text-2xl font-semibold tracking-normal text-zinc-950">Catalogo</h2>
                        </div>
                        <p className="text-sm text-zinc-600">
                            {filteredProducts.length} {filteredProducts.length === 1 ? 'producto' : 'productos'}
                        </p>
                    </div>

                    <ProductGrid products={filteredProducts} onAdd={addToCart} />
                </div>

                <CartPanel
                    cartItems={cartItems}
                    subtotal={subtotal}
                    totalItems={totalItems}
                    updateQuantity={updateQuantity}
                />
            </section>

            <MobileCheckout totalItems={totalItems} subtotal={subtotal} />

            {lastAdded && (
                <div
                    className="toast fixed bottom-24 left-4 right-4 z-50 mx-auto flex max-w-sm items-center gap-3 rounded-lg border border-zinc-200 bg-white px-4 py-3 text-sm font-medium text-zinc-800 shadow-[0_18px_60px_rgba(24,24,27,0.18)] lg:bottom-6"
                    onAnimationEnd={(event) => {
                        if (event.animationName === 'toast-exit') {
                            setLastAdded(null);
                        }
                    }}
                    role="status"
                >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                        <Check size={17} aria-hidden="true" />
                    </span>
                    <span className="truncate">{lastAdded} agregado al pedido</span>
                </div>
            )}
        </main>
    );
}

function TopBar({ totalItems }) {
    return (
        <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-[#f7f6f2]/88 backdrop-blur-xl">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-800 text-sm font-bold text-white shadow-[0_10px_30px_rgba(153,27,27,0.25)]">
                        UV
                    </div>
                    <div>
                        <p className="text-sm font-semibold leading-4 text-zinc-950">Univalle Store</p>
                        <p className="text-xs text-zinc-500">Santa Cruz</p>
                    </div>
                </div>

                <nav className="hidden items-center gap-6 text-sm font-medium text-zinc-600 md:flex">
                    <a className="transition-colors duration-200 ease-ui hover:text-zinc-950" href="#inicio">
                        Inicio
                    </a>
                    <a className="transition-colors duration-200 ease-ui hover:text-zinc-950" href="#catalogo">
                        Catalogo
                    </a>
                    <a className="transition-colors duration-200 ease-ui hover:text-zinc-950" href="#pedido">
                        Pedido
                    </a>
                    <a className="transition-colors duration-200 ease-ui hover:text-zinc-950" href="#beneficios">
                        Beneficios
                    </a>
                </nav>

                <a
                    href="#pedido"
                    className="pressable inline-flex h-10 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 text-sm font-semibold text-zinc-900 shadow-sm transition-[border-color,transform,background-color] duration-200 ease-ui hover:border-zinc-400"
                >
                    <ShoppingBag size={17} aria-hidden="true" />
                    <span>{totalItems}</span>
                </a>
            </div>
        </header>
    );
}

function Hero({ product, onAdd }) {
    if (!product) {
        return null;
    }

    return (
        <section id="inicio" className="hero-shell relative isolate overflow-hidden bg-zinc-950 text-white">
            <div className="absolute inset-0">
                {product.imageUrl ? (
                    <img
                        src={product.imageUrl}
                        alt=""
                        className="h-full w-full scale-[1.02] object-cover opacity-60"
                        aria-hidden="true"
                    />
                ) : (
                    <div className="h-full w-full bg-red-900" />
                )}
                <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(9,9,11,0.9)_0%,rgba(9,9,11,0.68)_44%,rgba(9,9,11,0.18)_100%)]" />
                <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(9,9,11,0.88)_0%,rgba(9,9,11,0)_42%)]" />
            </div>

            <div className="relative mx-auto flex min-h-[calc(100svh-9rem)] max-w-7xl flex-col justify-between px-4 py-10 sm:px-6 sm:py-14 lg:min-h-[680px] lg:px-8">
                <div className="max-w-3xl">
                    <div className="hero-copy inline-flex items-center gap-2 rounded-lg border border-white/18 bg-white/10 px-3 py-1.5 text-sm font-semibold text-white shadow-[0_18px_60px_rgba(0,0,0,0.18)] backdrop-blur">
                        <BadgeCheck size={16} aria-hidden="true" />
                        Tienda oficial de la sede {storeData.campus}
                    </div>

                    <h1 className="hero-copy mt-6 max-w-3xl text-5xl font-semibold tracking-normal text-white sm:text-6xl lg:text-7xl">
                        Univalle Store
                    </h1>

                    <p className="hero-copy mt-5 max-w-2xl text-lg leading-8 text-white/82 sm:text-xl">
                        Merch universitario, accesorios y articulos para vivir el campus con identidad. Compra rapido,
                        revisa stock real y prepara tu pedido para retiro en Santa Cruz.
                    </p>

                    <div className="hero-copy mt-8 flex flex-col gap-3 sm:flex-row">
                        <a
                            href="#catalogo"
                            className="pressable inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-zinc-950 shadow-[0_18px_60px_rgba(0,0,0,0.20)] transition-[background-color,transform] duration-200 ease-ui hover:bg-red-50"
                        >
                            Ver catalogo
                            <ChevronRight size={18} aria-hidden="true" />
                        </a>
                        <button
                            type="button"
                            onClick={() => onAdd(product)}
                            className="pressable inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-white/24 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur transition-[background-color,border-color,transform] duration-200 ease-ui hover:border-white/40 hover:bg-white/16"
                        >
                            <Plus size={17} aria-hidden="true" />
                            Agregar destacado
                        </button>
                    </div>
                </div>

                <div className="mt-12 grid gap-4 lg:grid-cols-[1fr_360px] lg:items-end">
                    <div id="beneficios" className="grid gap-3 sm:grid-cols-3">
                        <Benefit icon={PackageCheck} label="Stock visible" />
                        <Benefit icon={Truck} label="Retiro en campus" />
                        <Benefit icon={ShieldCheck} label="Pedido seguro" />
                    </div>

                    <div className="hero-product rounded-lg border border-white/16 bg-white/12 p-4 text-white shadow-[0_24px_80px_rgba(0,0,0,0.28)] backdrop-blur-xl">
                        <p className="text-xs font-semibold uppercase text-white/68">Producto destacado</p>
                        <h2 className="mt-1 text-lg font-semibold leading-tight">{product.name}</h2>
                        <div className="mt-4 flex items-center justify-between gap-4">
                            <div>
                                <p className="text-2xl font-semibold">{formatMoney(product.priceCents)}</p>
                                <p className="mt-1 text-xs text-white/64">{product.stock} unidades disponibles</p>
                            </div>
                            <span className="rounded-lg bg-white px-3 py-2 text-xs font-semibold text-zinc-950">
                                {product.category.name}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

function Benefit({ icon: Icon, label }) {
    return (
        <div className="hero-benefit flex items-center gap-3 rounded-lg border border-white/16 bg-white/12 px-3 py-3 text-white shadow-[0_18px_50px_rgba(0,0,0,0.16)] backdrop-blur">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-red-800 shadow-sm">
                <Icon size={18} aria-hidden="true" />
            </span>
            <span className="text-sm font-semibold">{label}</span>
        </div>
    );
}

function MarketingHighlights() {
    const highlights = [
        {
            label: 'Nueva coleccion',
            title: 'Identidad Univalle para clases, ferias y eventos.',
            detail: 'Prendas y accesorios seleccionados para el ritmo del campus.',
        },
        {
            label: 'Combos del semestre',
            title: 'Arma tu kit universitario en menos pasos.',
            detail: 'Mochila, termo, cuaderno y ropa listos para iniciar la semana.',
        },
        {
            label: 'Retiro en campus',
            title: 'Compra online y coordina entrega en Santa Cruz.',
            detail: 'Pensado para estudiantes, docentes y administrativos.',
        },
    ];

    return (
        <section className="mx-auto grid max-w-7xl gap-3 px-4 pt-5 sm:px-6 md:grid-cols-3 lg:px-8">
            {highlights.map((item, index) => (
                <article
                    key={item.label}
                    className="marketing-card rounded-lg border border-zinc-200 bg-white p-4 shadow-sm"
                    style={{ '--stagger': `${index * 45}ms` }}
                >
                    <p className="text-xs font-semibold uppercase text-red-800">{item.label}</p>
                    <h2 className="mt-2 text-lg font-semibold leading-snug text-zinc-950">{item.title}</h2>
                    <p className="mt-2 text-sm leading-6 text-zinc-600">{item.detail}</p>
                </article>
            ))}
        </section>
    );
}

function ProductGrid({ products, onAdd }) {
    if (products.length === 0) {
        return (
            <div className="rounded-lg border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-600">
                No encontramos productos con esos filtros.
            </div>
        );
    }

    return (
        <div id="catalogo" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {products.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} onAdd={onAdd} />
            ))}
        </div>
    );
}

function ProductCard({ product, index, onAdd }) {
    return (
        <article
            className="product-card group overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm"
            style={{ '--stagger': `${Math.min(index, 8) * 38}ms` }}
        >
            <div className="relative aspect-[4/3] overflow-hidden bg-zinc-100">
                {product.imageUrl ? (
                    <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="h-full w-full object-cover transition-transform duration-300 ease-ui group-hover:scale-[1.03]"
                    />
                ) : (
                    <div className="flex h-full items-center justify-center bg-red-800 text-5xl font-bold text-white">UV</div>
                )}
                <div className="absolute left-3 top-3 rounded-lg bg-white/90 px-2.5 py-1 text-xs font-semibold text-zinc-800 shadow-sm backdrop-blur">
                    {product.category.name}
                </div>
            </div>

            <div className="space-y-4 p-4">
                <div>
                    <div className="flex items-start justify-between gap-3">
                        <h3 className="text-base font-semibold leading-snug text-zinc-950">{product.name}</h3>
                        {product.featured && (
                            <span className="rounded-lg bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-800">
                                Top
                            </span>
                        )}
                    </div>
                    <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-zinc-600">{product.description}</p>
                </div>

                <div className="flex items-end justify-between gap-3">
                    <div>
                        <p className="text-xl font-semibold text-zinc-950">{formatMoney(product.priceCents)}</p>
                        <p className="mt-1 text-xs text-zinc-500">{product.stock} disponibles</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => onAdd(product)}
                        disabled={product.stock === 0}
                        className="pressable inline-flex h-10 items-center gap-2 rounded-lg bg-red-800 px-3 text-sm font-semibold text-white transition-[background-color,transform,opacity] duration-200 ease-ui hover:bg-zinc-950 disabled:cursor-not-allowed disabled:bg-zinc-300"
                    >
                        <Plus size={17} aria-hidden="true" />
                        Agregar
                    </button>
                </div>
            </div>
        </article>
    );
}

function CartPanel({ cartItems, subtotal, totalItems, updateQuantity }) {
    return (
        <aside id="pedido" className="h-fit rounded-lg border border-zinc-200 bg-white p-4 shadow-[0_24px_70px_rgba(24,24,27,0.08)] lg:sticky lg:top-20">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-zinc-500">Resumen</p>
                    <h2 className="text-xl font-semibold text-zinc-950">Pedido</h2>
                </div>
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-zinc-950 text-white">
                    <ShoppingBag size={20} aria-hidden="true" />
                </span>
            </div>

            {cartItems.length === 0 ? (
                <div className="mt-5 rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-5 text-sm leading-6 text-zinc-600">
                    El carrito esta vacio. Agrega productos para preparar tu pedido.
                </div>
            ) : (
                <div className="mt-5 space-y-3">
                    {cartItems.map((item) => (
                        <CartItem key={item.id} item={item} updateQuantity={updateQuantity} />
                    ))}
                </div>
            )}

            <div className="mt-5 rounded-lg bg-zinc-50 p-4">
                <div className="flex items-center justify-between text-sm text-zinc-600">
                    <span>{totalItems} productos</span>
                    <span>{formatMoney(subtotal)}</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-lg font-semibold text-zinc-950">
                    <span>Total</span>
                    <span>{formatMoney(subtotal)}</span>
                </div>
                <button
                    type="button"
                    className="pressable mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 text-sm font-semibold text-white transition-[background-color,transform] duration-200 ease-ui hover:bg-red-800"
                >
                    Preparar pedido
                    <ChevronRight size={18} aria-hidden="true" />
                </button>
            </div>
        </aside>
    );
}

function CartItem({ item, updateQuantity }) {
    return (
        <div className="rounded-lg border border-zinc-200 p-3">
            <div className="flex justify-between gap-3">
                <div className="min-w-0">
                    <p className="truncate font-semibold leading-snug text-zinc-950">{item.name}</p>
                    <p className="mt-1 text-sm text-zinc-500">{formatMoney(item.priceCents)}</p>
                </div>
                <button
                    type="button"
                    onClick={() => updateQuantity(item.id, 0)}
                    className="pressable flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition-[background-color,color,transform] duration-200 ease-ui hover:bg-zinc-100 hover:text-red-800"
                    aria-label={`Quitar ${item.name}`}
                >
                    <Trash2 size={17} aria-hidden="true" />
                </button>
            </div>

            <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center rounded-lg border border-zinc-200 bg-zinc-50">
                    <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="pressable flex h-9 w-9 items-center justify-center text-zinc-600 transition-[color,transform] duration-200 ease-ui hover:text-red-800"
                        aria-label={`Restar ${item.name}`}
                    >
                        <Minus size={16} aria-hidden="true" />
                    </button>
                    <span className="w-9 text-center text-sm font-semibold">{item.quantity}</span>
                    <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="pressable flex h-9 w-9 items-center justify-center text-zinc-600 transition-[color,transform] duration-200 ease-ui hover:text-red-800"
                        aria-label={`Sumar ${item.name}`}
                    >
                        <Plus size={16} aria-hidden="true" />
                    </button>
                </div>
                <p className="font-semibold text-zinc-950">{formatMoney(item.priceCents * item.quantity)}</p>
            </div>
        </div>
    );
}

function MobileCheckout({ totalItems, subtotal }) {
    return (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200 bg-white/92 p-3 shadow-[0_-18px_60px_rgba(24,24,27,0.12)] backdrop-blur lg:hidden">
            <a
                href="#pedido"
                className="pressable flex h-12 items-center justify-between rounded-lg bg-zinc-950 px-4 text-sm font-semibold text-white transition-transform duration-200 ease-ui"
            >
                <span>{totalItems} productos</span>
                <span>{formatMoney(subtotal)}</span>
            </a>
        </div>
    );
}

createRoot(document.getElementById('app')).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
