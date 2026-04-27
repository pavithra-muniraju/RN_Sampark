import {
    StyleSheet,
    Text,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const SecurityBlockedScreen = () => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.icon}>🔒</Text>

        <Text style={styles.title}>
          Security Issue Detected
        </Text>

        <Text style={styles.message}>
          This app cannot run because your device or environment
          does not meet our security requirements.
        </Text>

        <Text style={styles.subMessage}>
          Possible reasons:
          {"\n"}• Rooted or jailbroken device
          {"\n"}• App tampering detected
          {"\n"}• Running on emulator
        </Text>

        {/* <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.retryBtn}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.exitBtn}>
            <Text style={styles.exitText}>Exit App</Text>
          </TouchableOpacity>
        </View> */}

        <Text style={styles.footer}>
          If you believe this is a mistake, please contact support.
        </Text>
      </View>
    </SafeAreaView>
  );
};

export default SecurityBlockedScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 24,
    alignItems: 'center',
  },
  icon: {
    fontSize: 60,
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  message: {
    fontSize: 16,
    color: '#CBD5E1',
    textAlign: 'center',
    marginBottom: 16,
  },
  subMessage: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'left',
    marginBottom: 24,
  },
  buttonContainer: {
    width: '100%',
  },
  retryBtn: {
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  retryText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '600',
  },
  exitBtn: {
    borderWidth: 1,
    borderColor: '#475569',
    paddingVertical: 12,
    borderRadius: 8,
  },
  exitText: {
    color: '#CBD5E1',
    textAlign: 'center',
  },
  footer: {
    marginTop: 20,
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
  },
});