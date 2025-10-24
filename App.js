import { StatusBar } from 'expo-status-bar';
import { ConvexProvider, ConvexReactClient } from 'convex/react';
import ChatScreen from './ChatScreen';

// Initialize Convex client
// Replace with your actual Convex deployment URL
const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL || 'https://your-deployment.convex.cloud');

export default function App() {
  return (
    <ConvexProvider client={convex}>
      <ChatScreen />
      <StatusBar style="auto" />
    </ConvexProvider>
  );
}
