import React, { useEffect, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import JitsiMeet, { JitsiMeetView } from 'react-native-jitsi-meet';

interface JitsiMeetProps {
  roomName: string;
  displayName: string;
  email?: string;
  avatar?: string;
  onConferenceTerminated?: () => void;
  onConferenceJoined?: () => void;
  onConferenceWillJoin?: () => void;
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
  const jitsiMeetRef = useRef<any>(null);

  useEffect(() => {
    const conferenceOptions = {
      room: roomName,
      userInfo: {
        displayName,
        email: email || '',
        avatar: avatar || '',
      },
      featureFlags: {
        'add-people.enabled': false,
        'calendar.enabled': false,
        'call-integration.enabled': false,
        'close-captions.enabled': true,
        'invite.enabled': true,
        'ios.recording.enabled': true,
        'live-streaming.enabled': false,
        'meeting-name.enabled': true,
        'meeting-password.enabled': false,
        'pip.enabled': true,
        'raise-hand.enabled': true,
        'recording.enabled': true,
        'resolution': 720,
        'server-url-change.enabled': false,
        'tile-view.enabled': true,
        'toolbox.alwaysVisible': false,
        'video-share.enabled': true,
        'welcomepage.enabled': false,
      },
      configOverrides: {
        'startWithAudioMuted': false,
        'startWithVideoMuted': false,
        'subject': `Live Class: ${roomName}`,
      },
    };

    // Set up event listeners
    const listeners = {
      onConferenceTerminated: onConferenceTerminated || (() => {}),
      onConferenceJoined: onConferenceJoined || (() => {}),
      onConferenceWillJoin: onConferenceWillJoin || (() => {}),
    };

    // Add event listeners
    Object.entries(listeners).forEach(([event, handler]) => {
      JitsiMeet.addEventListener(event, handler);
    });

    // Start the conference for mobile platforms
    JitsiMeet.call('https://meet.jit.si', conferenceOptions);

    // Cleanup function
    return () => {
      Object.entries(listeners).forEach(([event, handler]) => {
        JitsiMeet.removeEventListener(event, handler);
      });
      
      JitsiMeet.endCall();
    };
  }, [roomName, displayName, email, avatar, onConferenceJoined, onConferenceTerminated, onConferenceWillJoin]);

  return (
    <View style={styles.container}>
      <JitsiMeetView
        ref={jitsiMeetRef}
        style={styles.jitsiView}
        onConferenceTerminated={onConferenceTerminated}
        onConferenceJoined={onConferenceJoined}
        onConferenceWillJoin={onConferenceWillJoin}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  jitsiView: {
    flex: 1,
  },
});

export default JitsiMeetComponent;