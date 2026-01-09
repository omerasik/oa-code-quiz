import * as Notifications from 'expo-notifications';
import { Platform, Alert } from 'react-native';

export const notificationService = {
    registerForPushNotificationsAsync: async () => {
        let token;

        if (Platform.OS === 'android') {
            await Notifications.setNotificationChannelAsync('default', {
                name: 'default',
                importance: Notifications.AndroidImportance.MAX,
                vibrationPattern: [0, 250, 250, 250],
                lightColor: '#f704007c',
            });
        }

        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;

        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }

        if (finalStatus !== 'granted') {
            Alert.alert('Fout', 'Geen toestemming voor meldingen!');
            return false;
        }

        return true;
    },


    scheduleDailyReminder: async () => {
        await Notifications.cancelAllScheduledNotificationsAsync();

        await Notifications.scheduleNotificationAsync({
            content: {
                title: "Tijd voor een quiz!",
                body: "Vergeet niet je dagelijkse PGM quiz te spelen!",
                sound: true,
            },
            trigger: {
                hour: 18,
                minute: 0,
                repeats: true,
            },
        });
    },

    cancelAllNotifications: async () => {
        await Notifications.cancelAllScheduledNotificationsAsync();
    }
};
