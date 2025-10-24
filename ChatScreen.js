import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Button,
  ScrollView,
  SafeAreaView,
  ActivityIndicator
} from 'react-native';
import { useMutation } from 'convex/react';
import { useUIMessages } from '@convex-dev/agent/react';
import { api } from './convex/_generated/api';

export default function ChatScreen() {
  const [threadId, setThreadId] = useState(null);
  const [inputText, setInputText] = useState('');

  const createThread = useMutation(api.messages.createNewThread);
  const sendMessage = useMutation(api.messages.sendMessage);

  // Use the official useUIMessages hook for Convex Agent
  const { results, status, loadMore } = useUIMessages(
    api.messages.listThreadMessages,
    threadId ? { threadId } : "skip",
    { initialNumItems: 50, stream: true }
  );

  // Create thread on mount
  useEffect(() => {
    createThread().then(({ threadId }) => {
      setThreadId(threadId);
    });
  }, []);

  // DEBUG LOGGING - Check messages structure
  useEffect(() => {
    if (results) {
      console.log('=== CONVEX STREAMING DEBUG ===');
      console.log('Status:', status);
      console.log('Message count:', results.length);

      // Log individual messages
      results.forEach((msg, idx) => {
        console.log(`Message ${idx}:`, {
          key: msg.key,
          role: msg.role,
          text: msg.text?.substring(0, 50),
          status: msg.status,
          streaming: msg.streaming,
        });
      });
      console.log('==============================');
    }
  }, [results]);

  const handleSend = async () => {
    if (!inputText.trim() || !threadId) return;

    setInputText('');
    await sendMessage({ threadId, prompt: inputText });
  };

  if (!threadId) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Creating thread...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Convex Streaming Bug Reproduction</Text>
        <Text style={styles.subtitle}>
          Expected: Character-by-character streaming{'\n'}
          Actual: Messages appear instantly
        </Text>
      </View>

      <ScrollView style={styles.messagesContainer}>
        {results?.map((message) => (
          <View
            key={message.key}
            style={[
              styles.messageBubble,
              message.role === 'user' ? styles.userMessage : styles.assistantMessage
            ]}
          >
            <Text style={styles.roleLabel}>
              {message.role} {message.streaming ? '(streaming)' : ''}
            </Text>
            <Text style={styles.messageText}>{message.text}</Text>
            <Text style={styles.statusText}>
              Status: {message.status || 'unknown'}
            </Text>
          </View>
        ))}
        {status === 'LoadingFirstPage' && (
          <ActivityIndicator style={styles.loader} />
        )}
      </ScrollView>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Type a message..."
          multiline
        />
        <Button
          title="Send"
          onPress={handleSend}
          disabled={!inputText.trim()}
        />
      </View>

      <View style={styles.debugInfo}>
        <Text style={styles.debugText}>
          Check console for streaming debug info
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: '#666',
  },
  messagesContainer: {
    flex: 1,
    padding: 16,
  },
  messageBubble: {
    padding: 12,
    marginBottom: 12,
    borderRadius: 8,
    maxWidth: '80%',
  },
  userMessage: {
    backgroundColor: '#007AFF',
    alignSelf: 'flex-end',
  },
  assistantMessage: {
    backgroundColor: '#fff',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  roleLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 4,
    textTransform: 'uppercase',
    color: '#666',
  },
  messageText: {
    fontSize: 16,
  },
  statusText: {
    fontSize: 10,
    color: '#999',
    marginTop: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    gap: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    maxHeight: 100,
  },
  loader: {
    marginVertical: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  debugInfo: {
    backgroundColor: '#fff3cd',
    padding: 8,
    borderTopWidth: 1,
    borderTopColor: '#ffeaa7',
  },
  debugText: {
    fontSize: 11,
    color: '#856404',
    textAlign: 'center',
  },
});
