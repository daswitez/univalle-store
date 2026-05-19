<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::query()->updateOrCreate(
            ['email' => 'admin@univallestore.test'],
            ['name' => 'Administrador Univalle', 'password' => 'password'],
        );

        $categories = collect([
            [
                'name' => 'Ropa',
                'slug' => 'ropa',
                'description' => 'Prendas institucionales para clases, ferias y eventos.',
            ],
            [
                'name' => 'Mochilas',
                'slug' => 'mochilas',
                'description' => 'Mochilas para laptop, libros y rutina universitaria.',
            ],
            [
                'name' => 'Conjuntos',
                'slug' => 'conjuntos',
                'description' => 'Kits y prendas combinadas para actividades del campus.',
            ],
            [
                'name' => 'Papeleria',
                'slug' => 'papeleria',
                'description' => 'Material academico y organizadores para estudiantes.',
            ],
        ])->mapWithKeys(fn (array $category) => [
            $category['slug'] => Category::query()->updateOrCreate(
                ['slug' => $category['slug']],
                $category,
            ),
        ]);

        collect([
            [
                'category_id' => $categories['ropa']->id,
                'name' => 'Polera Univalle Santa Cruz',
                'slug' => 'polera-univalle-santa-cruz',
                'description' => 'Algodon peinado, corte casual y detalle institucional.',
                'image_url' => 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
                'price_cents' => 9500,
                'stock' => 42,
                'is_featured' => true,
                'active' => true,
            ],
            [
                'category_id' => $categories['ropa']->id,
                'name' => 'Poleron campus Santa Cruz',
                'slug' => 'poleron-campus-santa-cruz',
                'description' => 'Tela abrigada, bolsillo frontal y acabado resistente.',
                'image_url' => 'https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?auto=format&fit=crop&w=900&q=80',
                'price_cents' => 16500,
                'stock' => 18,
                'is_featured' => true,
                'active' => true,
            ],
            [
                'category_id' => $categories['conjuntos']->id,
                'name' => 'Conjunto deportivo Univalle',
                'slug' => 'conjunto-deportivo-univalle',
                'description' => 'Chaqueta ligera y pantalon jogger para entrenamientos y viajes academicos.',
                'image_url' => 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80',
                'price_cents' => 28500,
                'stock' => 16,
                'is_featured' => true,
                'active' => true,
            ],
            [
                'category_id' => $categories['mochilas']->id,
                'name' => 'Mochila universitaria',
                'slug' => 'mochila-universitaria',
                'description' => 'Compartimiento para laptop, libros y material de laboratorio.',
                'image_url' => 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
                'price_cents' => 18500,
                'stock' => 24,
                'is_featured' => true,
                'active' => true,
            ],
            [
                'category_id' => $categories['mochilas']->id,
                'name' => 'Mochila ejecutiva Univalle',
                'slug' => 'mochila-ejecutiva-univalle',
                'description' => 'Perfil delgado, organizadores internos y acabado repelente al agua.',
                'image_url' => 'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=900&q=80',
                'price_cents' => 22500,
                'stock' => 12,
                'is_featured' => false,
                'active' => true,
            ],
            [
                'category_id' => $categories['papeleria']->id,
                'name' => 'Termo metalico Univalle',
                'slug' => 'termo-metalico-univalle',
                'description' => 'Acero inoxidable, tapa hermetica y capacidad para el dia completo.',
                'image_url' => 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80',
                'price_cents' => 7800,
                'stock' => 58,
                'is_featured' => false,
                'active' => true,
            ],
            [
                'category_id' => $categories['papeleria']->id,
                'name' => 'Cuaderno institucional',
                'slug' => 'cuaderno-institucional',
                'description' => 'Tapa dura, hojas rayadas y portada de la sede Santa Cruz.',
                'image_url' => 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=900&q=80',
                'price_cents' => 4200,
                'stock' => 70,
                'is_featured' => false,
                'active' => true,
            ],
        ])->each(fn (array $product) => Product::query()->updateOrCreate(
            ['slug' => $product['slug']],
            $product,
        ));
    }
}
