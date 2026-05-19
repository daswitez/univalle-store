import { StrictMode, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Check, Minus, Plus, Search, ShoppingBag, Trash2 } from 'lucide-react';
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

    const products = storeData.products ?? [];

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

    function addToCart(product) {
        setCart((current) => ({
            ...current,
            [product.id]: Math.min((current[product.id] ?? 0) + 1, product.stock),
        }));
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
        <main className="min-h-screen bg-stone-50 text-zinc-950">
            <header className="border-b border-zinc-200 bg-white">
                <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div>
                            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-red-700">
                                Universidad Privada del Valle
                            </p>
                            <h1 className="mt-2 text-3xl font-semibold tracking-normal text-zinc-950 sm:text-4xl">
                                Univalle Store
                            </h1>
                            <p className="mt-2 max-w-2xl text-base text-zinc-600">
                                Tienda ecommerce para productos institucionales de la sede {storeData.campus}.
                            </p>
                        </div>

                        <div className="flex min-w-56 items-center justify-between gap-4 rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3">
                            <div>
                                <p className="text-sm font-medium text-zinc-500">Carrito</p>
                                <p className="text-lg font-semibold">{totalItems} productos</p>
                            </div>
                            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-red-700 text-white">
                                <ShoppingBag aria-hidden="true" size={22} />
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-3 lg:grid-cols-[1fr_auto] lg:items-center">
                        <label className="relative block">
                            <span className="sr-only">Buscar producto</span>
                            <Search
                                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                                size={19}
                                aria-hidden="true"
                            />
                            <input
                                value={query}
                                onChange={(event) => setQuery(event.target.value)}
                                className="h-11 w-full rounded-lg border border-zinc-300 bg-white pl-10 pr-3 text-sm outline-none ring-red-700/20 transition focus:border-red-700 focus:ring-4"
                                placeholder="Buscar polera, mochila, termo..."
                            />
                        </label>

                        <div className="flex gap-2 overflow-x-auto">
                            {categories.map((item) => (
                                <button
                                    key={item.slug}
                                    type="button"
                                    onClick={() => setCategory(item.slug)}
                                    className={`h-11 shrink-0 rounded-lg border px-4 text-sm font-semibold transition ${
                                        category === item.slug
                                            ? 'border-red-700 bg-red-700 text-white'
                                            : 'border-zinc-300 bg-white text-zinc-700 hover:border-red-700'
                                    }`}
                                >
                                    {item.name}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </header>

            <section className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_360px] lg:px-8">
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {filteredProducts.map((product) => (
                        <article
                            key={product.id}
                            className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm"
                        >
                            <div className="aspect-[4/3] bg-zinc-100">
                                {product.imageUrl ? (
                                    <img
                                        src={product.imageUrl}
                                        alt={product.name}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-full items-center justify-center bg-red-700 text-5xl font-bold text-white">
                                        U
                                    </div>
                                )}
                            </div>
                            <div className="space-y-4 p-4">
                                <div>
                                    <div className="flex items-start justify-between gap-3">
                                        <p className="rounded-md bg-sky-50 px-2 py-1 text-xs font-semibold text-sky-800">
                                            {product.category.name}
                                        </p>
                                        {product.featured && (
                                            <p className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-800">
                                                Destacado
                                            </p>
                                        )}
                                    </div>
                                    <h2 className="mt-3 text-lg font-semibold leading-snug">{product.name}</h2>
                                    <p className="mt-2 min-h-12 text-sm leading-6 text-zinc-600">{product.description}</p>
                                </div>

                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <p className="text-xl font-semibold">{formatMoney(product.priceCents)}</p>
                                        <p className="text-xs text-zinc-500">{product.stock} disponibles</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => addToCart(product)}
                                        disabled={product.stock === 0}
                                        className="inline-flex h-10 items-center gap-2 rounded-lg bg-red-700 px-3 text-sm font-semibold text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:bg-zinc-300"
                                    >
                                        <Plus size={17} aria-hidden="true" />
                                        Agregar
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>

                <aside className="h-fit rounded-lg border border-zinc-200 bg-white p-4 shadow-sm lg:sticky lg:top-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold">Pedido</h2>
                        <ShoppingBag className="text-red-700" size={21} aria-hidden="true" />
                    </div>

                    {cartItems.length === 0 ? (
                        <div className="mt-5 rounded-lg border border-dashed border-zinc-300 p-5 text-sm leading-6 text-zinc-600">
                            El carrito esta vacio. Agrega productos para preparar el pedido.
                        </div>
                    ) : (
                        <div className="mt-5 space-y-4">
                            {cartItems.map((item) => (
                                <div key={item.id} className="rounded-lg border border-zinc-200 p-3">
                                    <div className="flex justify-between gap-3">
                                        <div>
                                            <p className="font-semibold leading-snug">{item.name}</p>
                                            <p className="mt-1 text-sm text-zinc-500">{formatMoney(item.priceCents)}</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => updateQuantity(item.id, 0)}
                                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-red-700"
                                            aria-label={`Quitar ${item.name}`}
                                        >
                                            <Trash2 size={17} aria-hidden="true" />
                                        </button>
                                    </div>

                                    <div className="mt-3 flex items-center justify-between">
                                        <div className="flex items-center rounded-lg border border-zinc-300">
                                            <button
                                                type="button"
                                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                className="flex h-9 w-9 items-center justify-center text-zinc-600 hover:text-red-700"
                                                aria-label={`Restar ${item.name}`}
                                            >
                                                <Minus size={16} aria-hidden="true" />
                                            </button>
                                            <span className="w-9 text-center text-sm font-semibold">{item.quantity}</span>
                                            <button
                                                type="button"
                                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                className="flex h-9 w-9 items-center justify-center text-zinc-600 hover:text-red-700"
                                                aria-label={`Sumar ${item.name}`}
                                            >
                                                <Plus size={16} aria-hidden="true" />
                                            </button>
                                        </div>
                                        <p className="font-semibold">{formatMoney(item.priceCents * item.quantity)}</p>
                                    </div>
                                </div>
                            ))}

                            <div className="border-t border-zinc-200 pt-4">
                                <div className="flex items-center justify-between text-sm text-zinc-600">
                                    <span>Subtotal</span>
                                    <span>{formatMoney(subtotal)}</span>
                                </div>
                                <div className="mt-2 flex items-center justify-between text-lg font-semibold">
                                    <span>Total</span>
                                    <span>{formatMoney(subtotal)}</span>
                                </div>
                                <button
                                    type="button"
                                    className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 text-sm font-semibold text-white transition hover:bg-zinc-800"
                                >
                                    <Check size={18} aria-hidden="true" />
                                    Preparar pedido
                                </button>
                            </div>
                        </div>
                    )}
                </aside>
            </section>
        </main>
    );
}

createRoot(document.getElementById('app')).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
