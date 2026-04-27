import { useFreeRasp } from 'freerasp-react-native';
import { useRef, useState } from 'react';
import { Platform } from 'react-native';

export const useRaspSecurity = () => {
  const [isBlocked, setIsBlocked] = useState(false);
  const alertShown = useRef(false);

  const showAlert = () => {
    console.log('setting is blocked true :>>');
    if (alertShown.current) return;
    alertShown.current = true;
    setIsBlocked(true);
    console.log('blockedset :>> ');
  };

  const config = {
    iosConfig: {
      appBundleId: 'com.hero.samparkd',
      appTeamId: 'R29Q2NB7BE',
    },
    watcherMail: 'runwithdanish@gmail.com',
    isProd: true,
    killOnBypass: false,
  };

  const actions = {
    appIntegrity: ()=>showAlert(),
    hooks: ()=>showAlert(),
    debug: ()=>showAlert(),
    privilegedAccess: ()=>showAlert(),
  };

  console.log('using rasp');

  useFreeRasp(config, actions);

  if (Platform.OS !== 'ios') {
    return { isBlocked: false }; // RASP not supported, allow access
  }

  return { isBlocked };
};