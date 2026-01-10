import { Stack } from 'expo-router';

export default function AppLayout() {
    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="subject/[id]" options={{ headerShown: true, headerBackTitle: 'Terug' }} />
            <Stack.Screen name="quiz/[id]" options={{ headerShown: false }} />
            <Stack.Screen name="quiz/review/[id]" options={{ headerShown: true, headerBackTitle: 'Terug' }} />
            <Stack.Screen name="quiz/result" options={{ headerShown: false }} />
        </Stack>
    );
}
