import "./App.css";
import { useState } from "react";
export default function App() {
  const [codigo, setCodigo] = useState("");
  const [nivel, setNivel] = useState("Principiante");
  const [explicacion, setExplicacion] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const contador = codigo.length > 3000 ? "contador excedido" : "contador";
  const btnDisabled = contador === "contador" ? false : true;
  const niveles = ["Principiante", "Intermedio", "Avanzado"];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (codigo.trim().length != 0 && contador === "contador") {
      console.log("enviado");

      try {
        setCargando(true);
        setExplicacion("");
        setError("");
        const respuesta = await fetch("/api/explicar", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            codigo: codigo,
            nivel: nivel.toLowerCase(),
          }),
        });
        const data = await respuesta.json();
        if (!respuesta.ok) {
          throw new Error(data.detail);
        }
        setExplicacion(data.explicacion);
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    }
    return;
  };

  return (
    <div className="app">
      <header className="cabecera">
        <h1 className="logo">
          explica<span className="logo-punto">.js</span>
        </h1>
        <p className="bajada">
          Pegá código JavaScript y una IA te lo explica en castellano.
        </p>
      </header>

      <main className="paneles">
        {/* ───────── Panel izquierdo: el código ───────── */}
        <section className="panel">
          <div className="panel-barra">
            <span className="puntos">
              <i></i>
              <i></i>
              <i></i>
            </span>
            <span className="panel-titulo">tu-codigo.js</span>
          </div>

          <form className="formulario" onSubmit={handleSubmit}>
            <textarea
              className="editor"
              placeholder="Pegá acá tu código..."
              spellCheck="false"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
            ></textarea>

            <div className="controles">
              <div className="niveles">
                {niveles.map((e) => {
                  return (
                    <button
                      key={e}
                      type="button"
                      className={nivel === e ? "nivel activo" : "nivel"}
                      onClick={() => setNivel(e)}
                    >
                      {e}
                    </button>
                  );
                })}
              </div>

              <span className={contador}>{codigo.length} / 3000</span>

              <button
                type="submit"
                className="btn-explicar"
                disabled={
                  btnDisabled || cargando || codigo.trim().length === 0
                    ? true
                    : false
                }
              >
                Explicar
              </button>
            </div>
          </form>
        </section>

        {/* ───────── Panel derecho: la respuesta ───────── */}
        <section className="panel">
          <div className="panel-barra">
            <span className="panel-titulo">explicación</span>
          </div>

          <div className="respuesta">
            {explicacion.length === 0 && error.length === 0 && !cargando && (
              <div className="estado-vacio">
                <span className="estado-icono">{"{ }"}</span>
                <p>Acá va a aparecer la explicación.</p>
              </div>
            )}

            {cargando && (
              <div className="estado-cargando">
                <span className="spinner"></span>
                <p>Pensando…</p>
              </div>
            )}

            {error.length != 0 && (
              <div className="estado-error">
                <p>{error}</p>
              </div>
            )}

            {explicacion.length != 0 && (
              <div className="explicacion">{explicacion}</div>
            )}
          </div>
        </section>
      </main>

      <footer className="pie">FastAPI + Groq + React</footer>
    </div>
  );
}
