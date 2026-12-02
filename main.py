"""API de la Pokédex. Ejecuta con: uvicorn main:app --reload."""

from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from poke_api import (
    PokeAPIConnectionError,
    PokemonNotFoundError,
    fetch_pokemon,
)


class PokemonResponse(BaseModel):
    id: int
    name: str
    height_m: float
    weight_kg: float
    types: list[str]
    stats: dict[str, int]
    abilities: list[str]
    image_url: str | None
    sound_url: str | None
    gif_url: str | None


app = FastAPI(title="Pokédex con PokeAPI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def search_pokemon(name: str) -> dict[str, Any]:
    try:
        return fetch_pokemon(name)
    except PokemonNotFoundError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error
    except PokeAPIConnectionError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error


@app.get("/pokemon", response_model=PokemonResponse)
def get_pokemon_by_query(name: str) -> dict[str, Any]:
    return search_pokemon(name)


@app.get("/pokemon/catalogo", response_model=list[PokemonResponse])
def get_first_15_pokemon() -> list[dict[str, Any]]:
    return [search_pokemon(str(pokemon_id)) for pokemon_id in range(1, 16)]


@app.get("/pokemon/{name}", response_model=PokemonResponse)
def get_pokemon_by_path(name: str) -> dict[str, Any]:
    return search_pokemon(name)
