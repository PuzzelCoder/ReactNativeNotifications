import { StatusBar } from "expo-status-bar";
import { Button, StyleSheet, Alert, View, Platform } from "react-native";
import * as Notifications from "expo-notifications";
import React from "react";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export default function App() {
  React.useEffect(() => {
    const subscription1 = Notifications.addNotificationReceivedListener(
      (notification) => {
        console.log(notification.request.content.data.userName);
      }
    );

    const subscription2 = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        console.log("addNotificationResponseReceivedListener");
        console.log(response.notification.request.content.data.userName);
      }
    );
    return () => {
      subscription1.remove();
      subscription2.remove();
    };
  }, []);

  async function checkNotificationPermissions() {
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== Notifications.PermissionStatus.GRANTED) {
      // Optionally, request permissions if not granted
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus === "granted") {
      console.log("Notification permissions are granted.");
      return true;
    } else {
      console.log("Notification permissions are not granted.");
      Alert.alert(
        "Insufficient Permisions",
        "You need to grant Notification Permissions to use this app"
      );
      return false;
    }
  }

  async function scheduleNotifications() {
    console.log("scheduleNotifications");
    Notifications.scheduleNotificationAsync({
      content: {
        title: "Time's up!",
        body: "Change sides!",
        data: { userName: "Max" },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 5,
      },
    });
  }

  async function getNotificationHandler() {
    const hasPermission = await checkNotificationPermissions();
    if (!hasPermission) {
      return;
    } else {
      // sendExpoPushNotification(); // only works on real devices

      scheduleNotifications();
    }
  }

  async function sendExpoPushNotification() {
    console.log("sendExpoPushNotification");
    const pushToken = (await Notifications.getExpoPushTokenAsync()).data;
    console.log(pushToken);

    if (Platform.OS === "android") {
      Notifications.setNotificationChannelAsync("default", {
        name: "default",
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }
  }

  return (
    <View style={styles.container}>
      <Button title="Schedule Notification" onPress={getNotificationHandler} />
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});
