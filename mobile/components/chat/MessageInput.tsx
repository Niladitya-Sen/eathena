import React, { useState } from "react";
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Keyboard,
} from "react-native";
import { Theme } from "@/constants/Theme";
import Feather from "@expo/vector-icons/Feather";

interface MessageInputProps {
  onSend: (message: string) => void;
  placeholder?: string;
}

export function MessageInput({
  onSend,
  placeholder = "Ask me anything about nutrition...",
}: Readonly<MessageInputProps>) {
  const [message, setMessage] = useState("");
  const [isRecording, setIsRecording] = useState(false);

  const handleSend = () => {
    if (message.trim()) {
      onSend(message.trim());
      setMessage("");
      Keyboard.dismiss();
    }
  };

  const handleVoice = () => {
    // Toggle recording state - in a real app, you would start/stop voice recording
    setIsRecording(!isRecording);
  };

  return (
    <View style={styles.container}>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={message}
          onChangeText={setMessage}
          placeholder={placeholder}
          placeholderTextColor={Theme.colors.gray[400]}
          multiline
          maxLength={500}
          returnKeyType="send"
          onSubmitEditing={handleSend}
          blurOnSubmit
        />
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.button, isRecording && styles.recordingButton]}
            onPress={handleVoice}
          >
            <Feather
              name="mic"
              size={20}
              color={isRecording ? Theme.colors.white : Theme.colors.gray[600]}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.button,
              styles.sendButton,
              !message.trim() && styles.disabledButton,
            ]}
            onPress={handleSend}
            disabled={!message.trim()}
          >
            <Feather
              name="send"
              size={20}
              color={
                message.trim() ? Theme.colors.white : Theme.colors.gray[400]
              }
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Theme.colors.gray[200],
    backgroundColor: Theme.colors.white,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: Theme.colors.gray[100],
    borderRadius: Theme.borderRadius.lg,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
  },
  input: {
    flex: 1,
    fontFamily: "Inter-Regular",
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.gray[800],
    maxHeight: 100,
    minHeight: 40,
    paddingTop: 8,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: Theme.spacing.sm,
  },
  button: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: Theme.spacing.sm,
  },
  sendButton: {
    backgroundColor: Theme.colors.primary,
  },
  disabledButton: {
    backgroundColor: Theme.colors.gray[300],
  },
  recordingButton: {
    backgroundColor: Theme.colors.error,
  },
});
