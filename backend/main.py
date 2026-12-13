from fastapi import FastAPI,HTTPException
from pydantic import BaseModel
from ia import mensajeIA
class Pedido(BaseModel):
      codigo: str
      nivel: str

niveles =["principiante","intermedio","avanzado"]

app=FastAPI()
@app.get("/api/salud")
async def root():
    return {"ok":"true"}

@app.post("/api/explicar")
async def crear_item(pedido: Pedido):
    if len(pedido.codigo.strip()) == 0:
        raise HTTPException(
            status_code=400,
            detail="Código inválido o no existente"
        )    
    if pedido.nivel not in niveles :
        raise HTTPException(
            status_code=400,
            detail="No hay nivel"
        )
    try:
        mensaje =  mensajeIA(pedido.nivel,pedido.codigo)
        return {"explicacion": mensaje}
    except Exception as e:
            print(str(e))
            raise HTTPException(
                
                status_code=502,
                detail=f"Error en la consulta:"
            )
    