import React, { PureComponent, useEffect, useRef } from "react";
import { View, Text, StyleSheet, Image, Animated, useAnimatedValue } from "react-native";
import { Theme } from "@/constants/Theme";
import { ChatMessage as ChatMessageType } from "@/types";
import Markdown from "react-native-markdown-display";

interface ChatMessageProps {
  message: ChatMessageType;
  isLoading?: boolean;
}

class ChatMessage extends PureComponent<ChatMessageProps> {
  render() {
    const { message, isLoading } = this.props;
    const isUser = message.role === "user";

    return (
      <View
        style={[
          styles.container,
          isUser ? styles.userContainer : styles.assistantContainer,
        ]}
      >
        {!isUser && (
          <View style={styles.avatarContainer}>
            <Image
              source={{
                uri: "https://www.shutterstock.com/shutterstock/photos/2478937553/display_1500/stock-vector-chat-bot-icon-virtual-smart-assistant-bot-sign-design-robot-head-with-speech-bubble-in-circle-2478937553.jpg",
              }}
              style={styles.avatar}
            />
          </View>
        )}
        <View
          style={[
            styles.bubble,
            isUser ? styles.userBubble : styles.assistantBubble,
          ]}
        >
          {isLoading && !isUser ? (
            <ChatLoadingMessage />
          ) : null}
          <Markdown style={isUser ? mdStylesUser : mdStylesAssistant}>
            {message.content}
          </Markdown>
          <Text style={styles.timestamp}>
            {new Date(message.timestamp).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Text>
        </View>
      </View>
    );
  }
}

function ChatLoadingMessage() {
  const scale1 = useRef(new Animated.Value(1)).current;
  const scale2 = useRef(new Animated.Value(1)).current;
  const scale3 = useRef(new Animated.Value(1)).current;

  const animateDot = (
    scale: Animated.Value,
    next: () => void
  ): Animated.CompositeAnimation => {
    return Animated.sequence([
      Animated.timing(scale, {
        toValue: 1.5,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]);
  };

  const startAnimationLoop = () => {
    const loop = () => {
      animateDot(scale1, () => { }).start(() => {
        animateDot(scale2, () => { }).start(() => {
          animateDot(scale3, () => { }).start(() => {
            loop(); // Restart loop after all three finish
          });
        });
      });
    };
    loop();
  };

  useEffect(() => {
    startAnimationLoop();
  }, []);


  return (
    <View
      style={{
        flexDirection: "row", alignItems: "center", gap: Theme.spacing.sm, marginVertical: 10,
      }}
    >
      <Animated.View style={[styles.dot, { transform: [{ scale: scale1 }] }]} />
      <Animated.View style={[styles.dot, { transform: [{ scale: scale2 }] }]} />
      <Animated.View style={[styles.dot, { transform: [{ scale: scale3 }] }]} />
    </View>
  );
}

export default ChatMessage;

// Common styles that can be shared between user and assistant
const commonStyles = {
  // Line heights should be proportional to font size for better readability
  lineHeightXS: 16,
  lineHeightSM: 18,
  lineHeightMD: 20,
  lineHeightLG: 24,
  lineHeightXL: 28,
  lineHeightXXL: 32,

  // Common padding and margin values
  blockSpacing: Theme.spacing.sm,
  inlineSpacing: Theme.spacing.xs,
  listItemIndent: 20,
  codeBlockPadding: Theme.spacing.sm,
  blockquoteBorderWidth: 2,
  tableBorderWidth: 1,

  // Font families
  fontRegular: "Inter-Regular",
  fontBold: "Inter-Bold",
  fontItalic: "Inter-Italic",
  fontBoldItalic: "Inter-BoldItalic",
  fontMono: "RobotoMono-Regular", // Assuming you have a monospace font
};

// Assistant styles (light background)
export const mdStylesAssistant = StyleSheet.create({
  // Headings
  heading1: {
    fontFamily: commonStyles.fontBold,
    fontSize: Theme.fontSizes.xxl,
    lineHeight: commonStyles.lineHeightXXL,
    color: Theme.colors.gray[800],
    marginVertical: Theme.spacing.md,
  },
  heading2: {
    fontFamily: commonStyles.fontBold,
    fontSize: Theme.fontSizes.xl,
    lineHeight: commonStyles.lineHeightXL,
    color: Theme.colors.gray[800],
    marginVertical: Theme.spacing.md,
  },
  heading3: {
    fontFamily: commonStyles.fontBold,
    fontSize: Theme.fontSizes.lg,
    lineHeight: commonStyles.lineHeightLG,
    color: Theme.colors.gray[800],
    marginVertical: Theme.spacing.sm,
  },
  heading4: {
    fontFamily: commonStyles.fontBold,
    fontSize: Theme.fontSizes.md,
    lineHeight: commonStyles.lineHeightMD,
    color: Theme.colors.gray[800],
    marginVertical: Theme.spacing.sm,
  },
  heading5: {
    fontFamily: commonStyles.fontBold,
    fontSize: Theme.fontSizes.sm,
    lineHeight: commonStyles.lineHeightSM,
    color: Theme.colors.gray[800],
    marginVertical: Theme.spacing.xs,
  },
  heading6: {
    fontFamily: commonStyles.fontBold,
    fontSize: Theme.fontSizes.xs,
    lineHeight: commonStyles.lineHeightXS,
    color: Theme.colors.gray[800],
    marginVertical: Theme.spacing.xs,
  },

  // Basic text elements
  body: {
    fontFamily: commonStyles.fontRegular,
    fontSize: Theme.fontSizes.sm,
    lineHeight: commonStyles.lineHeightSM,
    color: Theme.colors.gray[800],
  },
  strong: {
    fontFamily: commonStyles.fontBold,
    fontWeight: "bold",
  },
  em: {
    fontFamily: commonStyles.fontItalic,
    fontStyle: "italic",
  },
  s: {
    // Strikethrough
    textDecorationLine: "line-through",
  },

  // Block elements
  blockquote: {
    borderLeftWidth: commonStyles.blockquoteBorderWidth,
    borderLeftColor: Theme.colors.gray[300],
    paddingLeft: Theme.spacing.sm,
    marginVertical: Theme.spacing.sm,
    fontStyle: "italic",
    color: Theme.colors.gray[600],
  },
  hr: {
    height: 1,
    backgroundColor: Theme.colors.gray[300],
    marginVertical: Theme.spacing.md,
  },

  // Lists
  bullet_list: {
    marginVertical: commonStyles.blockSpacing,
  },
  ordered_list: {
    marginVertical: commonStyles.blockSpacing,
  },
  list_item: {
    flexDirection: "row",
    paddingLeft: commonStyles.listItemIndent,
    marginBottom: Theme.spacing.xs,
  },
  ordered_list_icon: {
    width: commonStyles.listItemIndent,
    marginRight: Theme.spacing.xs,
    textAlign: "right",
    color: Theme.colors.gray[600],
  },
  ordered_list_content: {
    flex: 1,
  },
  bullet_list_icon: {
    width: commonStyles.listItemIndent / 2,
    marginRight: Theme.spacing.xs,
    textAlign: "center",
    color: Theme.colors.gray[600],
  },
  bullet_list_content: {
    flex: 1,
  },

  // Code
  code_inline: {
    fontFamily: commonStyles.fontMono,
    backgroundColor: Theme.colors.gray[100],
    paddingHorizontal: Theme.spacing.xs,
    paddingVertical: 2,
    borderRadius: 4,
    color: Theme.colors.gray[800],
  },
  code_block: {
    fontFamily: commonStyles.fontMono,
    backgroundColor: Theme.colors.gray[100],
    padding: commonStyles.codeBlockPadding,
    borderRadius: 4,
    marginVertical: Theme.spacing.sm,
    color: Theme.colors.gray[800],
  },
  fence: {
    fontFamily: commonStyles.fontMono,
    backgroundColor: Theme.colors.gray[100],
    padding: commonStyles.codeBlockPadding,
    borderRadius: 4,
    marginVertical: Theme.spacing.sm,
    color: Theme.colors.gray[800],
  },

  // Tables
  table: {
    borderWidth: commonStyles.tableBorderWidth,
    borderColor: Theme.colors.gray[300],
    borderRadius: 4,
    marginVertical: Theme.spacing.md,
    overflow: "hidden",
  },
  thead: {
    backgroundColor: Theme.colors.gray[200],
  },
  tbody: {},
  th: {
    padding: Theme.spacing.sm,
    fontFamily: commonStyles.fontBold,
    borderBottomWidth: commonStyles.tableBorderWidth,
    borderRightWidth: commonStyles.tableBorderWidth,
    borderColor: Theme.colors.gray[300],
  },
  tr: {
    flexDirection: "row",
  },
  td: {
    padding: Theme.spacing.sm,
    borderBottomWidth: commonStyles.tableBorderWidth,
    borderRightWidth: commonStyles.tableBorderWidth,
    borderColor: Theme.colors.gray[300],
  },

  // Links and images
  link: {
    color: Theme.colors.primary,
    textDecorationLine: "underline",
  },
  blocklink: {
    color: Theme.colors.primary,
    textDecorationLine: "underline",
  },
  image: {
    marginVertical: Theme.spacing.sm,
    borderRadius: 4,
  },

  // Text containers
  text: {
    color: Theme.colors.gray[800],
  },
  textgroup: {
    marginBottom: Theme.spacing.xs,
  },
  paragraph: {
    marginVertical: Theme.spacing.sm,
  },
  hardbreak: {
    height: commonStyles.lineHeightSM,
  },
  softbreak: {},
  pre: {
    fontFamily: commonStyles.fontMono,
    marginVertical: Theme.spacing.sm,
  },
  inline: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
  },
  span: {},
});

// User styles (dark background)
export const mdStylesUser = StyleSheet.create({
  // Headings
  heading1: {
    fontFamily: commonStyles.fontBold,
    fontSize: Theme.fontSizes.xxl,
    lineHeight: commonStyles.lineHeightXXL,
    color: Theme.colors.white,
    marginVertical: Theme.spacing.md,
  },
  heading2: {
    fontFamily: commonStyles.fontBold,
    fontSize: Theme.fontSizes.xl,
    lineHeight: commonStyles.lineHeightXL,
    color: Theme.colors.white,
    marginVertical: Theme.spacing.md,
  },
  heading3: {
    fontFamily: commonStyles.fontBold,
    fontSize: Theme.fontSizes.lg,
    lineHeight: commonStyles.lineHeightLG,
    color: Theme.colors.white,
    marginVertical: Theme.spacing.sm,
  },
  heading4: {
    fontFamily: commonStyles.fontBold,
    fontSize: Theme.fontSizes.md,
    lineHeight: commonStyles.lineHeightMD,
    color: Theme.colors.white,
    marginVertical: Theme.spacing.sm,
  },
  heading5: {
    fontFamily: commonStyles.fontBold,
    fontSize: Theme.fontSizes.sm,
    lineHeight: commonStyles.lineHeightSM,
    color: Theme.colors.white,
    marginVertical: Theme.spacing.xs,
  },
  heading6: {
    fontFamily: commonStyles.fontBold,
    fontSize: Theme.fontSizes.xs,
    lineHeight: commonStyles.lineHeightXS,
    color: Theme.colors.white,
    marginVertical: Theme.spacing.xs,
  },

  // Basic text elements
  body: {
    fontFamily: commonStyles.fontRegular,
    fontSize: Theme.fontSizes.sm,
    lineHeight: commonStyles.lineHeightSM,
    color: Theme.colors.white,
  },
  strong: {
    fontFamily: commonStyles.fontBold,
    fontWeight: "bold",
  },
  em: {
    fontFamily: commonStyles.fontItalic,
    fontStyle: "italic",
  },
  s: {
    // Strikethrough
    textDecorationLine: "line-through",
  },

  // Block elements
  blockquote: {
    borderLeftWidth: commonStyles.blockquoteBorderWidth,
    borderLeftColor: Theme.colors.gray[600],
    paddingLeft: Theme.spacing.sm,
    marginVertical: Theme.spacing.sm,
    fontStyle: "italic",
    color: Theme.colors.gray[300],
  },
  hr: {
    height: 1,
    backgroundColor: Theme.colors.gray[600],
    marginVertical: Theme.spacing.md,
  },

  // Lists
  bullet_list: {
    marginVertical: commonStyles.blockSpacing,
  },
  ordered_list: {
    marginVertical: commonStyles.blockSpacing,
  },
  list_item: {
    flexDirection: "row",
    paddingLeft: commonStyles.listItemIndent,
    marginBottom: Theme.spacing.xs,
  },
  ordered_list_icon: {
    width: commonStyles.listItemIndent,
    marginRight: Theme.spacing.xs,
    textAlign: "right",
    color: Theme.colors.gray[300],
  },
  ordered_list_content: {
    flex: 1,
  },
  bullet_list_icon: {
    width: commonStyles.listItemIndent / 2,
    marginRight: Theme.spacing.xs,
    textAlign: "center",
    color: Theme.colors.gray[300],
  },
  bullet_list_content: {
    flex: 1,
  },

  // Code
  code_inline: {
    fontFamily: commonStyles.fontMono,
    backgroundColor: Theme.colors.gray[800],
    paddingHorizontal: Theme.spacing.xs,
    paddingVertical: 2,
    borderRadius: 4,
    color: Theme.colors.gray[200],
  },
  code_block: {
    fontFamily: commonStyles.fontMono,
    backgroundColor: Theme.colors.gray[800],
    padding: commonStyles.codeBlockPadding,
    borderRadius: 4,
    marginVertical: Theme.spacing.sm,
    color: Theme.colors.gray[200],
  },
  fence: {
    fontFamily: commonStyles.fontMono,
    backgroundColor: Theme.colors.gray[800],
    padding: commonStyles.codeBlockPadding,
    borderRadius: 4,
    marginVertical: Theme.spacing.sm,
    color: Theme.colors.gray[200],
  },

  // Tables
  table: {
    borderWidth: commonStyles.tableBorderWidth,
    borderColor: Theme.colors.gray[600],
    borderRadius: 4,
    marginVertical: Theme.spacing.md,
    overflow: "hidden",
  },
  thead: {
    backgroundColor: Theme.colors.gray[700],
  },
  tbody: {},
  th: {
    padding: Theme.spacing.sm,
    fontFamily: commonStyles.fontBold,
    borderBottomWidth: commonStyles.tableBorderWidth,
    borderRightWidth: commonStyles.tableBorderWidth,
    borderColor: Theme.colors.gray[600],
    color: Theme.colors.white,
  },
  tr: {
    flexDirection: "row",
  },
  td: {
    padding: Theme.spacing.sm,
    borderBottomWidth: commonStyles.tableBorderWidth,
    borderRightWidth: commonStyles.tableBorderWidth,
    borderColor: Theme.colors.gray[600],
    color: Theme.colors.white,
  },

  // Links and images
  link: {
    color: Theme.colors.primary,
    textDecorationLine: "underline",
  },
  blocklink: {
    color: Theme.colors.primary,
    textDecorationLine: "underline",
  },
  image: {
    marginVertical: Theme.spacing.sm,
    borderRadius: 4,
  },

  // Text containers
  text: {
    color: Theme.colors.white,
  },
  textgroup: {
    marginBottom: Theme.spacing.xs,
  },
  paragraph: {
    marginVertical: Theme.spacing.sm,
  },
  hardbreak: {
    height: commonStyles.lineHeightSM,
  },
  softbreak: {},
  pre: {
    fontFamily: commonStyles.fontMono,
    marginVertical: Theme.spacing.sm,
    color: Theme.colors.gray[200],
  },
  inline: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
  },
  span: {},
});

const styles = StyleSheet.create({
  dot: {
    width: 14,
    height: 14,
    borderRadius: 9999,
    backgroundColor: Theme.colors.gray[300],
  },
  container: {
    marginVertical: Theme.spacing.sm,
    maxWidth: "80%",
    flexDirection: "row",
    alignItems: "flex-end",
  },
  userContainer: {
    alignSelf: "flex-end",
  },
  assistantContainer: {
    alignSelf: "flex-start",
  },
  avatarContainer: {
    marginRight: Theme.spacing.sm,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  bubble: {
    padding: Theme.spacing.md,
    borderRadius: Theme.borderRadius.lg,
    ...Theme.shadows.sm,
  },
  userBubble: {
    backgroundColor: Theme.colors.primary,
    borderBottomRightRadius: 0,
  },
  assistantBubble: {
    backgroundColor: Theme.colors.white,
    borderBottomLeftRadius: 0,
  },
  text: {
    fontFamily: "Inter-Regular",
    fontSize: Theme.fontSizes.sm,
    lineHeight: 20,
  },
  userText: {
    color: Theme.colors.white,
  },
  assistantText: {
    color: Theme.colors.gray[800],
  },
  timestamp: {
    fontFamily: "Inter-Regular",
    fontSize: 10,
    color: Theme.colors.gray[500],
    alignSelf: "flex-end",
    marginTop: 4,
  },
});
