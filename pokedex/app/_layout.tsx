import { Stack } from "expo-router";

export default function RootLayout() {
  return (<Stack>
    <Stack.Screen name="index" options={{ title: "Pokedex Home" }} />
    <Stack.Screen name="details"
     options={{ 
      presentation: "formSheet",
      headerShown: true,
      headerTitle: "Details",
      headerTitleAlign: "center",
      headerBackButtonDisplayMode:"generic", 
      sheetAllowedDetents: [0.7, 0.9, 1],
      sheetGrabberVisible: true,
      }} 
    />
  </Stack>
  );
}
