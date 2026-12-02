import requests
from typing import Any


POKE_API_URL = "https://pokeapi.co/api/v2/pokemon"


class PokemonNotFoundError(Exception):
    pass


class PokeAPIConnectionError(Exception):
    pass


def get_gif_url(sprites: dict[str, Any]) -> str | None:
    versions = sprites.get("versions", {})

    for version in versions.values():
        if not isinstance(version, dict):
            continue

        for game in version.values():
            if not isinstance(game, dict):
                continue

            gif_url = game.get("animated", {}).get("front_default")
            if gif_url:
                return gif_url

    return None


def fetch_pokemon(name: str) -> dict[str, Any]:
    pokemon_name = name.strip().lower().replace(" ", "-")
    if not pokemon_name:
        raise PokemonNotFoundError("Escribe el nombre o número de un Pokémon.")

    try:
        response = requests.get(f"{POKE_API_URL}/{pokemon_name}", timeout=10)
    except requests.exceptions.RequestException as error:
        raise PokeAPIConnectionError("No se pudo conectar con PokeAPI.") from error

    if response.status_code == 404:
        raise PokemonNotFoundError(f"No se encontró el Pokémon '{name}'.")
    if response.status_code != 200:
        raise PokeAPIConnectionError(
            f"PokeAPI respondió con el código {response.status_code}."
        )

    data = response.json()
    sprites = data.get("sprites", {})
    artwork = sprites.get("other", {}).get("official-artwork", {}).get("front_default")
    image_url = artwork or sprites.get("front_default")
    cries = data.get("cries", {})

    return {
        "id": data.get("id"),
        "name": data.get("name", "").replace("-", " ").title(),
        "height_m": data.get("height", 0) / 10,
        "weight_kg": data.get("weight", 0) / 10,
        "types": [
            item.get("type", {}).get("name", "")
            for item in data.get("types", [])
        ],
        "stats": {
            item.get("stat", {}).get("name", ""): item.get("base_stat", 0)
            for item in data.get("stats", [])
        },
        "abilities": [
            item.get("ability", {}).get("name", "").replace("-", " ").title()
            for item in data.get("abilities", [])
        ],
        "image_url": image_url,
        "sound_url": cries.get("latest") or cries.get("legacy"),
        "gif_url": get_gif_url(sprites),
    }
