# @countryclub/ui

Librería de componentes compartidos del Country Club. Construida con shadcn/ui, Radix UI y Tailwind CSS v4.

## Instalación

```bash
pnpm add @countryclub/ui
```

> El paquete se publica en GitHub Packages bajo el scope `@countryclub`. Configura el registro en el `.npmrc` de tu proyecto:
> ```
> @countryclub:registry=https://npm.pkg.github.com
> //npm.pkg.github.com/:_authToken=TU_GITHUB_TOKEN
> ```

## Configuración del proyecto consumidor

### 1. `next.config.ts`

```ts
const nextConfig = {
  transpilePackages: ["@countryclub/ui"],
}
export default nextConfig
```

### 2. `app/globals.css`

Los `@import` deben ir primero, en este orden:

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "@countryclub/ui/tokens.css";

@source "node_modules/@countryclub/ui/src";
@custom-variant dark (&:is(.dark *));
```

`tokens.css` incluye los tokens de color y tipografía del club, el `@theme inline` completo de Tailwind v4, los estilos base de shadcn/ui y los custom variants de shadcn. **No es necesario importar `shadcn/tailwind.css` por separado.**

### 3. Peer dependencies

`@countryclub/ui` requiere que el proyecto consumidor instale:

```bash
pnpm add cmdk sonner lucide-react radix-ui tailwindcss
```

Con pnpm en modo estricto también deben estar en `package.json`:

```json
"dependencies": {
  "cmdk": "^1.1.1",
  "sonner": "^2.0.7",
  "class-variance-authority": "^0.7.1",
  "clsx": "^2.1.1",
  "radix-ui": "^1.4.3",
  "tailwind-merge": "^3.6.0",
  "tw-animate-css": "^1.4.0"
}
```

---

## Componentes

### Sidebar

Barra lateral vertical colapsable (iconos ↔ texto). En mobile usa un drawer.

```tsx
import { Sidebar } from '@countryclub/ui'
import { Home, Users } from 'lucide-react'

const NAV_ITEMS = [
  { href: '/',           label: 'Inicio',     icon: Home },
  { href: '/directorio', label: 'Directorio', icon: Users },
]

export default function Layout({ children }) {
  return (
    <Sidebar
      logo={<img src="/logo.png" width={28} height={28} />}
      navItems={NAV_ITEMS}
      user={{ name: 'Juan', email: 'juan@club.com', avatarInitials: 'JD' }}
      onLogout={() => signOut()}
      defaultOpen={false}
    >
      {children}
    </Sidebar>
  )
}
```

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `logo` | `ReactNode` | — | Elemento logo en el header |
| `navItems` | `NavItem[]` | — | Lista de rutas |
| `user` | `SidebarUser` | — | Nombre, email e iniciales del usuario |
| `onLogout` | `() => void` | — | Callback al pulsar "Cerrar sesión" |
| `defaultOpen` | `boolean` | `false` | Estado inicial del sidebar |
| `children` | `ReactNode` | — | Contenido principal (va en el `SidebarInset`) |

En mobile (< 768px), el sidebar pasa a un drawer cerrado por defecto. El componente ya incluye una barra superior con su propio `SidebarTrigger` para abrirlo — no hace falta agregar un trigger aparte.

### Modal + useModal

Diálogo accesible con animación, backdrop, cierre por Escape y scroll interno.

```tsx
import { Modal, useModal } from '@countryclub/ui'

const modal = useModal()

<button onClick={modal.open}>Abrir</button>

<Modal
  isOpen={modal.isOpen}
  onClose={modal.close}
  title="Confirmar acción"
  description="Esta acción no se puede deshacer."
  size="md"
  footer={
    <div className="flex gap-2 justify-end w-full">
      <button onClick={modal.close}>Cancelar</button>
      <button onClick={modal.close}>Confirmar</button>
    </div>
  }
>
  <p>Contenido del modal.</p>
</Modal>
```

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `isOpen` | `boolean` | — | Controla visibilidad |
| `onClose` | `() => void` | — | Callback al cerrar |
| `title` | `string` | — | Título (color primario) |
| `description` | `string` | — | Subtítulo en gris |
| `children` | `ReactNode` | — | Cuerpo (scroll si supera 60vh) |
| `footer` | `ReactNode` | — | Pie con borde superior |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Ancho máximo |
| `showCloseButton` | `boolean` | `true` | Muestra/oculta el botón X |

### LoginPage

Formulario de login desacoplado de cualquier proveedor de autenticación.

```tsx
import { LoginPage } from '@countryclub/ui'

<LoginPage
  logo={<img src="/logo-verde.png" width={72} height={72} />}
  title="Directorio de Socios"
  subtitle="Inicia sesión para continuar"
  onLogin={async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw new Error('Correo o contraseña incorrectos')
    window.location.href = '/'
  }}
/>
```

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `logo` | `ReactNode` | — | Logo centrado arriba del formulario |
| `title` | `string` | `'Iniciar sesión'` | Título de la card |
| `subtitle` | `string` | — | Subtítulo |
| `onLogin` | `(email, password) => Promise<void>` | — | Lanza `Error` para mostrar mensaje de error |

### LoginCard

Pantalla de login modular con composición de slots. Permite armar cualquier combinación de inicio de sesión con Microsoft (Entra ID), solo email (magic link), o email + contraseña, sin propiedades condicionales.

**Caso 1 — Entra ID (Microsoft):**

```tsx
import { LoginCard } from '@countryclub/ui'
import Image from 'next/image'

<LoginCard
  logo={<Image src="/logo-cce.png" alt="CCE" width={180} height={72} priority />}
  logoCaption="Portal de Gestión de Cartera"
>
  <LoginCard.Header>
    <LoginCard.Title>Bienvenido</LoginCard.Title>
    <LoginCard.Subtitle>Inicia sesión para continuar</LoginCard.Subtitle>
  </LoginCard.Header>

  <LoginCard.SessionExpired message={isSessionExpired ? 'Tu sesión expiró por inactividad.' : undefined} />

  <LoginCard.MicrosoftButton onClick={handleSignIn} />

  <LoginCard.FooterNote>
    Usa tu cuenta corporativa del Country Club Ejecutivos (@countryclub.com.co) para acceder.
  </LoginCard.FooterNote>
</LoginCard>
```

**Caso 2 — Solo email (magic link para socios):**

```tsx
<LoginCard
  logo={<Image src="/logo-cce.png" alt="CCE" width={180} height={72} priority />}
  logoCaption="Portal de Socios — Estado de Cuenta"
  onSubmit={async (email) => {
    await sendMagicLink(email)
  }}
>
  <LoginCard.Header>
    <LoginCard.Title>Acceder a mi cuenta</LoginCard.Title>
    <LoginCard.Subtitle>Ingresa tu correo y te enviaremos un enlace de acceso.</LoginCard.Subtitle>
  </LoginCard.Header>

  <LoginCard.Form>
    <LoginCard.Email placeholder="correo@ejemplo.com" />
    <LoginCard.Error />
    <LoginCard.Submit>Enviar enlace de acceso</LoginCard.Submit>
  </LoginCard.Form>
</LoginCard>
```

**Caso 3 — Microsoft + fallback email/contraseña:**

```tsx
<LoginCard
  logo={<Image src="/logo-cce.png" alt="CCE" width={180} height={72} priority />}
  logoCaption="..."
  onSubmit={handleEmailLogin}
>
  <LoginCard.Header>
    <LoginCard.Title>Bienvenido</LoginCard.Title>
    <LoginCard.Subtitle>Inicia sesión para continuar</LoginCard.Subtitle>
  </LoginCard.Header>

  <LoginCard.MicrosoftButton onClick={handleSignIn} />
  <LoginCard.Divider />

  <LoginCard.Form>
    <LoginCard.Email />
    <LoginCard.Password />
    <LoginCard.Error />
    <LoginCard.Submit>Ingresar</LoginCard.Submit>
  </LoginCard.Form>
</LoginCard>
```

**Props de `<LoginCard>` (raíz):**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `logo` | `ReactNode` | — | Elemento logo sobre la tarjeta |
| `logoCaption` | `string` | — | Texto debajo del logo |
| `onSubmit` | `(email, password) => Promise<void>` | — | Requerido si se usa `<LoginCard.Form>` |
| `error` | `string` | — | Error externo; se muestra con `<LoginCard.Error />` |

**Slots disponibles:**

| Slot | Props | Descripción |
|---|---|---|
| `LoginCard.Header` | `children` | Agrupa Title + Subtitle con espaciado interno |
| `LoginCard.Title` | `children` | Heading `h1` |
| `LoginCard.Subtitle` | `children` | Párrafo secundario (`mt-1`) |
| `LoginCard.SessionExpired` | `message?: string` | Banner ámbar; no renderiza si `message` es falsy |
| `LoginCard.Error` | — | Muestra el error (prop `error` o excepción del `onSubmit`) |
| `LoginCard.MicrosoftButton` | `onClick`, `children?` | Botón con SVG de Microsoft; label por defecto "Iniciar sesión con Microsoft" |
| `LoginCard.Divider` | `label?` | Separador "o continúa con correo" |
| `LoginCard.Form` | `children` | Envuelve los campos en un `<form>`; conecta con `onSubmit` del contexto |
| `LoginCard.Email` | `placeholder?`, `label?`, `autoFocus?` | Input de correo |
| `LoginCard.Password` | `placeholder?`, `label?` | Input de contraseña con toggle mostrar/ocultar |
| `LoginCard.Submit` | `children?`, `loadingLabel?` | Botón submit; muestra spinner mientras `onSubmit` está en curso |
| `LoginCard.FooterNote` | `children` | Texto pequeño al pie de la tarjeta |

### Toaster

Wrapper de [sonner](https://sonner.emilkowal.ski/) con los estilos del club. Agregar una vez en el layout raíz.

```tsx
import { Toaster } from '@countryclub/ui'
import { toast } from '@countryclub/ui'

// En layout.tsx
<Toaster richColors position="bottom-right" />

// En cualquier componente cliente
toast.success('Guardado correctamente')
toast.error('Ocurrió un error')
toast.warning('Verifica los datos')
toast('Mensaje neutro')
```

`position` acepta: `"top-left"`, `"top-center"`, `"top-right"`, `"bottom-left"`, `"bottom-center"`, `"bottom-right"`. Todos los props de sonner se propagan directamente.

### Combobox

Select con búsqueda integrada. Implementado con el patrón shadcn `Popover` + `Command` (cmdk).

```tsx
import { Combobox } from '@countryclub/ui'

const OPCIONES = [
  { value: 'opt-1', label: 'Opción uno' },
  { value: 'opt-2', label: 'Opción dos' },
]

const [valor, setValor] = useState<string | null>(null)

<Combobox
  options={OPCIONES}
  value={valor}
  onChange={setValor}
  placeholder="Seleccionar..."
  searchPlaceholder="Buscar..."
  emptyLabel="— Sin selección —"
/>
```

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `options` | `ComboboxOption[]` | — | `{ value: string; label: string }[]` |
| `value` | `string \| null` | — | Valor seleccionado (controlado) |
| `onChange` | `(value: string \| null) => void` | — | Callback al seleccionar; recibe `null` al limpiar |
| `placeholder` | `string` | `'Seleccionar...'` | Texto cuando no hay selección |
| `searchPlaceholder` | `string` | `'Buscar...'` | Placeholder del input de búsqueda |
| `emptyLabel` | `string` | — | Si se provee, muestra una opción de limpieza al tope |
| `emptyMessage` | `string` | `'Sin resultados.'` | Texto cuando la búsqueda no arroja resultados |
| `disabled` | `boolean` | — | Deshabilita el control |
| `className` | `string` | — | Clases adicionales para el botón trigger |

### DatePicker & TimePicker

Selectores de fecha y hora con el patrón shadcn `Popover` + `Calendar` / `Select`.

```tsx
import { DatePicker, TimePicker } from '@countryclub/ui'

const [fecha, setFecha] = useState<Date | undefined>()
const [hora, setHora] = useState<string | undefined>()

<DatePicker value={fecha} onChange={setFecha} minDate={new Date()} />
<TimePicker value={hora} onChange={setHora} minuteStep={15} />
```

**`DatePicker`**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `value` | `Date` | — | Fecha seleccionada (controlado) |
| `onChange` | `(date: Date \| undefined) => void` | — | Callback al elegir una fecha |
| `placeholder` | `string` | `'Elegir fecha'` | Texto cuando no hay selección |
| `minDate` / `maxDate` | `Date` | — | Deshabilita días fuera del rango |
| `disabled` | `boolean` | — | Deshabilita el control |
| `className` | `string` | — | Clases adicionales para el botón trigger |

**`TimePicker`**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `value` | `string` | — | Hora en formato 24h `"HH:mm"` (controlado) |
| `onChange` | `(value: string \| undefined) => void` | — | Callback al elegir hora/minuto |
| `placeholder` | `string` | `'Elegir hora'` | Texto cuando no hay selección |
| `minuteStep` | `number` | `5` | Incremento de los minutos listados |
| `disabled` | `boolean` | — | Deshabilita el control |
| `className` | `string` | — | Clases adicionales para el botón trigger |

Ambos manejan su propio `Popover`, así que funcionan bien dentro de un `Modal` (z-index correcto).

### Kanban

Tablero drag-and-drop armado con `@dnd-kit`. Se compone por piezas: `KanbanProvider` maneja el estado de arrastre y expone los datos vía contexto; el resto son piezas de layout que se combinan libremente.

```tsx
import {
  KanbanProvider, KanbanBoard, KanbanHeader, KanbanCards, KanbanCard,
  KanbanToolbar, KanbanFilter,
} from '@countryclub/ui'

const COLUMNS = [
  { id: 'backlog', name: 'Backlog' },
  { id: 'progreso', name: 'En progreso' },
  { id: 'hecho', name: 'Hecho' },
]

const [items, setItems] = useState(INITIAL_ITEMS) // cada item: { id, name, column, ...resto libre }
const [projectFilter, setProjectFilter] = useState<string | null>(null)

<KanbanToolbar>
  <KanbanFilter label="Proyecto" options={proyectos} value={projectFilter} onChange={setProjectFilter} />
</KanbanToolbar>

<KanbanProvider
  id="mi-tablero"
  columns={COLUMNS}
  data={items}
  onDataChange={setItems}
  onDragEnd={() => toast.success('Tablero actualizado')}
>
  {(column) => (
    <KanbanBoard id={column.id} key={column.id}>
      <KanbanHeader count={items.filter(i => i.column === column.id).length}>
        {column.name}
      </KanbanHeader>
      <KanbanCards id={column.id}>
        {(item) => (
          <KanbanCard key={item.id} {...item} onClick={() => openDetail(item)} onRemove={() => handleDelete(item.id)}>
            <p className="m-0 text-sm font-medium">{item.name}</p>
          </KanbanCard>
        )}
      </KanbanCards>
    </KanbanBoard>
  )}
</KanbanProvider>
```

| Pieza | Props clave | Descripción |
|---|---|---|
| `KanbanProvider` | `columns`, `data`, `onDataChange`, `onDragStart/Over/End` | Contexto + `DndContext`. `children` es una función `(column) => ReactNode` — una vez por columna |
| `KanbanBoard` | `id`, `accent?` | Contenedor de una columna; resalta el borde cuando se arrastra algo encima |
| `KanbanHeader` | `count?`, `accent?` | Título de la columna con badge de conteo opcional |
| `KanbanCards` | `id`, `children: (item) => ReactNode` | Lista scrolleable de tarjetas de esa columna (filtra `data` por `column === id`) |
| `KanbanCard` | `id`, `name`, `accent?`, `onClick?`, `onRemove?` | Tarjeta arrastrable; si no le pasas `children`, muestra `name`. `onRemove` agrega un ícono de basura al hover |
| `KanbanToolbar` | — | Contenedor flex para los filtros |
| `KanbanFilter` | `label`, `options`, `value`, `onChange` | Dropdown de filtro con opción de limpiar (ícono X) |

- `accent` (en `KanbanBoard`, `KanbanHeader`, `KanbanCard`) acepta `'slate' | 'amber' | 'blue' | 'green' | 'violet' | 'rose' | 'primary'` para colorear una columna completa.
- `onDataChange` recibe el arreglo `data` ya reordenado/reasignado a la columna nueva — persiste ese arreglo como tu fuente de verdad.
- Cada item de `data` solo necesita `id`, `name` y `column`; el resto de propiedades son libres y se propagan a `KanbanCard` vía spread (`{...item}`).

### UserSearch

Input de búsqueda con sugerencias asíncronas (debounce incluido) y una fila de sugerencia genérica que muestra foto o iniciales según el dato que le pases.

```tsx
import { UserSearch } from '@countryclub/ui'

<UserSearch
  placeholder="Buscar socio..."
  onSearch={async (query) => {
    const res = await fetch(`/api/members?search=${query}`)
    const data = await res.json()
    return data.map(m => ({ id: m.code, title: m.name, subtitle: m.role })) // sin imageUrl → iniciales
  }}
  onSelect={(member) => console.log('Seleccionado:', member)}
/>
```

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `onSearch` | `(query: string) => Promise<T[]> \| T[]` | — | Se llama con el texto ya "debounceado" (`debounceMs`) una vez alcanza `minLength` |
| `onSelect` | `(item: T) => void` | — | Callback al elegir una sugerencia |
| `renderItem` | `(item: T) => ReactNode` | `SearchSuggestion` | Reemplaza la fila por defecto para personalizar el render |
| `getKey` | `(item: T) => string` | `item.id` | Identificador único de cada sugerencia |
| `debounceMs` | `number` | `350` | Espera antes de llamar a `onSearch` tras la última tecla |
| `minLength` | `number` | `2` | Largo mínimo del texto (recortado) para disparar la búsqueda |
| `placeholder` | `string` | `'Buscar usuario...'` | Placeholder del input |
| `emptyMessage` | `string` | `'Sin resultados.'` | Texto cuando la búsqueda no arroja nada |
| `loadingMessage` | `string` | `'Buscando...'` | Texto mientras `onSearch` está en curso |
| `disabled` | `boolean` | — | Deshabilita el input |
| `className` | `string` | — | Clases adicionales para el contenedor del input |

`T` es genérico — cualquier forma de dato que extienda:

```ts
interface SearchSuggestionData {
  id: string
  title: string
  subtitle?: string
  imageUrl?: string | null   // opcional: si no la mandas (o es null), se muestran iniciales
}
```

**La foto es opcional automáticamente.** El componente `SearchSuggestion` (usado por defecto, y exportado también por separado para reusarlo en tus propios `renderItem`) revisa `imageUrl`: si viene, muestra la imagen; si no viene o es `null`, calcula iniciales a partir de `title` y las muestra en un círculo. No hay ningún prop que "activar" — simplemente incluye o no `imageUrl` en los objetos que devuelve tu `onSearch`.

Las respuestas fuera de orden (una búsqueda vieja que responde tarde) se descartan automáticamente, así que no hay parpadeo de resultados obsoletos.

### ImageSlider

Carrusel de imágenes con flechas de navegación y puntos indicadores.

```tsx
import { ImageSlider } from '@countryclub/ui'

<ImageSlider
  images={[
    { src: '/fotos/salon.jpg',   alt: 'Salón principal' },
    { src: '/fotos/piscina.jpg', alt: 'Piscina' },
    { src: '/fotos/canchas.jpg', alt: 'Canchas' },
  ]}
/>
```

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `images` | `ImageSliderImage[]` | — | `{ src: string; alt?: string }[]` |
| `className` | `string` | — | Clases adicionales para el contenedor externo |
| `imageClassName` | `string` | — | Clases adicionales para cada `<img>` (p.ej. cambiar `aspect-video`) |

- Las imágenes se muestran en proporción `aspect-video` (`16:9`) por defecto.
- Los puntos solo aparecen cuando hay más de una imagen.
- La transición entre imágenes es un slide horizontal CSS (`translateX`), sin dependencias externas.

---

## Primitivos shadcn/ui exportados

Para uso avanzado también se exportan todos los primitivos directamente:

`Button`, `Badge`, `Card`, `Input`, `Textarea`, `Separator`, `Skeleton`, `Alert`, `Table` (y sub-componentes), `Dialog` (y sub-componentes), `Sheet` (y sub-componentes), `Tooltip` / `TooltipProvider`, `DropdownMenu` (y sub-componentes), `Popover` / `PopoverTrigger` / `PopoverContent` / `PopoverAnchor`, `Command` / `CommandInput` / `CommandList` / `CommandItem` / `CommandGroup` / `CommandEmpty` / `CommandSeparator` / `CommandDialog` / `CommandShortcut`, `Select` / `SelectTrigger` / `SelectValue` / `SelectContent` / `SelectItem` / `SelectGroup` / `SelectLabel` / `SelectSeparator`, `Calendar` / `CalendarDayButton`, `ScrollArea` / `ScrollBar`, y todos los primitivos del Sidebar shadcn (`SidebarProvider`, `SidebarContent`, `SidebarMenuButton`, etc.).

---

## Desarrollo local

```bash
npm run build   # compila TypeScript a dist/
```

Para enlazar como dependencia local en otro proyecto:

```json
"@countryclub/ui": "file:../ui-components-cce"
```

Con esta forma de enlace, `node_modules/@countryclub/ui` queda como junction directo a este repo — no hace falta copiar `dist/` a mano. Después de cada `npm run build` (o `pnpm run build`) alcanza con reiniciar el dev server del proyecto consumidor (Next.js no vigila cambios dentro de `node_modules`).

Luego ejecutar **TypeScript: Restart TS server** en VSCode (`Ctrl+Shift+P`) para limpiar la caché de tipos del editor.
