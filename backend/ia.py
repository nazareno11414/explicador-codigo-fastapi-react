from groq import Groq
import os
from dotenv import load_dotenv

load_dotenv()

cliente =Groq(api_key=os.getenv("GROQ_API_KEY"))

def mensajeIA (nivel,mensaje):
    niveles={"principiante":"sin jerga, con analogías, línea por línea.","intermedio":"qué hace cada bloque y por qué.","avanzado":"corto, buenas prácticas, posibles errores o mejoras."}
    respuesta = cliente.chat.completions.create(
        model=os.getenv("GROQ_MODEL"),
        messages=[
            {"role": "system", "content": f"Explicame el codigo {niveles[nivel]} en español y sin repetirme el codigo" },
            {"role": "user", "content": mensaje},
        ],
    )
    texto = respuesta.choices[0].message.content
    return texto