import json
from pathlib import Path

from poke_api import fetch_pokemon


OUTPUT_FOLDER = Path(__file__).parent / "pokemon_data"
POKEMON_IDS = range(1, 16)


def format_value(value: object) -> str:
    if value is None:
        return "null\n"
    if isinstance(value, (dict, list)):
        return json.dumps(value, ensure_ascii=False, indent=2) + "\n"
    return f"{value}\n"


def main() -> None:
    pokemon_list = [fetch_pokemon(str(pokemon_id)) for pokemon_id in POKEMON_IDS]

    for pokemon in pokemon_list:
        folder_name = f"{pokemon['id']:03}-{pokemon['name'].lower().replace(' ', '-')}"
        pokemon_folder = OUTPUT_FOLDER / folder_name
        pokemon_folder.mkdir(parents=True, exist_ok=True)

        for field, value in pokemon.items():
            field_file = pokemon_folder / f"{field}.txt"
            field_file.write_text(format_value(value), encoding="utf-8")

    print(f"Se guardaron {len(pokemon_list)} Pokémon en: {OUTPUT_FOLDER}")


if __name__ == "__main__":
    main()
