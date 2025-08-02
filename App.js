import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Button,
  Image,
  ActivityIndicator,
} from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { StatusBar } from 'expo-status-bar';

WebBrowser.maybeCompleteAuthSession();

export default function App() {
  const [userInfo, setUserInfo] = useState(null);
  const [loading, setLoading] = useState(false);

  const [request, response, promptAsync] = Google.useAuthRequest({
    expoClientId: '427739340204-1aj0lsnqtfit9p644pl607dgqcbmik4r.apps.googleusercontent.com',
    iosClientId: '427739340204-1aj0lsnqtfit9p644pl607dgqcbmik4r.apps.googleusercontent.com',
    scopes: ['profile', 'email'],
  });

  useEffect(() => {
    if (response?.type === 'success') {
      setLoading(true);
      getUserInfo(response.authentication.accessToken);
    }
  }, [response]);

  const getUserInfo = async (token) => {
    try {
      const res = await fetch('https://www.googleapis.com/userinfo/v2/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const user = await res.json();
      setUserInfo(user);
    } catch (error) {
      console.error('Failed to fetch user info:', error);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUserInfo(null);
  };

  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator size="large" />
      ) : userInfo ? (
        <>
          <Image source={{ uri: userInfo.picture }} style={styles.profilePic} />
          <Text style={styles.text}>Welcome, {userInfo.name}!</Text>
          <Text style={styles.email}>{userInfo.email}</Text>
          <View style={styles.buttonContainer}>
            <Button title="Logout" onPress={logout} />
          </View>
        </>
      ) : (
        <>
          <Text style={styles.title}>Login to Continue</Text>
          <View style={styles.buttonContainer}>
            <Button
              title="Login with Google"
              disabled={!request}
              onPress={() => promptAsync()}
            />
          </View>
        </>
      )}
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 26,
    marginBottom: 40,
    fontWeight: '600',
  },
  text: {
    fontSize: 20,
    fontWeight: '500',
    marginVertical: 8,
  },
  email: {
    fontSize: 16,
    color: '#888',
    marginBottom: 20,
  },
  buttonContainer: {
    marginTop: 20,
    width: '100%',
  },
  profilePic: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
  },
});
