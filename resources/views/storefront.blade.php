<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="theme-color" content="#f7f6f2">

        <title>{{ config('app.name', 'Univalle Store') }}</title>

        @fonts
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/storefront-complete.jsx'])
    </head>
    <body>
        <div id="app"></div>

        <script>
            window.__STORE_DATA__ = {!! Illuminate\Support\Js::from($storefront) !!};
        </script>
    </body>
</html>
