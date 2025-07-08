import React, { useEffect, useRef } from 'react';
import { View, StyleSheet } from 'react-native';

interface JitsiMeetProps {
  roomName: string;
  displayName: string;
  email?: string;
  avatar?: string;
  onConferenceTerminated?: () => void;
  onConferenceJoined?: () => void;
  onConferenceWillJoin?: () => void;
}

declare global {
  interface Window {
    JitsiMeetExternalAPI: any;
  }
}

const JitsiMeetComponent: React.FC<JitsiMeetProps> = ({
  roomName,
  displayName,
  email,
  avatar,
  onConferenceTerminated,
  onConferenceJoined,
  onConferenceWillJoin,
}) => {
  const apiRef = useRef<any>(null);

  useEffect(() => {
    // Load Jitsi Meet API script
    const script = document.createElement('script');
    script.src = 'https://meet.jit.si/external_api.js';
    script.onload = () => {
      const domain = 'meet.jit.si';
      const options = {
        roomName: roomName,
        width: '100%',
        height: '100%',
        parentNode: document.querySelector('#jitsi-container'),
        userInfo: {
          displayName,
          email: email || '',
        },
        configOverrides: {
          startWithAudioMuted: false,
          startWithVideoMuted: false,
          subject: `Live Class: ${roomName}`,
        },
        interfaceConfigOverrides: {
          TOOLBAR_BUTTONS: [
            'microphone', 'camera', 'closedcaptions', 'desktop', 'fullscreen',
            'fodeviceselection', 'hangup', 'profile', 'chat', 'recording',
            'livestreaming', 'etherpad', 'sharedvideo', 'settings', 'raisehand',
            'videoquality', 'filmstrip', 'invite', 'feedback', 'stats', 'shortcuts',
            'tileview', 'videobackgroundblur', 'download', 'help', 'mute-everyone',
          ],
        },
      };

      apiRef.current = new window.JitsiMeetExternalAPI(domain, options);
      
      apiRef.current.addEventListener('videoConferenceJoined', () => {
        onConferenceJoined?.();
      });
      
      apiRef.current.addEventListener('videoConferenceLeft', () => {
        onConferenceTerminated?.();
      });

      apiRef.current.addEventListener('readyToClose', () => {
        onConferenceTerminated?.();
      });
    };
    
    document.head.appendChild(script);

    // Cleanup function
    return () => {
      if (apiRef.current) {
        apiRef.current.dispose();
      }
      // Remove script if it exists
      const existingScript = document.querySelector('script[src="https://meet.jit.si/external_api.js"]');
      if (existingScript) {
        existingScript.remove();
      }
    };
  }, [roomName, displayName, email, avatar, onConferenceJoined, onConferenceTerminated]);

  return (
    <View style={styles.container}>
      <div id="jitsi-container" style={{ width: '100%', height: '100%' }} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
});

export default JitsiMeetComponent;