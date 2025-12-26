# 📱 Pokédex Mobile App

A modern **Pokédex mobile application** built with **React Native** and **Expo Router** that allows users to browse Pokémon and view detailed statistics through a clean, card-based, type-themed interface. The app consumes live data from the **PokéAPI** and demonstrates scalable mobile app architecture, API integration, and UI design best practices.

---

## 🚀 Features

- Browse a list of Pokémon and navigate seamlessly to individual detail pages  
- View comprehensive Pokémon information, including:
  - Types (with type-based color theming)
  - Height and weight
  - Abilities
  - Base stats with visual stat bars
  - Sprites (front and back)
  - Evolution chains  
- Card-based UI optimized for readability and mobile user experience  
- Dynamic routing using URL parameters for Pokémon-specific detail views  
- Robust loading and error handling for API requests  

---

## 🛠️ Technologies Used

- **React Native**
- **Expo Router**
- **TypeScript**
- **JavaScript (ES6+)**
- **PokéAPI (REST API)**
- **React Hooks (useState, useEffect)**
- **Flexbox**
- **StyleSheet**

---

## 📂 Project Structure

```text
app/
├── index.tsx        # Home screen (Pokémon list)
├── details.tsx      # Pokémon details screen
├── _layout.tsx      # App layout and navigation stack
```

---

## 🔄 Data Flow & API Usage

### Home Screen
- Fetches a list of Pokémon from PokéAPI  
- Displays Pokémon names and sprites  
- Navigates to the details screen using dynamic route parameters  

### Details Screen
- Fetches Pokémon data using `/pokemon/{name}`  
- Fetches species data using `/pokemon-species/{name}`  
- Retrieves and parses evolution chains recursively  
- Renders data into structured UI cards  

---

## 🎨 UI & Design

- **Type-based theming**: Each Pokémon detail page adapts its primary color based on the Pokémon’s main type  
- **Card components**: Information is grouped into visually distinct cards (Stats, Abilities, Evolutions, Sprites)  
- **Stat visualization bars**: Base stats are represented visually to improve clarity and UX  

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js (v18+ recommended)
- Expo CLI
- Android Studio or Xcode (or Expo Go app)

### Steps

```bash
# Clone the repository
git clone https://github.com/your-username/pokedex-mobile-app.git

# Navigate into the project
cd pokedex-mobile-app

# Install dependencies
npm install

# Start the development server
npx expo start
```

You can then run the app on:
- An Android emulator  
- An iOS simulator  
- A physical device using the Expo Go app  

---

## 📈 Future Enhancements

- Search and filter Pokémon by name or type  
- Favorite Pokémon persistence using local storage  
- Paginated or infinite scrolling Pokémon list  
- Evolution cards with images and navigation  
- Dark mode support  
- Unit and integration testing  

---

## 🧠 Learning Outcomes

This project demonstrates:
- Mobile application development with React Native  
- Dynamic routing and navigation patterns  
- REST API consumption and async state management  
- Strong TypeScript typing for external APIs  
- Scalable UI component design for mobile apps  

---

## 📄 License

This project is for educational and portfolio purposes. Pokémon data and assets are provided by **PokéAPI** and belong to their respective owners.
