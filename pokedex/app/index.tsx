import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { Image, ScrollView, Text, View, StyleSheet, Pressable } from "react-native";

interface Pokemon {
  name: string;
  image: string;
  imageBack: string;
  types: PokemonType[];
}

interface PokemonType {
  type: {
    name: string;
    url: string;
  };
}

const colorsByType: { [key: string]: string } = {
  fire: "#F08030",
  water: "#6890F0",
  grass: "#78C850",
  electric: "#F8D030",
  psychic: "#F85888",
  ice: "#98D8D8",
  dragon: "#7038F8",
  dark: "#705848",
  bug: "#A8B820",
  normal: "#A8A878",
  poison: "#A040A0",
  ground: "#E0C068",
  flying: "#A890F0",
  fighting: "#C03028",
  rock: "#B8A038",
  ghost: "#705898",
  fairy: "#EE99AC",
}

export default function Index() {

  const [pokemons, setPokemons] = useState<Pokemon[]>(() => []);

  console.log(JSON.stringify(pokemons[0], null, 2));
  useEffect(() => {
    fetchPokemon();
  }, []);
  async function fetchPokemon() {
    try {
      const response = await fetch("https://pokeapi.co/api/v2/pokemon/?limit=30");


      const data = await response.json();
      const detailedPokemons= await Promise.all(
        data.results.map(async (pokemon: any) => {
          const res = await fetch(pokemon.url);
          const details = await res.json();
          return {
            name: pokemon.name,
            image: details.sprites.front_default,
            imageBack: details.sprites.back_default,
            types: details.types,
          };
        })
      );
      setPokemons(detailedPokemons);

    } catch (e) {
      console.log(e);
    }
  }

  return (
  <ScrollView
    contentContainerStyle={{ 
        padding: 20,
        gap: 20,
    
    }}
  >
    {pokemons.map((pokemon) => (
      <Link 
      key={pokemon.name}
      href={{ pathname: "/details", params: { name: pokemon.name } }}
      style={{ 
              // @ts-ignore
            padding: 20,
            borderRadius: 10,
            backgroundColor: colorsByType[pokemon.types[0].type.name] + 90,}}>
          <View>



            <Text style={styles.name}>{pokemon.name}</Text>
            <Text style={styles.type}>{pokemon.types[0].type.name}</Text>
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
                <Image
                  source={{ uri: pokemon.image }}
                  style={{ width: 100, height: 100 }}
                />
                <Image
                  source={{ uri: pokemon.imageBack }}
                  style={{ width: 100, height: 100 }}
                />
              </View>
          </View>
      </Link>
    ))}
  </ScrollView>
  );
}


const styles = StyleSheet.create({
  name: {
    fontSize: 27,
    fontWeight: "bold",
    textAlign: "center",
  },
  type: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#555",
    textAlign: "center",
  },
});