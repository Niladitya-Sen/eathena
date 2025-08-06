import ChatMessageComponent from "@/components/chat/ChatMessage";
import { MessageInput } from "@/components/chat/MessageInput";
import { Theme } from "@/constants/Theme";
import { useAuthContext } from "@/context/AuthContext";
import { ChatMessage } from "@/types";
import { fetchWithToken } from "@/utils/fetch-with-token";
import dayjs from "dayjs";
import { useFocusEffect } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  View
} from "react-native";
import "react-native-get-random-values";
import { v4 as uuidv4 } from "uuid";

export default function ChatScreen() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const messagesRef = useRef<ChatMessage[]>([]);
  const flatListRef = useRef<FlatList>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuthContext();

  useFocusEffect(
    useCallback(() => {
      (async () => {
        try {
          if (messages.length > 0) return; // Prevent refetching if messages are already loaded

          const response = await fetchWithToken("chat");
          if (!response.ok) {
            console.error("Failed to fetch chat messages");
            return;
          }
          const data: {
            message: string;
            role: "USER" | "ASSISTANT";
            id: number;
            createdAt: Date;
          }[] = await response.json();

          setMessages(data.map((msg) => ({
            id: uuidv4(),
            role: msg.role === "USER" ? "user" : "assistant",
            content: msg.message,
            timestamp: dayjs(msg.createdAt).toISOString(),
          })));
        } catch (error) {
          console.error("Error fetching chat messages:", error);
          Alert.alert("Error", "Failed to load chat messages. Please try again later.");
        }
      })();
    }, [])
  );

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const handleSendMessage = async (content: string) => {
    try {
      if (!content.trim()) return;

      setIsLoading(true);

      const userMessage: ChatMessage = {
        id: uuidv4(),
        role: "user",
        content,
        timestamp: new Date().toISOString(),
      };

      const updatedMessages = [
        ...messagesRef.current,
        userMessage,
        {
          id: uuidv4(),
          role: "assistant",
          content: "",
          timestamp: new Date().toISOString(),
        } as ChatMessage
      ];

      setMessages(updatedMessages);
      messagesRef.current = updatedMessages;

      if (!user) {
        console.warn("User is not authenticated. Cannot send message.");
        setIsLoading(false);
        return;
      }

      const response = await fetchWithToken(`chat`, {
        method: "POST",
        body: JSON.stringify({
          messages: updatedMessages.filter(({ content }) => content.trim().length !== 0).map(({ role, content }) => ({
            role,
            content,
          })),
          user: {
            name: user.name,
            age: user.age,
            allergies: user.allergies,
            currentWeight: user.currentWeight,
            height: user.height,
            goalWeight: user.goalWeight,
            dietaryPreference: user.dietaryPreference,
            gender: user.gender,
          }
        }),
        headers: {
          "Content-Type": "application/json",
        },
      });

      setIsLoading(false);

      const reader = response.body?.getReader();

      if (!reader) return;

      const decoder = new TextDecoder();
      let text = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        text += chunk;

        setMessages((prev) => {
          let lastIndex = prev.length - 1;
          const updated = [...prev];

          if (updated[lastIndex].role !== "assistant") {
            updated.push({
              id: uuidv4(),
              role: "assistant",
              content: "",
              timestamp: new Date().toISOString(),
            });
          }

          lastIndex = updated.length - 1;

          updated[lastIndex] = {
            ...updated[lastIndex],
            content: text,
          };
          messagesRef.current = updated;
          return updated;
        });
      }
    } catch (error) {
      console.error("Error in handleSendMessage:", error);
    }
  };

  // Scroll to bottom when messages change
  useEffect(() => {
    if (flatListRef.current && messages.length > 0) {
      flatListRef.current.scrollToEnd({ animated: true });
    }
  }, [messages]);

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardAvoidView}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 30}
      >
        {
          messages.length > 0 ? (
            <FlatList
              scrollEnabled={true}
              ref={flatListRef}
              data={messages}
              renderItem={({ item, index }) => <ChatMessageComponent message={item} isLoading={index === messages.length - 1 && isLoading} />}
              keyExtractor={(item) => item.id}
              style={styles.messageList}
              contentContainerStyle={styles.messageListContent}
              showsVerticalScrollIndicator={true}
              maintainVisibleContentPosition={{
                minIndexForVisible: 0,
                autoscrollToTopThreshold: 10,
              }}
            />
          ) : (
            <View style={[styles.messageListContent, { alignItems: "center", justifyContent: "center", paddingInline: 50 }]}>
              <Text style={{
                fontSize: Theme.fontSizes.xxxl,
                marginBottom: Theme.spacing.sm,
                color: Theme.colors.primary,
                fontFamily: "Poppins-SemiBold"
              }}>Eathena Chat</Text>
              <Text style={{
                fontSize: Theme.fontSizes.md,
                textAlign: "center",
                color: Theme.colors.gray[500]
              }}>Ask anything about your food, nutrition, or diet. I'm here to help!</Text>
            </View>
          )
        }
        <MessageInput onSend={handleSendMessage} />
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  keyboardAvoidView: {
    flex: 1,
  },
  messageList: {
    flex: 1, // This ensures the FlatList takes up available space
  },
  messageListContent: {
    paddingHorizontal: Theme.spacing.md,
    paddingTop: Theme.spacing.xl,
    paddingBottom: Theme.spacing.md,
    flexGrow: 1, // This allows content to grow but still be scrollable
  },
});
