import { StrictMode, useEffect, useMemo, useState, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { motion, useMotionValue, useSpring, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
    ShoppingBag, 
    ArrowRight, 
    X, 
    Package, 
    Ruler, 
    Palette, 
    ShieldCheck, 
    MapPin, 
    Phone, 
    Truck,
    Sparkle,
    Star,
    PaperPlaneRight,
    Plus
} from '@phosphor-icons/react';
import '../css/app.css';

gsap.registerPlugin(ScrollTrigger);

const storeData = window.__STORE_DATA__ ?? { products: [], campus: 'Santa Cruz', currency: 'BOB' };
const fallbackColor = { name: 'Grafito', value: '#27272a' };

function formatMoney(cents) {
    return new Intl.NumberFormat('es-BO', {
        style: 'currency',
        currency: storeData.currency ?? 'BOB',
        minimumFractionDigits: 2,
    }).format((cents ?? 0) / 100);
}

function firstOption(product, type) {
    return product?.options?.[type]?.[0] ?? null;
}

function cartKey(productId, size, color) {
    return [productId, size, color?.name ?? 'Sin color'].join('::');
}

// MAGNETIC BUTTON COMPONENT (Framer Motion)
function MagneticButton({ children, onClick, className, href }) {
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const springX = useSpring(x, { stiffness: 150, damping: 15, mass: 0.1 });
    const springY = useSpring(y, { stiffness: 150, damping: 15, mass: 0.1 });

    function handleMouse(e) {
        const rect = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - (rect.left + rect.width / 2)) * 0.2);
        y.set((e.clientY - (rect.top + rect.height / 2)) * 0.2);
    }

    function handleMouseLeave() {
        x.set(0);
        y.set(0);
    }

    const Element = href ? 'a' : 'button';

    return (
        <motion.div
            onMouseMove={handleMouse}
            onMouseLeave={handleMouseLeave}
            style={{ x: springX, y: springY }}
            className="inline-block"
        >
            <Element 
                href={href} 
                onClick={onClick} 
                className={className}
            >
                {children}
            </Element>
        </motion.div>
    );
}

function App() {
    const products = storeData.products ?? [];
    const featured = products.find((product) => product.featured) ?? products[0];
    const [overlayProductId, setOverlayProductId] = useState(null);
    const [cart, setCart] = useState({});
    
    const overlayProduct = products.find((product) => product.id === overlayProductId) ?? null;
    const cartItems = useMemo(() => Object.values(cart), [cart]);
    const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

    function openProduct(product) {
        if (product) setOverlayProductId(product.id);
    }

    function addToCart(product, variant = {}) {
        const size = variant.size ?? firstOption(product, 'sizes') ?? 'Unica';
        const color = variant.color ?? firstOption(product, 'colors') ?? fallbackColor;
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

    function addConfiguredProduct(product, variant) {
        addToCart(product, variant);
        setOverlayProductId(null);
    }

    return (
        <main className="min-h-[100dvh] bg-zinc-50 font-sans text-zinc-950 selection:bg-red-800/20 selection:text-red-900 w-full overflow-x-hidden">
            <LiquidNav totalItems={totalItems} />
            <HeroSection featured={featured} onOpen={openProduct} />
            <InfiniteMarquee />
            <GaplessBento products={products} onOpen={openProduct} />
            <QualityAccordion />
            <DesireGSAPSection />
            <CommunityWall />
            <FlashDrops />
            <InteractiveFAQ />
            <ProductOverlay product={overlayProduct} onClose={() => setOverlayProductId(null)} onAdd={addConfiguredProduct} />
            <ActionFooter />
        </main>
    );
}

function LiquidNav({ totalItems }) {
    return (
        <div className="fixed top-6 left-1/2 z-50 w-full max-w-4xl -translate-x-1/2 px-4">
            <nav className="flex h-16 items-center justify-between rounded-full bg-white/70 px-6 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_8px_32px_rgba(0,0,0,0.04)] border border-white/20">
                <a href="#inicio" className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-red-800 text-xs font-bold text-white tracking-widest font-display">
                        UV
                    </span>
                    <span className="text-sm font-semibold tracking-tight">Univalle Store</span>
                </a>

                <div className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-600">
                    <a className="transition-colors hover:text-zinc-950" href="#bento">Colecciones</a>
                    <a className="transition-colors hover:text-zinc-950" href="#calidad">Calidad</a>
                    <a className="transition-colors hover:text-zinc-950" href="#legado">Legado</a>
                </div>

                <MagneticButton href="#checkout" className="flex h-10 items-center gap-2 rounded-full bg-zinc-950 px-4 text-sm font-semibold text-white transition-transform hover:bg-zinc-800">
                    <ShoppingBag size={18} weight="bold" />
                    <span>{totalItems}</span>
                </MagneticButton>
            </nav>
        </div>
    );
}

function HeroSection({ featured, onOpen }) {
    if (!featured) return null;

    return (
        <section id="inicio" className="relative min-h-[100dvh] w-full bg-zinc-950 pt-24 pb-16 px-4 sm:px-8 flex items-center">
            {/* Cinematic Background */}
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                <img 
                    src={featured.imageUrl || "https://picsum.photos/seed/univalle_hero/1920/1080"} 
                    alt="" 
                    className="h-full w-full object-cover opacity-40 grayscale mix-blend-luminosity" 
                />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_left_center,rgba(9,9,11,0.2)_0%,rgba(9,9,11,0.95)_100%)]" />
            </div>

            <div className="relative z-10 mx-auto w-full max-w-7xl">
                {/* Artistic Asymmetry Layout */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-16">
                    
                    <div className="max-w-4xl">
                        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-semibold tracking-widest text-zinc-300 uppercase mb-8">
                            <Sparkle size={14} weight="fill" className="text-red-600" />
                            Sede Santa Cruz
                        </div>
                        
                        <h1 className="font-display text-[clamp(3.5rem,7vw,6.5rem)] font-medium leading-[0.9] tracking-tighter text-white">
                            Tu identidad,<br />
                            diseñada para<br />
                            el día a día.
                        </h1>
                        
                        <p className="mt-8 max-w-xl text-lg leading-relaxed text-zinc-400">
                            Viste el prestigio universitario. Prendas institucionales pensadas para el confort académico, con retiro sin fricción en el campus.
                        </p>

                        <div className="mt-12 flex items-center gap-4">
                            <MagneticButton 
                                onClick={() => onOpen(featured)}
                                className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-white px-8 text-sm font-semibold text-zinc-950 transition-transform hover:scale-105"
                            >
                                Obtener mi Sudadera
                                <ArrowRight size={18} weight="bold" />
                            </MagneticButton>
                        </div>
                    </div>

                    {/* Offset Floating Image */}
                    <div className="hidden lg:block w-[400px] h-[500px] rounded-2xl overflow-hidden border border-white/10 shadow-2xl relative translate-y-12">
                        <img 
                            src={featured.imageUrl || "https://picsum.photos/seed/univalle_featured/800/1000"} 
                            alt="" 
                            className="absolute inset-0 w-full h-full object-cover" 
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 to-transparent" />
                        <div className="absolute bottom-6 left-6 right-6">
                            <p className="text-xs font-bold uppercase tracking-widest text-red-500 mb-2">Drop Destacado</p>
                            <h3 className="text-2xl font-display font-medium text-white">{featured.name}</h3>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

function InfiniteMarquee() {
    const items = [
        "MEDICINA SANTA CRUZ", "SOCIEDAD CIENTÍFICA", "INGENIERÍA DE SISTEMAS", 
        "SELECCIÓN DE FUTSAL", "CLUB DE ROBÓTICA", "ARQUITECTURA"
    ];
    // Create a very long array to ensure smooth seamless looping
    const repeatedItems = [...items, ...items, ...items, ...items];
    
    return (
        <div className="w-full overflow-hidden bg-red-800 py-5 flex whitespace-nowrap border-y border-red-900/50">
            <motion.div 
                className="flex gap-8 items-center shrink-0"
                animate={{ x: ["0%", "-50%"] }}
                transition={{ repeat: Infinity, ease: "linear", duration: 30 }}
            >
                {repeatedItems.map((item, i) => (
                    <div key={i} className="flex items-center gap-8 text-white font-display font-medium tracking-widest text-sm md:text-lg">
                        <span>{item}</span>
                        <Star size={16} weight="fill" className="text-red-400 opacity-60" />
                    </div>
                ))}
            </motion.div>
        </div>
    );
}

// BENTO GRID (Gapless, Dense)
function GaplessBento({ products, onOpen }) {
    if (products.length < 4) return null;
    const bentoItems = products.slice(0, 5);

    return (
        <section id="bento" className="py-32 md:py-48 px-4 sm:px-8 bg-zinc-50">
            <div className="mx-auto max-w-7xl">
                <div className="mb-16 flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <h2 className="font-display text-4xl md:text-6xl font-medium tracking-tight text-zinc-950 max-w-2xl">
                        Representa tu <span className="inline-block w-24 h-12 rounded-full align-middle bg-cover bg-center mx-2 shadow-inner" style={{backgroundImage: 'url(https://picsum.photos/seed/uv_inline/200/100)'}}></span> facultad.
                    </h2>
                    <p className="text-zinc-600 max-w-sm">
                        Colecciones diseñadas con precisión para cada aspecto de tu vida en Univalle.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 auto-rows-[320px] gap-4 grid-flow-dense">
                    {bentoItems.map((item, i) => {
                        let spanClass = "col-span-1 row-span-1";
                        if (i === 0) spanClass = "md:col-span-2 md:row-span-2";
                        if (i === 3) spanClass = "md:col-span-2 md:row-span-1";
                        if (i === 4) spanClass = "md:col-span-1 md:row-span-1";

                        return (
                            <motion.article 
                                key={item.id}
                                onClick={() => onOpen(item)}
                                className={`group relative overflow-hidden rounded-3xl bg-white shadow-sm border border-zinc-200 cursor-pointer ${spanClass}`}
                                whileHover={{ scale: 0.99 }}
                                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                            >
                                <img 
                                    src={item.imageUrl || `https://picsum.photos/seed/bento_${i}/800/800`} 
                                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" 
                                    alt="" 
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/70 via-zinc-950/20 to-transparent opacity-80" />
                                
                                <div className="absolute inset-0 p-6 flex flex-col justify-end">
                                    <div className="translate-y-4 transition-transform duration-500 ease-out group-hover:translate-y-0">
                                        <p className="text-xs font-bold tracking-widest uppercase text-zinc-300 mb-1">{item.category.name}</p>
                                        <h3 className="font-display text-2xl font-medium text-white mb-2">{item.name}</h3>
                                        <div className="flex items-center gap-2 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                                            <span className="text-sm font-semibold text-white bg-white/20 backdrop-blur-md px-3 py-1 rounded-full">
                                                {formatMoney(item.priceCents)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </motion.article>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

function QualityAccordion() {
    const [hoveredIndex, setHoveredIndex] = useState(0);
    const items = [
        { title: "Algodón de Alto Gramaje", desc: "Pensado para resistir las noches largas en la biblioteca y los cambios de clima en el campus. Fibras duraderas que no pierden estructura.", img: "quality_1" },
        { title: "Bordado de Alta Densidad", desc: "Escudos institucionales que no se desgastan. Precisión milimétrica para un relieve que soporta la rutina académica y los lavados frecuentes.", img: "quality_2" },
        { title: "Ajuste Contemporáneo", desc: "Cortes oversize y fits estructurados que modernizan el uniforme tradicional. Máxima movilidad para tu trayecto diario.", img: "quality_3" },
    ];

    return (
        <section id="calidad" className="py-32 bg-zinc-950 px-4 sm:px-8 text-white">
            <div className="mx-auto max-w-7xl">
                <div className="mb-16 max-w-2xl">
                    <h2 className="font-display text-4xl md:text-5xl font-medium tracking-tight mb-4">
                        Calidad que justifica <br/> la inversión.
                    </h2>
                    <p className="text-zinc-400">Confección premium diseñada específicamente para las exigencias de la vida universitaria. Adiós a las prendas descartables.</p>
                </div>

                <div className="flex flex-col md:flex-row h-[700px] md:h-[600px] gap-4">
                    {items.map((item, i) => (
                        <motion.div 
                            key={i}
                            onHoverStart={() => setHoveredIndex(i)}
                            className="relative overflow-hidden rounded-3xl cursor-pointer border border-white/10"
                            animate={{ flex: hoveredIndex === i ? 3 : 1 }}
                            transition={{ type: "spring", stiffness: 200, damping: 25 }}
                        >
                            <img src={`https://picsum.photos/seed/${item.img}/800/1000`} className="absolute inset-0 w-full h-full object-cover grayscale opacity-40 transition-all duration-700 hover:grayscale-0 hover:opacity-100 mix-blend-luminosity hover:mix-blend-normal" alt="" />
                            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/20 to-transparent" />
                            <div className="absolute bottom-8 left-8 right-8">
                                <h3 className="font-display text-2xl font-medium mb-3">{item.title}</h3>
                                <motion.div 
                                    className="overflow-hidden"
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ 
                                        height: hoveredIndex === i ? "auto" : 0, 
                                        opacity: hoveredIndex === i ? 1 : 0 
                                    }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <p className="text-zinc-300 text-sm leading-relaxed max-w-xs">{item.desc}</p>
                                </motion.div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}

// GSAP SCROLLTELLING SECTION
function DesireGSAPSection() {
    const sectionRef = useRef(null);
    const textRef = useRef(null);
    const pinRef = useRef(null);

    useEffect(() => {
        let ctx = gsap.context(() => {
            const words = textRef.current.querySelectorAll('.word');
            gsap.fromTo(words, 
                { opacity: 0.1 },
                {
                    opacity: 1,
                    stagger: 0.1,
                    scrollTrigger: {
                        trigger: textRef.current,
                        start: "top 80%",
                        end: "bottom 40%",
                        scrub: 1,
                    }
                }
            );

            ScrollTrigger.create({
                trigger: sectionRef.current,
                start: "top top",
                end: "bottom bottom",
                pin: pinRef.current,
                pinSpacing: false,
            });
        }, sectionRef);

        return () => ctx.revert();
    }, []);

    const paragraph = "No es solo ropa. Es el reflejo de tu esfuerzo, tus noches de estudio y el prestigio de pertenecer a una institución que transforma el futuro. Cada hilo cuenta tu historia en el campus.";
    const words = paragraph.split(' ');

    return (
        <section id="legado" ref={sectionRef} className="relative py-32 md:py-48 bg-zinc-50 text-zinc-950 min-h-[150vh]">
            <div className="mx-auto max-w-7xl px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-2 gap-16 relative">
                <div className="lg:h-screen lg:sticky lg:top-0 flex flex-col justify-center" ref={pinRef}>
                    <h2 className="font-display text-4xl md:text-6xl font-medium tracking-tight mb-8">
                        Forjando un<br/><span className="text-red-700">legado.</span>
                    </h2>
                    <p ref={textRef} className="text-2xl md:text-4xl font-display leading-tight max-w-lg">
                        {words.map((word, i) => (
                            <span key={i} className="word inline-block mr-2">{word}</span>
                        ))}
                    </p>
                </div>
                <div className="flex flex-col gap-8 pt-32 lg:pt-[50vh] pb-[20vh]">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="relative rounded-3xl overflow-hidden aspect-[4/5] bg-zinc-200 shadow-xl">
                            <img 
                                src={`https://picsum.photos/seed/uv_legacy_${i}/800/1000`} 
                                alt="" 
                                className="w-full h-full object-cover grayscale opacity-70 hover:grayscale-0 hover:opacity-100 transition-all duration-700" 
                            />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

function CommunityWall() {
    const constraintsRef = useRef(null);
    return (
        <section className="py-32 bg-white overflow-hidden border-t border-zinc-200">
            <div className="mx-auto max-w-7xl px-4 sm:px-8 mb-16">
                <h2 className="font-display text-4xl md:text-6xl font-medium tracking-tight text-zinc-950">
                    Cómo lo lleva <span className="text-red-700">Santa Cruz.</span>
                </h2>
                <p className="text-zinc-600 max-w-sm mt-4">
                    Etiqueta tus fotos en campus con #LegadoUnivalle para desbloquear drops secretos.
                </p>
            </div>
            
            <div className="w-full cursor-grab active:cursor-grabbing pl-4 sm:pl-8" ref={constraintsRef}>
                <motion.div 
                    drag="x" 
                    dragConstraints={{ left: -1500, right: 0 }}
                    dragElastic={0.1}
                    className="flex gap-6 w-max pr-8"
                >
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} className="w-[280px] h-[380px] md:w-[320px] md:h-[440px] shrink-0 rounded-3xl overflow-hidden pointer-events-none shadow-sm border border-zinc-100">
                            <img src={`https://picsum.photos/seed/uv_community_${i}/600/800`} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" />
                        </div>
                    ))}
                </motion.div>
            </div>
        </section>
    );
}

function FlashDrops() {
    return (
        <section className="py-24 bg-white px-4 sm:px-8 text-white">
            <div className="mx-auto max-w-5xl bg-zinc-950 rounded-[3rem] p-12 md:p-24 border border-zinc-800 text-center relative overflow-hidden shadow-2xl">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(153,27,27,0.15)_0%,transparent_70%)] pointer-events-none" />
                <div className="relative z-10">
                    <span className="inline-block border border-red-500/30 bg-red-500/10 text-red-500 text-xs font-bold tracking-widest uppercase px-4 py-1.5 rounded-full mb-8">
                        Círculo Interno
                    </span>
                    <h2 className="font-display text-4xl md:text-6xl font-medium mb-6 tracking-tight">
                        Acceso anticipado a Flash Drops.
                    </h2>
                    <p className="text-zinc-400 mb-12 max-w-lg mx-auto text-lg">
                        Recibe acceso 24 horas antes a colecciones de edición limitada y mercancía exclusiva. Solo para la comunidad estudiantil.
                    </p>
                    
                    <form className="flex flex-col sm:flex-row gap-4 justify-center max-w-lg mx-auto" onSubmit={(e) => e.preventDefault()}>
                        <input 
                            type="email" 
                            placeholder="Tu correo universitario..." 
                            className="h-14 px-6 rounded-full bg-zinc-900 border border-zinc-700 outline-none focus:border-red-600 transition-colors flex-grow text-sm placeholder-zinc-500"
                        />
                        <MagneticButton className="h-14 px-8 rounded-full bg-red-800 text-white font-semibold flex items-center justify-center gap-2 hover:bg-red-700 transition-colors shrink-0 shadow-lg shadow-red-900/20">
                            Suscribirme
                            <PaperPlaneRight size={18} weight="fill" />
                        </MagneticButton>
                    </form>
                </div>
            </div>
        </section>
    );
}

function InteractiveFAQ() {
    const faqs = [
        { q: "¿Puedo cambiar la talla si no me queda?", a: "Absolutamente. Tienes 48 horas tras retirar tu prenda para solicitar un cambio sujeto a stock en la misma sede. Solo acércate al punto de retiro con tu comprobante." },
        { q: "¿En cuánto tiempo recojo mi pedido en campus?", a: "Los pedidos confirmados antes del mediodía pueden ser retirados el mismo día a partir de las 16:00 hrs en la cafetería central de la Sede Santa Cruz." },
        { q: "¿Tienen envíos a domicilio o solo retiro?", a: "Actualmente priorizamos el retiro en campus para fortalecer la experiencia comunitaria, pero al momento del checkout puedes coordinar casos excepcionales." },
        { q: "¿Qué métodos de pago aceptan?", a: "Aceptamos pago al contado al retirar en caja, transferencia bancaria directa y pago mediante QR (Simple) para tu mayor comodidad." },
    ];
    
    return (
        <section className="py-32 bg-zinc-50 px-4 sm:px-8 border-t border-zinc-200">
            <div className="mx-auto max-w-3xl">
                <h2 className="font-display text-4xl md:text-5xl font-medium tracking-tight text-zinc-950 mb-12 text-center">
                    Preguntas Frecuentes
                </h2>
                <div className="border-t border-zinc-200">
                    {faqs.map((faq, i) => (
                        <FAQItem key={i} question={faq.q} answer={faq.a} />
                    ))}
                </div>
            </div>
        </section>
    );
}

function FAQItem({ question, answer }) {
    const [isOpen, setIsOpen] = useState(false);
    
    return (
        <div className="border-b border-zinc-200 overflow-hidden">
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="w-full py-6 flex items-center justify-between text-left focus:outline-none group"
            >
                <span className="font-medium text-lg text-zinc-900 group-hover:text-red-700 transition-colors">{question}</span>
                <motion.div animate={{ rotate: isOpen ? 45 : 0 }} className="text-zinc-400 group-hover:text-red-700 transition-colors">
                    <Plus size={20} weight="bold" />
                </motion.div>
            </button>
            <AnimatePresence>
                {isOpen && (
                    <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                    >
                        <p className="pb-6 text-zinc-600 leading-relaxed pr-12">
                            {answer}
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

function ActionFooter() {
    return (
        <footer className="bg-white py-32 md:py-48 px-4 border-t border-zinc-200">
            <div className="mx-auto max-w-5xl text-center flex flex-col items-center">
                <div className="w-16 h-16 rounded-2xl bg-red-800 text-white flex items-center justify-center font-display font-bold text-2xl mb-12 shadow-xl shadow-red-900/20">
                    UV
                </div>
                <h2 className="font-display text-5xl md:text-7xl font-medium tracking-tighter text-zinc-950 mb-8 max-w-3xl">
                    Sé parte del círculo.
                </h2>
                <p className="text-xl text-zinc-600 mb-12 max-w-lg">
                    Reclama tu sudadera oficial y únete a la comunidad estudiantil más exclusiva de Santa Cruz.
                </p>
                
                <MagneticButton href="#inicio" className="inline-flex h-16 items-center justify-center gap-3 rounded-full bg-red-800 px-10 text-lg font-semibold text-white transition-transform hover:bg-red-900 shadow-xl shadow-red-900/20">
                    Explorar Nueva Colección
                    <ArrowRight size={20} weight="bold" />
                </MagneticButton>
            </div>
        </footer>
    );
}

// PRODUCT OVERLAY (Refined, Liquid Glass)
function ProductOverlay({ product, onClose, onAdd }) {
    const [size, setSize] = useState('Unica');
    const [color, setColor] = useState(fallbackColor);

    useEffect(() => {
        if (product) {
            setSize(firstOption(product, 'sizes') ?? 'Unica');
            setColor(firstOption(product, 'colors') ?? fallbackColor);
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    }, [product]);

    if (!product) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6">
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-zinc-950/60 backdrop-blur-sm" 
                />

                <motion.div 
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "100%" }}
                    transition={{ type: "spring", damping: 25, stiffness: 200 }}
                    className="relative z-10 w-full max-w-5xl bg-white rounded-t-[2rem] sm:rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh]"
                >
                    <button 
                        onClick={onClose}
                        className="absolute top-6 right-6 z-20 w-10 h-10 bg-white/80 backdrop-blur rounded-full flex items-center justify-center text-zinc-900 hover:bg-zinc-100 transition-colors"
                    >
                        <X size={20} weight="bold" />
                    </button>

                    <div className="w-full md:w-1/2 bg-zinc-100 h-[40vh] md:h-auto relative">
                        <img 
                            src={product.imageUrl || "https://picsum.photos/seed/placeholder/800/800"} 
                            alt={product.name} 
                            className="w-full h-full object-cover"
                        />
                    </div>

                    <div className="w-full md:w-1/2 p-8 md:p-12 overflow-y-auto">
                        <span className="text-xs font-bold tracking-widest uppercase text-red-700">{product.category.name}</span>
                        <h2 className="font-display text-4xl font-medium text-zinc-950 mt-2 mb-4 leading-tight">{product.name}</h2>
                        <p className="text-zinc-600 mb-8">{product.description}</p>

                        <div className="text-3xl font-semibold text-zinc-950 mb-8">
                            {formatMoney(product.priceCents)}
                        </div>

                        {/* Variants */}
                        {product.options?.sizes && (
                            <div className="mb-8">
                                <span className="block text-xs font-bold tracking-widest uppercase text-zinc-500 mb-3">Talla</span>
                                <div className="flex gap-2">
                                    {product.options.sizes.map(s => (
                                        <button 
                                            key={s}
                                            onClick={() => setSize(s)}
                                            className={`h-12 min-w-[3rem] px-4 rounded-xl border-2 font-semibold transition-all ${size === s ? 'border-zinc-950 text-zinc-950' : 'border-zinc-200 text-zinc-600 hover:border-zinc-400'}`}
                                        >
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {product.options?.colors && (
                            <div className="mb-10">
                                <span className="block text-xs font-bold tracking-widest uppercase text-zinc-500 mb-3">Color</span>
                                <div className="flex gap-3">
                                    {product.options.colors.map(c => (
                                        <button 
                                            key={c.name}
                                            onClick={() => setColor(c)}
                                            className={`w-10 h-10 rounded-full border-2 transition-all flex items-center justify-center ${color.name === c.name ? 'border-zinc-950 scale-110' : 'border-transparent hover:scale-110'}`}
                                        >
                                            <span className="w-8 h-8 rounded-full shadow-inner" style={{ backgroundColor: c.value }} />
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <MagneticButton 
                            onClick={() => onAdd(product, { size, color })}
                            className="w-full h-14 rounded-full bg-zinc-950 text-white font-semibold flex items-center justify-center gap-2 transition-transform hover:bg-zinc-800"
                        >
                            <Package size={20} weight="fill" />
                            Agregar al pedido
                        </MagneticButton>
                        
                        <div className="mt-6 flex items-center justify-center gap-2 text-sm font-medium text-zinc-500">
                            <MapPin size={16} />
                            Retiro disponible en campus hoy
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}

createRoot(document.getElementById('app')).render(
    <StrictMode>
        <App />
    </StrictMode>
);
