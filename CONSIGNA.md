# Explicador de código: FastAPI + Groq + React

Pegás un pedazo de JavaScript, elegís un nivel (principiante, intermedio, avanzado) y una IA te lo explica en castellano.

```
 React (navegador)          FastAPI (tu servidor)            Groq (la IA)
 ─────────────────          ─────────────────────            ────────────
 fetch POST /api/explicar ─▶ recibe { codigo, nivel }
                             arma el prompt  ───────────────▶ llama-3.3-70b
                             recibe la respuesta ◀─────────── texto
 muestra la explicación ◀── devuelve { explicacion }
```

**¿Por qué hace falta un servidor en el medio?** Por la clave de Groq. Si la ponés en React, cualquiera la puede ver con F12 y gastarla. La clave vive **solamente** en el backend, en el archivo `.env`.

## Qué te dejé hecho

| Archivo | Qué es |
| --- | --- |
| `backend/requirements.txt` | Las librerías de Python (ya instaladas en `backend/.venv`) |
| `backend/.env.example` | Modelo del archivo con la clave |
| `frontend/` | Proyecto React creado con Vite, con las dependencias instaladas |
| `frontend/src/App.jsx` | **La maqueta**: el "HTML" de la app en JSX, sin lógica |
| `frontend/src/App.css`, `index.css` | Todos los estilos |
| `frontend/vite.config.js` | Un *proxy*: `fetch("/api/...")` desde React va directo a FastAPI |

**Lo que escribís vos:** `backend/main.py` entero y la lógica de `App.jsx`.

---

## Nivel 0: preparar todo

1. Creá una cuenta gratis en https://console.groq.com y generá una clave en **API Keys**.
2. Copiá `backend/.env.example` como `backend/.env` y pegá tu clave ahí.
3. Para correr el backend, abrí una terminal en `backend/` y ejecutá:
   ```powershell
   .venv\Scripts\python -m uvicorn main:app --reload --port 8000
   ```
   `main:app` significa "en el archivo `main.py`, la variable `app`". `--reload` reinicia el servidor cada vez que guardás.
4. Para correr el frontend, abrí **otra** terminal en `frontend/` y ejecutá:
   ```powershell
   npm run dev
   ```
   Abrí la dirección que te muestra (`http://localhost:5173`). Ya tenés que ver la maqueta.

> Siempre van a estar **las dos** terminales abiertas: una con Python y otra con Node.

---

## Nivel 1: tu primer endpoint con FastAPI

Creá `backend/main.py`:

- Importá `FastAPI` y creá la app: `app = FastAPI()`.
- Hacé un endpoint **GET** en `/api/salud` que devuelva `{"ok": True}`.
  - En FastAPI, una ruta es una función con un *decorador* arriba: `@app.get("/ruta")`.
  - Lo que la función devuelve (un diccionario) FastAPI lo convierte solo a JSON.

**Probalo:**
- Entrá a http://127.0.0.1:8000/api/salud y tenés que ver `{"ok":true}`.
- Entrá a http://127.0.0.1:8000/docs. **Esto es lo mejor de FastAPI**: te arma sola una página para probar tus endpoints sin escribir nada de frontend.

## Nivel 2: un POST que recibe datos (sin IA todavía)

- Definí con **Pydantic** la forma de lo que te van a mandar:
  ```python
  from pydantic import BaseModel

  class Pedido(BaseModel):
      codigo: str
      nivel: str
  ```
  Es como decir "el body tiene que traer `codigo` y `nivel`, los dos texto". Si falta alguno, FastAPI solo responde un **422** con el detalle del error.
- Hacé un endpoint **POST** en `/api/explicar` que reciba un `Pedido` (lo ponés como parámetro de la función con su tipo: `pedido: Pedido`).
- Por ahora devolvé una respuesta **falsa**: `{"explicacion": "Recibí X caracteres en nivel Y"}`.
- Validá:
  - Si `codigo` viene vacío (o solo espacios) → error **400**. Buscá `HTTPException` en FastAPI.
  - Si `nivel` no es `principiante`, `intermedio` o `avanzado` → error **400**.

**Probalo desde `/docs`**: tiene un botón *Try it out* donde escribís el JSON y lo mandás. Probá también mandarle cosas mal (sin `nivel`, código vacío) y fijate qué código de estado te devuelve.

> **Por qué sin IA primero:** si después algo falla, ya sabés que la parte de FastAPI anda y el problema está en Groq.

## Nivel 3: conectar con Groq

- Leé la clave del `.env` con `python-dotenv` (`load_dotenv()` al principio del archivo y después `os.getenv("GROQ_API_KEY")`).
- Así se usa la librería de Groq, según su documentación (https://console.groq.com/docs/quickstart):
  ```python
  from groq import Groq

  cliente = Groq(api_key="...")

  respuesta = cliente.chat.completions.create(
      model="openai/gpt-oss-20b",
      messages=[
          {"role": "system", "content": "Instrucciones de cómo se tiene que comportar"},
          {"role": "user", "content": "Lo que pregunta el usuario"},
      ],
  )

  texto = respuesta.choices[0].message.content
  ```
  - El mensaje `system` le dice a la IA **cómo** responder. El `user` es **qué** le preguntás.
  - Fijate que es lo mismo que te expliqué de las APIs REST: por debajo es un `POST` con tu clave en los headers y estos `messages` en el body. La librería lo hace por vos.
- Cambiá la respuesta falsa por la de verdad. El `system` tiene que cambiar según el nivel:
  - **principiante**: sin jerga, con analogías, línea por línea.
  - **intermedio**: qué hace cada bloque y por qué.
  - **avanzado**: corto, buenas prácticas, posibles errores o mejoras.
  - Pedile siempre que responda **en español** y **sin repetir el código entero**.
- Si Groq falla (clave mal, sin internet, límite de uso), envolvé la llamada en `try/except` y devolvé un **502** con un mensaje claro. Es el mismo `try/catch` de JS, con otro nombre.
- Leé también el modelo del `.env` (`GROQ_MODEL`) en vez de escribirlo fijo en el código.

**Probalo desde `/docs`** antes de tocar React.

## Nivel 4: React

Ahora sí, `App.jsx`. Lo que en JS vanilla eran variables + `render()`, en React son **estados**: cuando cambiás uno con su `set...`, React vuelve a dibujar solo.

1. Creá estos estados con `useState`: `codigo`, `nivel`, `explicacion`, `cargando`, `error`.
2. **Textarea controlado**: `value={codigo}` y `onChange` que actualice `codigo`.
3. **Contador**: mostrá `codigo.length / 3000` y sumale la clase `excedido` si se pasa.
4. **Niveles**: al hacer clic en un botón cambia `nivel`, y solo el elegido lleva la clase `activo`. Pista: no copies tres botones; armá un array con los tres niveles y usá `.map()` (acordate de la `key`).
5. **Submit del form**: `preventDefault`, y `fetch` **POST** a `/api/explicar` con:
   - `method: "POST"`
   - `headers: { "Content-Type": "application/json" }`
   - `body: JSON.stringify({ codigo, nivel })`
   - Revisá `response.ok` como siempre. Si no está ok, el mensaje de error de FastAPI viene en `data.detail`.
6. **Los 4 estados del panel derecho**: mostrá **uno solo** según corresponda (vacío, cargando, error o explicación). Usá `&&` o el ternario `? :` dentro del JSX. En la maqueta los dejé comentados para que veas las clases.
7. **Deshabilitá** el botón Explicar mientras carga, si el código está vacío o si se pasa de 3000.

> No necesitás `useEffect` para nada de esto: el fetch se dispara con un evento (el submit), no al cargar la página.

---

## Bonus (elegí los que quieras)

- **Validar el largo en el backend también.** El límite de 3000 en React se puede saltear (por ejemplo, desde `/docs`). En Pydantic podés poner `Field(max_length=3000)`.
- **Formato lindo:** la IA responde en Markdown (`**negrita**`, listas, bloques de código). Instalá `react-markdown` (`npm install react-markdown`) para mostrarlo con formato.
- **Botón "Copiar"** la explicación (`navigator.clipboard.writeText`).
- **Historial:** guardá las últimas 5 explicaciones en un estado (array) y mostrá una lista para volver a verlas. Después, que sobreviva al F5 con `localStorage`.
- **Streaming:** que el texto aparezca de a poco como en ChatGPT. Es más difícil: del lado de FastAPI es `StreamingResponse` con `stream=True` en Groq, y del lado de React leer el `response.body` en partes.

## Para cuando termines

- **Nunca subas el `.env`.** Ya está en el `.gitignore`, pero antes de hacer commit fijate con `git status` que no aparezca.
- Para que lo puedan ver otros vas a tener que subir el backend a algún lado (Render, Railway) y el frontend a otro (Vercel). Eso lo vemos aparte.
