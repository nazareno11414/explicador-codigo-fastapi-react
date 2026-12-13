# explica.js: explicador de código con IA

Pegás un pedazo de JavaScript, elegís un nivel (principiante, intermedio o avanzado) y una IA te lo explica en castellano.

- **Backend:** Python + [FastAPI](https://fastapi.tiangolo.com/), conectado a [Groq](https://groq.com/) (IA gratuita).
- **Frontend:** React + Vite.

```
 React (navegador)          FastAPI (servidor)              Groq (la IA)
 fetch POST /api/explicar ─▶ valida { codigo, nivel }
                             arma el prompt  ─────────────▶ openai/gpt-oss-20b
 muestra la explicación ◀── { explicacion }  ◀───────────── texto
```

La clave de la IA vive solo en el backend, nunca en el navegador.

## Qué necesitás

- [Python](https://www.python.org/downloads/) 3.10 o más nuevo
- [Node.js](https://nodejs.org/) 20 o más nuevo
- Una clave gratis de Groq: creá una cuenta en https://console.groq.com y generá una en **API Keys**. Ojo: es **Groq** con q, no Grok.

## Cómo usarlo

### 1. Bajar el proyecto

```bash
git clone https://github.com/nazareno11414/explicador-codigo-fastapi-react.git
cd explicador-codigo-fastapi-react
```

### 2. Crear el `.env` (lo único que tenés que configurar)

Dentro de la carpeta `backend/`, creá un archivo llamado `.env` con estas dos líneas:

```
GROQ_API_KEY=tu_clave_de_groq
GROQ_MODEL=openai/gpt-oss-20b
```

También podés copiar `backend/.env.example`, renombrarlo a `.env` y pegar tu clave.

### 3. Levantar el backend (terminal 1)

```bash
cd backend
python -m venv .venv
```

Instalar las dependencias y arrancar el servidor:

**Windows**
```powershell
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m uvicorn main:app --reload --port 8000
```

**Mac / Linux**
```bash
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m uvicorn main:app --reload --port 8000
```

Para comprobar que anda, entrá a http://127.0.0.1:8000/docs.

### 4. Levantar el frontend (terminal 2)

```bash
cd frontend
npm install
npm run dev
```

Abrí http://localhost:5173 y listo.

> Las dos terminales tienen que quedar abiertas al mismo tiempo.

## Endpoints

| Método | Ruta | Qué hace |
| --- | --- | --- |
| `GET` | `/api/salud` | Devuelve `{"ok": "true"}` si el servidor está vivo |
| `POST` | `/api/explicar` | Recibe `{"codigo": "...", "nivel": "principiante" \| "intermedio" \| "avanzado"}` y devuelve `{"explicacion": "..."}` |

Errores posibles: **400** (código vacío o nivel inválido), **422** (falta un campo) y **502** (falló la consulta a Groq).

## Cambiar de modelo

Cambiá `GROQ_MODEL` en el `.env`. Por ejemplo, `openai/gpt-oss-120b` es más grande y explica mejor, pero es un poco más lento. Los modelos disponibles para tu cuenta están en https://console.groq.com/docs/models.

## Problemas comunes

- **Error 502 "Error en la consulta":** la clave está mal o el modelo no existe para tu cuenta. El detalle aparece en la terminal del backend.
- **"No se pudo conectar" / error raro en el frontend:** el backend no está corriendo. Revisá la terminal 1.
- **Cambié el `.env` y no toma los cambios:** cortá el backend con Ctrl + C y volvé a arrancarlo.

## Lo que aprendí

- Crear una API con FastAPI: rutas, `HTTPException`, validación con Pydantic y la página `/docs`.
- Conectar una IA real con la librería de Groq: los mensajes `system` y `user`.
- Guardar secretos en `.env` con `python-dotenv` y dejarlos fuera de git.
- `fetch` con `POST`, `headers` y `body` desde React.
- Que `fetch` no considera errores los 400 o 502: hay que revisar `response.ok` y hacer `throw` a mano.
- Manejar los estados de React: vacío, cargando, error y resultado.
- Usar el proxy de Vite para que el frontend le hable al backend sin problemas de CORS.
