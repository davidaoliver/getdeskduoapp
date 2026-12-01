import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Avatar, Button, Input, SectionHeader } from "../ui";
import { colors, fonts, borderRadius, spacing } from "../../lib/theme";
import type { Service } from "../../lib/types";
import ExpertiseMultiSelect from "./ExpertiseMultiSelect";
import AvailabilityEditor, { type Schedule } from "./AvailabilityEditor";

export type BarberFormValues = {
  display_name: string;
  bio: string;
  photo_url: string;
  services_offered: string[];
  schedule: Schedule;
};

type Props = {
  initial: BarberFormValues;
  services: Service[];
  saving?: boolean;
  submitLabel?: string;
  /** Pre-upload local URI: gets passed when the user picks a new photo. */
  onSubmit: (values: BarberFormValues, localPhotoUri?: string) => void;
};

export default function BarberForm({
  initial,
  services,
  saving,
  submitLabel = "Save",
  onSubmit,
}: Props) {
  const [name, setName] = useState(initial.display_name);
  const [bio, setBio] = useState(initial.bio);
  const [photoUrl, setPhotoUrl] = useState(initial.photo_url);
  const [localPhotoUri, setLocalPhotoUri] = useState<string | null>(null);
  const [expertise, setExpertise] = useState<string[]>(initial.services_offered);
  const [schedule, setSchedule] = useState<Schedule>(initial.schedule);

  const pickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (perm.status !== "granted") {
      Alert.alert(
        "Permission needed",
        "Allow photo library access to set a profile picture."
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (!result.canceled && result.assets[0]) {
      setLocalPhotoUri(result.assets[0].uri);
    }
  };

  const handleSubmit = () => {
    if (!name.trim()) {
      Alert.alert("Name required", "Please enter the barber's name.");
      return;
    }
    onSubmit(
      {
        display_name: name.trim(),
        bio: bio.trim(),
        photo_url: photoUrl,
        services_offered: expertise,
        schedule,
      },
      localPhotoUri ?? undefined
    );
  };

  const previewUri = localPhotoUri ?? photoUrl;

  return (
    <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <View style={styles.photoRow}>
        <Pressable onPress={pickPhoto} style={styles.photoButton}>
          <Avatar uri={previewUri} name={name} size="xl" />
          <View style={styles.photoBadge}>
            <Ionicons name="camera" size={16} color={colors.white} />
          </View>
        </Pressable>
        <View style={styles.nameInputWrap}>
          <Input
            label="Name"
            value={name}
            onChangeText={setName}
            placeholder="e.g. Sam Patel"
          />
        </View>
      </View>

      <Input
        label="Bio (optional)"
        value={bio}
        onChangeText={setBio}
        placeholder="Short intro shown to customers"
        multiline
        containerStyle={{ marginTop: spacing.lg }}
      />

      <View style={{ marginTop: spacing.lg }}>
        <ExpertiseMultiSelect
          services={services}
          value={expertise}
          onChange={setExpertise}
        />
      </View>

      <SectionHeader title="Weekly availability" />
      <AvailabilityEditor value={schedule} onChange={setSchedule} />

      <Button
        label={saving ? "Saving…" : submitLabel}
        size="lg"
        loading={saving}
        onPress={handleSubmit}
        containerStyle={{ marginTop: spacing.xl }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: spacing.lg,
    paddingBottom: spacing["3xl"],
  },
  photoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
  },
  photoButton: {
    position: "relative",
  },
  photoBadge: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  nameInputWrap: {
    flex: 1,
  },
});
