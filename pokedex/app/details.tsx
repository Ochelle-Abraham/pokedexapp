import { Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Image, ScrollView, Text, View, StyleSheet } from "react-native";

type PokemonType = { type: { name: string; url: string } };
type PokemonAbility = { ability: { name: string; url: string } };
type PokemonStat = { base_stat: number; stat: { name: string } };

type PokemonDetails = {
  id: number;
  name: string;
  height: number; // decimeters
  weight: number; // hectograms
  types: PokemonType[];
  abilities: PokemonAbility[];
  stats: PokemonStat[];
  sprites: {
    front_default: string | null;
    back_default: string | null;
    other?: { "official-artwork"?: { front_default: string | null } };
  };
};

type Species = { evolution_chain: { url: string } };

type EvoNode = {
  species: { name: string; url: string };
  evolves_to: EvoNode[];
};

type EvolutionChainResponse = { chain: EvoNode };

const colorsByType: Record<string, string> = {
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
  steel: "#B8B8D0",
};

function capitalize(s: string) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

function formatStatName(stat: string) {
  const map: Record<string, string> = {
    hp: "HP",
    attack: "Attack",
    defense: "Defense",
    "special-attack": "Sp. Atk",
    "special-defense": "Sp. Def",
    speed: "Speed",
  };
  return map[stat] ?? stat;
}

function flattenEvolutionChain(node: EvoNode): string[] {
  const result: string[] = [node.species.name];
  for (const child of node.evolves_to) {
    result.push(...flattenEvolutionChain(child));
  }
  return result;
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

// Simple “stat bar” percent (Pokémon base stats often < 180)
function statPercent(baseStat: number) {
  return clamp(baseStat / 180, 0, 1);
}

export default function Details() {
  const params = useLocalSearchParams();
  const nameParam = (params.name as string | undefined)?.toLowerCase();

  const [loading, setLoading] = useState(true);
  const [pokemon, setPokemon] = useState<PokemonDetails | null>(null);
  const [evolutions, setEvolutions] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const displayName = useMemo(
    () => (nameParam ? capitalize(nameParam) : "Details"),
    [nameParam]
  );

  useEffect(() => {
    if (!nameParam) return;

    let cancelled = false;

    async function fetchAll() {
      try {
        setLoading(true);
        setError(null);

        // Core details
        const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${nameParam}`);
        if (!res.ok) throw new Error("Failed to fetch Pokémon details");
        const details: PokemonDetails = await res.json();
        if (cancelled) return;
        setPokemon(details);

        // Species -> evolution chain
        const speciesRes = await fetch(
          `https://pokeapi.co/api/v2/pokemon-species/${nameParam}`
        );
        if (!speciesRes.ok) throw new Error("Failed to fetch Pokémon species");
        const species: Species = await speciesRes.json();

        const evoRes = await fetch(species.evolution_chain.url);
        if (!evoRes.ok) throw new Error("Failed to fetch evolution chain");
        const evoData: EvolutionChainResponse = await evoRes.json();

        const evoList = flattenEvolutionChain(evoData.chain);
        if (!cancelled) setEvolutions(evoList);
      } catch (e: any) {
        if (!cancelled) setError(e?.message ?? "Something went wrong");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchAll();
    return () => {
      cancelled = true;
    };
  }, [nameParam]);

  const primaryType = pokemon?.types?.[0]?.type?.name;
  const themeColor = primaryType ? colorsByType[primaryType] ?? "#999" : "#999";

  const artwork =
    pokemon?.sprites?.other?.["official-artwork"]?.front_default ??
    pokemon?.sprites?.front_default;

  return (
    <>
      <Stack.Screen options={{ title: displayName }} />

      <ScrollView contentContainerStyle={styles.container}>
        {loading && <Text style={styles.muted}>Loading…</Text>}
        {error && <Text style={styles.error}>{error}</Text>}

        {pokemon && (
          <>
            {/* HEADER CARD */}
            <View style={[styles.headerCard, { backgroundColor: themeColor }]}>
              <View style={{ flex: 1, gap: 8 }}>
                <Text style={styles.headerTitle}>
                  {capitalize(pokemon.name)}{" "}
                  <Text style={styles.headerSub}>#{pokemon.id}</Text>
                </Text>

                <View style={styles.badgeRow}>
                  {pokemon.types.map((t) => (
                    <View key={t.type.name} style={styles.badge}>
                      <Text style={styles.badgeText}>{capitalize(t.type.name)}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.metaRow}>
                  <View style={styles.metaPill}>
                    <Text style={styles.metaLabel}>Height</Text>
                    <Text style={styles.metaValue}>
                      {(pokemon.height / 10).toFixed(1)} m
                    </Text>
                  </View>

                  <View style={styles.metaPill}>
                    <Text style={styles.metaLabel}>Weight</Text>
                    <Text style={styles.metaValue}>
                      {(pokemon.weight / 10).toFixed(1)} kg
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.headerImgWrap}>
                {artwork ? (
                  <Image source={{ uri: artwork }} style={styles.headerImg} />
                ) : (
                  <Text style={styles.muted}>No image</Text>
                )}
              </View>
            </View>

            {/* ABILITIES CARD */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Abilities</Text>
              <Text style={styles.cardText}>
                {pokemon.abilities.map((a) => capitalize(a.ability.name)).join(", ")}
              </Text>
            </View>

            {/* STATS CARD */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Base Stats</Text>

              {pokemon.stats.map((s) => {
                const pct = statPercent(s.base_stat);

                return (
                  <View key={s.stat.name} style={styles.statRow}>
                    <View style={styles.statTop}>
                      <Text style={styles.statName}>{formatStatName(s.stat.name)}</Text>
                      <Text style={styles.statVal}>{s.base_stat}</Text>
                    </View>

                    <View style={styles.statTrack}>
                      <View
                        style={[
                          styles.statFill,
                          {
                            width: `${pct * 100}%`,
                            backgroundColor: themeColor,
                          },
                        ]}
                      />
                    </View>
                  </View>
                );
              })}
            </View>

            {/* EVOLUTION CARD */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Evolution Line</Text>
              {evolutions.length === 0 ? (
                <Text style={styles.muted}>No evolution data</Text>
              ) : (
                <Text style={styles.cardText}>
                  {evolutions.map(capitalize).join(" → ")}
                </Text>
              )}
            </View>

            {/* SPRITES CARD */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Sprites</Text>
              <View style={styles.spriteRow}>
                {pokemon.sprites.front_default && (
                  <View style={styles.spriteTile}>
                    <Image
                      source={{ uri: pokemon.sprites.front_default }}
                      style={styles.sprite}
                    />
                    <Text style={styles.spriteLabel}>Front</Text>
                  </View>
                )}
                {pokemon.sprites.back_default && (
                  <View style={styles.spriteTile}>
                    <Image
                      source={{ uri: pokemon.sprites.back_default }}
                      style={styles.sprite}
                    />
                    <Text style={styles.spriteLabel}>Back</Text>
                  </View>
                )}
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 14,
  },

  muted: { color: "#666" },
  error: { color: "crimson" },

  // Header card
  headerCard: {
    borderRadius: 16,
    padding: 14,
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: "white",
  },
  headerSub: {
    fontSize: 16,
    fontWeight: "800",
    opacity: 0.9,
  },
  headerImgWrap: {
    width: 130,
    height: 130,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.22)",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  headerImg: { width: 130, height: 130 },

  badgeRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.28)",
  },
  badgeText: { color: "white", fontWeight: "800" },

  metaRow: { flexDirection: "row", gap: 10, marginTop: 2, flexWrap: "wrap" },
  metaPill: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.22)",
    minWidth: 110,
  },
  metaLabel: { color: "white", opacity: 0.9, fontSize: 12, fontWeight: "700" },
  metaValue: { color: "white", fontSize: 14, fontWeight: "900" },

  // Standard card
  card: {
    backgroundColor: "#f2f2f2",
    padding: 14,
    borderRadius: 16,
    gap: 10,
  },
  cardTitle: { fontSize: 16, fontWeight: "900" },
  cardText: { fontSize: 14, fontWeight: "600", color: "#333" },

  // Stats
  statRow: { gap: 6, marginBottom: 10 },
  statTop: { flexDirection: "row", justifyContent: "space-between" },
  statName: { fontWeight: "800", color: "#333" },
  statVal: { fontWeight: "900", color: "#333" },
  statTrack: {
    height: 10,
    borderRadius: 999,
    backgroundColor: "#ddd",
    overflow: "hidden",
  },
  statFill: {
    height: 10,
    borderRadius: 999,
  },

  // Sprites
  spriteRow: { flexDirection: "row", gap: 12, flexWrap: "wrap" },
  spriteTile: {
    width: 140,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 10,
    alignItems: "center",
    gap: 6,
  },
  sprite: { width: 96, height: 96 },
  spriteLabel: { fontWeight: "800", color: "#333" },
});
