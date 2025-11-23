import { useTheme, useThemedStyles } from "@/hooks/use-theme";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { addToFavorites, removeFromFavorites } from "@/store/slices/favoritesSlice";
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
  Alert,
  Dimensions,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width, height } = Dimensions.get("window");

export default function DetailsScreen() {
  const { theme } = useTheme();
  const styles = useThemedStyles(createStyles);

  const { id } = useLocalSearchParams();
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { items } = useAppSelector((state) => state.transport);
  const { items: favoriteItems } = useAppSelector((state) => state.favorites);

  const item = items.find((i) => i.id === Number(id));
  const isFavorite = favoriteItems.some((f) => f.transportId === Number(id));

  if (!item) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Feather name="alert-circle" size={48} color={theme.colors.error} />
          <Text style={styles.errorTitle}>Item Not Found</Text>
          <Text style={styles.errorMessage}>The item you are searching for does not exist.</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const handleFavoritePress = () => {
    if (isFavorite) {
      dispatch(removeFromFavorites(item.id));
      Alert.alert("Removed", `${item.name} removed from favorites.`);
    } else {
      dispatch(addToFavorites(item));
      Alert.alert("Added", `${item.name} added to favorites.`);
    }
  };

  const handleBookNow = () => {
    if (item.type === "destination") {
      Alert.alert(
        "Get Directions",
        "This will open the maps app.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Open Maps", onPress: () => console.log("Maps…") },
        ]
      );
    } else {
      router.push({
        pathname: "/booking",
        params: { id: item.id.toString() },
      } as any);
    }
  };

  const getStatusColor = (status: string) => {
    const s: { [key: string]: string } = {
      active: "#34C759",
      delayed: "#FF9500",
      cancelled: theme.colors.error,
      upcoming: "#5856D6",
      popular: theme.colors.primary,
    };
    return s[status] || theme.colors.primary;
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "bus": return "truck";
      case "train": return "navigation";
      case "metro": return "zap";
      case "flight": return "send";
      case "destination": return "map-pin";
      default: return "circle";
    }
  };

  const InfoRow = ({ icon, label, value }: any) => (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Feather name={icon} size={20} color={theme.colors.primary} />
      </View>
      <View style={styles.infoText}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value || "N/A"}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        
        {/* HEADER IMAGE */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: item.image }} style={styles.headerImage} contentFit="cover" />

          {/* TOP BUTTONS */}
          <View style={styles.headerOverlay}>
            <View style={{ flex: 1 }} />
            <TouchableOpacity style={styles.circleBtn} onPress={handleFavoritePress}>
              <Feather name="heart" size={24} color={isFavorite ? theme.colors.error : "#fff"} />
            </TouchableOpacity>
          </View>

          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
        </View>

        {/* CONTENT SECTIONS */}
        <View style={styles.content}>

          {/* TITLE */}
          <View style={styles.section}>
            <Text style={styles.title}>{item.name}</Text>
            <Text style={styles.description}>{item.description}</Text>

            {item.rating && (
              <View style={styles.ratingContainer}>
                <Feather name="star" size={16} color="#FFD700" />
                <Text style={styles.rating}>{item.rating}/5.0</Text>
              </View>
            )}
          </View>

          {/* DETAILS */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {item.type === "destination" ? "Location Details" : "Journey Details"}
            </Text>

            {item.type === "destination" ? (
              <>
                <InfoRow icon="map-pin" label="Destination" value={item.destination} />
                {item.rating && <InfoRow icon="star" label="Rating" value={`${item.rating} / 5`} />}
              </>
            ) : (
              <>
                <InfoRow icon="navigation" label="From" value={item.from} />
                <InfoRow icon="flag" label="To" value={item.to} />
                {item.departure && <InfoRow icon="clock" label="Departure" value={item.departure} />}
                {item.arrival && <InfoRow icon="clock" label="Arrival" value={item.arrival} />}
                {item.duration && <InfoRow icon="watch" label="Duration" value={item.duration} />}
                {item.operator && <InfoRow icon="truck" label="Operator" value={item.operator} />}
                {item.price && <InfoRow icon="dollar-sign" label="Price" value={`LKR ${item.price}`} />}
              </>
            )}
          </View>

          {/* TYPE */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Transport Type</Text>
            <View style={styles.typeContainer}>
              <View style={styles.typeIcon}>
                <Feather name={getTypeIcon(item.type)} size={24} color={theme.colors.primary} />
              </View>
              <Text style={styles.typeText}>
                {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
              </Text>
            </View>
          </View>

          {/* FEATURES */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Features</Text>
            <View style={styles.featuresGrid}>
              {[
                { icon: "wifi" as const, label: "Wi-Fi" },
                { icon: "thermometer" as const, label: "AC" },
                { icon: "shield" as const, label: "Safety" },
                { icon: "clock" as const, label: "On Time" },
              ].map((f, i) => (
                <View key={i} style={styles.featureRow}>
                  <Feather name={f.icon} size={18} color={theme.colors.primary} />
                  <Text style={styles.featureLabel}>{f.label}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* BOTTOM BUTTONS */}
      <View style={styles.bottomActions}>
        <TouchableOpacity
          style={[
            styles.favoriteBottomButton,
            { borderColor: isFavorite ? theme.colors.error : theme.colors.primary },
          ]}
          onPress={handleFavoritePress}
        >
          <Feather
            name="heart"
            size={20}
            color={isFavorite ? theme.colors.error : theme.colors.primary}
          />
          <Text
            style={[
              styles.favoriteBottomButtonText,
              { color: isFavorite ? theme.colors.error : theme.colors.primary },
            ]}
          >
            {isFavorite ? "Saved" : "Save"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.bookButton} onPress={handleBookNow}>
          <Text style={styles.bookButtonText}>
            {item.type === "destination" ? "Get Directions" : "Book Now"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

/* ---------------- STYLES (THEME-BASED) ---------------- */
const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },

    /* HEADER */
    imageContainer: {
      position: "relative",
    },
    headerImage: {
      width,
      height: height * 0.4,
    },
    headerOverlay: {
      position: "absolute",
      top: 50,
      left: 0,
      right: 0,
      paddingHorizontal: 20,
      flexDirection: "row",
      justifyContent: "space-between",
    },
    circleBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: "rgba(0,0,0,0.50)",
      justifyContent: "center",
      alignItems: "center",
    },
    statusBadge: {
      position: "absolute",
      bottom: 20,
      right: 20,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
    },
    statusText: {
      color: "#fff",
      fontSize: 12,
      fontWeight: "600",
    },

    /* CONTENT */
    content: {
      marginTop: -20,
      backgroundColor: theme.colors.background,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      paddingTop: 20,
    },

    section: {
      marginHorizontal: 20,
      marginBottom: 16,
      padding: 20,
      backgroundColor: theme.colors.surface,
      borderRadius: 16,
      shadowColor: theme.colors.shadow,
      shadowOpacity: 0.15,
      elevation: 3,
    },

    title: {
      fontSize: theme.fontSize.xl,
      fontWeight: "bold",
      color: theme.colors.text,
    },
    description: {
      fontSize: theme.fontSize.md,
      marginTop: 6,
      color: theme.colors.textSecondary,
    },

    ratingContainer: { flexDirection: "row", marginTop: 8, alignItems: "center" },
    rating: { marginLeft: 6, fontSize: 16, color: theme.colors.text },

    sectionTitle: {
      fontSize: theme.fontSize.lg,
      fontWeight: "600",
      marginBottom: 16,
      color: theme.colors.text,
    },

    /* INFO ROWS */
    infoRow: {
      flexDirection: "row",
      marginBottom: 14,
      alignItems: "center",
    },
    infoIcon: {
      width: 44,
      height: 44,
      borderRadius: 12,
      backgroundColor: theme.colors.primary + "20",
      justifyContent: "center",
      alignItems: "center",
      marginRight: 12,
    },
    infoText: { flex: 1 },
    infoLabel: { fontSize: 14, color: theme.colors.textSecondary },
    infoValue: { fontSize: 16, fontWeight: "600", color: theme.colors.text },

    /* TYPE */
    typeContainer: {
      flexDirection: "row",
      alignItems: "center",
    },
    typeIcon: {
      width: 50,
      height: 50,
      borderRadius: 16,
      backgroundColor: theme.colors.primary + "20",
      justifyContent: "center",
      alignItems: "center",
      marginRight: 14,
    },
    typeText: {
      fontSize: theme.fontSize.lg,
      color: theme.colors.text,
      fontWeight: "600",
    },

    /* FEATURES */
    featuresGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
    },
    featureRow: {
      width: "50%",
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 12,
    },
    featureLabel: {
      marginLeft: 8,
      color: theme.colors.textSecondary,
      fontSize: theme.fontSize.md,
    },

    /* BOTTOM BUTTONS */
    bottomActions: {
      flexDirection: "row",
      justifyContent: "space-between",
      padding: 20,
      backgroundColor: theme.colors.surface,
      borderTopWidth: 0.5,
      borderColor: theme.colors.border,
    },
    favoriteBottomButton: {
      flex: 1,
      marginRight: 10,
      borderWidth: 2,
      borderRadius: 12,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 12,
    },
    favoriteBottomButtonText: {
      marginLeft: 8,
      fontSize: 16,
      fontWeight: "600",
    },
    bookButton: {
      flex: 1,
      backgroundColor: theme.colors.primary,
      paddingVertical: 14,
      borderRadius: 12,
      justifyContent: "center",
      alignItems: "center",
    },
    bookButtonText: {
      color: "#fff",
      fontWeight: "700",
      fontSize: 16,
    },

    /* ERROR STATE */
    errorContainer: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
    errorTitle: { fontSize: 22, fontWeight: "bold", marginTop: 10, color: theme.colors.error },
    errorMessage: { marginTop: 4, color: theme.colors.textSecondary },
    backButton: {
      marginTop: 20,
      backgroundColor: theme.colors.primary,
      paddingHorizontal: 24,
      paddingVertical: 10,
      borderRadius: 10,
    },
    backButtonText: { color: "#fff", fontWeight: "600" },
  });
