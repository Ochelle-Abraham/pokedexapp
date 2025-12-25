import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Image, ScrollView, Text, View, StyleSheet } from "react-native";

export default function Details() {
    const params = useLocalSearchParams();

  return (
  <ScrollView
    contentContainerStyle={{ 
        gap: 20,
        padding: 20,
    }}>
        async (params:type) => {
            
        }
  </ScrollView>
  );
}


const styles = StyleSheet.create({});