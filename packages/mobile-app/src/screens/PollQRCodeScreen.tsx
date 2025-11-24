import React from 'react';
import { View, StyleSheet } from 'react-native';
import PollQRCode from '../components/polls/PollQRCode';
import { useRoute } from '@react-navigation/native';

export default function PollQRCodeScreen() {
  const route = useRoute();
  const { pollNumber, pollTitle, pollDescription } = route.params as {
    pollNumber: string;
    pollTitle: string;
    pollDescription?: string;
  };

  return (
    <View style={styles.container}>
      <PollQRCode
        pollNumber={pollNumber}
        pollTitle={pollTitle}
        pollDescription={pollDescription}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
}); 