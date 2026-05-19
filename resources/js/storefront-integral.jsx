import { StrictMode, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
    Check,
    ChevronRight,
    CreditCard,
    MapPin,
    Minus,
    Package,
    Palette,
    Plus,
    Ruler,
    Search,
    ShieldCheck,
    ShoppingBag,
    SlidersHorizontal,
    Sparkles,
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

function firstOption(product, type) {
    return product.options?.[type]?.[0] ?? null;
}

function cartKey(productId, size, color) {
    return [productId, size, color?.name ?? 'Sin color'].join('::');
}

function App() {
    const products = storeData.products ?? [];
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState('todos');
    const [cart, setCart] = useState({});

    const categories = useMemo(() => {
        const unique = new Map();
        products.forEach((product) => unique.set(product.category.slug, product.category));
        return [{ name: 'Todo', slug: 'todos' }, ...unique.values()];
    }, [products]);

    const featured = products.find((product) => product.featured) ?? products[0];

    const collections = [
        {
            title: 'Poleras y hoodies',
            text: 'Prendas para clases, ferias y actividades institucionales.',
            category: 'ropa',
        },
        {
            title: 'Mochilas',
            text: 'Opciones compactas, laptop y uso diario para campus.',
            category: 'mochilas',
        },
        {
            title: 'Conjuntos',
            text: 'Kits coordinados para entrenar, viajar o representar a Univalle.',
            category: 'conjuntos',
        },
    ];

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

    const cartItems = useMemo(() => Object.values(cart), [cart]);
    const subtotal = cartItems.reduce((sum, item) => sum + item.product.priceCents * item.quantity, 0);
    const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

    function addToCart(product, variant) {
        const size = variant.size ?? firstOption(product, 'sizes') ?? 'Unica';
        const color = variant.color ?? firstOption(product, 'colors') ?? { name: 'Default', value: '#27272a' };
        const key = cartKey(product.id, size, color);

        setCart((current) => ({
            ...current,
            [key]: {
                key,
                product,
                size,
                color,
                quantity: Math.min((current[key]?.quantity ?? 0) + 1, product.stock),
            },
        }));
    }

    function updateCartItem(key, quantity) {
        setCart((current) => {
            const next = { ...current };

            if (quantity <= 0) {
                delete next[key];
                return next;
            }

            next[key] = {
                ...next[key],
                quantity: Math.min(quantity, next[key].product.stock),
            };

            return next;
        });
    }

    return (
        <main className="store-shell min-h-screen text-[oklch(19%_0.018_26)]">
            <TopBar totalItems={totalItems} />
            <Hero featured={featured} onAdd={addToCart} />
            <Collections collections={collections} onSelect={setCategory} />
            <HowItWorks />

            <section id="catalogo" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="grid gap-6 lg:grid-cols-[290px_minmax(0,1fr)]">
                    <CatalogFilters
                        categories={categories}
                        category={category}
                        setCategory={setCategory}
                        query={query}
                        setQuery={setQuery}
                    />

                    <div>
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <p className="text-sm font-semibold text-[oklch(42%_0.16_28)]">Productos configurables</p>
                                <h2 className="text-3xl font-semibold tracking-normal">Elige talla, color y cantidad</h2>
                            </div>
                            <p className="text-sm text-[oklch(46%_0.018_26)]">{filteredProducts.length} opciones</p>
                        </div>

                        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {filteredProducts.map((product, index) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    index={index}
                                    onAdd={addToCart}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <Checkout cartItems={cartItems} subtotal={subtotal} updateCartItem={updateCartItem} />
        </main>
    );
}

function TopBar({ totalItems }) {
    return (
        <header className="sticky top-0 z-50 border-b border-[oklch(88%_0.018_26)] bg-[oklch(97%_0.009_72)]/94 backdrop-blur">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                <a href="#inicio" className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[oklch(42%_0.16_28)] text-sm font-bold text-[oklch(98%_0.006_72)]">
                        UV
                    </span>
                    <span>
                        <span className="block text-sm font-semibold leading-4">Univalle Store</span>
                        <span className="block text-xs text-[oklch(48%_0.018_26)]">Santa Cruz</span>
                    </span>
                </a>

                <nav className="hidden items-center gap-6 text-sm font-medium text-[oklch(42%_0.018_26)] md:flex">
                    <a className="hover:text-[oklch(20%_0.018_26)]" href="#colecciones">Colecciones</a>
                    <a className="hover:text-[oklch(20%_0.018_26)]" href="#catalogo">Catalogo</a>
                    <a className="hover:text-[oklch(20%_0.018_26)]" href="#checkout">Checkout</a>
                </nav>

                <a
                    href="#checkout"
                    className="pressable inline-flex h-10 items-center gap-2 rounded-lg border border-[oklch(86%_0.018_26)] bg-[oklch(99%_0.006_72)] px-3 text-sm font-semibold transition-[border-color,transform] duration-200 ease-ui hover:border-[oklch(70%_0.04_28)]"
                >
                    <ShoppingBag size={17} aria-hidden="true" />
                    {totalItems}
                </a>
            </div>
        </header>
    );
}

function Hero({ featured, onAdd }) {
    if (!featured) {
        return null;
    }

    return (
        <section id="inicio" className="relative overflow-hidden bg-[oklch(18%_0.038_28)] text-[oklch(98%_0.006_72)]">
            <div className="absolute inset-0">
                <img src={featured.imageUrl} alt="" className="h-full w-full object-cover opacity-45" aria-hidden="true" />
                <div className="absolute inset-0 bg-[linear-gradient(90deg,oklch(18%_0.038_28)_0%,rgba(50,22,22,0.78)_46%,rgba(50,22,22,0.18)_100%)]" />
            </div>
            <div className="relative mx-auto grid min-h-[620px] max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_420px] lg:px-8">
                <div className="flex max-w-3xl flex-col justify-center">
                    <p className="hero-copy inline-flex w-fit items-center gap-2 rounded-lg border border-[oklch(98%_0.006_72/0.18)] bg-[oklch(98%_0.006_72/0.10)] px-3 py-1.5 text-sm font-semibold">
                        <Sparkles size={16} aria-hidden="true" />
                        Tienda universitaria oficial
                    </p>
                    <h1 className="hero-copy mt-6 text-5xl font-semibold tracking-normal sm:text-6xl lg:text-7xl">
                        Equipa tu vida en Univalle.
                    </h1>
                    <p className="hero-copy mt-5 max-w-2xl text-lg leading-8 text-[oklch(91%_0.01_72)]">
                        Poleras, hoodies, conjuntos, mochilas y accesorios con variantes reales de talla y color. Compra con claridad y prepara tu retiro en campus.
                    </p>
                    <div className="hero-copy mt-8 flex flex-col gap-3 sm:flex-row">
                        <a className="pressable inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[oklch(98%_0.006_72)] px-5 text-sm font-semibold text-[oklch(19%_0.018_26)] transition-transform duration-200 ease-ui" href="#catalogo">
                            Ver catalogo
                            <ChevronRight size={18} aria-hidden="true" />
                        </a>
                        <a className="pressable inline-flex h-12 items-center justify-center rounded-lg border border-[oklch(98%_0.006_72/0.24)] px-5 text-sm font-semibold transition-[background-color,transform] duration-200 ease-ui hover:bg-[oklch(98%_0.006_72/0.10)]" href="#checkout">
                            Ir al checkout
                        </a>
                    </div>
                </div>

                <div className="hero-product self-end rounded-lg border border-[oklch(98%_0.006_72/0.18)] bg-[oklch(98%_0.006_72/0.12)] p-4 shadow-[0_28px_90px_rgba(0,0,0,0.3)] backdrop-blur-md">
                    <img src={featured.imageUrl} alt={featured.name} className="aspect-[4/3] w-full rounded-md object-cover" />
                    <p className="mt-4 text-xs font-semibold uppercase text-[oklch(88%_0.02_72)]">Destacado</p>
                    <h2 className="mt-1 text-xl font-semibold">{featured.name}</h2>
                    <div className="mt-4 flex items-center justify-between gap-4">
                        <p className="text-2xl font-semibold">{formatMoney(featured.priceCents)}</p>
                        <button
                            type="button"
                            onClick={() => onAdd(featured, {})}
                            className="pressable inline-flex h-10 items-center gap-2 rounded-lg bg-[oklch(98%_0.006_72)] px-3 text-sm font-semibold text-[oklch(19%_0.018_26)] transition-transform duration-200 ease-ui"
                        >
                            <Plus size={17} aria-hidden="true" />
                            Agregar
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}

function Collections({ collections, onSelect }) {
    return (
        <section id="colecciones" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="text-sm font-semibold text-[oklch(42%_0.16_28)]">Colecciones</p>
                    <h2 className="text-3xl font-semibold tracking-normal">Compra por necesidad, no por lista infinita</h2>
                </div>
                <p className="max-w-xl text-sm leading-6 text-[oklch(46%_0.018_26)]">
                    Separamos el recorrido para que encuentres ropa, mochilas y conjuntos sin mezclar el checkout con la exploracion.
                </p>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-3">
                {collections.map((item, index) => (
                    <button
                        key={item.category}
                        type="button"
                        onClick={() => onSelect(item.category)}
                        className="marketing-card pressable rounded-lg border border-[oklch(88%_0.018_26)] bg-[oklch(99%_0.006_72)] p-5 text-left shadow-sm transition-[border-color,transform,box-shadow] duration-200 ease-ui hover:border-[oklch(68%_0.06_28)] hover:shadow-[0_18px_55px_rgba(64,24,24,0.08)]"
                        style={{ '--stagger': `${index * 45}ms` }}
                    >
                        <Package className="text-[oklch(42%_0.16_28)]" size={22} aria-hidden="true" />
                        <h3 className="mt-5 text-xl font-semibold">{item.title}</h3>
                        <p className="mt-2 text-sm leading-6 text-[oklch(46%_0.018_26)]">{item.text}</p>
                    </button>
                ))}
            </div>
        </section>
    );
}

function HowItWorks() {
    const steps = [
        ['1', 'Elige producto', 'Filtra por categoria y revisa stock antes de agregar.'],
        ['2', 'Configura variantes', 'Selecciona talla, color y cantidad desde cada producto.'],
        ['3', 'Confirma checkout', 'Completa datos de contacto y retiro en campus.'],
    ];

    return (
        <section className="bg-[oklch(93%_0.018_72)] py-10">
            <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
                <div>
                    <p className="text-sm font-semibold text-[oklch(42%_0.16_28)]">Flujo claro</p>
                    <h2 className="mt-2 text-3xl font-semibold tracking-normal">El carrito ya no compite con el catalogo.</h2>
                </div>
                <div className="grid gap-3 md:grid-cols-3">
                    {steps.map(([number, title, text]) => (
                        <div key={title} className="rounded-lg bg-[oklch(99%_0.006_72)] p-4">
                            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[oklch(42%_0.16_28)] text-sm font-semibold text-[oklch(98%_0.006_72)]">{number}</span>
                            <h3 className="mt-4 font-semibold">{title}</h3>
                            <p className="mt-2 text-sm leading-6 text-[oklch(46%_0.018_26)]">{text}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

function CatalogFilters({ categories, category, setCategory, query, setQuery }) {
    return (
        <aside className="h-fit rounded-lg border border-[oklch(88%_0.018_26)] bg-[oklch(99%_0.006_72)] p-4 shadow-sm lg:sticky lg:top-20">
            <div className="flex items-center gap-2">
                <SlidersHorizontal size={18} aria-hidden="true" />
                <h2 className="font-semibold">Filtros</h2>
            </div>
            <label className="relative mt-4 block">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[oklch(55%_0.018_26)]" size={17} aria-hidden="true" />
                <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    className="h-11 w-full rounded-lg border border-[oklch(88%_0.018_26)] bg-[oklch(96%_0.009_72)] pl-10 pr-3 text-sm outline-none transition-[background-color,border-color,box-shadow] duration-200 ease-ui focus:border-[oklch(42%_0.16_28)] focus:bg-[oklch(99%_0.006_72)] focus:shadow-[0_0_0_4px_oklch(42%_0.16_28/0.12)]"
                    placeholder="Buscar polera, hoodie, mochila"
                />
            </label>
            <div className="mt-4 grid gap-2">
                {categories.map((item) => (
                    <button
                        key={item.slug}
                        type="button"
                        onClick={() => setCategory(item.slug)}
                        className={`pressable flex h-10 items-center justify-between rounded-lg px-3 text-sm font-semibold transition-[background-color,color,transform] duration-200 ease-ui ${
                            category === item.slug
                                ? 'bg-[oklch(42%_0.16_28)] text-[oklch(98%_0.006_72)]'
                                : 'bg-[oklch(96%_0.009_72)] text-[oklch(30%_0.018_26)] hover:bg-[oklch(93%_0.018_72)]'
                        }`}
                    >
                        {item.name}
                        <ChevronRight size={16} aria-hidden="true" />
                    </button>
                ))}
            </div>
        </aside>
    );
}

function ProductCard({ product, index, onAdd }) {
    const [size, setSize] = useState(firstOption(product, 'sizes') ?? 'Unica');
    const [color, setColor] = useState(firstOption(product, 'colors') ?? { name: 'Default', value: '#27272a' });

    return (
        <article
            className="product-card overflow-hidden rounded-lg border border-[oklch(88%_0.018_26)] bg-[oklch(99%_0.006_72)] shadow-sm"
            style={{ '--stagger': `${Math.min(index, 8) * 35}ms` }}
        >
            <img src={product.imageUrl} alt={product.name} className="aspect-[4/3] w-full object-cover" />
            <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <p className="text-xs font-semibold uppercase text-[oklch(42%_0.16_28)]">{product.category.name}</p>
                        <h3 className="mt-1 text-lg font-semibold leading-snug">{product.name}</h3>
                    </div>
                    <p className="text-lg font-semibold">{formatMoney(product.priceCents)}</p>
                </div>
                <p className="mt-2 min-h-12 text-sm leading-6 text-[oklch(46%_0.018_26)]">{product.description}</p>

                <div className="mt-4 space-y-4">
                    <VariantGroup icon={Ruler} label="Talla">
                        <div className="flex flex-wrap gap-2">
                            {product.options?.sizes?.map((item) => (
                                <button
                                    key={item}
                                    type="button"
                                    onClick={() => setSize(item)}
                                    className={`pressable h-9 rounded-lg border px-3 text-xs font-semibold transition-[border-color,background-color,color,transform] duration-200 ease-ui ${
                                        size === item
                                            ? 'border-[oklch(42%_0.16_28)] bg-[oklch(42%_0.16_28)] text-[oklch(98%_0.006_72)]'
                                            : 'border-[oklch(86%_0.018_26)] bg-[oklch(98%_0.006_72)]'
                                    }`}
                                >
                                    {item}
                                </button>
                            ))}
                        </div>
                    </VariantGroup>

                    <VariantGroup icon={Palette} label="Color">
                        <div className="flex flex-wrap gap-2">
                            {product.options?.colors?.map((item) => (
                                <button
                                    key={item.name}
                                    type="button"
                                    onClick={() => setColor(item)}
                                    className={`pressable flex h-9 items-center gap-2 rounded-lg border px-2.5 text-xs font-semibold transition-[border-color,background-color,transform] duration-200 ease-ui ${
                                        color.name === item.name
                                            ? 'border-[oklch(42%_0.16_28)] bg-[oklch(96%_0.018_28)]'
                                            : 'border-[oklch(86%_0.018_26)] bg-[oklch(98%_0.006_72)]'
                                    }`}
                                >
                                    <span className="h-4 w-4 rounded-full border border-[oklch(70%_0.018_26)]" style={{ backgroundColor: item.value }} />
                                    {item.name}
                                </button>
                            ))}
                        </div>
                    </VariantGroup>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3">
                    <p className="text-xs text-[oklch(48%_0.018_26)]">{product.stock} disponibles</p>
                    <button
                        type="button"
                        onClick={() => onAdd(product, { size, color })}
                        className="pressable inline-flex h-10 items-center gap-2 rounded-lg bg-[oklch(42%_0.16_28)] px-3 text-sm font-semibold text-[oklch(98%_0.006_72)] transition-[background-color,transform] duration-200 ease-ui hover:bg-[oklch(34%_0.14_28)]"
                    >
                        <Plus size={17} aria-hidden="true" />
                        Agregar
                    </button>
                </div>
            </div>
        </article>
    );
}

function VariantGroup({ icon: Icon, label, children }) {
    return (
        <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase text-[oklch(46%_0.018_26)]">
                <Icon size={14} aria-hidden="true" />
                {label}
            </div>
            {children}
        </div>
    );
}

function Checkout({ cartItems, subtotal, updateCartItem }) {
    return (
        <section id="checkout" className="bg-[oklch(19%_0.026_26)] py-12 text-[oklch(98%_0.006_72)]">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="max-w-2xl">
                    <p className="text-sm font-semibold text-[oklch(78%_0.09_35)]">Checkout</p>
                    <h2 className="mt-2 text-4xl font-semibold tracking-normal">Confirma tu pedido sin perder contexto.</h2>
                    <p className="mt-3 text-sm leading-6 text-[oklch(86%_0.012_72)]">
                        El carrito vive aqui, separado del catalogo. Revisa variantes, datos y metodo de retiro en un solo paso.
                    </p>
                </div>

                <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
                    <form className="grid gap-4 rounded-lg border border-[oklch(98%_0.006_72/0.12)] bg-[oklch(98%_0.006_72/0.07)] p-4">
                        <div className="grid gap-4 md:grid-cols-2">
                            <Field label="Nombre completo" placeholder="Tu nombre" />
                            <Field label="Correo institucional" placeholder="nombre@univalle.edu" />
                            <Field label="Telefono" placeholder="+591" />
                            <label>
                                <span className="text-sm font-semibold">Retiro</span>
                                <select className="mt-2 h-11 w-full rounded-lg border border-[oklch(98%_0.006_72/0.16)] bg-[oklch(98%_0.006_72/0.10)] px-3 text-sm outline-none">
                                    <option>Campus Santa Cruz</option>
                                    <option>Coordinar por WhatsApp</option>
                                </select>
                            </label>
                        </div>
                        <label>
                            <span className="text-sm font-semibold">Notas del pedido</span>
                            <textarea className="mt-2 min-h-28 w-full rounded-lg border border-[oklch(98%_0.006_72/0.16)] bg-[oklch(98%_0.006_72/0.10)] px-3 py-3 text-sm outline-none" placeholder="Ej. entregar a secretaria, confirmar talla antes de retirar" />
                        </label>
                        <div className="grid gap-3 md:grid-cols-3">
                            <CheckoutSignal icon={MapPin} text="Retiro en campus" />
                            <CheckoutSignal icon={CreditCard} text="Pago al confirmar" />
                            <CheckoutSignal icon={ShieldCheck} text="Pedido reservado" />
                        </div>
                    </form>

                    <div className="rounded-lg bg-[oklch(98%_0.006_72)] p-4 text-[oklch(19%_0.018_26)]">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl font-semibold">Resumen</h3>
                            <ShoppingBag size={20} aria-hidden="true" />
                        </div>

                        {cartItems.length === 0 ? (
                            <div className="mt-5 rounded-lg border border-dashed border-[oklch(82%_0.018_26)] p-5 text-sm leading-6 text-[oklch(46%_0.018_26)]">
                                Todavia no agregaste productos. Configura talla y color desde el catalogo.
                            </div>
                        ) : (
                            <div className="mt-5 space-y-3">
                                {cartItems.map((item) => (
                                    <CartLine key={item.key} item={item} updateCartItem={updateCartItem} />
                                ))}
                            </div>
                        )}

                        <div className="mt-5 border-t border-[oklch(88%_0.018_26)] pt-4">
                            <div className="flex justify-between text-sm text-[oklch(46%_0.018_26)]">
                                <span>Subtotal</span>
                                <span>{formatMoney(subtotal)}</span>
                            </div>
                            <div className="mt-2 flex justify-between text-xl font-semibold">
                                <span>Total</span>
                                <span>{formatMoney(subtotal)}</span>
                            </div>
                            <button type="button" className="pressable mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[oklch(42%_0.16_28)] text-sm font-semibold text-[oklch(98%_0.006_72)] transition-transform duration-200 ease-ui">
                                Confirmar pedido
                                <Check size={18} aria-hidden="true" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

function Field({ label, placeholder }) {
    return (
        <label>
            <span className="text-sm font-semibold">{label}</span>
            <input className="mt-2 h-11 w-full rounded-lg border border-[oklch(98%_0.006_72/0.16)] bg-[oklch(98%_0.006_72/0.10)] px-3 text-sm outline-none" placeholder={placeholder} />
        </label>
    );
}

function CheckoutSignal({ icon: Icon, text }) {
    return (
        <div className="flex items-center gap-2 rounded-lg bg-[oklch(98%_0.006_72/0.10)] px-3 py-3 text-sm font-semibold">
            <Icon size={17} aria-hidden="true" />
            {text}
        </div>
    );
}

function CartLine({ item, updateCartItem }) {
    return (
        <div className="rounded-lg border border-[oklch(88%_0.018_26)] p-3">
            <div className="flex justify-between gap-3">
                <div className="min-w-0">
                    <p className="truncate font-semibold">{item.product.name}</p>
                    <p className="mt-1 text-xs text-[oklch(46%_0.018_26)]">
                        {item.size} · {item.color.name}
                    </p>
                </div>
                <button type="button" onClick={() => updateCartItem(item.key, 0)} className="pressable flex h-8 w-8 items-center justify-center rounded-lg text-[oklch(46%_0.018_26)] transition-transform duration-200 ease-ui">
                    <Trash2 size={16} aria-hidden="true" />
                </button>
            </div>
            <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center rounded-lg border border-[oklch(88%_0.018_26)]">
                    <button type="button" onClick={() => updateCartItem(item.key, item.quantity - 1)} className="pressable flex h-9 w-9 items-center justify-center transition-transform duration-200 ease-ui">
                        <Minus size={15} aria-hidden="true" />
                    </button>
                    <span className="w-9 text-center text-sm font-semibold">{item.quantity}</span>
                    <button type="button" onClick={() => updateCartItem(item.key, item.quantity + 1)} className="pressable flex h-9 w-9 items-center justify-center transition-transform duration-200 ease-ui">
                        <Plus size={15} aria-hidden="true" />
                    </button>
                </div>
                <p className="font-semibold">{formatMoney(item.product.priceCents * item.quantity)}</p>
            </div>
        </div>
    );
}

createRoot(document.getElementById('app')).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
