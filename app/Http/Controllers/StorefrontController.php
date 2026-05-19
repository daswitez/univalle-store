<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Support\Facades\Schema;
use Throwable;

class StorefrontController extends Controller
{
    public function __invoke()
    {
        return view('storefront', [
            'storefront' => [
                'products' => $this->products(),
                'campus' => 'Santa Cruz',
                'currency' => 'BOB',
            ],
        ]);
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function products(): array
    {
        try {
            if (! Schema::hasTable('products')) {
                return $this->fallbackProducts();
            }

            return Product::query()
                ->with('category')
                ->where('active', true)
                ->orderByDesc('is_featured')
                ->orderBy('name')
                ->get()
                ->map(fn (Product $product) => [
                    'id' => $product->id,
                    'name' => $product->name,
                    'slug' => $product->slug,
                    'description' => $product->description,
                    'priceCents' => $product->price_cents,
                    'stock' => $product->stock,
                    'featured' => $product->is_featured,
                    'imageUrl' => $product->image_url,
                    'options' => $this->optionsFor($product),
                    'category' => [
                        'name' => $product->category?->name ?? 'Tienda',
                        'slug' => $product->category?->slug ?? 'tienda',
                    ],
                ])
                ->all();
        } catch (Throwable) {
            return $this->fallbackProducts();
        }
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function fallbackProducts(): array
    {
        return [
            [
                'id' => 1,
                'name' => 'Polera Univalle Santa Cruz',
                'slug' => 'polera-univalle-santa-cruz',
                'description' => 'Algodon peinado, corte casual y detalle institucional.',
                'priceCents' => 9500,
                'stock' => 42,
                'featured' => true,
                'imageUrl' => 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
                'options' => $this->defaultWearOptions(),
                'category' => ['name' => 'Ropa', 'slug' => 'ropa'],
            ],
            [
                'id' => 2,
                'name' => 'Mochila universitaria',
                'slug' => 'mochila-universitaria',
                'description' => 'Compartimiento para laptop, libros y material de laboratorio.',
                'priceCents' => 18500,
                'stock' => 24,
                'featured' => true,
                'imageUrl' => 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
                'options' => $this->bagOptions(),
                'category' => ['name' => 'Accesorios', 'slug' => 'accesorios'],
            ],
            [
                'id' => 3,
                'name' => 'Termo metalico Univalle',
                'slug' => 'termo-metalico-univalle',
                'description' => 'Acero inoxidable, tapa hermetica y capacidad para el dia completo.',
                'priceCents' => 7800,
                'stock' => 58,
                'featured' => false,
                'imageUrl' => 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80',
                'options' => $this->accessoryOptions(),
                'category' => ['name' => 'Accesorios', 'slug' => 'accesorios'],
            ],
        ];
    }

    /**
     * @return array{sizes: array<int, string>, colors: array<int, array{name: string, value: string}>}
     */
    private function optionsFor(Product $product): array
    {
        $slug = "{$product->slug} {$product->category?->slug}";

        if (str_contains($slug, 'mochila')) {
            return $this->bagOptions();
        }

        if (str_contains($slug, 'termo') || str_contains($slug, 'cuaderno')) {
            return $this->accessoryOptions();
        }

        return $this->defaultWearOptions();
    }

    /**
     * @return array{sizes: array<int, string>, colors: array<int, array{name: string, value: string}>}
     */
    private function defaultWearOptions(): array
    {
        return [
            'sizes' => ['XS', 'S', 'M', 'L', 'XL'],
            'colors' => [
                ['name' => 'Rojo Univalle', 'value' => '#991b1b'],
                ['name' => 'Grafito', 'value' => '#27272a'],
                ['name' => 'Blanco humo', 'value' => '#f4f4f5'],
            ],
        ];
    }

    /**
     * @return array{sizes: array<int, string>, colors: array<int, array{name: string, value: string}>}
     */
    private function bagOptions(): array
    {
        return [
            'sizes' => ['Compacta', 'Regular', 'Laptop 15"'],
            'colors' => [
                ['name' => 'Grafito', 'value' => '#27272a'],
                ['name' => 'Rojo Univalle', 'value' => '#991b1b'],
                ['name' => 'Arena', 'value' => '#d6c6a8'],
            ],
        ];
    }

    /**
     * @return array{sizes: array<int, string>, colors: array<int, array{name: string, value: string}>}
     */
    private function accessoryOptions(): array
    {
        return [
            'sizes' => ['Unica'],
            'colors' => [
                ['name' => 'Rojo Univalle', 'value' => '#991b1b'],
                ['name' => 'Grafito', 'value' => '#27272a'],
                ['name' => 'Natural', 'value' => '#e7dfd1'],
            ],
        ];
    }
}
