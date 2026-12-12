from typing import Union

from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

app = FastAPI()

# Permite que el navegador pida el CSS y el JS desde /static/...
app.mount("/static", StaticFiles(directory="static"), name="static")


@app.get("/")
def pagina():
    return FileResponse("static/index.html")

@app.get("/items/{item_id}")
def read_item():
    return ("hola caca  ")


